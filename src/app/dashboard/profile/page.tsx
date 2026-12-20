
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface ProfileForm {
  name: string;
  bloodGroup: string;
  district: string;
  upazila: string;
}

export default function ProfilePage() {
  const router = useRouter();

  const [form, setForm] = useState<ProfileForm>({
    name: "",
    bloodGroup: "",
    district: "",
    upazila: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // ================= LOAD PROFILE =================

  useEffect(() => {
    const loadProfile = async () => {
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

        // Fetch user profile using Better Auth cookie
        const response = await fetch(
          `${API_URL}/api/profile`,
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
            data.message || "Profile load failed"
          );
        }

        setForm({
          name: data.name || "",
          bloodGroup: data.bloodGroup || "",
          district: data.district || "",
          upazila: data.upazila || "",
        });
      } catch (error) {
        console.error("Profile Load Error:", error);

        toast.error(
          error instanceof Error
            ? error.message
            : "Profile load failed"
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [router]);

  // ================= HANDLE CHANGE =================

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  };

  // ================= UPDATE PROFILE =================

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setSaving(true);

    try {
      const response = await fetch(
        `${API_URL}/api/profile`,
        {
          method: "PATCH",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        toast.error("Please login first.");
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data.message || "Profile update failed"
        );
      }

      // Update local user profile data if stored
      try {
        const storedUser = JSON.parse(
          localStorage.getItem("user") || "{}"
        );

        localStorage.setItem(
          "user",
          JSON.stringify({
            ...storedUser,
            ...form,
          })
        );
      } catch {
        console.warn("Could not update local user data");
      }

      toast.success("Profile updated successfully!");

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      console.error("Profile Update Error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      setSaving(false);
    }
  };

  // ================= LOADING =================

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-rose-50">
        <p className="text-gray-600">Loading profile...</p>
      </div>
    );
  }

  // ================= UI =================

  return (
    <div className="min-h-screen bg-rose-50 px-4 py-12">
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="mb-2 text-3xl font-bold text-rose-600">
          Edit Profile
        </h1>

        <p className="mb-8 text-gray-500">
          Update your personal and donor information.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* FULL NAME */}

          <div>
            <label className="mb-2 block font-medium">
              Full Name
            </label>

            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3 outline-none focus:border-rose-500"
            />
          </div>

          {/* BLOOD GROUP */}

          <div>
            <label className="mb-2 block font-medium">
              Blood Group
            </label>

            <select
              name="bloodGroup"
              value={form.bloodGroup}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3 outline-none focus:border-rose-500"
            >
              <option value="">Select Blood Group</option>

              {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                (group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                )
              )}
            </select>
          </div>

          {/* DISTRICT */}

          <div>
            <label className="mb-2 block font-medium">
              District
            </label>

            <input
              name="district"
              value={form.district}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3 outline-none focus:border-rose-500"
            />
          </div>

          {/* UPAZILA */}

          <div>
            <label className="mb-2 block font-medium">
              Upazila
            </label>

            <input
              name="upazila"
              value={form.upazila}
              onChange={handleChange}
              required
              className="w-full rounded-lg border p-3 outline-none focus:border-rose-500"
            />
          </div>

          {/* SUBMIT */}

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-lg bg-rose-600 py-3 font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving..." : "Update Profile"}
          </button>

          {/* BACK */}

          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="w-full rounded-lg border py-3 font-semibold hover:bg-gray-50"
          >
            Back to Dashboard
          </button>
        </form>
      </div>
    </div>
  );
}
