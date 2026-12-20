
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Heart, Loader2 } from "lucide-react";

type BloodRequest = {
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
  createdAt: string;
};

export default function MyRequestsPage() {
  const router = useRouter();

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchRequests() {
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

        // Fetch current user's blood requests using session cookie
        const response = await fetch(
          `${API_URL}/api/requests/my-requests`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await response.json();

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          if (!cancelled) {
            setError(data.message || "Failed to load requests");
          }
          return;
        }

        if (!cancelled) {
          // Supports either direct array or { requests: [] } response
          const requestList = Array.isArray(data)
            ? data
            : Array.isArray(data.requests)
              ? data.requests
              : [];

          setRequests(requestList);
        }
      } catch (error) {
        console.error("Fetch requests error:", error);

        if (!cancelled) {
          setError("Server connection failed. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchRequests();

    return () => {
      cancelled = true;
    };
  }, [API_URL, router]);

  return (
    <main className="min-h-screen bg-rose-50/60 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-sm font-semibold text-rose-600"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-800">
              My Blood Requests
            </h1>
            <p className="mt-2 text-slate-500">
              Manage and track your donation requests.
            </p>
          </div>

          <Link
            href="/dashboard/create-request"
            className="flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 font-bold text-white hover:bg-rose-700"
          >
            <Plus size={18} />
            Create Request
          </Link>
        </div>

        {loading && (
          <div className="mt-12 flex justify-center">
            <Loader2 className="animate-spin text-rose-600" size={32} />
          </div>
        )}

        {error && (
          <div className="mt-8 rounded-xl bg-rose-100 p-4 text-rose-700">
            {error}
          </div>
        )}

        {!loading && !error && requests.length === 0 && (
          <div className="mt-10 rounded-3xl bg-white p-10 text-center shadow-sm">
            <Heart size={40} className="mx-auto text-rose-500" />
            <h2 className="mt-4 text-xl font-bold">
              No Blood Requests Yet
            </h2>
            <p className="mt-2 text-slate-500">
              Create your first request to help a patient.
            </p>
          </div>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {requests.map((request) => (
            <div
              key={request._id}
              className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-800">
                    {request.recipientName}
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {request.hospital}
                  </p>
                </div>

                <span className="rounded-xl bg-rose-100 px-4 py-2 text-xl font-extrabold text-rose-600">
                  {request.bloodGroup}
                </span>
              </div>

              <div className="mt-5 space-y-2 text-sm text-slate-600">
                <p>
                  <strong>Location:</strong> {request.upazila},{" "}
                  {request.district}
                </p>
                <p>
                  <strong>Date:</strong> {request.donationDate}
                </p>
                <p>
                  <strong>Time:</strong> {request.donationTime}
                </p>
                <p>
                  <strong>Contact:</strong> {request.contactNumber}
                </p>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold capitalize text-amber-700">
                  {request.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
