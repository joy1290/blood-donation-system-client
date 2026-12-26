
"use client";

import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { useEffect, useState } from "react";

import {
  Heart,
  Menu,
  X,
  Search,
  Users,
  Droplet,
  MapPin,
  HeartHandshake,
  ShieldCheck,
  ArrowRight,
  Clock,
} from "lucide-react";

const stats = [
  { icon: Users, value: "2,500+", label: "Registered Donors" },
  { icon: Droplet, value: "1,200+", label: "Lives Supported" },
  { icon: MapPin, value: "64", label: "Districts Covered" },
];

const features = [
  {
    icon: Search,
    title: "Find Blood Donors",
    description:
      "Search for available donors by blood group, district and upazila.",
  },
  {
    icon: HeartHandshake,
    title: "Become a Donor",
    description:
      "Join our donor community and help someone get the blood they need.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Community",
    description:
      "A dedicated platform to connect people and make blood donation easier.",
  },
];

type BloodRequest = {
  _id: string;
  recipientName: string;
  bloodGroup: string;
  district: string;
  upazila: string;
  hospital: string;
  donationDate: string;
  donationTime: string;
  status: string;
};

export default function Home() {
  const { data: session, isPending } = authClient.useSession();

  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const [requestsError, setRequestsError] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchRecentRequests() {
      try {
        const response = await fetch("/api/requests", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message || "Failed to load recent blood requests"
          );
        }

        if (!cancelled) {
          const requestList = Array.isArray(data) ? data : [];
          setRequests(requestList.slice(0, 3));
        }
      } catch (error) {
        console.error("Recent Requests Error:", error);

        if (!cancelled) {
          setRequestsError("Unable to load recent blood requests.");
        }
      } finally {
        if (!cancelled) {
          setRequestsLoading(false);
        }
      }
    }

    fetchRecentRequests();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-screen bg-white text-slate-900">
      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-600 text-white">
              <Heart fill="currentColor" size={22} />
            </div>

            <span className="text-xl font-extrabold tracking-tight">
              Blood<span className="text-rose-600">Bridge</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <Link href="/" className="text-rose-600">
              Home
            </Link>

            <Link
              href="/donation-requests"
              className="transition hover:text-rose-600"
            >
              Blood Requests
            </Link>

            <Link
              href="/search"
              className="transition hover:text-rose-600"
            >
              Find Donors
            </Link>

            {!isPending && session && (
              <Link
                href="/funding"
                className="transition hover:text-rose-600"
              >
                Funding
              </Link>
            )}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            {!isPending && !session && (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-4 py-2.5 text-sm font-semibold transition hover:bg-slate-100"
                >
                  Login
                </Link>

                <Link
                  href="/register"
                  className="rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
                >
                  Join as Donor
                </Link>
              </>
            )}

            {!isPending && session && (
              <Link
                href="/dashboard"
                className="rounded-lg bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-rose-700"
              >
                Dashboard
              </Link>
            )}

            {isPending && (
              <div className="h-10 w-24 animate-pulse rounded-lg bg-slate-100" />
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            className="flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 md:hidden"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
          >
            {isMobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>

          {isMobileMenuOpen && (
            <nav className="absolute left-0 top-full z-50 flex w-full flex-col gap-1 border-t border-slate-100 bg-white px-5 py-4 shadow-lg md:hidden">
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-lg px-4 py-3 font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
              >
                Home
              </Link>

              <Link
                href="/donation-requests"
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-lg px-4 py-3 font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
              >
                Blood Requests
              </Link>

              <Link
                href="/search"
                onClick={() => setIsMobileMenuOpen(false)}
                className="rounded-lg px-4 py-3 font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
              >
                Find Donors
              </Link>

              {!isPending && session && (
                <>
                  <Link
                    href="/funding"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="rounded-lg px-4 py-3 font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                  >
                    Funding
                  </Link>

                  <Link
                    href="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="rounded-lg px-4 py-3 font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                  >
                    Dashboard
                  </Link>
                </>
              )}

              {!isPending && !session && (
                <>
                  <Link
                    href="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="rounded-lg px-4 py-3 font-medium text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="rounded-lg bg-rose-600 px-4 py-3 font-semibold text-white hover:bg-rose-700"
                  >
                    Join as Donor
                  </Link>
                </>
              )}
            </nav>
          )}
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-rose-50">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-rose-100 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 h-80 w-80 rounded-full bg-orange-100/70 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 md:grid-cols-2 md:py-28 lg:px-8">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700">
              <Heart size={16} fill="currentColor" />
              Every Drop Matters
            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Give Blood.
              <br />
              <span className="text-rose-600">Give Life.</span>
              <br />
              Be Someone&apos;s Hero.
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
              Connect with blood donors near you. A simple act of kindness
              can make a life-changing difference for someone in need.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-6 py-4 font-bold text-white shadow-lg shadow-rose-200 transition hover:-translate-y-0.5 hover:bg-rose-700"
              >
                Become a Donor <ArrowRight size={18} />
              </Link>

              <Link
                href="/search"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-4 font-bold text-slate-800 transition hover:border-rose-300 hover:text-rose-600"
              >
                <Search size={18} /> Find Blood Donors
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-3 text-sm text-slate-500">
              <ShieldCheck size={19} className="text-emerald-600" />
              A community built on compassion and hope
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg">
            <div className="rounded-3xl border border-rose-100 bg-white p-5 shadow-2xl shadow-rose-100/70 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    Your kindness saves lives
                  </p>
                  <h2 className="mt-1 text-2xl font-bold">Be a Lifesaver</h2>
                </div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600">
                  <Heart fill="currentColor" size={30} />
                </div>
              </div>

              <div className="my-7 rounded-2xl bg-rose-50 p-6 text-center">
                <Droplet
                  className="mx-auto text-rose-600"
                  size={55}
                  fill="currentColor"
                />
                <p className="mt-4 text-lg font-bold text-slate-800">
                  One Donation. Many Possibilities.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Your generosity could help someone through their hardest day.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <p className="font-semibold">Connect with Donors</p>
                    <p className="text-sm text-slate-500">
                      Search across Bangladesh
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <Clock size={20} />
                  </div>
                  <div>
                    <p className="font-semibold">Respond to Blood Requests</p>
                    <p className="text-sm text-slate-500">
                      Help people when they need it
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-5 -z-10 h-32 w-32 rounded-3xl bg-rose-200" />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-12 sm:grid-cols-3 lg:px-8">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="flex items-center gap-5 rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <stat.icon size={27} />
            </div>
            <div>
              <h3 className="text-2xl font-extrabold">{stat.value}</h3>
              <p className="mt-1 text-sm text-slate-500">{stat.label}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Features */}
      <section className="bg-slate-50 py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-bold uppercase tracking-widest text-rose-600">
              How We Help
            </span>
            <h2 className="mt-4 text-3xl font-extrabold sm:text-4xl">
              Together, We Can Make a Difference
            </h2>
            <p className="mt-4 leading-7 text-slate-600">
              BloodBridge makes it easier to find donors, request blood and
              support people in need.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-2xl border border-slate-100 bg-white p-8 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                  <feature.icon size={28} />
                </div>
                <h3 className="mt-6 text-xl font-bold">{feature.title}</h3>
                <p className="mt-3 leading-7 text-slate-500">
                  {feature.description}
                </p>
                <Link
                  href="/search"
                  className="mt-6 inline-flex items-center gap-2 font-semibold text-rose-600 hover:text-rose-700"
                >
                  Learn More <ArrowRight size={17} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Requests */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="text-sm font-bold uppercase tracking-widest text-rose-600">
              Help Someone Today
            </span>

            <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
              Recent Blood Requests
            </h2>

            <p className="mt-3 text-slate-500">
              People in need of blood are waiting for your support.
            </p>
          </div>

          <Link
            href="/donation-requests"
            className="inline-flex items-center gap-2 font-semibold text-rose-600 hover:text-rose-700"
          >
            View All Requests <ArrowRight size={18} />
          </Link>
        </div>

        {requestsLoading && (
          <div className="mt-10 flex justify-center">
            <Clock className="animate-spin text-rose-600" size={30} />
          </div>
        )}

        {!requestsLoading && requestsError && (
          <div className="mt-10 rounded-xl bg-rose-50 p-5 text-center text-rose-700">
            {requestsError}
          </div>
        )}

        {!requestsLoading && !requestsError && requests.length === 0 && (
          <div className="mt-10 rounded-2xl bg-slate-50 p-8 text-center">
            <Heart className="mx-auto text-rose-500" size={35} />

            <h3 className="mt-4 font-bold text-slate-800">
              No Recent Blood Requests
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              New blood requests will appear here.
            </p>
          </div>
        )}

        {!requestsLoading && !requestsError && requests.length > 0 && (
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {requests.map((request) => (
              <div
                key={request._id}
                className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-rose-200 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-rose-50 text-xl font-extrabold text-rose-600">
                    {request.bloodGroup}
                  </div>

                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold capitalize text-amber-700">
                    {request.status}
                  </span>
                </div>

                <h3 className="mt-5 font-bold text-slate-800">
                  {request.recipientName}
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                  {request.hospital}
                </p>

                <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                  <MapPin size={16} />
                  {request.upazila}, {request.district}
                </p>

                <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                  <Clock size={16} />
                  {request.donationDate} at {request.donationTime}
                </p>

                <Link
                  href="/donation-requests"
                  className="mt-6 block rounded-xl border border-rose-200 py-3 text-center font-semibold text-rose-600 transition hover:bg-rose-50"
                >
                  View Request
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="px-5 pb-20 lg:px-8">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-rose-600 px-6 py-14 text-center text-white sm:px-12 sm:py-20">
          <Heart className="mx-auto mb-5" size={45} fill="currentColor" />
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Someone Out There Needs You
          </h2>
          <p className="mx-auto mt-5 max-w-xl leading-7 text-rose-100">
            Join our community of donors and help make blood available
            to those who need it most.
          </p>
          <Link
            href="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-bold text-rose-600 transition hover:bg-rose-50"
          >
            Register as a Donor <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-100 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 py-8 sm:flex-row sm:items-center lg:px-8">
          <Link href="/" className="flex items-center gap-2">
            <Heart size={22} className="text-rose-600" fill="currentColor" />
            <span className="font-extrabold">
              Blood<span className="text-rose-600">Bridge</span>
            </span>
          </Link>
          <p className="text-sm text-slate-500">
            Connecting donors. Supporting lives. Building hope.
          </p>
          <p className="text-sm text-slate-400">
            © 2026 BloodBridge. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
