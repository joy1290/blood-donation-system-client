
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

type Funding = {
  _id: string;
  userName?: string;
  amount: number;
  currency?: string;
  paymentDate?: string;
  paymentMethod?: string;
};

type PaymentStatus = "success" | "failed" | "cancelled" | null;

type ApiResponse = {
  success?: boolean;
  message?: string;
  fundings?: Funding[];
  gatewayUrl?: string;
};

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ||
  "http://localhost:5000";

const AMOUNT_MIN = 10;
const AMOUNT_MAX = 50000;

async function readJsonResponse(
  response: Response
): Promise<ApiResponse> {
  try {
    return (await response.json()) as ApiResponse;
  } catch {
    return {};
  }
}

export default function FundingPage() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");

  const [fundings, setFundings] = useState<Funding[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);

  const [historyAllowed, setHistoryAllowed] = useState(true);
  const [error, setError] = useState("");
  const [historyMessage, setHistoryMessage] = useState("");

  const [paymentStatus, setPaymentStatus] =
    useState<PaymentStatus>(null);

  // Protect Funding page
  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  // Set authenticated user's name
  useEffect(() => {
    if (session?.user?.name) {
      setName(session.user.name);
    }
  }, [session]);

  // Read payment status from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");

    if (
      status === "success" ||
      status === "failed" ||
      status === "cancelled"
    ) {
      setPaymentStatus(status);
    }
  }, []);

  // Load Funding History
  // Backend permits only Admin and Volunteer
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      setLoading(false);
      return;
    }

    let cancelled = false;

    const loadFundingHistory = async () => {
      setLoading(true);
      setHistoryMessage("");

      try {
        const response = await fetch(`${API_URL}/api/funding`, {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        });

        const data = await readJsonResponse(response);

        if (cancelled) return;

        // Donor or unauthorized user
        if (response.status === 403) {
          setHistoryAllowed(false);
          setFundings([]);
          setHistoryMessage("");
          return;
        }

        if (response.status === 401) {
          router.replace("/login");
          return;
        }

        if (
          response.ok &&
          data.success &&
          Array.isArray(data.fundings)
        ) {
          setHistoryAllowed(true);
          setFundings(data.fundings);
        } else {
          setFundings([]);
          setHistoryMessage(
            data.message || "Funding history is unavailable."
          );
        }
      } catch {
        if (!cancelled) {
          setHistoryMessage("Unable to connect to the server.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadFundingHistory();

    return () => {
      cancelled = true;
    };
  }, [isPending, session, router]);

  // Start SSLCommerz payment
  const handlePayment = async (
    e: FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setError("");

    if (!session) {
      router.replace("/login");
      return;
    }

    const cleanPhone = phone.trim();
    const fundAmount = Number(amount);

    if (
      !Number.isSafeInteger(fundAmount) ||
      fundAmount < AMOUNT_MIN ||
      fundAmount > AMOUNT_MAX
    ) {
      setError(
        `Amount must be between ৳${AMOUNT_MIN} and ৳${AMOUNT_MAX}.`
      );
      return;
    }

    if (!/^01[3-9]\d{8}$/.test(cleanPhone)) {
      setError("Enter a valid Bangladeshi phone number.");
      return;
    }

    try {
      setPaymentLoading(true);

      const response = await fetch(`${API_URL}/api/funding/init`, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          amount: fundAmount,
          phone: cleanPhone,
        }),
      });

      const data = await readJsonResponse(response);

      if (!response.ok || !data.success || !data.gatewayUrl) {
        throw new Error(
          data.message || "Payment initialization failed."
        );
      }

      const gatewayUrl = new URL(data.gatewayUrl);

      if (gatewayUrl.protocol !== "https:") {
        throw new Error("Invalid payment gateway URL.");
      }

      window.location.assign(gatewayUrl.toString());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );

      setPaymentLoading(false);
    }
  };

  // Dismiss payment status
  const dismissPaymentStatus = () => {
    setPaymentStatus(null);

    const url = new URL(window.location.href);
    url.searchParams.delete("status");

    window.history.replaceState({}, "", url.toString());
  };

  // Authentication loading and redirect
  if (isPending || !session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-gray-600">
          {isPending
            ? "Checking authentication..."
            : "Redirecting to login..."}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Page Header */}
        <header>
          <h1 className="text-3xl font-bold text-gray-900">
            BloodBridge Funding
          </h1>

          <p className="mt-2 text-gray-600">
            Support BloodBridge and help connect blood donors
            with people in need.
          </p>
        </header>

        {/* Payment Status */}
        {paymentStatus && (
          <div
            role="status"
            className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${
              paymentStatus === "success"
                ? "border-green-200 bg-green-50 text-green-800"
                : paymentStatus === "failed"
                ? "border-red-200 bg-red-50 text-red-800"
                : "border-yellow-200 bg-yellow-50 text-yellow-800"
            }`}
          >
            <div>
              <h2 className="font-semibold">
                {paymentStatus === "success"
                  ? "Payment Successful"
                  : paymentStatus === "failed"
                  ? "Payment Failed"
                  : "Payment Cancelled"}
              </h2>

              <p className="mt-1 text-sm">
                {paymentStatus === "success"
                  ? "Thank you! Your payment will be verified by the server before being added to successful funding records."
                  : paymentStatus === "failed"
                  ? "Payment was not confirmed. Please try again if needed."
                  : "You cancelled the payment. No successful funding has been confirmed."}
              </p>
            </div>

            <button
              type="button"
              onClick={dismissPaymentStatus}
              className="rounded-md px-2 py-1 text-sm hover:bg-black/5"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        )}

        {/* Funding Form and Information */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Funding Form */}
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              Give Fund
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Enter your funding amount and phone number to
              continue to SSLCommerz.
            </p>

            <form onSubmit={handlePayment} className="mt-6 space-y-5">
              {/* Account Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Account Name
                </label>

                <input
                  id="name"
                  type="text"
                  value={name}
                  readOnly
                  className="w-full cursor-not-allowed rounded-lg border border-gray-300 bg-gray-50 px-4 py-3 text-gray-600 outline-none"
                />

                <p className="mt-1 text-xs text-gray-400">
                  Your account name will be used for the funding record.
                </p>
              </div>

              {/* Amount */}
              <div>
                <label
                  htmlFor="amount"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Amount (BDT)
                </label>

                <input
                  id="amount"
                  type="number"
                  min={AMOUNT_MIN}
                  max={AMOUNT_MAX}
                  step={1}
                  required
                  inputMode="numeric"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>

              {/* Phone */}
              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Phone Number
                </label>

                <input
                  id="phone"
                  type="tel"
                  required
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={11}
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\s/g, ""))
                  }
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>

              {/* Error */}
              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={paymentLoading}
                className="w-full rounded-lg bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paymentLoading
                  ? "Redirecting to payment..."
                  : "Give Fund"}
              </button>
            </form>

            <p className="mt-4 text-xs text-gray-400">
              Use SSLCommerz sandbox credentials during testing.
              Do not make real payments in sandbox mode.
            </p>
          </section>

          {/* Funding Information */}
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              Funding Information
            </h2>

            <p className="mt-3 text-sm leading-7 text-gray-600">
              Your contribution supports the BloodBridge platform
              and its mission to make blood donation connections easier.
            </p>

            <div className="mt-6 rounded-xl border border-red-100 bg-red-50 p-5">
              <p className="font-medium text-red-700">
                Every contribution helps support our mission.
              </p>

              <p className="mt-2 text-sm text-red-600">
                Thank you for helping us make a difference.
              </p>
            </div>
          </section>
        </div>

        {/* Funding History - Admin and Volunteer only */}
        {historyAllowed && (
          <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <div className="border-b border-gray-200 p-5">
              <h2 className="text-xl font-semibold text-gray-900">
                Successful Funding History
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Verified successful funding records.
              </p>
            </div>

            {loading ? (
              <p className="p-8 text-center text-gray-500">
                Loading funding history...
              </p>
            ) : historyMessage ? (
              <p className="p-8 text-center text-gray-500">
                {historyMessage}
              </p>
            ) : fundings.length === 0 ? (
              <p className="p-8 text-center text-gray-500">
                No successful funding records found.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="px-5 py-4 font-semibold">
                        Funder Name
                      </th>

                      <th className="px-5 py-4 font-semibold">
                        Amount
                      </th>

                      <th className="px-5 py-4 font-semibold">
                        Funding Date
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {fundings.map((funding) => (
                      <tr
                        key={funding._id}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-5 py-4 font-medium text-gray-800">
                          {funding.userName ||
                            "BloodBridge Supporter"}
                        </td>

                        <td className="px-5 py-4 font-semibold text-green-700">
                          ৳
                          {Number(funding.amount).toLocaleString(
                            "en-BD"
                          )}
                        </td>

                        <td className="px-5 py-4 text-gray-600">
                          {funding.paymentDate &&
                          !Number.isNaN(
                            new Date(
                              funding.paymentDate
                            ).getTime()
                          )
                            ? new Date(
                                funding.paymentDate
                              ).toLocaleDateString("en-BD")
                            : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}
