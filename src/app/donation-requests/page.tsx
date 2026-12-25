
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Heart,
  Search,
  MapPin,
  CalendarDays,
  Phone,
  Loader2,
  Droplets,
} from "lucide-react";

type BloodRequest = {
  _id: string;
  recipientName: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospital: string;
  address: string;
  donationDate: string;
  donationTime: string;
  contactNumber: string;
  message: string;
  status: string;
  donorId?: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function PublicRequestsPage() {
  const router = useRouter();

  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [bloodGroup, setBloodGroup] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [donatingId, setDonatingId] = useState("");

  // ================= FETCH PUBLIC REQUESTS =================

  const fetchRequests = useCallback(async () => {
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
        `${API_URL}/api/requests?${params.toString()}`
      );

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Failed to load blood requests");
        return;
      }

      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch requests error:", error);
      setError("Server connection failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [bloodGroup, district, upazila]);

  // ================= LOAD REQUESTS =================

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // ================= DONATE NOW =================

  async function handleDonate(requestId: string) {
    try {
      // Check Better Auth session
      const sessionResponse = await fetch(
        `${API_URL}/api/auth/get-session`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      const sessionData = await sessionResponse.json();

      if (!sessionResponse.ok || !sessionData?.user) {
        alert("Please login first to accept a donation request.");
        router.push("/login");
        return;
      }

      // Confirm donation
      const confirmed = window.confirm(
        "Are you sure you want to accept this blood donation request?"
      );

      if (!confirmed) return;

      setDonatingId(requestId);

      // Accept request using Better Auth cookie
      const response = await fetch(
        `${API_URL}/api/requests/${requestId}/donate`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || "Failed to accept donation request.");
        return;
      }

      alert("Donation request accepted successfully!");

      await fetchRequests();
    } catch (error) {
      console.error("Donate request error:", error);
      alert("Server connection failed. Please try again.");
    } finally {
      setDonatingId("");
    }
  }

  // ================= INPUT STYLE =================

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-100";

  // ================= UI =================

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

        <Link
          href="/login"
          className="rounded-xl bg-rose-600 px-5 py-2.5 font-semibold text-white transition hover:bg-rose-700"
        >
          Login
        </Link>
      </nav>

      {/* Page Content */}

      <section className="mx-auto max-w-6xl px-6 py-12">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100">
            <Droplets size={34} className="text-rose-600" />
          </div>

          <h1 className="mt-5 text-4xl font-extrabold text-slate-800">
            Blood Donation Requests
          </h1>

          <p className="mt-3 text-slate-500">
            Find people who need blood and help save lives.
          </p>
        </div>

        {/* Search Filters */}

        <div className="mt-10 rounded-3xl bg-white p-6 shadow-sm">
          <div className="grid gap-4 md:grid-cols-3">
            <select
              value={bloodGroup}
              onChange={(e) => setBloodGroup(e.target.value)}
              className={inputClass}
            >
              <option value="">All Blood Groups</option>

              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                (group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                )
              )}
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
            onClick={fetchRequests}
            disabled={loading}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Search size={18} />
            )}

            Search Blood Requests
          </button>
        </div>

        {/* Loading */}

        {loading && (
          <div className="mt-12 flex justify-center">
            <Loader2 size={32} className="animate-spin text-rose-600" />
          </div>
        )}

        {/* Error */}

        {!loading && error && (
          <div className="mt-8 rounded-xl bg-rose-100 p-4 text-center text-rose-700">
            {error}

            <button
              onClick={fetchRequests}
              className="ml-3 font-bold underline"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}

        {!loading && !error && requests.length === 0 && (
          <div className="mt-10 rounded-3xl bg-white p-10 text-center shadow-sm">
            <Heart size={40} className="mx-auto text-rose-500" />

            <h2 className="mt-4 text-xl font-bold text-slate-800">
              No Blood Requests Found
            </h2>

            <p className="mt-2 text-slate-500">
              Try changing your search filters.
            </p>
          </div>
        )}

        {/* Request Cards */}

        {!loading && !error && requests.length > 0 && (
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {requests.map((request) => (
              <div
                key={request._id}
                className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between">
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

                <div className="mt-5 space-y-3 text-sm text-slate-600">
                  <p className="flex items-center gap-2">
                    <MapPin size={17} className="text-rose-500" />
                    {request.upazila}, {request.district}
                  </p>

                  <p className="flex items-center gap-2">
                    <CalendarDays size={17} className="text-rose-500" />
                    {request.donationDate} at {request.donationTime}
                  </p>

                  <p className="flex items-center gap-2">
                    <Phone size={17} className="text-rose-500" />
                    {request.contactNumber}
                  </p>
                </div>

                {request.message && (
                  <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                    {request.message}
                  </p>
                )}

                <div className="mt-5 border-t border-slate-100 pt-4">
                  <span className="rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-700">
                    {request.status}
                  </span>

                  <button
                    onClick={() => handleDonate(request._id)}
                    disabled={
                      donatingId === request._id ||
                      request.status !== "pending"
                    }
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-3 font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {donatingId === request._id ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Accepting Request...
                      </>
                    ) : request.status !== "pending" ? (
                      "Request Already Accepted"
                    ) : (
                      "Donate Now ❤️"
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
