"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

export default function PrivacyAgreementPage() {
  const router = useRouter();

  return (
    <div className="px-3 py-3 space-y-4">
      <div className="bg-white rounded-2xl px-4 py-3.5 flex items-center gap-3 border border-slate-100">
        <button onClick={() => router.back()} className="p-1 text-[#1e2637]">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-base font-bold text-[#1e2637] flex-1 text-center pr-6">
          Risk Disclosure &amp; Privacy Agreement
        </h1>
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm space-y-4 text-xs text-slate-600 leading-relaxed">
        <div className="text-[11px] text-slate-400">
          Effective Date: December 2026 • ZayranClub Platform
        </div>

        <section className="space-y-1.5">
          <h2 className="text-sm font-bold text-[#1e2637]">1. Virtual-Credit Demo Platform</h2>
          <p>
            ZayranClub operates strictly as a non-redeemable virtual-credit demo gaming platform.
            All balances displayed in Zayran Credits (ZC) or demo units are simulated for
            entertainment, testing, and evaluation purposes only. Virtual credits have no monetary
            value and cannot be exchanged, redeemed, or withdrawn for fiat currency or real-world
            assets.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-sm font-bold text-[#1e2637]">2. User Eligibility &amp; Age (18+)</h2>
          <p>
            By registering or accessing ZayranClub, you confirm that you are at least 18 years of
            age (or the legal age of majority in your jurisdiction) and that you are legally
            permitted to use interactive entertainment applications. Accounts found to violate age
            requirements will be suspended immediately.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-sm font-bold text-[#1e2637]">3. Account Security &amp; Credentials</h2>
          <p>
            You are responsible for maintaining the confidentiality of your phone number, email,
            password, and session tokens. Never share your login credentials or 2FA codes with
            third parties. ZayranClub hashes all passwords using industry-standard bcrypt/argon2
            algorithms and enforces rate limiting to protect against unauthorized access.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-sm font-bold text-[#1e2637]">4. Privacy &amp; Data Collection</h2>
          <p>
            We collect only the minimum information necessary to operate your account, including
            your phone number or email, display name, game round history, and virtual wallet ledger
            entries. Your personal data is never sold to third-party marketers and is protected
            using TLS encryption in transit and PostgreSQL access controls at rest.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-sm font-bold text-[#1e2637]">5. Fair Play &amp; CSPRNG Outcomes</h2>
          <p>
            All game outcomes—including WinGo / Big Small, Royal Ascent Crash, Andar Bahar, and
            Vault Mines—are generated server-side using cryptographically secure pseudorandom
            number generators (CSPRNG) and HMAC-SHA256 verification hashes. Client-side manipulation,
            automated bots, or exploitation of bugs is strictly prohibited.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-sm font-bold text-[#1e2637]">6. USDT Sandbox / Testnet Notice</h2>
          <p>
            Any USDT TRC20 or BEP20 deposit and withdrawal interfaces shown in the Wallet module
            operate exclusively in Testnet / Sandbox mode. Real-money blockchain transfers remain
            disabled by default until applicable regulatory approvals and independent security
            certifications are obtained.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-sm font-bold text-[#1e2637]">7. Responsible Play</h2>
          <p>
            Gaming should remain enjoyable and balanced. Even in virtual-credit demo mode, we
            encourage users to set personal time limits and take regular breaks. If you wish to
            pause or close your account, contact our 24/7 Support team.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-sm font-bold text-[#1e2637]">8. Updates &amp; Contact</h2>
          <p>
            ZayranClub reserves the right to update this Risk Disclosure &amp; Privacy Agreement at
            any time. Continued use of the platform constitutes acceptance of the updated terms. For
            questions, reach out via the Support page.
          </p>
        </section>
      </div>
    </div>
  );
}
