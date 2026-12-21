
"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Heart,
  LogIn,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    const email = String(formData.get("email") || "")
      .trim()
      .toLowerCase();

    const password = String(formData.get("password") || "");

    if (!email || !password) {
      setError("Please enter your email and password.");
      setLoading(false);
      return;
    }

    if (!API_URL) {
      setError("API URL is not configured. Please contact support.");
      setLoading(false);
      return;
    }

    try {
      // Step 1: Sign in using Better Auth
      const loginResponse = await fetch(
        `${API_URL}/api/auth/sign-in/email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          cache: "no-store",
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      let loginData: any = {};

      try {
        loginData = await loginResponse.json();
      } catch {
        loginData = {};
      }

      if (!loginResponse.ok) {
        setError(
          loginData?.message ||
            loginData?.error?.message ||
            loginData?.error ||
            "Invalid email or password."
        );
        return;
      }

      // Step 2: Verify the actual server-side session
      const sessionResponse = await fetch(
        `${API_URL}/api/auth/get-session`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!sessionResponse.ok) {
        setError(
          "Login succeeded, but session verification failed. Please try again."
        );
        return;
      }

      const sessionData = await sessionResponse.json();

      // Never trust login response user data alone
      if (!sessionData?.user || !sessionData?.session) {
        setError(
          "Login succeeded, but your session could not be established. Please try again."
        );
        return;
      }

      // Step 3: Store verified user data for dashboard display
      localStorage.setItem(
        "user",
        JSON.stringify(sessionData.user)
      );

      // Better Auth uses cookies, not the legacy JWT token
      localStorage.removeItem("access-token");

      // Step 4: Redirect only after verified session
      router.replace("/dashboard");
      router.refresh();
    } catch (err) {
      console.error("Login error:", err);

      setError(
        "Unable to connect to the server. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-rose-50/60 px-4 py-12">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-rose-100 md:grid-cols-2">

        {/* Left Side */}
        <div className="hidden flex-col justify-between bg-rose-600 p-12 text-white md:flex">
          <Link href="/" className="flex items-center gap-3">
            <Heart size={30} fill="currentColor" />
            <span className="text-2xl font-extrabold">
              BloodBridge
            </span>
          </Link>

          <div>
            <h1 className="text-4xl font-extrabold leading-tight">
              Welcome Back!
              <br />
              <span className="text-rose-200">
                Every Drop Matters.
              </span>
            </h1>

            <p className="mt-6 leading-8 text-rose-100">
              Your generosity makes a difference.
              Log in to manage your donation requests,
              connect with donors and help save lives.
            </p>

            <div className="mt-10 rounded-2xl bg-white/10 p-6">
              <Heart size={35} fill="currentColor" />

              <p className="mt-4 text-xl font-bold">
                Together We Save Lives
              </p>

              <p className="mt-2 text-sm leading-6 text-rose-100">
                Be part of a community that cares about others.
              </p>
            </div>
          </div>

          <p className="text-sm text-rose-100">
            Connecting donors. Supporting lives.
          </p>
        </div>

        {/* Login Form */}
        <div className="flex flex-col justify-center p-6 sm:p-12">
          <Link
            href="/"
            className="flex items-center gap-2 font-extrabold text-rose-600 md:hidden"
          >
            <Heart size={25} fill="currentColor" />
            BloodBridge
          </Link>

          <div className="mt-8 md:mt-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <LogIn size={25} />
            </div>

            <h2 className="mt-5 text-3xl font-extrabold">
              Login to Your Account
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Welcome back! Enter your credentials to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-6">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold"
              >
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3.5 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3.5 pr-12 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((prev) => !prev)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-600"
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700"
              >
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-4 font-bold text-white shadow-lg shadow-rose-100 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Logging in...
                </>
              ) : (
                <>
                  Login
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          {/* Register Link */}
          <div className="mt-8 text-center text-sm text-slate-500">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-bold text-rose-600 hover:underline"
            >
              Register Now
            </Link>
          </div>

          {/* Home Link */}
          <Link
            href="/"
            className="mt-6 text-center text-sm text-slate-400 hover:text-rose-600"
          >
            ← Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}
