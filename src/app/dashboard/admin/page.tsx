
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  ShieldCheck,
  Loader2,
  ArrowLeft,
} from "lucide-react";

interface User {
  _id: string;
  name: string;
  email: string;
  bloodGroup: string;
  district: string;
  role: string;
  status: string;
  createdAt: string;
}

export default function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        // Better Auth session check
        const sessionResponse = await fetch(
          "http://localhost:5000/api/auth/get-session",
          {
            credentials: "include",
          }
        );

        if (!sessionResponse.ok) {
          window.location.href = "/login";
          return;
        }

        const session = await sessionResponse.json();

        if (!session?.user) {
          window.location.href = "/login";
          return;
        }

        // Fetch admin users with session cookie
        const response = await fetch(
          "http://localhost:5000/api/admin/users",
          {
            credentials: "include",
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Admin access required"
          );
        }

        setUsers(Array.isArray(data) ? data : data.users || []);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const updateUser = async (
    id: string,
    field: "role" | "status",
    value: string
  ) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/admin/users/${id}`,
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

      if (!response.ok) {
        throw new Error(data.message || "Update failed");
      }

      setUsers((previous) =>
        previous.map((user) =>
          user._id === id
            ? { ...user, [field]: value }
            : user
        )
      );
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Failed to update user"
      );
    }
  };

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

        <div className="mb-8 flex items-center gap-4">
          <div className="rounded-xl bg-rose-100 p-4">
            <ShieldCheck
              size={30}
              className="text-rose-600"
            />
          </div>

          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Admin Dashboard
            </h1>

            <p className="text-gray-500">
              Manage BloodBridge users and roles
            </p>
          </div>
        </div>

        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <Users className="text-rose-600" size={28} />

            <div>
              <p className="text-sm text-gray-500">
                Total Registered Users
              </p>

              <p className="text-3xl font-bold">
                {users.length}
              </p>
            </div>
          </div>
        </div>

        {loading && (
          <div className="flex justify-center py-16">
            <Loader2
              size={35}
              className="animate-spin text-rose-600"
            />
          </div>
        )}

        {error && !loading && (
          <div className="rounded-xl bg-red-50 p-5 text-red-600">
            {error}
          </div>
        )}

        {!loading && !error && (
          <div className="overflow-x-auto rounded-2xl bg-white shadow-sm">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-rose-50 text-sm text-gray-600">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Blood Group</th>
                  <th className="p-4">District</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr
                    key={user._id}
                    className="border-t border-gray-100"
                  >
                    <td className="p-4">
                      <p className="font-semibold text-gray-900">
                        {user.name}
                      </p>

                      <p className="text-sm text-gray-500">
                        {user.email}
                      </p>
                    </td>

                    <td className="p-4 font-semibold text-rose-600">
                      {user.bloodGroup}
                    </td>

                    <td className="p-4 text-gray-600">
                      {user.district}
                    </td>

                    <td className="p-4">
                      <select
                        value={user.role}
                        onChange={(e) =>
                          updateUser(
                            user._id,
                            "role",
                            e.target.value
                          )
                        }
                        className="rounded-lg border border-gray-200 p-2"
                      >
                        <option value="donor">Donor</option>
                        <option value="volunteer">Volunteer</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>

                    <td className="p-4">
                      <select
                        value={user.status}
                        onChange={(e) =>
                          updateUser(
                            user._id,
                            "status",
                            e.target.value
                          )
                        }
                        className="rounded-lg border border-gray-200 p-2"
                      >
                        <option value="active">Active</option>
                        <option value="blocked">Blocked</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <Link
              href="/dashboard/admin/requests"
              className="mt-6 inline-flex rounded-lg bg-rose-600 px-5 py-3 font-medium text-white hover:bg-rose-700"
            >
              Manage Donation Requests
            </Link>

            {users.length === 0 && (
              <p className="p-10 text-center text-gray-500">
                No registered users found.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
