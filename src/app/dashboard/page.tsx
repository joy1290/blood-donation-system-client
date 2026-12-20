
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

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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
      try {
        // Step 1: Verify Better Auth session
        const sessionResponse = await fetch(
          `${API_URL}/api/auth/get-session`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (!sessionResponse.ok) {
          router.replace("/login");
          return;
        }

        const sessionData = await sessionResponse.json();

        if (!sessionData?.user) {
          router.replace("/login");
          return;
        }

        // Step 2: Fetch complete legacy profile from MongoDB
        const profileResponse = await fetch(
          `${API_URL}/api/profile`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        if (!profileResponse.ok) {
          throw new Error(
            `Profile API failed: ${profileResponse.status}`
          );
        }

        const profileData = await profileResponse.json();

        // Supports raw profile object or wrapped API response
        const profile =
          profileData.user ||
          profileData.profile ||
          profileData;

        const currentUser: UserData = {
          id: profile._id || sessionData.user.id,
          name: profile.name || sessionData.user.name || "",
          email: profile.email || sessionData.user.email || "",
          role: profile.role || "donor",
          bloodGroup: profile.bloodGroup || "",
          district: profile.district || "",
          upazila: profile.upazila || "",
          avatar: profile.avatar || "",
          status: profile.status || "",
        };

        if (mounted) {
          setUser(currentUser);

          // Save complete profile for existing UI components
          localStorage.setItem(
            "user",
            JSON.stringify(currentUser)
          );
        }
      } catch (error) {
        console.error("Dashboard loading error:", error);

        if (mounted) {
          setError(
            "Unable to load your profile. Please refresh or login again."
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
    setLoggingOut(true);

    try {
      await fetch(`${API_URL}/api/auth/sign-out`, {
        method: "POST",
        credentials: "include",
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("access-token");
      localStorage.removeItem("user");

      router.replace("/login");
      router.refresh();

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
          className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white hover:bg-rose-700"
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
          className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
        >
          <LogOut size={18} />
          {loggingOut ? "Logging out..." : "Logout"}
        </button>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <h1 className="text-3xl font-extrabold text-slate-800">
          Welcome, {user.name}!
        </h1>

        <p className="mt-2 text-slate-500">
          Welcome to your BloodBridge Donor Dashboard.
        </p>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {/* Profile */}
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
        </div>

        {/* Dashboard Links */}
        <div className="mt-8 flex flex-wrap gap-4">
          <Link
            href="/dashboard/create-request"
            className="rounded-xl bg-rose-600 px-6 py-3 font-bold text-white hover:bg-rose-700"
          >
            + Create Blood Request
          </Link>

          <Link
            href="/dashboard/my-donations"
            className="rounded-xl bg-rose-600 px-5 py-3 font-bold text-white hover:bg-rose-700"
          >
            My Donations
          </Link>

          <Link
            href="/dashboard/volunteer"
            className="rounded-xl bg-rose-600 px-5 py-3 font-bold text-white hover:bg-rose-700"
          >
            Volunteer Dashboard
          </Link>

          <Link
            href="/dashboard/profile"
            className="rounded-xl bg-rose-600 px-5 py-3 font-bold text-white hover:bg-rose-700"
          >
            Edit Profile
          </Link>
        </div>
      </section>
    </main>
  );
}
