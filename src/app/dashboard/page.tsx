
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

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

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

  if (error || !user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-rose-50/60 px-6">
        <p className="text-center font-semibold text-rose-700">
          {error || "Unable to load dashboard."}
        </p>

        <button
          onClick={() => router.replace("/login")}
          className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white hover:bg-rose-700 transition-colors"
        >
          Back to Login
        </button>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-rose-50/60">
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
          className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-700 disabled:opacity-60 transition-colors"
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

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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

          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <Droplet className="text-rose-600" size={30} />

            <h2 className="mt-4 text-lg font-bold">
              Blood Group
            </h2>

            <p className="mt-2 text-2xl font-extrabold text-rose-600">
              {user.bloodGroup || "Not set"}
            </p>
          </div>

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
        </div>

        <div className="mt-8 flex flex-wrap gap-4">
          {/* Donor Menu */}
          {user.role === "donor" && (
            <>
              <Link
                href="/dashboard/create-request"
                className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white hover:bg-rose-700 transition-colors"
              >
                + Create Blood Request
              </Link>

              <Link
                href="/dashboard/my-donations"
                className="rounded-xl bg-rose-600 px-5 py-3 font-bold text-white hover:bg-rose-700 transition-colors"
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
                className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white hover:bg-rose-700 transition-colors"
              >
                Volunteer Dashboard
              </Link>

              <Link
                href="/requests"
                className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white hover:bg-rose-700 transition-colors"
              >
                Manage Donation Requests
              </Link>

              <Link
                href="/dashboard/create-request"
                className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white hover:bg-rose-700 transition-colors"
              >
                Create Blood Request
              </Link>

              <Link
                href="/dashboard/my-donations"
                className="rounded-xl bg-rose-600 px-5 py-3 font-bold text-white hover:bg-rose-700 transition-colors"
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
                className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white hover:bg-rose-700 transition-colors"
              >
                Admin Dashboard
              </Link>

              <Link
                href="/requests"
                className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white hover:bg-rose-700 transition-colors"
              >
                Manage Requests
              </Link>
            </>
          )}

          {/* Common Menu */}
          <Link
            href="/dashboard/profile"
            className="rounded-xl bg-rose-600 px-5 py-3 font-bold text-white hover:bg-rose-700 transition-colors"
          >
            Edit Profile
          </Link>
        </div>
      </section>
    </main>
  );
}
