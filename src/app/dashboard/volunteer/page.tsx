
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

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function VolunteerDashboard() {
  const router = useRouter();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  // ================= FETCH VOLUNTEER REQUESTS =================

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError("");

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
        router.replace("/login");
        return;
      }

      // Fetch profile to verify role
      const profileResponse = await fetch(
        `${API_URL}/api/profile`,
        {
          method: "GET",
          credentials: "include",
        }
      );

      if (profileResponse.ok) {
        const profileData = await profileResponse.json();
        const role = profileData.role || sessionData.user.role;
        if (role === "donor") {
          router.replace("/dashboard");
          return;
        }
      }

      // Fetch requests using Better Auth session
      const response = await fetch(
        `${API_URL}/api/volunteer/requests`,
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
        throw new Error(
          data.message || "Failed to fetch requests"
        );
      }

      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch Volunteer Requests Error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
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
        `${API_URL}/api/volunteer/requests/${id}`,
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

      if (!response.ok) {
        throw new Error(
          data.message || "Status update failed"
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
          : "Failed to update status"
      );
    } finally {
      setUpdatingId("");
    }
  };

  // ================= UI =================

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-rose-600"
        >
          <ArrowLeft size={18} />
          Dashboard
        </Link>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Volunteer Dashboard
          </h1>

          <p className="mt-2 text-gray-500">
            Monitor blood donation requests and update their status.
          </p>
        </div>

        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Droplets className="text-rose-600" size={28} />

            <div>
              <p className="text-sm text-gray-500">
                Total Requests
              </p>

              <p className="text-3xl font-bold">
                {requests.length}
              </p>
            </div>
          </div>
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
                className="rounded-2xl bg-white p-6 shadow-sm"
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
                    <Hospital size={18} className="text-rose-500" />
                    {request.hospital}
                  </p>

                  <p className="flex items-center gap-2">
                    <MapPin size={18} className="text-rose-500" />
                    {request.upazila}, {request.district}
                  </p>

                  <p className="flex items-center gap-2">
                    <CalendarDays size={18} className="text-rose-500" />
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
                      updateStatus(request._id, e.target.value)
                    }
                    className="w-full rounded-lg border border-gray-200 p-3 text-sm disabled:opacity-50"
                  >
                    <option value="pending">Pending</option>
                    <option value="inprogress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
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
