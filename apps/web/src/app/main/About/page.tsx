"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, FileText, ShieldAlert } from "lucide-react";

export default function AboutPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[#f7f8ff] text-[#1e2637]">
      {/* White Header */}
      <header className="sticky top-0 z-[101] h-[49px] bg-white px-3 flex items-center justify-between shadow-[0_1px_0_rgba(0,0,0,0.04)]">
        <button
          type="button"
          onClick={() => router.back()}
          className="w-8 h-8 flex items-center justify-center rounded-full active:bg-[#f2f3f7] text-[#1e2637]"
          aria-label="Back"
        >
          <ChevronLeft className="w-[22px] h-[22px] stroke-[2.2]" />
        </button>
        <h1 className="text-[17px] font-medium text-[#1e2637]">About us</h1>
        <div className="w-8" />
      </header>

      {/* Coral Decorative Banner */}
      <div className="daman-gradient px-5 py-8 text-white text-center space-y-1.5">
        <div className="text-[22px] font-black tracking-wide">ZayranClub</div>
        <p className="text-[12px] opacity-90">Fair • Transparent • Virtual-Credit Gaming</p>
      </div>

      {/* Rows matching reference /main/About */}
      <div className="px-3 -mt-3">
        <div className="bg-white rounded-[12px] divide-y divide-[#f0f2f7] shadow-[0_2px_10px_rgba(30,38,55,0.06)] overflow-hidden">
          <Link
            href="/privacy-agreement"
            className="px-4 py-4 flex items-center justify-between text-[14.5px] text-[#1e2637] hover:bg-[#fafbff] transition"
          >
            <span className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-[#f95959]" />
              <span>Confidentiality Agreement</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
          </Link>

          <Link
            href="/main/About/AboutDetail"
            className="px-4 py-4 flex items-center justify-between text-[14.5px] text-[#1e2637] hover:bg-[#fafbff] transition"
          >
            <span className="flex items-center gap-3">
              <ShieldAlert className="w-5 h-5 text-[#f95959]" />
              <span>Risk Disclosure Agreement</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#b6bcc8]" />
          </Link>
        </div>
      </div>
    </div>
  );
}
