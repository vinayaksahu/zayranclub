"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronsRight, RefreshCw, X, Check } from "lucide-react";

interface SlideCaptchaModalProps {
  open: boolean;
  onVerified: () => void;
  onClose: () => void;
}

const CANVAS_W = 300;
const CANVAS_H = 165;
const PIECE_SIZE = 46;
const TAB_R = 8;

function drawPuzzlePath(ctx: CanvasRenderingContext2D, x: number, y: number) {
  const s = PIECE_SIZE;
  const r = TAB_R;
  ctx.beginPath();
  ctx.moveTo(x, y);
  // Top edge with small inward/outward feel (matches screenshot: flat top, tab on right)
  ctx.lineTo(x + s, y);
  // Right edge with outward rounded tab
  ctx.lineTo(x + s, y + s * 0.34);
  ctx.arc(x + s + 1, y + s * 0.5, r, -Math.PI / 2, Math.PI / 2, false);
  ctx.lineTo(x + s, y + s);
  // Bottom edge
  ctx.lineTo(x, y + s);
  // Left edge with inward rounded notch
  ctx.lineTo(x, y + s * 0.66);
  ctx.arc(x + 1, y + s * 0.5, r, Math.PI / 2, -Math.PI / 2, true);
  ctx.closePath();
}

function paintScenicBackground(ctx: CanvasRenderingContext2D, seed: number) {
  const w = CANVAS_W;
  const h = CANVAS_H;

  // Deep dark green/morning forest gradient (matching reference screenshot mood)
  const bg = ctx.createLinearGradient(0, 0, w, h);
  if (seed % 3 === 0) {
    bg.addColorStop(0, "#091206");
    bg.addColorStop(0.45, "#182b0c");
    bg.addColorStop(0.78, "#2c4c12");
    bg.addColorStop(1, "#0d1b06");
  } else if (seed % 3 === 1) {
    bg.addColorStop(0, "#07141c");
    bg.addColorStop(0.45, "#123244");
    bg.addColorStop(0.8, "#1e5163");
    bg.addColorStop(1, "#081720");
  } else {
    bg.addColorStop(0, "#1c1208");
    bg.addColorStop(0.45, "#3d2611");
    bg.addColorStop(0.8, "#5e3d17");
    bg.addColorStop(1, "#181007");
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Soft morning sunflare / bokeh glow
  const flareX = 55 + ((seed * 67) % 180);
  const flareY = 95 + ((seed * 23) % 45);
  const flare = ctx.createRadialGradient(flareX, flareY, 4, flareX, flareY, 95);
  flare.addColorStop(0, "rgba(255, 250, 195, 0.92)");
  flare.addColorStop(0.28, "rgba(225, 238, 120, 0.45)");
  flare.addColorStop(0.65, "rgba(140, 195, 55, 0.14)");
  flare.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = flare;
  ctx.fillRect(0, 0, w, h);

  // Extra bokeh circles
  for (let i = 0; i < 14; i++) {
    const bx = ((seed * 31 + i * 73) % w);
    const by = ((seed * 19 + i * 47) % h);
    const br = 8 + ((seed + i * 7) % 24);
    const bGrad = ctx.createRadialGradient(bx, by, 1, bx, by, br);
    bGrad.addColorStop(0, `rgba(240, 255, 170, ${0.14 + (i % 3) * 0.06})`);
    bGrad.addColorStop(1, "rgba(240, 255, 170, 0)");
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stylized grass blades across foreground
  const bladeCount = 72;
  for (let i = 0; i < bladeCount; i++) {
    const baseX = (i / bladeCount) * (w + 40) - 20 + ((seed * 13 + i * 17) % 11);
    const tilt = 18 + ((seed * 7 + i * 29) % 58);
    const height = 48 + ((seed * 11 + i * 37) % 112);
    const width = 2 + (i % 4) * 1.1;

    const g = ctx.createLinearGradient(baseX, h, baseX + tilt, h - height);
    if (seed % 3 === 0) {
      g.addColorStop(0, "#102104");
      g.addColorStop(0.5, i % 3 === 0 ? "#6ea820" : "#447a13");
      g.addColorStop(1, i % 2 === 0 ? "#c8ef5b" : "#89c42e");
    } else if (seed % 3 === 1) {
      g.addColorStop(0, "#0b2430");
      g.addColorStop(0.5, i % 3 === 0 ? "#3898a8" : "#22687e");
      g.addColorStop(1, i % 2 === 0 ? "#96e8f0" : "#5ac4d1");
    } else {
      g.addColorStop(0, "#24170a");
      g.addColorStop(0.5, i % 3 === 0 ? "#c4842b" : "#8f5d1e");
      g.addColorStop(1, i % 2 === 0 ? "#ffe296" : "#e3a94c");
    }

    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(baseX - width, h + 4);
    ctx.quadraticCurveTo(baseX + tilt * 0.42, h - height * 0.55, baseX + tilt, h - height);
    ctx.quadraticCurveTo(baseX + tilt * 0.45 + width * 0.9, h - height * 0.48, baseX + width, h + 4);
    ctx.closePath();
    ctx.fill();
  }
}

export function SlideCaptchaModal({ open, onVerified, onClose }: SlideCaptchaModalProps) {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pieceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);
  const startXRef = useRef(0);

  const [seed, setSeed] = useState(1);
  const [targetX, setTargetX] = useState(150);
  const [targetY, setTargetY] = useState(44);
  const [offsetX, setOffsetX] = useState(0);
  const [status, setStatus] = useState<"idle" | "dragging" | "success" | "fail">("idle");

  const maxOffset = CANVAS_W - PIECE_SIZE - TAB_R - 8;

  const regenerate = useCallback(() => {
    const nextSeed = Math.floor(Math.random() * 1000) + 1;
    const nextX = Math.floor(96 + Math.random() * (CANVAS_W - PIECE_SIZE - 118));
    const nextY = Math.floor(26 + Math.random() * (CANVAS_H - PIECE_SIZE - 46));
    setSeed(nextSeed);
    setTargetX(nextX);
    setTargetY(nextY);
    setOffsetX(0);
    setStatus("idle");
  }, []);

  useEffect(() => {
    if (open) {
      regenerate();
    }
  }, [open, regenerate]);

  useEffect(() => {
    if (!open) return;
    const bgCanvas = bgCanvasRef.current;
    const pieceCanvas = pieceCanvasRef.current;
    if (!bgCanvas || !pieceCanvas) return;

    const bgCtx = bgCanvas.getContext("2d");
    const pieceCtx = pieceCanvas.getContext("2d");
    if (!bgCtx || !pieceCtx) return;

    // Paint clean source background to offscreen canvas
    const src = document.createElement("canvas");
    src.width = CANVAS_W;
    src.height = CANVAS_H;
    const srcCtx = src.getContext("2d");
    if (!srcCtx) return;
    paintScenicBackground(srcCtx, seed);

    // Draw background canvas + cutout hole
    bgCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    bgCtx.drawImage(src, 0, 0);
    bgCtx.save();
    drawPuzzlePath(bgCtx, targetX, targetY);
    bgCtx.fillStyle = "rgba(0, 0, 0, 0.48)";
    bgCtx.fill();
    bgCtx.lineWidth = 2;
    bgCtx.strokeStyle = "rgba(255, 255, 255, 0.72)";
    bgCtx.stroke();
    bgCtx.restore();

    // Draw matching puzzle piece onto movable canvas
    pieceCtx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    pieceCtx.save();
    drawPuzzlePath(pieceCtx, 4, targetY);
    pieceCtx.clip();
    pieceCtx.drawImage(
      src,
      targetX,
      targetY - 2,
      PIECE_SIZE + TAB_R + 4,
      PIECE_SIZE + 4,
      4,
      targetY - 2,
      PIECE_SIZE + TAB_R + 4,
      PIECE_SIZE + 4
    );
    pieceCtx.restore();

    pieceCtx.save();
    drawPuzzlePath(pieceCtx, 4, targetY);
    pieceCtx.lineWidth = 2.2;
    pieceCtx.strokeStyle = "#ffffff";
    pieceCtx.shadowColor = "rgba(0,0,0,0.6)";
    pieceCtx.shadowBlur = 6;
    pieceCtx.stroke();
    pieceCtx.restore();
  }, [open, seed, targetX, targetY]);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (status === "success") return;
    draggingRef.current = true;
    startXRef.current = e.clientX - offsetX;
    setStatus("dragging");
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current || status === "success") return;
    const raw = e.clientX - startXRef.current;
    const clamped = Math.max(0, Math.min(maxOffset, raw));
    setOffsetX(clamped);
  };

  const handlePointerUp = () => {
    if (!draggingRef.current || status === "success") return;
    draggingRef.current = false;

    const currentPieceX = 4 + offsetX;
    if (Math.abs(currentPieceX - targetX) <= 10) {
      setOffsetX(targetX - 4);
      setStatus("success");
      setTimeout(() => {
        onVerified();
      }, 420);
    } else {
      setStatus("fail");
      setTimeout(() => {
        setOffsetX(0);
        setStatus("idle");
      }, 420);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[520] bg-black/55 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-[300px] bg-white shadow-2xl overflow-hidden animate-popup-zoom select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top puzzle area */}
        <div className="relative w-[300px] h-[165px] bg-[#142010] overflow-hidden">
          <canvas
            ref={bgCanvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="block w-full h-full"
          />
          <canvas
            ref={pieceCanvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="absolute inset-0 pointer-events-none transition-transform"
            style={{
              transform: `translateX(${offsetX}px)`,
              transitionDuration: status === "dragging" ? "0ms" : "240ms",
            }}
          />

          {/* Subtle refresh / close buttons */}
          <div className="absolute top-2 right-2 flex items-center gap-1.5">
            <button
              type="button"
              onClick={regenerate}
              className="w-7 h-7 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65 transition"
              aria-label="Refresh captcha"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-black/45 text-white flex items-center justify-center hover:bg-black/65 transition"
              aria-label="Close captcha"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {status === "success" && (
            <div className="absolute inset-x-0 bottom-0 bg-[#18b660]/90 text-white text-[12px] font-bold py-1 text-center">
              Verification passed
            </div>
          )}
          {status === "fail" && (
            <div className="absolute inset-x-0 bottom-0 bg-[#fb5b5b]/90 text-white text-[12px] font-bold py-1 text-center">
              Try again — align the puzzle piece
            </div>
          )}
        </div>

        {/* Bottom slider track matching reference screenshot */}
        <div
          ref={trackRef}
          className="relative h-[44px] bg-[#f4f5f7] flex items-center justify-center overflow-hidden"
        >
          {/* Active progress tint */}
          <div
            className={`absolute inset-y-0 left-0 transition-colors ${
              status === "success"
                ? "bg-[#18b660]/25"
                : status === "fail"
                ? "bg-[#fb5b5b]/25"
                : "bg-[#f95959]/15"
            }`}
            style={{ width: `${offsetX + 22}px` }}
          />

          <span className="relative z-10 text-[12px] font-semibold text-[#1e2637] pointer-events-none">
            {status === "success" ? "Verified!" : "Hold and slide"}
          </span>

          {/* White square drag handle */}
          <button
            type="button"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className={`absolute left-0 top-0 h-[44px] w-[44px] bg-white border border-[#e3e5ec] shadow-sm flex items-center justify-center cursor-grab active:cursor-grabbing touch-none z-20 transition-transform ${
              status === "success"
                ? "bg-[#18b660] text-white border-[#18b660]"
                : status === "fail"
                ? "bg-[#fb5b5b] text-white border-[#fb5b5b]"
                : "text-[#1e2637]"
            }`}
            style={{
              transform: `translateX(${offsetX}px)`,
              transitionDuration: status === "dragging" ? "0ms" : "240ms",
            }}
            aria-label="Slide puzzle piece"
          >
            {status === "success" ? (
              <Check className="w-5 h-5 stroke-[3]" />
            ) : (
              <ChevronsRight className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Clean bottom white footer strip matching screenshot */}
        <div className="h-[34px] bg-white" />
      </div>
    </div>
  );
}
