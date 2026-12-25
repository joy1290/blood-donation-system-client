
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Search,
  MapPin,
  Droplets,
  Loader2,
  Users,
  ArrowLeft,
} from "lucide-react";

type Donor = {
  _id: string;
  name: string;
  avatar?: string;
  bloodGroup: string;
  district: string;
  upazila: string;
};

type ApiResponse = {
  success: boolean;
  total: number;
  donors: Donor[];
  message?: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const bloodGroups = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
];

export default function DonorSearchPage() {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDonors = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (bloodGroup) {
        params.set("bloodGroup", bloodGroup);
      }

      if (district.trim()) {
        params.set("district", district.trim());
      }

      if (upazila.trim()) {
        params.set("upazila", upazila.trim());
      }

      const response = await fetch(
        `${API_URL}/api/donors?${params.toString()}`
      );

      const data: ApiResponse = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Failed to search donors."
        );
      }

      setDonors(Array.isArray(data.donors) ? data.donors : []);
    } catch (err) {
      console.error("Donor Search Error:", err);

      setDonors([]);

      setError(
        err instanceof Error
          ? err.message
          : "Server connection failed."
      );
    } finally {
      setLoading(false);
    }
  }, [bloodGroup, district, upazila]);

  useEffect(() => {
    fetchDonors();
  }, [fetchDonors]);

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100";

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

        <Link
          href="/login"
          className="rounded-xl bg-rose-600 px-5 py-2.5 font-semibold text-white transition hover:bg-rose-700"
        >
          Login
        </Link>
      </nav>

      <section className="mx-auto max-w-6xl px-6 py-12">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold text-rose-600"
        >
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <div className="mt-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100">
            <Users size={34} className="text-rose-600" />
          </div>

          <h1 className="mt-5 text-4xl font-extrabold text-slate-800">
            Find Blood Donors
          </h1>

          <p className="mt-3 text-slate-500">
            Search registered donors by blood group and location.
          </p>
        </div>

        <div className="mt-10 rounded-3xl bg-white p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-3">
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className={inputClass}
            >
              <option value="">All Blood Groups</option>

              {bloodGroups.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>

            <input
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              placeholder="Search District"
              className={inputClass}
            />

            <input
              value={upazila}
              onChange={(e) => setUpazila(e.target.value)}
              placeholder="Search Upazila"
              className={inputClass}
            />
          </div>

          <button
            onClick={fetchDonors}
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Search size={18} />
            )}

            Search Donors
          </button>
        </div>

        <div className="mt-8 flex items-center gap-2 font-semibold text-slate-700">
          <Users size={20} className="text-rose-600" />
          Registered Donors: {loading ? "..." : donors.length}
        </div>

        {loading && (
          <div className="mt-12 flex justify-center">
            <Loader2
              size={32}
              className="animate-spin text-rose-600"
            />
          </div>
        )}

        {!loading && error && (
          <div className="mt-8 rounded-xl bg-rose-100 p-4 text-center text-rose-700">
            {error}

            <button
              onClick={fetchDonors}
              className="ml-3 font-bold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && donors.length === 0 && (
          <div className="mt-10 rounded-3xl bg-white p-10 text-center shadow-sm">
            <Heart size={40} className="mx-auto text-rose-500" />

            <h2 className="mt-4 text-xl font-bold text-slate-800">
              No Donors Found
            </h2>

            <p className="mt-2 text-slate-500">
              Try changing your blood group or location filters.
            </p>
          </div>
        )}

        {!loading && !error && donors.length > 0 && (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {donors.map((donor) => (
              <div
                key={donor._id}
                className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  {donor.avatar ? (
                    <img
                      src={donor.avatar}
                      alt={donor.name}
                      className="h-14 w-14 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-xl font-bold text-rose-600">
                      {donor.name?.charAt(0).toUpperCase() || "D"}
                    </div>
                  )}

                  <div>
                    <h2 className="text-xl font-bold text-slate-800">
                      {donor.name}
                    </h2>

                    <p className="mt-1 flex items-center gap-1 text-sm text-slate-500">
                      <MapPin size={15} />
                      {donor.upazila}, {donor.district}
                    </p>
                  </div>

                  <div className="ml-auto flex h-14 w-14 items-center justify-center rounded-xl bg-rose-100 text-xl font-extrabold text-rose-600">
                    <Droplets size={18} className="mr-1" />
                    {donor.bloodGroup}
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <p className="text-sm text-slate-500">
                    Registered Donor
                  </p>

                  <p className="mt-1 font-semibold text-emerald-600">
                    Blood Group: {donor.bloodGroup}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
