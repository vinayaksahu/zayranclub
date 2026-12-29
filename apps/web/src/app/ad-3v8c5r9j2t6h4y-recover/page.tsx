"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShieldCheck, ArrowLeft, CheckCircle2, Mail } from "lucide-react";
import { PORTAL_PATHS } from "@/lib/portal-paths";

export default function AdminRecoverPage() {
  const [identifier, setIdentifier] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-2xl daman-gradient text-white flex items-center justify-center mb-3 shadow-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-white">Staff Password Recovery</h1>
          <p className="text-xs text-slate-400 mt-1">
            Admin, Finance Sub-Admin, and Support Sub-Admin password resets must be approved by your Branch Admin or Platform Supervisor.
          </p>
        </div>

        {submitted ? (
          <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs space-y-1.5 text-center">
            <CheckCircle2 className="w-6 h-6 mx-auto text-emerald-400" />
            <div className="font-bold">Recovery Request Logged</div>
            <p className="text-emerald-200/90">
              Contact your Branch Admin or Supervisor directly to receive a temporary password reset.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Admin ID / Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter your staff ID or email"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-[#f95959]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl daman-gradient text-white font-bold text-sm shadow-lg"
            >
              Submit Recovery Request
            </button>
          </form>
        )}

        <Link
          href={PORTAL_PATHS.adminLogin}
          className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Staff Sign In
        </Link>
      </div>
    </div>
  );
}
