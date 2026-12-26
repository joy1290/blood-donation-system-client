"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Heart,
  UserPlus,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const IMGBB_API_KEY = process.env.NEXT_PUBLIC_IMGBB_API_KEY;

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const districts = [
  "Dhaka",
  "Gazipur",
  "Narayanganj",
  "Tangail",
  "Mymensingh",
  "Chattogram",
  "Cumilla",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
];

export default function RegisterPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [district, setDistrict] = useState("");

  async function uploadAvatar(file: File): Promise<string> {
    if (!IMGBB_API_KEY) {
      throw new Error("Image upload API key is missing.");
    }

    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${IMGBB_API_KEY}`,
      {
        method: "POST",
        body: formData,
      }
    );

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error("Avatar upload failed. Please try again.");
    }

    return result.data.url;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setError("");

    const form = e.currentTarget;
    const data = new FormData(form);

    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "")
      .trim()
      .toLowerCase();
    const bloodGroup = String(data.get("bloodGroup") || "");
    const selectedDistrict = String(data.get("district") || "");
    const upazila = String(data.get("upazila") || "").trim();
    const password = String(data.get("password") || "");
    const confirmPassword = String(data.get("confirmPassword") || "");

    const avatarFile = data.get("avatar");

    if (
      !name ||
      !email ||
      !bloodGroup ||
      !selectedDistrict ||
      !upazila ||
      !password
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (avatarFile instanceof File && avatarFile.size > 0) {
      if (!avatarFile.type.startsWith("image/")) {
        setError("Please select a valid image file.");
        return;
      }

      if (avatarFile.size > 5 * 1024 * 1024) {
        setError("Avatar image must be smaller than 5 MB.");
        return;
      }
    }

    try {
      setLoading(true);

      let avatar = "";

      if (avatarFile instanceof File && avatarFile.size > 0) {
        avatar = await uploadAvatar(avatarFile);
      }

      const userData = {
        name,
        email,
        bloodGroup,
        district: selectedDistrict,
        upazila,
        password,
        avatar,
      };

      const response = await fetch(`${API_URL}/api/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      });

      const responseText = await response.text();

      let result: {
        success?: boolean;
        message?: string;
      };

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          `Invalid server response. HTTP ${response.status}`
        );
      }

      if (!response.ok) {
        setError(
          result.message || "Registration failed. Please try again."
        );
        return;
      }

      router.push("/login");
    } catch (err) {
      console.error("Registration Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the server. Please check your connection."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-rose-50/60 px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-white shadow-xl shadow-rose-100 md:grid md:grid-cols-2">
        {/* Left Side */}
        <div className="hidden flex-col justify-between bg-rose-600 p-12 text-white md:flex">
          <Link href="/" className="flex items-center gap-3">
            <Heart size={30} fill="currentColor" />
            <span className="text-2xl font-extrabold">BloodBridge</span>
          </Link>

          <div>
            <h1 className="text-4xl font-extrabold leading-tight">
              Become a hero.
              <br />
              Save a life.
            </h1>

            <p className="mt-6 leading-8 text-rose-100">
              Join our blood donation community and help connect
              people with the blood they urgently need.
            </p>

            <div className="mt-10 rounded-2xl bg-white/10 p-6">
              <Heart size={24} fill="currentColor" />

              <p className="mt-4 text-xl font-bold">Every Drop Matters</p>

              <p className="mt-2 text-sm leading-6 text-rose-100">
                Your generosity can make a meaningful difference
                in someone&apos;s life.
              </p>
            </div>
          </div>

          <p className="text-sm text-rose-100">
            Connecting donors. Supporting lives.
          </p>
        </div>

        {/* Registration Form */}
        <div className="p-6 sm:p-10 lg:p-12">
          <Link
            href="/"
            className="flex items-center gap-2 font-extrabold text-rose-600 md:hidden"
          >
            <Heart size={24} fill="currentColor" />
            BloodBridge
          </Link>

          <div className="mt-6 md:mt-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <UserPlus size={25} />
            </div>

            <h2 className="mt-5 text-3xl font-extrabold">Create Account</h2>

            <p className="mt-2 text-sm text-slate-500">
              Join our community and become a blood donor.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {/* Name */}
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-semibold">
                Full Name
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                autoComplete="name"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold">
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              />
            </div>

            {/* Avatar */}
            <div>
              <label htmlFor="avatar" className="mb-2 block text-sm font-semibold">
                Profile Avatar
              </label>

              <input
                id="avatar"
                name="avatar"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-rose-50 file:px-3 file:py-2 file:font-semibold file:text-rose-600"
              />

              <p className="mt-2 text-xs text-slate-400">
                Upload an optional profile image (maximum 5 MB).
              </p>
            </div>

            {/* Blood Group */}
            <div>
              <label
                htmlFor="bloodGroup"
                className="mb-2 block text-sm font-semibold"
              >
                Blood Group
              </label>

              <select
                id="bloodGroup"
                name="bloodGroup"
                required
                defaultValue=""
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              >
                <option value="" disabled>
                  Select blood group
                </option>

                {bloodGroups.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            {/* District */}
            <div>
              <label
                htmlFor="district"
                className="mb-2 block text-sm font-semibold"
              >
                District
              </label>

              <select
                id="district"
                name="district"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
              >
                <option value="">Select district</option>

                {districts.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* Upazila */}
            <div>
              <label
                htmlFor="upazila"
                className="mb-2 block text-sm font-semibold"
              >
                Upazila
              </label>

              <input
                id="upazila"
                name="upazila"
                type="text"
                placeholder="Enter your upazila"
                required
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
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
                  placeholder="Create a password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-semibold"
              >
                Confirm Password
              </label>

              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirm ? "text" : "password"}
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirm ? <EyeOff size={20} /> : <Eye size={20} />}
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-4 font-bold text-white shadow-lg shadow-rose-100 transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Creating Account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight size={18} />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-rose-600 hover:underline"
            >
              Login
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
