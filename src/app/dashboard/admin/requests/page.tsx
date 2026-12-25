
"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Droplets,
  Loader2,
  MapPin,
  CalendarDays,
  Hospital,
  Trash2,
  Pencil,
  X,
  Save,
} from "lucide-react";
import { useRouter } from "next/navigation";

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

interface EditForm {
  recipientName: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospital: string;
  donationDate: string;
  donationTime: string;
  status: string;
}

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const initialForm: EditForm = {
  recipientName: "",
  bloodGroup: "A+",
  district: "",
  upazila: "",
  hospital: "",
  donationDate: "",
  donationTime: "",
  status: "pending",
};

export default function AdminRequestsPage() {
  const router = useRouter();

  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState("");
  const [deletingId, setDeletingId] = useState("");
  const [editingRequest, setEditingRequest] =
    useState<DonationRequest | null>(null);
  const [editForm, setEditForm] = useState<EditForm>(initialForm);
  const [savingEdit, setSavingEdit] = useState(false);

  // ================= FETCH ADMIN REQUESTS =================

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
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

      const response = await fetch(
        `${API_URL}/api/admin/requests`,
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
          data.message || "Failed to fetch donation requests"
        );
      }

      setRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch Admin Requests Error:", error);

      setError(
        error instanceof Error
          ? error.message
          : "Server connection failed"
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // ================= OPEN EDIT MODAL =================

  const openEditModal = (request: DonationRequest) => {
    setEditingRequest(request);

    setEditForm({
      recipientName: request.recipientName || "",
      bloodGroup: request.bloodGroup || "A+",
      district: request.district || "",
      upazila: request.upazila || "",
      hospital: request.hospital || "",
      donationDate: request.donationDate || "",
      donationTime: request.donationTime || "",
      status: request.status || "pending",
    });
  };

  // ================= SAVE EDIT REQUEST =================

  const saveEditRequest = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!editingRequest) return;

    try {
      setSavingEdit(true);

      const response = await fetch(
        `${API_URL}/api/admin/requests/${editingRequest._id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(editForm),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update donation request"
        );
      }

      setRequests((previous) =>
        previous.map((request) =>
          request._id === editingRequest._id
            ? {
                ...request,
                ...editForm,
              }
            : request
        )
      );

      setEditingRequest(null);
      alert("Donation request updated successfully!");
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Failed to update request"
      );
    } finally {
      setSavingEdit(false);
    }
  };

  // ================= UPDATE REQUEST STATUS =================

  const updateStatus = async (
    id: string,
    status: string
  ) => {
    try {
      setUpdatingId(id);

      const response = await fetch(
        `${API_URL}/api/admin/requests/${id}`,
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
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Failed to update request status"
      );

      fetchRequests();
    } finally {
      setUpdatingId("");
    }
  };

  // ================= DELETE REQUEST =================

  const deleteRequest = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this donation request?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      const response = await fetch(
        `${API_URL}/api/admin/requests/${id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to delete request"
        );
      }

      setRequests((previous) =>
        previous.filter((request) => request._id !== id)
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Failed to delete request"
      );
    } finally {
      setDeletingId("");
    }
  };

  // ================= FILTER REQUESTS =================

  const filteredRequests =
    filter === "all"
      ? requests
      : requests.filter(
          (request) => request.status === filter
        );

  // ================= UI =================

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-7xl">

        <Link
          href="/dashboard/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-rose-600"
        >
          <ArrowLeft size={18} />
          Admin Dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Donation Requests
            </h1>

            <p className="mt-2 text-gray-500">
              Manage all blood donation requests
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-sm">
            <Droplets className="text-rose-600" size={28} />

            <div>
              <p className="text-sm text-gray-500">
                Total Requests
              </p>

              <p className="text-2xl font-bold text-gray-900">
                {requests.length}
              </p>
            </div>
          </div>
        </div>

        {/* FILTER BUTTONS */}

        <div className="mb-6 flex flex-wrap gap-2">
          {[
            "all",
            "pending",
            "inprogress",
            "completed",
            "cancelled",
          ].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition ${
                filter === status
                  ? "bg-rose-600 text-white"
                  : "bg-white text-gray-600 hover:bg-rose-50"
              }`}
            >
              {status === "all"
                ? "All Requests"
                : status === "inprogress"
                ? "In Progress"
                : status}
            </button>
          ))}
        </div>

        {/* LOADING */}

        {loading && (
          <div className="flex justify-center py-16">
            <Loader2
              className="animate-spin text-rose-600"
              size={35}
            />

            <span className="ml-3 text-gray-500">
              Loading donation requests...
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

        {!loading &&
          !error &&
          filteredRequests.length === 0 && (
            <div className="rounded-2xl bg-white p-12 text-center text-gray-500 shadow-sm">
              <Droplets
                size={40}
                className="mx-auto mb-4 text-rose-300"
              />

              <h2 className="text-xl font-semibold text-gray-800">
                No Donation Requests Found
              </h2>

              <p className="mt-2">
                There are no requests in this category.
              </p>
            </div>
          )}

        {/* REQUEST CARDS */}

        {!loading && !error && filteredRequests.length > 0 && (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredRequests.map((request) => (
              <div
                key={request._id}
                className="rounded-2xl bg-white p-6 shadow-sm transition hover:shadow-md"
              >
                <div className="mb-5 flex items-start justify-between gap-4">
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

                <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-t border-gray-100 pt-4">

                  {/* STATUS */}

                  <div>
                    <label className="mb-1 block text-xs text-gray-500">
                      Update Status
                    </label>

                    <select
                      value={request.status}
                      disabled={updatingId === request._id}
                      onChange={(e) =>
                        updateStatus(request._id, e.target.value)
                      }
                      className="rounded-lg border border-gray-200 p-2 text-sm disabled:opacity-50"
                    >
                      <option value="pending">Pending</option>
                      <option value="inprogress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>

                    {updatingId === request._id && (
                      <p className="mt-1 text-xs text-gray-400">
                        Updating...
                      </p>
                    )}
                  </div>

                  {/* ACTION BUTTONS */}

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => openEditModal(request)}
                      className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100"
                    >
                      <Pencil size={16} />
                      Edit
                    </button>

                    <button
                      disabled={deletingId === request._id}
                      onClick={() => deleteRequest(request._id)}
                      className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100 disabled:opacity-50"
                    >
                      {deletingId === request._id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}

                      {deletingId === request._id
                        ? "Deleting..."
                        : "Delete"}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ================= EDIT MODAL ================= */}

        {editingRequest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
            <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-xl">

              <div className="flex items-center justify-between border-b p-5">
                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    Edit Donation Request
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Update donation request information
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingRequest(null)}
                  disabled={savingEdit}
                  className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                >
                  <X size={22} />
                </button>
              </div>

              <form
                onSubmit={saveEditRequest}
                className="space-y-4 p-5"
              >
                <div className="grid gap-4 sm:grid-cols-2">

                  {/* RECIPIENT NAME */}

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Recipient Name
                    </label>

                    <input
                      type="text"
                      required
                      value={editForm.recipientName}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          recipientName: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* BLOOD GROUP */}

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Blood Group
                    </label>

                    <select
                      required
                      value={editForm.bloodGroup}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          bloodGroup: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-rose-500"
                    >
                      {[
                        "A+",
                        "A-",
                        "B+",
                        "B-",
                        "AB+",
                        "AB-",
                        "O+",
                        "O-",
                      ].map((group) => (
                        <option key={group} value={group}>
                          {group}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* DISTRICT */}

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      District
                    </label>

                    <input
                      type="text"
                      required
                      value={editForm.district}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          district: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* UPAZILA */}

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Upazila
                    </label>

                    <input
                      type="text"
                      required
                      value={editForm.upazila}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          upazila: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* HOSPITAL */}

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Hospital
                    </label>

                    <input
                      type="text"
                      required
                      value={editForm.hospital}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          hospital: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* DATE */}

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Donation Date
                    </label>

                    <input
                      type="date"
                      required
                      value={editForm.donationDate}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          donationDate: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* TIME */}

                  <div>
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Donation Time
                    </label>

                    <input
                      type="time"
                      required
                      value={editForm.donationTime}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          donationTime: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-rose-500"
                    />
                  </div>

                  {/* STATUS */}

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-sm font-medium text-gray-700">
                      Request Status
                    </label>

                    <select
                      required
                      value={editForm.status}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          status: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-rose-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="inprogress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>

                {/* MODAL ACTIONS */}

                <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    disabled={savingEdit}
                    onClick={() => setEditingRequest(null)}
                    className="rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={savingEdit}
                    className="flex items-center justify-center gap-2 rounded-lg bg-rose-600 px-5 py-2.5 font-medium text-white hover:bg-rose-700 disabled:opacity-50"
                  >
                    {savingEdit ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <Save size={18} />
                    )}

                    {savingEdit ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
