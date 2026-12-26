
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Droplets,
  Loader2,
  MapPin,
  CalendarDays,
  Hospital,
  Users,
  HandCoins,
  RefreshCw,
} from "lucide-react";

interface DonationRequest {
  _id: string;
  recipientName: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospital: string;
  donationDate: string;
  donationTime: string;
  requesterEmail: string;
  status: string;
}

interface VolunteerStats {
  totalUsers: number;
  totalRequests: number;
  totalFunding: number;
  totalTransactions: number;
}

const INITIAL_STATS: VolunteerStats = {
  totalUsers: 0,
  totalRequests: 0,
  totalFunding: 0,
  totalTransactions: 0,
};

export default function VolunteerDashboard() {
  const router = useRouter();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [stats, setStats] = useState<VolunteerStats>(INITIAL_STATS);

  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState("");
  const [statsError, setStatsError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  // ================= FETCH VOLUNTEER DASHBOARD =================

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setStatsLoading(true);
    setError("");
    setStatsError("");

    try {
      // Check Better Auth session
      const sessionResponse = await fetch(
        "/api/auth/get-session",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const sessionData = await sessionResponse.json();

      if (!sessionResponse.ok || !sessionData?.user) {
        router.replace("/login");
        return;
      }

      // Fetch profile and verify role
      const profileResponse = await fetch(
        "/api/profile",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (profileResponse.status === 401) {
        router.replace("/login");
        return;
      }

      if (!profileResponse.ok) {
        const profileData = await profileResponse.json();
        throw new Error(
          profileData.message || "Failed to verify user role."
        );
      }

      const profileData = await profileResponse.json();

      const role =
        profileData.role || sessionData.user.role;

      if (role === "donor") {
        router.replace("/dashboard");
        return;
      }

      // Fetch requests and statistics
      const [requestsResponse, statsResponse] =
        await Promise.all([
          fetch("/api/volunteer/requests", {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }),

          fetch("/api/volunteer/stats", {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }),
        ]);

      // Request response
      const requestsData = await requestsResponse.json();

      if (requestsResponse.status === 401) {
        router.replace("/login");
        return;
      }

      if (!requestsResponse.ok) {
        throw new Error(
          requestsData.message ||
            "Failed to fetch donation requests."
        );
      }

      setRequests(
        Array.isArray(requestsData) ? requestsData : []
      );

      // Stats response
      const statsData = await statsResponse.json();

      if (statsResponse.status === 401) {
        router.replace("/login");
        return;
      }

      if (!statsResponse.ok) {
        setStatsError(
          statsData.message ||
            "Failed to load dashboard statistics."
        );
      } else {
        setStats({
          totalUsers: statsData.totalUsers || 0,
          totalRequests: statsData.totalRequests || 0,
          totalFunding: statsData.totalFunding || 0,
          totalTransactions:
            statsData.totalTransactions || 0,
        });
      }
    } catch (error) {
      console.error(
        "Fetch Volunteer Dashboard Error:",
        error
      );

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
      setStatsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // ================= UPDATE REQUEST STATUS =================

  const updateStatus = async (
    id: string,
    status: string
  ) => {
    try {
      setUpdatingId(id);

      const response = await fetch(
        `/api/volunteer/requests/${id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Status update failed."
        );
      }

      setRequests((previous) =>
        previous.map((request) =>
          request._id === id
            ? { ...request, status }
            : request
        )
      );

      alert("Request status updated successfully!");
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Failed to update status."
      );
    } finally {
      setUpdatingId("");
    }
  };

  // ================= UI =================

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">

        {/* BACK TO DASHBOARD */}

        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-rose-600"
        >
          <ArrowLeft size={18} />
          Dashboard
        </Link>

        {/* HEADER */}

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Volunteer Dashboard
            </h1>

            <p className="mt-2 text-gray-500">
              Monitor blood donation requests and update their status.
            </p>
          </div>

          <button
            onClick={fetchRequests}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Dashboard
          </button>
        </div>

        {/* STATISTICS CARDS */}

        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

          {/* TOTAL USERS */}

          <div className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Registered Users
                </p>

                <p className="mt-3 text-3xl font-bold text-gray-900">
                  {statsLoading ? (
                    <Loader2
                      size={25}
                      className="animate-spin text-rose-600"
                    />
                  ) : (
                    stats.totalUsers.toLocaleString("en-BD")
                  )}
                </p>
              </div>

              <div className="rounded-xl bg-blue-100 p-4">
                <Users
                  size={28}
                  className="text-blue-600"
                />
              </div>
            </div>
          </div>

          {/* TOTAL FUNDING */}

          <div className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Successful Funding
                </p>

                <p className="mt-3 text-3xl font-bold text-gray-900">
                  {statsLoading ? (
                    <Loader2
                      size={25}
                      className="animate-spin text-rose-600"
                    />
                  ) : (
                    `৳${stats.totalFunding.toLocaleString("en-BD")}`
                  )}
                </p>

                <p className="mt-2 text-xs text-gray-400">
                  {stats.totalTransactions.toLocaleString("en-BD")} successful transactions
                </p>
              </div>

              <div className="rounded-xl bg-green-100 p-4">
                <HandCoins
                  size={28}
                  className="text-green-600"
                />
              </div>
            </div>
          </div>

          {/* TOTAL REQUESTS */}

          <div className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Blood Donation Requests
                </p>

                <p className="mt-3 text-3xl font-bold text-gray-900">
                  {statsLoading ? (
                    <Loader2
                      size={25}
                      className="animate-spin text-rose-600"
                    />
                  ) : (
                    stats.totalRequests.toLocaleString("en-BD")
                  )}
                </p>
              </div>

              <div className="rounded-xl bg-rose-100 p-4">
                <Droplets
                  size={28}
                  className="text-rose-600"
                />
              </div>
            </div>
          </div>

        </div>

        {/* STATS ERROR */}

        {statsError && (
          <div className="mb-6 rounded-xl bg-yellow-50 p-4 text-sm text-yellow-700">
            Statistics could not be loaded: {statsError}
          </div>
        )}

        {/* REQUESTS HEADER */}

        <div className="mb-6">
          <h2 className="text-2xl font-bold text-gray-900">
            Blood Donation Requests
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            Manage requests and update donation status.
          </p>
        </div>

        {/* LOADING */}

        {loading && (
          <div className="flex justify-center py-16">
            <Loader2
              size={35}
              className="animate-spin text-rose-600"
            />

            <span className="ml-3 text-gray-500">
              Loading requests...
            </span>
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="rounded-xl bg-red-50 p-5 text-red-600">
            <p>{error}</p>

            <button
              onClick={fetchRequests}
              className="mt-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* EMPTY STATE */}

        {!loading && !error && requests.length === 0 && (
          <div className="rounded-2xl bg-white p-12 text-center text-gray-500 shadow-sm">
            No donation requests found.
          </div>
        )}

        {/* REQUEST CARDS */}

        {!loading && !error && requests.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2">
            {requests.map((request) => (
              <div
                key={request._id}
                className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-5 flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">
                      {request.recipientName}
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      {request.requesterEmail}
                    </p>
                  </div>

                  <span className="rounded-full bg-rose-100 px-3 py-1 font-bold text-rose-600">
                    {request.bloodGroup}
                  </span>
                </div>

                <div className="space-y-3 text-sm text-gray-600">
                  <p className="flex items-center gap-2">
                    <Hospital
                      size={18}
                      className="text-rose-500"
                    />
                    {request.hospital}
                  </p>

                  <p className="flex items-center gap-2">
                    <MapPin
                      size={18}
                      className="text-rose-500"
                    />
                    {request.upazila}, {request.district}
                  </p>

                  <p className="flex items-center gap-2">
                    <CalendarDays
                      size={18}
                      className="text-rose-500"
                    />
                    {request.donationDate} at {request.donationTime}
                  </p>
                </div>

                <div className="mt-6 border-t pt-4">
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Update Request Status
                  </label>

                  <select
                    value={request.status}
                    disabled={updatingId === request._id}
                    onChange={(e) =>
                      updateStatus(
                        request._id,
                        e.target.value
                      )
                    }
                    className="w-full rounded-lg border border-gray-200 p-3 text-sm disabled:opacity-50"
                  >
                    <option value="pending">
                      Pending
                    </option>

                    <option value="inprogress">
                      In Progress
                    </option>

                    <option value="completed">
                      Completed
                    </option>

                    <option value="cancelled">
                      Cancelled
                    </option>
                  </select>

                  {updatingId === request._id && (
                    <p className="mt-2 text-sm text-gray-400">
                      Updating status...
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
