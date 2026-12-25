
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  ShieldCheck,
  Loader2,
  ArrowLeft,
  Droplet,
  Wallet,
  Search,
  RefreshCw,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface User {
  _id: string;
  name?: string;
  email?: string;
  image?: string;
  avatar?: string;
  bloodGroup?: string;
  district?: string;
  role: string;
  status: string;
  createdAt?: string;
}

interface FundingResponse {
  success?: boolean;
  totalAmount?: number;
  totalTransactions?: number;
  message?: string;
}

type UserFilter = "all" | "active" | "blocked";

export default function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [totalRequests, setTotalRequests] = useState(0);
  const [totalFunding, setTotalFunding] = useState(0);
  const [totalTransactions, setTotalTransactions] = useState(0);

  const [filter, setFilter] = useState<UserFilter>("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [updatingUser, setUpdatingUser] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  const fetchDashboard = async () => {
    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      setLoading(true);
      setError("");

      // Verify login session
      const sessionResponse = await fetch(
        `${API_URL}/api/auth/get-session`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!sessionResponse.ok) {
        window.location.replace("/login");
        return;
      }

      const session = await sessionResponse.json();

      if (!session?.user) {
        window.location.replace("/login");
        return;
      }

      // Fetch all users
      const usersResponse = await fetch(
        `${API_URL}/api/admin/users`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      if (usersResponse.status === 401) {
        window.location.replace("/login");
        return;
      }

      if (usersResponse.status === 403) {
        setIsAdmin(false);
        setError("Admin access required");
        return;
      }

      const usersData = await usersResponse.json();

      if (!usersResponse.ok) {
        throw new Error(
          usersData.message || "Failed to fetch users."
        );
      }

      const userList: User[] = Array.isArray(usersData)
        ? usersData
        : usersData.users || [];

      setUsers(userList);
      setIsAdmin(true);

      // Fetch all donation requests
      const requestsResponse = await fetch(
        `${API_URL}/api/admin/requests`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      if (requestsResponse.ok) {
        const requestsData = await requestsResponse.json();

        setTotalRequests(
          Array.isArray(requestsData)
            ? requestsData.length
            : requestsData.requests?.length || 0
        );
      }

      // Fetch successful funding total
      const fundingResponse = await fetch(
        `${API_URL}/api/funding/total`,
        {
          credentials: "include",
          cache: "no-store",
        }
      );

      if (fundingResponse.ok) {
        const fundingData: FundingResponse =
          await fundingResponse.json();

        setTotalFunding(fundingData.totalAmount || 0);
        setTotalTransactions(
          fundingData.totalTransactions || 0
        );
      }
    } catch (err) {
      console.error("Admin Dashboard Error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const updateUser = async (
    id: string,
    field: "role" | "status",
    value: string
  ) => {
    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      setUpdatingUser(id);

      const response = await fetch(
        `${API_URL}/api/admin/users/${id}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            [field]: value,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        window.location.replace("/login");
        return;
      }

      if (response.status === 403) {
        setIsAdmin(false);
        setError("Admin access required");
        setUsers([]);
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Failed to update user."
        );
      }

      setUsers((previous) =>
        previous.map((user) =>
          user._id === id
            ? { ...user, [field]: value }
            : user
        )
      );

      alert("User updated successfully.");
    } catch (err) {
      alert(
        err instanceof Error
          ? err.message
          : "Failed to update user."
      );
    } finally {
      setUpdatingUser(null);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesFilter =
      filter === "all" || user.status === filter;

    const searchText = search.toLowerCase();

    const matchesSearch =
      (user.name || "").toLowerCase().includes(searchText) ||
      (user.email || "").toLowerCase().includes(searchText) ||
      (user.district || "").toLowerCase().includes(searchText) ||
      (user.bloodGroup || "").toLowerCase().includes(searchText);

    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Back Button */}
        <Link
          href="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-rose-600"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-rose-100 p-4">
              <ShieldCheck
                size={30}
                className="text-rose-600"
              />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                Admin Dashboard
              </h1>

              <p className="text-sm text-gray-500">
                Manage BloodBridge users and donation activities
              </p>
            </div>
          </div>

          <button
            onClick={fetchDashboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Dashboard
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-16">
            <Loader2
              size={35}
              className="animate-spin text-rose-600"
            />
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <div className="rounded-xl bg-red-50 p-6 text-center">
            <ShieldCheck
              size={35}
              className="mx-auto mb-3 text-red-500"
            />

            <h2 className="text-lg font-bold text-red-600">
              {error === "Admin access required"
                ? "Admin access required"
                : "Unable to load Admin Dashboard"}
            </h2>

            <p className="mt-2 text-sm text-red-500">
              {error}
            </p>

            <Link
              href="/dashboard"
              className="mt-5 inline-flex rounded-lg bg-rose-600 px-5 py-3 font-semibold text-white hover:bg-rose-700"
            >
              Back to Dashboard
            </Link>
          </div>
        )}

        {/* Dashboard Content */}
        {!loading && !error && isAdmin && (
          <>
            {/* Statistics Cards */}
            <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {/* Users */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Total Registered Users
                    </p>

                    <p className="mt-2 text-3xl font-bold text-gray-900">
                      {users.length}
                    </p>
                  </div>

                  <div className="rounded-xl bg-rose-100 p-4">
                    <Users
                      size={28}
                      className="text-rose-600"
                    />
                  </div>
                </div>
              </div>

              {/* Funding */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Total Successful Funding
                    </p>

                    <p className="mt-2 text-3xl font-bold text-gray-900">
                      ৳{totalFunding.toLocaleString("en-BD")}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      {totalTransactions} successful transactions
                    </p>
                  </div>

                  <div className="rounded-xl bg-green-100 p-4">
                    <Wallet
                      size={28}
                      className="text-green-600"
                    />
                  </div>
                </div>
              </div>

              {/* Donation Requests */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-500">
                      Total Blood Donation Requests
                    </p>

                    <p className="mt-2 text-3xl font-bold text-gray-900">
                      {totalRequests}
                    </p>
                  </div>

                  <div className="rounded-xl bg-blue-100 p-4">
                    <Droplet
                      size={28}
                      className="text-blue-600"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* User Management */}
            <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Manage Users
                </h2>

                <p className="text-sm text-gray-500">
                  {filteredUsers.length} users found
                </p>
              </div>

              {/* Search */}
              <div className="relative w-full sm:max-w-xs">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email, district..."
                  className="w-full rounded-lg border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-rose-400 focus:ring-2 focus:ring-rose-100"
                />
              </div>
            </div>

            {/* Status Filter */}
            <div className="mb-5 flex flex-wrap gap-2">
              {(
                [
                  ["all", "All Users"],
                  ["active", "Active"],
                  ["blocked", "Blocked"],
                ] as [UserFilter, string][]
              ).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => setFilter(value)}
                  className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                    filter === value
                      ? "bg-rose-600 text-white"
                      : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto rounded-2xl border border-gray-100 bg-white shadow-sm">
              <table className="w-full min-w-[1000px] text-left">
                <thead className="bg-rose-50 text-sm text-gray-600">
                  <tr>
                    <th className="p-4">User</th>
                    <th className="p-4">Blood Group</th>
                    <th className="p-4">District</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Joined</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user._id}
                      className="border-t border-gray-100 hover:bg-gray-50"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              user.avatar ||
                              user.image ||
                              "/default-avatar.png"
                            }
                            alt={user.name || "User avatar"}
                            className="h-11 w-11 rounded-full border border-gray-200 object-cover"
                            onError={(e) => {
                              e.currentTarget.src =
                                "/default-avatar.png";
                            }}
                          />

                          <div>
                            <p className="font-semibold text-gray-900">
                              {user.name || "Unnamed User"}
                            </p>

                            <p className="text-sm text-gray-500">
                              {user.email || "No email"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="p-4 font-semibold text-rose-600">
                        {user.bloodGroup || "Not set"}
                      </td>

                      <td className="p-4 text-gray-600">
                        {user.district || "Not set"}
                      </td>

                      <td className="p-4">
                        <select
                          value={user.role || "donor"}
                          disabled={updatingUser === user._id}
                          onChange={(e) =>
                            updateUser(
                              user._id,
                              "role",
                              e.target.value
                            )
                          }
                          className="rounded-lg border border-gray-200 bg-white p-2 text-sm disabled:opacity-50"
                        >
                          <option value="donor">Donor</option>
                          <option value="volunteer">Volunteer</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>

                      <td className="p-4">
                        <select
                          value={user.status || "active"}
                          disabled={updatingUser === user._id}
                          onChange={(e) =>
                            updateUser(
                              user._id,
                              "status",
                              e.target.value
                            )
                          }
                          className={`rounded-lg border p-2 text-sm disabled:opacity-50 ${
                            user.status === "blocked"
                              ? "border-red-200 bg-red-50 text-red-700"
                              : "border-green-200 bg-green-50 text-green-700"
                          }`}
                        >
                          <option value="active">Active</option>
                          <option value="blocked">Blocked</option>
                        </select>
                      </td>

                      <td className="p-4 text-sm text-gray-500">
                        {user.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredUsers.length === 0 && (
                <p className="p-10 text-center text-gray-500">
                  No users found.
                </p>
              )}
            </div>

            {/* Manage Requests */}
            <Link
              href="/dashboard/admin/requests"
              className="mt-6 inline-flex rounded-lg bg-rose-600 px-5 py-3 font-medium text-white hover:bg-rose-700"
            >
              Manage Donation Requests
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
