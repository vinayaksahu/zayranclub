"use client";

import React from "react";
import { X, Check } from "lucide-react";
import { IndiaFlag, UkFlag } from "./DamanIcons";

interface LanguageModalProps {
  open: boolean;
  value: "en" | "hi";
  onSelect: (lang: "en" | "hi") => void;
  onClose: () => void;
}

export function LanguageModal({ open, value, onSelect, onClose }: LanguageModalProps) {
  if (!open) return null;

  const options: { code: "en" | "hi"; label: string; native: string; flag: React.ReactNode }[] = [
    { code: "en", label: "English", native: "English (EN)", flag: <UkFlag className="w-7 h-7" /> },
    { code: "hi", label: "Hindi", native: "हिन्दी (HI)", flag: <IndiaFlag className="w-7 h-7" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-[500] bg-black/55 flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[400px] bg-white rounded-t-[20px] p-4 pb-6 animate-sheet-up text-[#1e2637]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[#e1e1e1]">
          <h3 className="text-[16px] font-bold">Select Language</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-[#f6f6f6] flex items-center justify-center text-[#768096]"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="mt-3 space-y-2">
          {options.map((opt) => {
            const active = value === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  onSelect(opt.code);
                  onClose();
                }}
                className={`w-full px-3.5 py-3 rounded-[12px] flex items-center justify-between border transition ${
                  active
                    ? "bg-[#fff4f3] border-[#f95959] text-[#f95959]"
                    : "bg-[#f7f8ff] border-transparent text-[#1e2637]"
                }`}
              >
                <span className="flex items-center gap-3">
                  {opt.flag}
                  <span className="text-[14px] font-semibold">{opt.native}</span>
                </span>
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                    active
                      ? "bg-[#f95959] border-[#f95959] text-white"
                      : "border-[#b6bcc8] bg-white"
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
