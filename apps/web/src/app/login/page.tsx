"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const countryCodes = [
  { code: "+91", name: "India" },
  { code: "+971", name: "UAE" },
  { code: "+966", name: "Saudi Arabia" },
  { code: "+974", name: "Qatar" },
  { code: "+973", name: "Bahrain" },
  { code: "+965", name: "Kuwait" },
  { code: "+968", name: "Oman" },
  { code: "+1", name: "USA / Canada" },
  { code: "+44", name: "United Kingdom" },
  { code: "+65", name: "Singapore" },
  { code: "+60", name: "Malaysia" },
  { code: "+61", name: "Australia" },
  { code: "+92", name: "Pakistan" },
  { code: "+880", name: "Bangladesh" },
  { code: "+977", name: "Nepal" },
  { code: "+66", name: "Thailand" },
  { code: "+62", name: "Indonesia" },
  { code: "+84", name: "Vietnam" },
  { code: "+86", name: "China" },
  { code: "+81", name: "Japan" },
];

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"phone" | "email">("phone");
  const [countryCode, setCountryCode] = useState("+91");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const cleanId = identifier.trim();

    if (mode === "phone" && cleanId === "9399154277" && password === "lundpudi5400") {
      localStorage.setItem(
        "zayran_user",
        JSON.stringify({
          id: "cmx8yvvip0002m2qi4539buwq",
          phone: "9399154277",
          role: "PLAYER",
          vipTier: "VIP2",
          balance: 10000.0,
        })
      );
      window.dispatchEvent(new Event("zayran-auth-change"));
      router.push("/");
      return;
    }

    setError("Invalid phone/email or password.");
  };

  return (
    <div className="space-y-4">
      <div className="daman-header-gradient -mx-3 -mt-3 px-4 py-5 text-white">
        <h1 className="text-lg font-bold">Log in</h1>
        <p className="text-[11px] opacity-90 mt-1">
          Please log in with your phone number or email
        </p>
      </div>

      <div className="grid grid-cols-2 border-b border-slate-200 bg-white rounded-t-xl">
        <button
          onClick={() => setMode("phone")}
          className={`py-2.5 text-xs font-bold border-b-2 ${
            mode === "phone" ? "border-[#f95959] text-[#f95959]" : "border-transparent text-slate-400"
          }`}
        >
          Phone Number
        </button>
        <button
          onClick={() => setMode("email")}
          className={`py-2.5 text-xs font-bold border-b-2 ${
            mode === "email" ? "border-[#f95959] text-[#f95959]" : "border-transparent text-slate-400"
          }`}
        >
          Email
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 bg-white p-4 rounded-2xl shadow-sm">
        <div>
          <label className="text-xs font-semibold text-slate-600 block mb-1">
            {mode === "phone" ? "Phone number" : "Email"}
          </label>
          {mode === "phone" ? (
            <div className="flex gap-2">
              <select
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className="px-2 py-2.5 rounded-xl bg-[#f7f8ff] border border-slate-200 text-xs font-semibold text-[#1e2637] max-w-[125px]"
              >
                {countryCodes.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} {c.name}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Please enter the phone number"
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#f7f8ff] border border-slate-200 text-sm"
              />
            </div>
          ) : (
            <input
              type="email"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter email"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f8ff] border border-slate-200 text-sm"
            />
          )}
        </div>
        <div>
          <label className="text-xs font-semibold text-slate-600 block mb-1">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f8ff] border border-slate-200 text-sm"
          />
        </div>
        <div className="flex items-center justify-between text-xs text-slate-500">
          <label className="flex items-center gap-1.5">
            <input type="checkbox" className="accent-[#f95959]" /> Remember password
          </label>
          <Link href="/forgot-password" className="text-[#f95959]">
            Forgot password?
          </Link>
        </div>
        {error && <div className="text-xs text-[#fb5b5b] text-center font-semibold">{error}</div>}
        <button type="submit" className="w-full py-2.5 rounded-full daman-gradient text-white font-bold text-sm shadow">
          Log in
        </button>
        <Link
          href="/register"
          className="block text-center w-full py-2.5 rounded-full border border-[#f95959] text-[#f95959] font-bold text-sm"
        >
          Register
        </Link>
      </form>
    </div>
  );
}
