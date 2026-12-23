
"use client";

import { useEffect, useState } from "react";

type Funding = {
  _id: string;
  userName: string;
  amount: number;
  paymentDate: string;
  paymentMethod?: string;
};

type PaymentStatus = "success" | "failed" | "cancelled" | null;

export default function FundingPage() {
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");
  const [fundings, setFundings] = useState<Funding[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");
  const [paymentStatus, setPaymentStatus] =
    useState<PaymentStatus>(null);

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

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

    fetchFundings();
  }, []);

  const fetchFundings = async () => {
    try {
      const response = await fetch(`${API_URL}/api/funding`, {
        credentials: "include",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setFundings(Array.isArray(data.fundings) ? data.fundings : []);
      } else {
        setError(data.message || "Failed to load funding history.");
      }
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    setError("");
    setPaymentStatus(null);

    const fundAmount = Number(amount);

    if (
      !Number.isSafeInteger(fundAmount) ||
      fundAmount < 10 ||
      fundAmount > 50000
    ) {
      setError("Amount must be between ৳10 and ৳50,000.");
      return;
    }

    if (!/^01[3-9]\d{8}$/.test(phone)) {
      setError("Enter a valid Bangladeshi phone number.");
      return;
    }

    try {
      setPaymentLoading(true);

      const response = await fetch(`${API_URL}/api/funding/init`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          amount: fundAmount,
          phone,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.gatewayUrl) {
        throw new Error(
          data.message || "Payment initialization failed."
        );
      }

      window.location.href = data.gatewayUrl;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  const dismissPaymentStatus = () => {
    setPaymentStatus(null);

    const url = new URL(window.location.href);
    url.searchParams.delete("status");

    window.history.replaceState({}, "", url.toString());
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 md:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <header>
          <h1 className="text-3xl font-bold text-gray-900">
            BloodBridge Funding
          </h1>
          <p className="mt-2 text-gray-600">
            Support BloodBridge and help connect blood donors
            with people in need.
          </p>
        </header>

        {paymentStatus && (
          <div
            role="alert"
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
                  ? "Payment Successful!"
                  : paymentStatus === "failed"
                  ? "Payment Failed"
                  : "Payment Cancelled"}
              </h2>

              <p className="mt-1 text-sm">
                {paymentStatus === "success"
                  ? "Thank you for supporting BloodBridge. Your payment has been verified."
                  : paymentStatus === "failed"
                  ? "Your payment could not be confirmed. Please check your funding history or try again."
                  : "You cancelled the payment. No new successful funding has been confirmed."}
              </p>
            </div>

            <button
              type="button"
              onClick={dismissPaymentStatus}
              className="rounded-md px-2 py-1 text-sm font-medium hover:bg-black/5"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              Give Fund
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Enter your amount to continue with SSLCommerz payment.
            </p>

            <form onSubmit={handlePayment} className="mt-6 space-y-5">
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
                  min="10"
                  max="50000"
                  step="1"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>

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
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={paymentLoading}
                className="w-full rounded-lg bg-red-600 px-5 py-3 font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {paymentLoading ? "Please wait..." : "Give Fund"}
              </button>
            </form>

            <p className="mt-4 text-xs text-gray-400">
              Sandbox mode: no real payment should be made.
            </p>
          </section>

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

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="border-b border-gray-200 p-5">
            <h2 className="text-xl font-semibold text-gray-900">
              Successful Funding History
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              List of successfully verified funding transactions.
            </p>
          </div>

          {loading ? (
            <p className="p-8 text-center text-gray-500">
              Loading funding history...
            </p>
          ) : error && fundings.length === 0 ? (
            <p className="p-8 text-center text-red-600">{error}</p>
          ) : fundings.length === 0 ? (
            <p className="p-8 text-center text-gray-500">
              No successful funding records found.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-gray-600">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Funder Name</th>
                    <th className="px-5 py-4 font-semibold">Amount</th>
                    <th className="px-5 py-4 font-semibold">Funding Date</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {fundings.map((funding) => (
                    <tr
                      key={funding._id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4 font-medium text-gray-800">
                        {funding.userName || "BloodBridge Supporter"}
                      </td>

                      <td className="px-5 py-4 font-semibold text-green-700">
                        ৳{Number(funding.amount).toLocaleString("en-BD")}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {funding.paymentDate
                          ? new Date(funding.paymentDate).toLocaleDateString(
                              "en-BD"
                            )
                          : "N/A"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
