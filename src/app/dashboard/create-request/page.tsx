
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Heart, Loader2 } from "lucide-react";

export default function CreateRequestPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [today, setToday] = useState("");

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  // Set today's date using local timezone
  useEffect(() => {
    const date = new Date();
    const localDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0"),
    ].join("-");

    setToday(localDate);
  }, []);

  // Check Better Auth session
  useEffect(() => {
    let cancelled = false;

    async function checkSession() {
      try {
        const response = await fetch(
          `${API_URL}/api/auth/get-session`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (!response.ok) {
          if (!cancelled) {
            router.replace("/login");
          }
          return;
        }

        const sessionData = await response.json();

        if (!sessionData?.user) {
          if (!cancelled) {
            router.replace("/login");
          }
        }
      } catch (err) {
        console.error("Session check error:", err);

        if (!cancelled) {
          setError(
            "Unable to verify login session. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setCheckingSession(false);
        }
      }
    }

    checkSession();

    return () => {
      cancelled = true;
    };
  }, [API_URL, router]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (loading) return;

    setError("");
    setSuccess("");
    setLoading(true);

    const form = e.currentTarget;
    const formData = new FormData(form);

    const requestData = {
      recipientName: formData.get("recipientName"),
      bloodGroup: formData.get("bloodGroup"),
      district: formData.get("district"),
      upazila: formData.get("upazila"),
      hospital: formData.get("hospital"),
      address: formData.get("address"),
      donationDate: formData.get("donationDate"),
      donationTime: formData.get("donationTime"),
      contactNumber: formData.get("contactNumber"),
      message: formData.get("message"),
    };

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

      // Create blood donation request
      const response = await fetch(`${API_URL}/api/requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(requestData),
      });

      let data;

      try {
        data = await response.json();
      } catch {
        data = {};
      }

      if (response.status === 401) {
        setError("Your session has expired. Please login again.");
        router.replace("/login");
        return;
      }

      if (!response.ok) {
        setError(
          data?.message ||
            "Blood request creation failed. Please try again."
        );
        return;
      }

      // Success message
      setSuccess(
        data?.message ||
          "Blood donation request created successfully!"
      );

      // Clear form after successful submission
      form.reset();

      // Navigate to My Donation Requests page
      setTimeout(() => {
        router.push("/dashboard/my-donation-requests");
      }, 1000);
    } catch (err) {
      console.error("Create request error:", err);

      setError(
        "Server connection failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-rose-500 focus:ring-4 focus:ring-rose-100";

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-rose-50/60">
        <div className="flex items-center gap-3 text-rose-600">
          <Loader2 size={24} className="animate-spin" />
          <p className="font-semibold">
            Checking login session...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-rose-50/60 px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-3xl bg-white p-6 shadow-xl sm:p-10">
        <Link
          href="/dashboard"
          className="flex items-center gap-2 text-sm font-semibold text-rose-600"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="mt-8 flex items-center gap-3">
          <div className="rounded-xl bg-rose-100 p-3 text-rose-600">
            <Heart size={28} />
          </div>

          <div>
            <h1 className="text-3xl font-extrabold text-slate-800">
              Create Blood Request
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Fill in the details to request blood donation.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Patient Name *
              </label>

              <input
                name="recipientName"
                required
                placeholder="Patient full name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Blood Group *
              </label>

              <select
                name="bloodGroup"
                required
                className={inputClass}
                defaultValue=""
              >
                <option value="" disabled>
                  Select blood group
                </option>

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

            <div>
              <label className="mb-2 block text-sm font-semibold">
                District *
              </label>

              <input
                name="district"
                required
                placeholder="District"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Upazila *
              </label>

              <input
                name="upazila"
                required
                placeholder="Upazila"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Hospital / Clinic *
              </label>

              <input
                name="hospital"
                required
                placeholder="Hospital name"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Contact Number *
              </label>

              <input
                name="contactNumber"
                type="tel"
                required
                placeholder="01XXXXXXXXX"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Donation Date *
              </label>

              <input
                name="donationDate"
                type="date"
                required
                min={today}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Donation Time *
              </label>

              <input
                name="donationTime"
                type="time"
                required
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Full Address *
            </label>

            <input
              name="address"
              required
              placeholder="Hospital address / area"
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Additional Information
            </label>

            <textarea
              name="message"
              rows={4}
              placeholder="Units required, patient condition or other information..."
              className={inputClass}
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-xl bg-green-50 p-4 text-sm font-semibold text-green-700">
              {success}
              <br />
              Redirecting to My Donation Requests...
            </p>
          )}

          <button
            type="submit"
            disabled={loading || checkingSession}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 py-4 font-bold text-white transition hover:bg-rose-700 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Heart size={18} />
                Submit Blood Request
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
