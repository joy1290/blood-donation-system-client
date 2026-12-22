
"use client";

import { useEffect, useState } from "react";

type Funding = {
  _id: string;
  userName: string;
  userEmail: string;
  amount: number;
  paymentDate: string;
  paymentMethod?: string;
};

export default function FundingPage() {
  const [amount, setAmount] = useState("");
  const [phone, setPhone] = useState("");
  const [fundings, setFundings] = useState<Funding[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState("");

  const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

  useEffect(() => {
    fetchFundings();

    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");

    if (status === "success") {
      alert("Payment successful! Thank you for your funding.");
    } else if (status === "failed") {
      alert("Payment failed. Please try again.");
    } else if (status === "cancelled") {
      alert("Payment cancelled.");
    }
  }, []);

  const fetchFundings = async () => {
    try {
      const response = await fetch(`${API_URL}/api/funding`, {
        credentials: "include",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setFundings(data.fundings);
      } else {
        setError(data.message || "Failed to load funding history.");
      }
    } catch {
      setError("Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    const fundAmount = Number(amount);

    if (!Number.isSafeInteger(fundAmount) || fundAmount < 10 || fundAmount > 50000) {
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
        throw new Error(data.message || "Payment initialization failed.");
      }

      window.location.href = data.gatewayUrl;
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setPaymentLoading(false);
    }
  };

  return (
    <div className="space-y-8 p-4 md:p-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Funding
        </h1>
        <p className="mt-2 text-gray-500">
          Support BloodBridge and help connect blood donors with people in need.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-semibold">
            Give Fund
          </h2>
          <p className="mb-6 text-sm text-gray-500">
            Enter your amount to continue with SSLCommerz Sandbox payment.
          </p>

          <form onSubmit={handlePayment} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium">
                Amount (BDT)
              </label>
              <input
                type="number"
                min="10"
                max="50000"
                step="1"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                className="w-full rounded-lg border px-4 py-3 outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium">
                Phone Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full rounded-lg border px-4 py-3 outline-none focus:border-red-500"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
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
        </div>

        <div className="rounded-2xl border bg-white p-6 shadow-sm">
          <h2 className="mb-3 text-xl font-semibold">
            Funding Information
          </h2>
          <p className="text-sm leading-7 text-gray-600">
            Your contribution supports the BloodBridge platform and its
            mission to make blood donation connections easier.
          </p>
          <div className="mt-6 rounded-xl bg-red-50 p-5">
            <p className="text-sm text-red-700">
              Every contribution helps support our mission.
            </p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="border-b p-5">
          <h2 className="text-xl font-semibold">
            Successful Funding History
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            List of successfully verified funding transactions.
          </p>
        </div>

        {loading ? (
          <p className="p-6 text-center text-gray-500">
            Loading funding history...
          </p>
        ) : error && fundings.length === 0 ? (
          <p className="p-6 text-center text-red-500">{error}</p>
        ) : fundings.length === 0 ? (
          <p className="p-6 text-center text-gray-500">
            No successful funding records found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-5 py-4">User Name</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Funding Date</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {fundings.map((funding) => (
                  <tr key={funding._id}>
                    <td className="px-5 py-4 font-medium">
                      {funding.userName}
                    </td>
                    <td className="px-5 py-4">
                      ৳{funding.amount.toLocaleString("en-BD")}
                    </td>
                    <td className="px-5 py-4">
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
      </div>
    </div>
  );
}
