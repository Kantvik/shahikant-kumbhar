"use client";

import React, { useEffect, useRef, useState } from "react";
import { Calculator, Maximize2, Minimize2, Minus, X } from "lucide-react";

interface ScientificCalculatorProps {
  open: boolean;
  onClose: () => void;
}

function factorial(n: number): number {
  if (!Number.isFinite(n) || n < 0 || Math.floor(n) !== n) return NaN;
  if (n > 170) return Infinity;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function safeEvalExpression(expr: string, angleMode: "DEG" | "RAD"): number {
  const toRad = (x: number) => (angleMode === "DEG" ? (x * Math.PI) / 180 : x);
  const fromRad = (x: number) => (angleMode === "DEG" ? (x * 180) / Math.PI : x);

  const sanitized = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, `(${Math.PI})`)
    .replace(/\be\b/g, `(${Math.E})`)
    .replace(/\^/g, "**");

  // Only allow safe mathematical identifiers, digits, operators, parens, spaces, dots
  if (/[^0-9a-zA-Z_+\-*/().,\s]/.test(sanitized)) {
    throw new Error("Invalid characters");
  }

  const fn = new Function(
    "sin",
    "cos",
    "tan",
    "asin",
    "acos",
    "atan",
    "log",
    "ln",
    "exp",
    "sqrt",
    "fact",
    "abs",
    `"use strict"; return (${sanitized});`
  );

  const val = fn(
    (x: number) => Math.sin(toRad(x)),
    (x: number) => Math.cos(toRad(x)),
    (x: number) => Math.tan(toRad(x)),
    (x: number) => fromRad(Math.asin(x)),
    (x: number) => fromRad(Math.acos(x)),
    (x: number) => fromRad(Math.atan(x)),
    (x: number) => Math.log10(x),
    (x: number) => Math.log(x),
    (x: number) => Math.exp(x),
    (x: number) => Math.sqrt(x),
    (x: number) => factorial(x),
    (x: number) => Math.abs(x)
  );

  if (typeof val !== "number" || !Number.isFinite(val)) {
    throw new Error("Math Error");
  }
  return Math.abs(val) < 1e-12 ? 0 : Number(val.toPrecision(12));
}

export function ScientificCalculator({ open, onClose }: ScientificCalculatorProps) {
  const [expression, setExpression] = useState("");
  const [display, setDisplay] = useState("0");
  const [angleMode, setAngleMode] = useState<"DEG" | "RAD">("DEG");
  const [memory, setMemory] = useState(0);
  const [minimized, setMinimized] = useState(false);
  const [maximized, setMaximized] = useState(false);
  const [pos, setPos] = useState({ x: 36, y: 88 });
  const dragRef = useRef<{ dragging: boolean; offsetX: number; offsetY: number }>({
    dragging: false,
    offsetX: 0,
    offsetY: 0,
  });

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      if (!dragRef.current.dragging) return;
      const nextX = Math.max(8, Math.min(window.innerWidth - 260, e.clientX - dragRef.current.offsetX));
      const nextY = Math.max(8, Math.min(window.innerHeight - 60, e.clientY - dragRef.current.offsetY));
      setPos({ x: nextX, y: nextY });
    };
    const onUp = () => {
      dragRef.current.dragging = false;
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  useEffect(() => {
    if (!open || minimized) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;

      if (/^[0-9.()+\-*/^%]$/.test(e.key)) {
        e.preventDefault();
        appendToken(e.key);
      } else if (e.key === "Enter" || e.key === "=") {
        e.preventDefault();
        evaluate();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  if (!open) return null;

  function appendToken(tok: string) {
    setExpression((prev) => {
      const next = prev + tok;
      setDisplay(next || "0");
      return next;
    });
  }

  function clearAll() {
    setExpression("");
    setDisplay("0");
  }

  function handleBackspace() {
    setExpression((prev) => {
      const next = prev.slice(0, -1);
      setDisplay(next || "0");
      return next;
    });
  }

  function applyUnary(fnName: string) {
    try {
      const source = expression.trim() || display;
      const val = safeEvalExpression(source, angleMode);
      const wrapped = `${fnName}(${val})`;
      const result = safeEvalExpression(wrapped, angleMode);
      setExpression(String(result));
      setDisplay(String(result));
    } catch {
      setDisplay("Error");
    }
  }

  function applyTransform(kind: "sq" | "inv" | "neg" | "pct") {
    try {
      const source = expression.trim() || display;
      const val = safeEvalExpression(source, angleMode);
      let out = val;
      if (kind === "sq") out = val * val;
      if (kind === "inv") {
        if (val === 0) throw new Error("Div0");
        out = 1 / val;
      }
      if (kind === "neg") out = -val;
      if (kind === "pct") out = val / 100;
      const rounded = Number(out.toPrecision(12));
      setExpression(String(rounded));
      setDisplay(String(rounded));
    } catch {
      setDisplay("Error");
    }
  }

  function evaluate() {
    if (!expression.trim()) return;
    try {
      const result = safeEvalExpression(expression, angleMode);
      setDisplay(String(result));
      setExpression(String(result));
    } catch {
      setDisplay("Error");
    }
  }

  function handleMemory(op: "MC" | "MR" | "M+" | "M-") {
    if (op === "MC") {
      setMemory(0);
      return;
    }
    if (op === "MR") {
      appendToken(String(memory));
      return;
    }
    try {
      const current = safeEvalExpression(expression.trim() || display, angleMode);
      setMemory((m) => (op === "M+" ? m + current : m - current));
    } catch {
      setDisplay("Error");
    }
  }

  const startDrag = (e: React.MouseEvent) => {
    if (maximized) return;
    dragRef.current = {
      dragging: true,
      offsetX: e.clientX - pos.x,
      offsetY: e.clientY - pos.y,
    };
  };

  const containerStyle: React.CSSProperties = maximized
    ? { left: "50%", top: "50%", transform: "translate(-50%, -50%)", width: "min(560px, 96vw)" }
    : { left: pos.x, top: pos.y, width: "min(370px, 94vw)" };

  const btnBase =
    "h-9 rounded-[2px] border border-[#D1D5DB] text-xs font-semibold transition-colors active:translate-y-[1px] select-none";

  return (
    <div
      style={containerStyle}
      className="fixed z-50 overflow-hidden rounded-[3px] border-2 border-[#17365D] bg-[#F3F4F6] shadow-2xl no-print"
      role="dialog"
      aria-label="Scientific Calculator"
    >
      {/* Title Bar */}
      <div
        onMouseDown={startDrag}
        className="flex cursor-move items-center justify-between bg-[#1F4E79] px-3 py-2 text-white select-none"
      >
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide">
          <Calculator className="h-4 w-4" />
          <span>Scientific Calculator</span>
          <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px]">
            {angleMode}
          </span>
          {memory !== 0 && (
            <span className="rounded bg-[#28A745] px-1.5 py-0.5 text-[10px]">M</span>
          )}
        </div>
        <div className="flex items-center gap-1" onMouseDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setMinimized((v) => !v)}
            className="rounded p-1 hover:bg-white/20"
            title="Minimize"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setMinimized(false);
              setMaximized((v) => !v);
            }}
            className="rounded p-1 hover:bg-white/20"
            title="Maximize / Restore"
          >
            {maximized ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 hover:bg-[#D93025]"
            title="Close"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {!minimized && (
        <div className="p-2.5">
          {/* Display */}
          <div className="mb-2 rounded-[2px] border border-[#9CA3AF] bg-white px-3 py-2 text-right">
            <div className="min-h-[16px] truncate font-mono text-[11px] text-[#666666]">
              {expression || " "}
            </div>
            <div className="truncate font-mono text-xl font-bold text-[#17365D]">
              {display}
            </div>
          </div>

          {/* Mode + Memory Row */}
          <div className="mb-1.5 grid grid-cols-6 gap-1">
            <button
              type="button"
              onClick={() => setAngleMode((m) => (m === "DEG" ? "RAD" : "DEG"))}
              className={`${btnBase} col-span-2 bg-[#EAF2F8] text-[#17365D] hover:bg-[#dbeafe]`}
            >
              Mode: {angleMode}
            </button>
            {(["MC", "MR", "M+", "M-"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleMemory(m)}
                className={`${btnBase} bg-[#E5E7EB] text-[#222222] hover:bg-[#D1D5DB]`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Scientific Grid */}
          <div className="mb-1.5 grid grid-cols-5 gap-1">
            <button type="button" onClick={() => applyUnary("sin")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>sin</button>
            <button type="button" onClick={() => applyUnary("cos")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>cos</button>
            <button type="button" onClick={() => applyUnary("tan")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>tan</button>
            <button type="button" onClick={() => appendToken("(")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>(</button>
            <button type="button" onClick={() => appendToken(")")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>)</button>

            <button type="button" onClick={() => applyUnary("asin")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>sin⁻¹</button>
            <button type="button" onClick={() => applyUnary("acos")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>cos⁻¹</button>
            <button type="button" onClick={() => applyUnary("atan")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>tan⁻¹</button>
            <button type="button" onClick={() => appendToken("^")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>xʸ</button>
            <button type="button" onClick={() => applyUnary("fact")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>n!</button>

            <button type="button" onClick={() => applyUnary("log")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>log</button>
            <button type="button" onClick={() => applyUnary("ln")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>ln</button>
            <button type="button" onClick={() => applyUnary("exp")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>eˣ</button>
            <button type="button" onClick={() => applyTransform("sq")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>x²</button>
            <button type="button" onClick={() => applyUnary("sqrt")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>√x</button>

            <button type="button" onClick={() => appendToken("π")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>π</button>
            <button type="button" onClick={() => applyTransform("inv")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>1/x</button>
            <button type="button" onClick={() => applyTransform("pct")} className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}>%</button>
            <button type="button" onClick={handleBackspace} className={`${btnBase} bg-[#FEF3C7] text-[#92400E] hover:bg-[#FDE68A]`}>⌫</button>
            <button type="button" onClick={clearAll} className={`${btnBase} bg-[#FEE2E2] text-[#991B1B] hover:bg-[#FECACA]`}>C</button>
          </div>

          {/* Numeric Pad */}
          <div className="grid grid-cols-4 gap-1">
            {["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "±", "+"].map(
              (key) => {
                if (key === "±") {
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => applyTransform("neg")}
                      className={`${btnBase} bg-white hover:bg-[#EAF2F8]`}
                    >
                      ±
                    </button>
                  );
                }
                const isOp = ["÷", "×", "−", "+"].includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => appendToken(key)}
                    className={`${btnBase} ${
                      isOp
                        ? "bg-[#EAF2F8] text-[#17365D] hover:bg-[#dbeafe]"
                        : "bg-white text-[#222222] hover:bg-gray-50"
                    }`}
                  >
                    {key}
                  </button>
                );
              }
            )}
            <button
              type="button"
              onClick={evaluate}
              className={`${btnBase} col-span-4 mt-0.5 bg-[#28A745] text-sm font-bold text-white hover:bg-[#218838]`}
            >
              =
            </button>
          </div>
          <p className="mt-1.5 text-[10px] leading-snug text-[#666666]">
            Offline virtual calculator (state persists while switching questions). Keyboard input supported. Note: official GATE exam calculator omits keyboard shortcuts; provided here for desktop convenience.
          </p>
        </div>
      )}
    </div>
  );
}
