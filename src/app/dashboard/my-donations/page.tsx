
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Heart,
  Droplets,
  MapPin,
  CalendarDays,
  Clock,
  Hospital,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { useRouter } from "next/navigation";

interface Donation {
  _id: string;
  recipientName: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospital: string;
  donationDate: string;
  donationTime: string;
  contactNumber: string;
  status: string;
}

export default function MyDonationsPage() {
  const router = useRouter();

  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    let cancelled = false;

    async function fetchDonations() {
      try {
        // Check Better Auth session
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

        // Fetch accepted donations using session cookie
        const response = await fetch(
          `${API_URL}/api/requests/my-donations`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        const contentType = response.headers.get("content-type");

if (!contentType?.includes("application/json")) {
  throw new Error(
    "Invalid server response. Check API URL and backend route."
  );
}

const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.message || "Failed to load donations"
          );
        }

        if (!cancelled) {
          // Supports both array and object API responses
          const donationList = Array.isArray(data)
            ? data
            : Array.isArray(data.donations)
            ? data.donations
            : [];

          setDonations(donationList);
        }
      } catch (err) {
        console.error("Fetch donations error:", err);

        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchDonations();

    return () => {
      cancelled = true;
    };
  }, [API_URL, router]);

  return (
    <main className="min-h-screen bg-rose-50/50 px-4 py-10">
      <div className="mx-auto max-w-6xl">

        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-rose-600"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              My Donations
            </h1>

            <p className="mt-2 text-gray-600">
              Track the blood donation requests you have accepted.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
            <div className="rounded-full bg-rose-100 p-3">
              <Heart className="text-rose-600" size={24} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Accepted Donations
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {donations.length}
              </p>
            </div>
          </div>
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <Loader2
              size={35}
              className="animate-spin text-rose-600"
            />
            <span className="ml-3 text-gray-500">
              Loading donations...
            </span>
          </div>
        )}

        {error && !loading && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-center text-red-600">
            {error}
            <button
              onClick={() => window.location.reload()}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {!loading && !error && donations.length === 0 && (
          <div className="rounded-2xl border border-dashed border-rose-200 bg-white px-6 py-16 text-center">
            <Droplets
              size={50}
              className="mx-auto mb-4 text-rose-300"
            />

            <h2 className="text-xl font-semibold text-gray-800">
              No Donations Yet
            </h2>

            <p className="mt-2 text-gray-500">
              You have not accepted any blood donation requests yet.
            </p>

            <Link
              href="/requests"
              className="mt-6 inline-block rounded-lg bg-rose-600 px-6 py-3 font-medium text-white hover:bg-rose-700"
            >
              Find Blood Requests
            </Link>
          </div>
        )}

        {!loading && !error && donations.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2">
            {donations.map((donation) => (
              <div
                key={donation._id}
                className="rounded-2xl border border-rose-100 bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-5 flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {donation.recipientName}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Blood Donation Request
                    </p>
                  </div>

                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                    {donation.status}
                  </span>
                </div>

                <div className="mb-5 flex items-center gap-3 rounded-xl bg-rose-50 p-4">
                  <Droplets
                    size={28}
                    className="text-rose-600"
                  />

                  <div>
                    <p className="text-sm text-gray-500">
                      Required Blood Group
                    </p>

                    <p className="text-2xl font-bold text-rose-600">
                      {donation.bloodGroup}
                    </p>
                  </div>
                </div>

                <div className="space-y-3 text-sm text-gray-600">
                  <p className="flex items-center gap-2">
                    <Hospital size={18} className="text-rose-500" />
                    {donation.hospital}
                  </p>

                  <p className="flex items-center gap-2">
                    <MapPin size={18} className="text-rose-500" />
                    {donation.upazila}, {donation.district}
                  </p>

                  <p className="flex items-center gap-2">
                    <CalendarDays
                      size={18}
                      className="text-rose-500"
                    />
                    {donation.donationDate}
                  </p>

                  <p className="flex items-center gap-2">
                    <Clock size={18} className="text-rose-500" />
                    {donation.donationTime}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
