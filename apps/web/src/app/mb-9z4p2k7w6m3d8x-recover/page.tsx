"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ChevronDown, ChevronLeft, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/daman/BrandLogo";
import {
  EmailGlyph,
  IndiaFlag,
  LockGlyph,
  PhoneGlyph,
  UkFlag,
} from "@/components/daman/DamanIcons";
import { LanguageModal } from "@/components/daman/LanguageModal";
import { loadZayranStore, saveZayranStore } from "@/lib/zayran-store";
import { PORTAL_PATHS } from "@/lib/portal-paths";

const COUNTRY_CODES = [
  { code: "+91", name: "India" },
  { code: "+971", name: "UAE" },
  { code: "+966", name: "Saudi Arabia" },
  { code: "+974", name: "Qatar" },
  { code: "+1", name: "USA / Canada" },
  { code: "+44", name: "United Kingdom" },
  { code: "+65", name: "Singapore" },
  { code: "+60", name: "Malaysia" },
  { code: "+61", name: "Australia" },
  { code: "+92", name: "Pakistan" },
  { code: "+880", name: "Bangladesh" },
  { code: "+977", name: "Nepal" },
];

export default function ResetPasswordPage() {
  const router = useRouter();
  const [tab, setTab] = useState<"phone" | "email">("phone");
  const [countryCode, setCountryCode] = useState("+91");
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [verifyCode, setVerifyCode] = useState("");
  const [sentCode, setSentCode] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(0);
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [langOpen, setLangOpen] = useState(false);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setInterval(() => {
      setCountdown((c) => (c <= 1 ? 0 : c - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [countdown]);

  const passwordRuleError =
    password.length > 0 && !/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password);
  const unmatched = confirmPassword.length > 0 && password !== confirmPassword;

  const handleSendCode = () => {
    if (countdown > 0) return;
    setMsg("");
    setIsError(false);

    if (tab === "phone") {
      if (phone.trim().length < 7) {
        setIsError(true);
        setMsg("Please enter a valid phone number.");
        return;
      }
    } else {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        setIsError(true);
        setMsg("Please enter a valid email address.");
        return;
      }
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    setSentCode(otp);
    setCountdown(60);
    setIsError(false);
    setMsg(`Demo verification code sent: ${otp}`);
  };

  const handleReset = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setIsError(false);

    if (tab === "phone") {
      if (phone.trim().length < 7) {
        setIsError(true);
        setMsg("Please enter a valid phone number.");
        return;
      }
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setIsError(true);
      setMsg("Please enter a valid email address.");
      return;
    }

    if (!password.trim()) {
      setIsError(true);
      setMsg("Please enter password");
      return;
    }
    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) {
      setIsError(true);
      setMsg("The password must be at least 8 digits and must contain letters + numbers");
      return;
    }
    if (!confirmPassword.trim()) {
      setIsError(true);
      setMsg("Please re-enter password");
      return;
    }
    if (password !== confirmPassword) {
      setIsError(true);
      setMsg("Entered twice the password does not match!");
      return;
    }
    if (verifyCode.trim().length !== 6) {
      setIsError(true);
      setMsg("Please enter a 6-digit verification code");
      return;
    }
    if (sentCode && verifyCode.trim() !== sentCode) {
      setIsError(true);
      setMsg("Verification code does not match. Tap Send to get a new code.");
      return;
    }
    if (!agreed) {
      setIsError(true);
      setMsg("Please agree to the user agreement!");
      return;
    }

    setLoading(true);
    let updated = false;
    try {
      const store = loadZayranStore();
      const target = tab === "phone" ? phone.trim() : email.trim().toLowerCase();
      const nextUsers = store.users.map((u) => {
        const match =
          tab === "phone"
            ? u.phone === target || u.uid.toLowerCase() === target.toLowerCase()
            : (u.email || "").toLowerCase() === target;
        if (match) {
          updated = true;
          return { ...u, password };
        }
        return u;
      });
      if (updated) {
        saveZayranStore({ ...store, users: nextUsers });
      }
    } catch {
      // ignore
    }

    setLoading(false);
    if (!updated) {
      setIsError(true);
      setMsg("No matching account found for this phone number or email.");
      return;
    }
    setIsError(false);
    setMsg("Successfully modified! Redirecting to Log in...");
    setTimeout(() => router.push(PORTAL_PATHS.memberLogin), 900);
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
        <h1 className="text-[17px] font-bold leading-snug">Forgot password</h1>
        <p className="text-[11.7px] leading-[1.55] mt-2.5 opacity-95">
          Please retrieve/change your password through your mobile phone number or email
        </p>
      </section>

      {/* Phone reset / Email reset tabs */}
      <div className="px-[21px]">
        <div className="grid grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setTab("phone");
              setCountdown(0);
              setSentCode(null);
              setMsg("");
            }}
            className={`py-2.5 flex flex-col items-center justify-center gap-1.5 text-[14.5px] font-bold border-b-2 transition ${
              tab === "phone"
                ? "text-[#f95959] border-[#f95959]"
                : "text-[#768096] border-[#e1e1e1]"
            }`}
          >
            <PhoneGlyph active={tab === "phone"} className="w-6 h-6" />
            <span>Phone reset</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setTab("email");
              setCountdown(0);
              setSentCode(null);
              setMsg("");
            }}
            className={`py-2.5 flex flex-col items-center justify-center gap-1.5 text-[14.5px] font-bold border-b-2 transition ${
              tab === "email"
                ? "text-[#f95959] border-[#f95959]"
                : "text-[#768096] border-[#e1e1e1]"
            }`}
          >
            <EmailGlyph active={tab === "email"} className="w-6 h-6" />
            <span>Email reset</span>
          </button>
        </div>
      </div>

      {/* Form matching exact Daman ResetPassword.vue / ResetEmailPassword.vue order */}
      <form onSubmit={handleReset} className="mt-[26px] px-[21px] space-y-5 flex-1 pb-12">
        {tab === "phone" ? (
          <div className="space-y-2.5">
            <label className="flex items-center gap-2 text-[15px] font-medium text-[#1e2637]">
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
                type="tel"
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
            <label className="flex items-center gap-2 text-[15px] font-medium text-[#1e2637]">
              <EmailGlyph active className="w-[22px] h-[22px]" />
              <span>Mail</span>
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="please input your email"
              className="w-full h-[47px] rounded-[11px] bg-white px-4 text-[14.5px] text-[#1e2637] placeholder:text-[#b6bcc8] outline-none focus:ring-1 focus:ring-[#f95959]/50 shadow-[0_1px_2px_rgba(30,38,55,0.03)]"
            />
          </div>
        )}

        {/* A new password */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-[15px] font-medium text-[#1e2637]">
            <LockGlyph className="w-[22px] h-[22px]" />
            <span>A new password</span>
          </label>
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="A new password"
              className="w-full h-[47px] rounded-[11px] bg-white px-4 pr-12 text-[14.5px] text-[#1e2637] placeholder:text-[#b6bcc8] outline-none focus:ring-1 focus:ring-[#f95959]/50 shadow-[0_1px_2px_rgba(30,38,55,0.03)]"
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
          {passwordRuleError && (
            <div className="flex items-start gap-1.5 text-[11.5px] text-[#f95959]">
              <img src="/daman/ui/hint.png" alt="" className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>The password must be at least 8 digits and must contain letters + numbers</span>
            </div>
          )}
        </div>

        {/* Confirm new password */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-[15px] font-medium text-[#1e2637]">
            <LockGlyph className="w-[22px] h-[22px]" />
            <span>Confirm new password</span>
          </label>
          <div className="relative">
            <input
              type={showConfirmPw ? "text" : "password"}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full h-[47px] rounded-[11px] bg-white px-4 pr-12 text-[14.5px] text-[#1e2637] placeholder:text-[#b6bcc8] outline-none focus:ring-1 focus:ring-[#f95959]/50 shadow-[0_1px_2px_rgba(30,38,55,0.03)]"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPw((v) => !v)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center"
              aria-label={showConfirmPw ? "Hide confirm password" : "Show confirm password"}
            >
              <img
                src={showConfirmPw ? "/daman/ui/eye-visible.png" : "/daman/ui/eye-invisible.png"}
                alt=""
                className="w-[21px] h-[21px] object-contain opacity-75"
              />
            </button>
          </div>
          {unmatched && (
            <div className="text-[11.5px] text-[#fb5b5b]">
              Entered twice the password does not match!
            </div>
          )}
        </div>

        {/* Verification code */}
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-[15px] font-medium text-[#1e2637]">
            <ShieldCheck className="w-[21px] h-[21px] text-[#f95959]" />
            <span>Verification Code</span>
          </label>
          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={verifyCode}
              onChange={(e) => setVerifyCode(e.target.value.replace(/\D/g, ""))}
              placeholder="Please enter the confirmation code"
              className="w-full h-[47px] rounded-[11px] bg-white px-4 pr-[96px] text-[14.5px] text-[#1e2637] placeholder:text-[#b6bcc8] outline-none focus:ring-1 focus:ring-[#f95959]/50 shadow-[0_1px_2px_rgba(30,38,55,0.03)]"
            />
            <button
              type="button"
              onClick={handleSendCode}
              disabled={countdown > 0}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-[78px] h-[35px] rounded-full daman-gradient text-white text-[13px] font-bold shadow-sm disabled:opacity-60"
            >
              {countdown > 0 ? `${countdown}s` : "Send"}
            </button>
          </div>
        </div>

        {/* Privacy agreement */}
        <div className="flex items-center gap-2 text-[12.8px] pt-1">
          <button
            type="button"
            onClick={() => setAgreed((v) => !v)}
            className={`w-[21px] h-[21px] rounded-full flex items-center justify-center border shrink-0 transition ${
              agreed ? "bg-[#f95959] border-[#f95959] text-white" : "border-[#c7ccd8] bg-white"
            }`}
            aria-label="Agree to privacy agreement"
          >
            {agreed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
          </button>
          <span className="text-[#768096]">
            I have read and agree{" "}
            <Link href="/main/About/AboutDetail" className="text-[#fb5b5b] font-medium">
              【Privacy Agreement】
            </Link>
          </span>
        </div>

        {msg && (
          <div
            className={`text-[12.5px] text-center font-medium rounded-[10px] px-3 py-2 ${
              isError
                ? "text-[#fb5b5b] bg-[#fff1f1] border border-[#fb5b5b]/25"
                : "text-[#18b660] bg-[#ecfdf3] border border-[#18b660]/25"
            }`}
          >
            {msg}
          </div>
        )}

        {/* Primary Reset CTA */}
        <div className="pt-3 flex justify-center">
          <button
            type="submit"
            disabled={loading}
            className="w-[309px] max-w-full h-[43px] rounded-full daman-gradient text-white text-[18px] font-bold tracking-wide shadow-[0_4px_12px_rgba(249,89,89,0.28)] active:scale-[0.985] transition disabled:opacity-60"
          >
            {loading ? "Resetting..." : "Reset"}
          </button>
        </div>
      </form>

      <LanguageModal
        open={langOpen}
        value={lang}
        onSelect={setLang}
        onClose={() => setLangOpen(false)}
      />
    </div>
  );
}
