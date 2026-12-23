
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Heart,
  LogOut,
  User,
  Droplet,
  Loader2,
  Wallet,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type UserData = {
  id: string;
  name: string;
  email: string;
  role: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  avatar: string;
  status: string;
};

type FundingResponse = {
  success: boolean;
  totalAmount?: number;
  totalTransactions?: number;
  message?: string;
};

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  // Total Funding States
  const [totalFunding, setTotalFunding] = useState(0);
  const [totalTransactions, setTotalTransactions] = useState(0);
  const [fundingLoading, setFundingLoading] = useState(false);
  const [fundingError, setFundingError] = useState("");

  // Load Logged-in User
  useEffect(() => {
    let mounted = true;

    async function loadUser() {
      if (!API_URL) {
        if (mounted) {
          setError("API URL is not configured.");
          setLoading(false);
        }
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/api/users/me`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("user");

          if (mounted) {
            router.replace("/login");
          }
          return;
        }

        if (!response.ok) {
          throw new Error(
            `Profile API failed: ${response.status}`
          );
        }

        const data = await response.json();

        if (!data?.success || !data?.user) {
          throw new Error("Invalid profile response.");
        }

        const sessionUser = data.user;

        const currentUser: UserData = {
          id: sessionUser.id || sessionUser._id || "",
          name: sessionUser.name || "",
          email: sessionUser.email || "",
          role: String(sessionUser.role || "donor")
            .trim()
            .toLowerCase(),
          bloodGroup: sessionUser.bloodGroup || "",
          district: sessionUser.district || "",
          upazila: sessionUser.upazila || "",
          avatar: sessionUser.avatar || "",
          status: sessionUser.status || "active",
        };

        if (mounted) {
          setUser(currentUser);

          localStorage.setItem(
            "user",
            JSON.stringify(currentUser)
          );

          setError("");
        }
      } catch (err) {
        console.error("Dashboard loading error:", err);

        if (mounted) {
          setError(
            "Unable to verify your session. Please login again."
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadUser();

    return () => {
      mounted = false;
    };
  }, [router]);

  // Load Total Funding for Admin & Volunteer
  useEffect(() => {
    if (
      !user ||
      !["admin", "volunteer"].includes(user.role)
    ) {
      return;
    }

    if (!API_URL) {
      setFundingError("API URL is not configured.");
      return;
    }

    let mounted = true;

    async function loadTotalFunding() {
      setFundingLoading(true);
      setFundingError("");

      try {
        const response = await fetch(
          `${API_URL}/api/funding/total`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        if (response.status === 401) {
          if (mounted) {
            router.replace("/login");
          }
          return;
        }

        if (response.status === 403) {
          throw new Error(
            "You do not have permission to view total funding."
          );
        }

        if (!response.ok) {
          throw new Error(
            `Funding API failed: ${response.status}`
          );
        }

        const data: FundingResponse = await response.json();

        if (!data.success) {
          throw new Error(
            data.message || "Failed to load funding data."
          );
        }

        if (mounted) {
          setTotalFunding(
            Number(data.totalAmount) || 0
          );

          setTotalTransactions(
            Number(data.totalTransactions) || 0
          );
        }
      } catch (err) {
        console.error("Funding loading error:", err);

        if (mounted) {
          setFundingError(
            err instanceof Error
              ? err.message
              : "Unable to load total funding."
          );
        }
      } finally {
        if (mounted) {
          setFundingLoading(false);
        }
      }
    }

    loadTotalFunding();

    return () => {
      mounted = false;
    };
  }, [user, router]);

  // Logout
  async function handleLogout() {
    if (!API_URL) {
      setError("API URL is not configured.");
      return;
    }

    setLoggingOut(true);

    try {
      const response = await fetch(
        `${API_URL}/api/auth/sign-out`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error(`Logout failed: ${response.status}`);
      }

      localStorage.removeItem("user");
      localStorage.removeItem("access-token");

      router.replace("/login");
      router.refresh();
    } catch (err) {
      console.error("Logout error:", err);
      setError("Logout failed. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  // Loading Screen
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-rose-50/60 text-rose-600">
        <Loader2 size={25} className="animate-spin" />
        <span className="font-semibold">
          Loading Dashboard...
        </span>
      </div>
    );
  }

  // Error Screen
  if (error || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-rose-50/60 px-6">
        <p className="text-center font-semibold text-rose-700">
          {error || "Unable to load dashboard."}
        </p>

        <button
          onClick={() => router.replace("/login")}
          className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white transition-colors hover:bg-rose-700"
        >
          Back to Login
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-rose-50/60">
      {/* Navbar */}
      <nav className="flex items-center justify-between bg-white px-6 py-5 shadow-sm">
        <Link
          href="/"
          className="flex items-center gap-2 text-xl font-extrabold text-rose-600"
        >
          <Heart fill="currentColor" />
          BloodBridge
        </Link>

        <button
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
        >
          {loggingOut ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <LogOut size={18} />
          )}

          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-12">
        {/* Welcome */}
        <h1 className="text-3xl font-extrabold text-slate-800">
          Welcome, {user.name}!
        </h1>

        <p className="mt-2 text-slate-500">
          {user.role === "volunteer"
            ? "Welcome to your BloodBridge Volunteer Dashboard."
            : user.role === "admin"
            ? "Welcome to your BloodBridge Admin Dashboard."
            : "Welcome to your BloodBridge Donor Dashboard."}
        </p>

        {/* Dashboard Cards */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

          {/* My Profile */}
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <User className="text-rose-600" size={30} />

            <h2 className="mt-4 text-lg font-bold">
              My Profile
            </h2>

            <p className="mt-2 text-slate-500">
              {user.email}
            </p>

            <p className="mt-2 text-slate-500">
              Role: {user.role}
            </p>

            <p className="mt-2 text-slate-500">
              District: {user.district || "Not set"}
            </p>

            <p className="mt-2 text-slate-500">
              Upazila: {user.upazila || "Not set"}
            </p>
          </div>

          {/* Blood Group */}
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <Droplet className="text-rose-600" size={30} />

            <h2 className="mt-4 text-lg font-bold">
              Blood Group
            </h2>

            <p className="mt-2 text-2xl font-extrabold text-rose-600">
              {user.bloodGroup || "Not set"}
            </p>
          </div>

          {/* Donation Requests */}
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <Heart className="text-rose-600" size={30} />

            <h2 className="mt-4 text-lg font-bold">
              Donation Requests
            </h2>

            <p className="mt-2 text-slate-500">
              Help someone in need of blood.
            </p>

            <Link
              href="/requests"
              className="mt-4 inline-block font-semibold text-rose-600 hover:underline"
            >
              View Requests →
            </Link>
          </div>

          {/* Total Funding - Admin & Volunteer Only */}
          {["admin", "volunteer"].includes(user.role) && (
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <Wallet className="text-rose-600" size={30} />

              <h2 className="mt-4 text-lg font-bold">
                Total Funding
              </h2>

              {fundingLoading ? (
                <div className="mt-4 flex items-center gap-2 text-rose-600">
                  <Loader2
                    size={18}
                    className="animate-spin"
                  />
                  <span>Loading funding...</span>
                </div>
              ) : fundingError ? (
                <p className="mt-4 text-sm text-red-500">
                  {fundingError}
                </p>
              ) : (
                <>
                  <p className="mt-3 text-3xl font-extrabold text-rose-600">
                    ৳{totalFunding.toLocaleString("en-BD")}
                  </p>

                  <p className="mt-2 text-slate-500">
                    Successful Transactions:{" "}
                    {totalTransactions}
                  </p>
                </>
              )}

              <p className="mt-3 text-sm text-slate-400">
                Total successful donations received.
              </p>
            </div>
          )}
        </div>

        {/* Role Based Menu */}
        <div className="mt-8 flex flex-wrap gap-4">

          {/* Donor Menu */}
          {user.role === "donor" && (
            <>
              <Link
                href="/dashboard/create-request"
                className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white transition-colors hover:bg-rose-700"
              >
                + Create Blood Request
              </Link>

              <Link
                href="/dashboard/my-donations"
                className="rounded-xl bg-rose-600 px-5 py-3 font-bold text-white transition-colors hover:bg-rose-700"
              >
                My Donations
              </Link>
            </>
          )}

          {/* Volunteer Menu */}
          {user.role === "volunteer" && (
            <>
              <Link
                href="/dashboard/volunteer"
                className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white transition-colors hover:bg-rose-700"
              >
                Volunteer Dashboard
              </Link>

              <Link
                href="/requests"
                className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white transition-colors hover:bg-rose-700"
              >
                Manage Donation Requests
              </Link>

              <Link
                href="/dashboard/create-request"
                className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white transition-colors hover:bg-rose-700"
              >
                Create Blood Request
              </Link>

              <Link
                href="/dashboard/my-donations"
                className="rounded-xl bg-rose-600 px-5 py-3 font-bold text-white transition-colors hover:bg-rose-700"
              >
                My Donations
              </Link>
            </>
          )}

          {/* Admin Menu */}
          {user.role === "admin" && (
            <>
              <Link
                href="/dashboard/admin"
                className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white transition-colors hover:bg-rose-700"
              >
                Admin Dashboard
              </Link>

              <Link
                href="/requests"
                className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white transition-colors hover:bg-rose-700"
              >
                Manage Requests
              </Link>
            </>
          )}

          {/* Common Menu */}
          <Link
            href="/dashboard/profile"
            className="rounded-xl bg-rose-600 px-5 py-3 font-bold text-white transition-colors hover:bg-rose-700"
          >
            Edit Profile
          </Link>
        </div>
      </section>
    </main>
  );
}
