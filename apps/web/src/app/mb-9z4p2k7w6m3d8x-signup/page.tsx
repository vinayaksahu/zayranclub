"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronLeft, Check } from "lucide-react";
import {
  ZayranUser,
  apiFetch,
  getNextUid,
  loadZayranStore,
  saveZayranStore,
  setSessionUser,
} from "@/lib/zayran-store";
import { PORTAL_PATHS } from "@/lib/portal-paths";
import { BrandLogo } from "@/components/daman/BrandLogo";
import {
  InviteGlyph,
  LockGlyph,
  PhoneGlyph,
  UkFlag,
  IndiaFlag,
} from "@/components/daman/DamanIcons";
import { LanguageModal } from "@/components/daman/LanguageModal";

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

export default function RegisterPage() {
  const router = useRouter();
  const [countryCode, setCountryCode] = useState("+91");
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [invitePrefilled, setInvitePrefilled] = useState(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const fromUrl = (
        params.get("code") ||
        params.get("invitationCode") ||
        params.get("invite") ||
        params.get("ref") ||
        ""
      ).trim();
      if (fromUrl) {
        setInviteCode(fromUrl);
        setInvitePrefilled(true);
      }
    } catch {
      // ignore
    }
  }, []);
  const [showPw, setShowPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [msg, setMsg] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [langOpen, setLangOpen] = useState(false);

  const phoneStartsZero = phone.trim().startsWith("0");
  const passwordMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setIsError(false);

    const store = loadZayranStore();
    if (!store.platform.allowRegistrations) {
      setIsError(true);
      setMsg("New registrations are currently paused by admin.");
      return;
    }
    if (store.platform.requireInviteCode && !inviteCode.trim()) {
      setIsError(true);
      setMsg("An invite code is required to register.");
      return;
    }
    const cleanPhone = phone.trim();
    if (cleanPhone.startsWith("0")) {
      setIsError(true);
      setMsg("The phone number cannot start with 0 when registering!");
      return;
    }
    if (cleanPhone.length < 7) {
      setIsError(true);
      setMsg("Please enter a valid phone number.");
      return;
    }
    if (password.length < 6) {
      setIsError(true);
      setMsg("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setIsError(true);
      setMsg("Passwords do not match!");
      return;
    }
    if (!agreed) {
      setIsError(true);
      setMsg("Please agree to the Privacy Agreement.");
      return;
    }
    if (store.users.some((u) => u.phone === cleanPhone)) {
      setIsError(true);
      setMsg("Phone number already registered.");
      return;
    }

    setLoading(true);
    const apiResult = await apiFetch<{ accessToken?: string; user?: Partial<ZayranUser> }>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify({
          phone: cleanPhone,
          password,
          referralCode: inviteCode.trim() || undefined,
        }),
      }
    );

    if (!apiResult.ok && !apiResult.offline) {
      setLoading(false);
      setIsError(true);
      setMsg(apiResult.error || "Registration failed.");
      return;
    }

    const bonus = store.platform.defaultWelcomeBonus;
    if (apiResult.ok && apiResult.data?.user) {
      const u = apiResult.data.user;
      const registeredUser: ZayranUser = {
        id: u.id || `usr-${Date.now()}`,
        uid: (u.uid as string) || getNextUid(store.users),
        phone: u.phone ?? cleanPhone,
        email: u.email ?? null,
        password,
        displayName: (u.displayName as string) || `MEMBER${cleanPhone.slice(-4)}`,
        role: "PLAYER",
        teamId: (u.teamId as string | null) ?? null,
        teamCode: (u.teamCode as string | null) ?? null,
        teamName: (u.teamName as string | null) ?? null,
        vipTier: (u.vipTier as string) || "VIP0",
        country: countryCode === "+971" ? "AE" : "IN",
        status: "ACTIVE",
        balance: typeof u.balance === "number" ? u.balance : bonus,
        locked: 0,
        referralCode: (u.referralCode as string) || `ZAY${u.uid || cleanPhone.slice(-4)}`,
        twoFactorEnabled: false,
        totalWager: 0,
        totalDeposits: 0,
        totalWithdrawals: 0,
        referralsCount: 0,
        createdAt: new Date().toISOString(),
        lastLoginAt: new Date().toISOString(),
      };
      saveZayranStore({ ...store, users: [registeredUser, ...store.users] });
      setSessionUser(registeredUser, apiResult.data.accessToken);
      setLoading(false);
      setIsError(false);
      setMsg(`Registered! Welcome bonus +₹${registeredUser.balance.toLocaleString("en-IN")} ZC added.`);
      setTimeout(() => router.push("/"), 700);
      return;
    }

    const referrer = inviteCode.trim()
      ? store.users.find((u) => u.referralCode?.toUpperCase() === inviteCode.trim().toUpperCase())
      : undefined;
    const uid = getNextUid(store.users);
    const newUser: ZayranUser = {
      id: `usr-${Date.now()}`,
      uid,
      phone: cleanPhone,
      email: null,
      password,
      displayName: `MEMBER${cleanPhone.slice(-4)}`,
      role: "PLAYER",
      teamId: referrer?.teamId || null,
      teamCode: referrer?.teamCode || null,
      teamName: referrer?.teamName || null,
      parentAdminId: referrer?.id || null,
      vipTier: "VIP0",
      country: countryCode === "+971" ? "AE" : "IN",
      status: "ACTIVE",
      balance: bonus,
      locked: 0,
      referralCode: `ZAY${uid}`,
      twoFactorEnabled: false,
      totalWager: 0,
      totalDeposits: 0,
      totalWithdrawals: 0,
      referralsCount: 0,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    saveZayranStore({ ...store, users: [newUser, ...store.users] });
    setSessionUser(newUser);

    setLoading(false);
    setIsError(false);
    setMsg(`Registered! Welcome bonus +₹${bonus.toLocaleString("en-IN")} ZC added.`);
    setTimeout(() => router.push("/"), 700);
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
        <h1 className="text-[17px] font-bold leading-snug">Register</h1>
        <p className="text-[11.7px] leading-[1.55] mt-2.5 opacity-95">
          Please register by phone number or email
        </p>
      </section>

      {/* Single centered tab matching Daman */}
      <div className="px-[21px]">
        <div className="py-2.5 flex flex-col items-center justify-center gap-1.5 text-[15px] font-bold text-[#f95959] border-b-2 border-[#f95959]">
          <PhoneGlyph active className="w-6 h-6" />
          <span>Register your phone</span>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleRegister} className="mt-[28px] px-[21px] space-y-5 flex-1 pb-12">
        {/* Phone number */}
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
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Please enter the phone number"
              className="flex-1 h-[47px] min-w-0 rounded-[11px] bg-white px-4 text-[14.5px] text-[#1e2637] placeholder:text-[#b6bcc8] outline-none focus:ring-1 focus:ring-[#f95959]/50 shadow-[0_1px_2px_rgba(30,38,55,0.03)]"
            />
          </div>
          {phoneStartsZero && (
            <div className="flex items-start gap-1.5 text-[11.5px] text-[#f95959]">
              <img src="/daman/ui/hint.png" alt="" className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>The phone number cannot start with 0 when registering! Example: 956521888</span>
            </div>
          )}
        </div>

        {/* Set password */}
        <div className="space-y-2.5">
          <label className="flex items-center gap-2 text-[15.5px] font-medium text-[#1e2637]">
            <LockGlyph className="w-[22px] h-[22px]" />
            <span>Set password</span>
          </label>
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Set password"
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
          {password.length > 0 && password.length < 8 && (
            <div className="flex items-start gap-1.5 text-[11.5px] text-[#f95959]">
              <img src="/daman/ui/hint.png" alt="" className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>The password must be at least 8 digits and must contain letters + numbers</span>
            </div>
          )}
        </div>

        {/* Confirm password */}
        <div className="space-y-2.5">
          <label className="flex items-center gap-2 text-[15.5px] font-medium text-[#1e2637]">
            <LockGlyph className="w-[22px] h-[22px]" />
            <span>Confirm password</span>
          </label>
          <div className="relative">
            <input
              type={showConfirmPw ? "text" : "password"}
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm password"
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
          {passwordMismatch && (
            <div className="text-[11.5px] text-[#fb5b5b]">Entered passwords do not match</div>
          )}
        </div>

        {/* Invite code */}
        <div className="space-y-2.5">
          <label className="flex items-center justify-between text-[15.5px] font-medium text-[#1e2637]">
            <span className="flex items-center gap-2">
              <InviteGlyph className="w-[22px] h-[22px]" />
              <span>Invite code</span>
            </span>
            {invitePrefilled && inviteCode.trim() && (
              <span className="text-[11px] font-semibold text-[#18b660] bg-[#ecfdf3] px-2 py-0.5 rounded-full">
                Applied from link
              </span>
            )}
          </label>
          <input
            type="text"
            value={inviteCode}
            onChange={(e) => {
              setInviteCode(e.target.value);
              setInvitePrefilled(false);
            }}
            placeholder="Please enter the invitation code"
            className="w-full h-[47px] rounded-[11px] bg-white px-4 text-[14.5px] text-[#1e2637] placeholder:text-[#b6bcc8] outline-none focus:ring-1 focus:ring-[#f95959]/50 shadow-[0_1px_2px_rgba(30,38,55,0.03)]"
          />
        </div>

        {/* Privacy agreement */}
        <div className="pt-2">
          <div className="flex items-center gap-2 text-[12.8px]">
            <button
              type="button"
              onClick={() => setAgreed((v) => !v)}
              className={`w-[21px] h-[21px] rounded-full flex items-center justify-center border shrink-0 transition ${
                agreed
                  ? "bg-[#f95959] border-[#f95959] text-white"
                  : "border-[#c7ccd8] bg-white"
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

        {/* Register & Login buttons */}
        <div className="pt-3 flex flex-col items-center gap-[20px]">
          <button
            type="submit"
            disabled={loading}
            className="w-[309px] max-w-full h-[43px] rounded-full daman-gradient text-white text-[18px] font-bold tracking-wide shadow-[0_4px_12px_rgba(249,89,89,0.28)] active:scale-[0.985] transition disabled:opacity-60"
          >
            {loading ? "Registering..." : "Register"}
          </button>

          <Link
            href={PORTAL_PATHS.memberLogin}
            className="w-[309px] max-w-full h-[43px] rounded-full border border-[#f95959] bg-transparent flex items-center justify-center gap-2 hover:bg-[#f95959]/5 active:scale-[0.985] transition"
          >
            <span className="text-[12.8px] text-[#768096]">I have an account</span>
            <span className="text-[16px] font-bold text-[#f95959]">Login</span>
          </Link>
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
