"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronLeft, Check, X } from "lucide-react";
import { authenticateCredentials, isAdminRole } from "@/lib/zayran-store";
import { BrandLogo } from "@/components/daman/BrandLogo";
import { EmailGlyph, LockGlyph, PhoneGlyph, UkFlag, IndiaFlag } from "@/components/daman/DamanIcons";
import { LanguageModal } from "@/components/daman/LanguageModal";

const COUNTRY_CODES = [
  { code: "+91", name: "India" },
  { code: "+971", name: "UAE" },
  { code: "+966", name: "Saudi Arabia" },
  { code: "+974", name: "Qatar" },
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
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [langOpen, setLangOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("zayran_remember_login");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.mode) setMode(parsed.mode);
        if (parsed.countryCode) setCountryCode(parsed.countryCode);
        if (parsed.phone) setPhone(parsed.phone);
        if (parsed.email) setEmail(parsed.email);
        setRemember(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const identifier = mode === "phone" ? phone.trim() : email.trim();
  const canSubmit = identifier.length > 0 && password.length > 0 && !loading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError("");
    setLoading(true);
    const res = await authenticateCredentials(identifier, password);
    setLoading(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    try {
      if (remember) {
        localStorage.setItem(
          "zayran_remember_login",
          JSON.stringify({ mode, countryCode, phone, email })
        );
      } else {
        localStorage.removeItem("zayran_remember_login");
      }
    } catch {
      // ignore
    }

    if (isAdminRole(res.user.role)) {
      router.push("/admin");
    } else {
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637] flex flex-col">
      {/* Top coral gradient navbar */}
      <header className="h-[49px] daman-gradient px-3 flex items-center justify-between text-white shrink-0">
        <button
          type="button"
          onClick={() => router.back()}
          className="w-8 h-8 flex items-center justify-center rounded-full active:bg-white/15"
          aria-label="Back"
        >
          <ChevronLeft className="w-[22px] h-[22px] stroke-[2.2]" />
        </button>

        <Link href="/" className="flex items-center justify-center">
          <BrandLogo variant="white" size="md" />
        </Link>

        <button
          type="button"
          onClick={() => setLangOpen(true)}
          className="flex items-center gap-1 text-[13px] font-medium"
          aria-label="Language"
        >
          {lang === "en" ? <UkFlag className="w-[22px] h-[22px]" /> : <IndiaFlag className="w-[22px] h-[22px]" />}
          <span className="uppercase">{lang}</span>
        </button>
      </header>

      {/* Coral gradient heading banner */}
      <section className="daman-gradient px-[21px] pt-2.5 pb-[22px] text-white min-h-[106px]">
        <h1 className="text-[17px] font-bold leading-snug">Log in</h1>
        <p className="text-[11.7px] leading-[1.55] mt-2.5 opacity-95">
          Please log in with your phone number or email
          <br />
          If you forget your password, please contact customer service
        </p>
      </section>

      {/* Phone Number / Email Tabs */}
      <div className="px-[21px]">
        <div className="grid grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setMode("phone");
              setError("");
            }}
            className={`py-2.5 flex flex-col items-center justify-center gap-1.5 text-[15px] font-bold border-b-2 transition ${
              mode === "phone"
                ? "text-[#f95959] border-[#f95959]"
                : "text-[#768096] border-[#e1e1e1]"
            }`}
          >
            <PhoneGlyph active={mode === "phone"} className="w-6 h-6" />
            <span>Phone Number</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("email");
              setError("");
            }}
            className={`py-2.5 flex flex-col items-center justify-center gap-1.5 text-[15px] font-bold border-b-2 transition ${
              mode === "email"
                ? "text-[#f95959] border-[#f95959]"
                : "text-[#768096] border-[#e1e1e1]"
            }`}
          >
            <EmailGlyph active={mode === "email"} className="w-6 h-6" />
            <span>Email</span>
          </button>
        </div>
      </div>

      {/* Login Form */}
      <form onSubmit={handleSubmit} className="mt-[28px] px-[21px] space-y-5 flex-1 pb-10">
        {mode === "phone" ? (
          <div className="space-y-2.5">
            <label className="flex items-center gap-2 text-[15.5px] font-medium text-[#1e2637]">
              <PhoneGlyph active className="w-[22px] h-[22px]" />
              <span>Phone number</span>
            </label>
            <div className="flex gap-2 relative">
              <button
                type="button"
                onClick={() => setShowCountryPicker((v) => !v)}
                className="w-[96px] h-[47px] rounded-[11px] bg-white px-3 flex items-center justify-between text-[15px] text-[#768096] shrink-0 shadow-[0_1px_2px_rgba(30,38,55,0.03)]"
              >
                <span>{countryCode}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#768096] transition-transform ${
                    showCountryPicker ? "rotate-180" : ""
                  }`}
                />
              </button>

              {showCountryPicker && (
                <div className="absolute left-0 top-[52px] z-30 w-[230px] max-h-[240px] overflow-y-auto bg-white rounded-[12px] shadow-xl border border-[#e1e1e1] py-1">
                  {COUNTRY_CODES.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => {
                        setCountryCode(c.code);
                        setShowCountryPicker(false);
                      }}
                      className={`w-full px-3.5 py-2 text-left text-[13px] flex items-center justify-between hover:bg-[#f7f8ff] ${
                        countryCode === c.code ? "text-[#f95959] font-semibold bg-[#fff4f3]" : "text-[#1e2637]"
                      }`}
                    >
                      <span>{c.name}</span>
                      <span className="font-mono text-[#768096]">{c.code}</span>
                    </button>
                  ))}
                </div>
              )}

              <input
                type="text"
                name="userNumber"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Please enter the phone number"
                className="flex-1 h-[47px] min-w-0 rounded-[11px] bg-white px-4 text-[14.5px] text-[#1e2637] placeholder:text-[#b6bcc8] outline-none focus:ring-1 focus:ring-[#f95959]/50 shadow-[0_1px_2px_rgba(30,38,55,0.03)]"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            <label className="flex items-center gap-2 text-[15.5px] font-medium text-[#1e2637]">
              <EmailGlyph active className="w-[22px] h-[22px]" />
              <span>Mail</span>
            </label>
            <input
              type="email"
              name="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="please input your email"
              className="w-full h-[47px] rounded-[11px] bg-white px-4 text-[14.5px] text-[#1e2637] placeholder:text-[#b6bcc8] outline-none focus:ring-1 focus:ring-[#f95959]/50 shadow-[0_1px_2px_rgba(30,38,55,0.03)]"
            />
          </div>
        )}

        {/* Password */}
        <div className="space-y-2.5">
          <label className="flex items-center gap-2 text-[15.5px] font-medium text-[#1e2637]">
            <LockGlyph className="w-[22px] h-[22px]" />
            <span>Password</span>
          </label>
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full h-[47px] rounded-[11px] bg-white px-4 pr-12 text-[14.5px] text-[#1e2637] placeholder:text-[#b6bcc8] border border-[#e6e8f0] outline-none focus:border-[#f95959]/60 shadow-[0_1px_2px_rgba(30,38,55,0.03)]"
            />
            <button
              type="button"
              onClick={() => setShowPw((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center"
              aria-label={showPw ? "Hide password" : "Show password"}
            >
              <img
                src={showPw ? "/daman/ui/eye-visible.png" : "/daman/ui/eye-invisible.png"}
                alt=""
                className="w-[21px] h-[21px] object-contain opacity-75"
              />
            </button>
          </div>
        </div>

        {/* Remember password & Forgot password */}
        <div className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            onClick={() => setRemember((v) => !v)}
            className="flex items-center gap-2 text-[12.8px] text-[#768096]"
          >
            <span
              className={`w-[21px] h-[21px] rounded-full flex items-center justify-center border transition ${
                remember
                  ? "bg-[#f95959] border-[#f95959] text-white"
                  : "border-[#c7ccd8] bg-transparent"
              }`}
            >
              {remember && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </span>
            <span>Remember password</span>
          </button>

          <button
            type="button"
            onClick={() => setShowForgotModal(true)}
            className="text-[12.8px] text-[#f95959] font-medium"
          >
            Forgot password?
          </button>
        </div>

        {error && (
          <div className="text-[12.5px] text-[#fb5b5b] bg-[#fff1f1] border border-[#fb5b5b]/25 rounded-[10px] px-3 py-2 text-center font-medium">
            {error}
          </div>
        )}

        {/* Log in & Register buttons */}
        <div className="pt-4 flex flex-col items-center gap-[20px]">
          <button
            type="submit"
            disabled={!canSubmit}
            className={`w-[309px] max-w-full h-[43px] rounded-full text-[18px] font-bold tracking-wide transition ${
              canSubmit
                ? "daman-gradient text-white shadow-[0_4px_12px_rgba(249,89,89,0.28)] active:scale-[0.985]"
                : "daman-btn-disabled text-[#768096] cursor-not-allowed"
            }`}
          >
            {loading ? "Logging in..." : "Log in"}
          </button>

          <Link
            href="/register"
            className="w-[309px] max-w-full h-[43px] rounded-full border border-[#f95959] text-[#f95959] text-[18px] font-bold flex items-center justify-center bg-transparent hover:bg-[#f95959]/5 active:scale-[0.985] transition"
          >
            Register
          </Link>
        </div>
      </form>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          className="fixed inset-0 z-[500] bg-black/50 flex items-center justify-center p-5"
          onClick={() => setShowForgotModal(false)}
        >
          <div
            className="w-full max-w-[330px] bg-white rounded-[14px] overflow-hidden shadow-2xl animate-popup-zoom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="daman-gradient px-4 py-3 flex items-center justify-between text-white">
              <span className="text-[15px] font-bold">Password Recovery</span>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 text-center space-y-4">
              <p className="text-[13px] text-[#768096] leading-relaxed">
                For account security, please contact our 24/7 Customer Service team to verify your
                identity and reset your login password.
              </p>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                className="w-[82%] h-[38px] rounded-full daman-gradient text-white text-[14px] font-bold"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      <LanguageModal
        open={langOpen}
        value={lang}
        onSelect={setLang}
        onClose={() => setLangOpen(false)}
      />
    </div>
  );
}
