"use client";

import React, { useEffect, useRef, useState } from "react";
import { Minus, X } from "lucide-react";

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
    .replace(/mod/g, "%")
    .replace(/\^/g, "**");

  if (/[^0-9a-zA-Z_+\-*/().,%\s]/.test(sanitized)) {
    throw new Error("Invalid characters");
  }

  const fn = new Function(
    "sin",
    "cos",
    "tan",
    "asin",
    "acos",
    "atan",
    "sinh",
    "cosh",
    "tanh",
    "asinh",
    "acosh",
    "atanh",
    "log2",
    "log",
    "ln",
    "logy",
    "exp",
    "pow10",
    "sqrt",
    "cbrt",
    "nthrt",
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
    (x: number) => Math.sinh(x),
    (x: number) => Math.cosh(x),
    (x: number) => Math.tanh(x),
    (x: number) => Math.asinh(x),
    (x: number) => Math.acosh(x),
    (x: number) => Math.atanh(x),
    (x: number) => Math.log2(x),
    (x: number) => Math.log10(x),
    (x: number) => Math.log(x),
    (x: number, base: number) => Math.log(x) / Math.log(base),
    (x: number) => Math.exp(x),
    (x: number) => Math.pow(10, x),
    (x: number) => Math.sqrt(x),
    (x: number) => Math.cbrt(x),
    (x: number, y: number) => Math.pow(x, 1 / y),
    (x: number) => factorial(x),
    (x: number) => Math.abs(x)
  );

  if (typeof val !== "number" || !Number.isFinite(val)) {
    throw new Error("Math Error");
  }
  return Math.abs(val) < 1e-12 ? 0 : Number(val.toPrecision(12));
}

/**
 * Official TCS iON GATE Virtual Scientific Calculator layout
 * matching the exact button arrangement, Deg/Rad radio buttons,
 * hyperbolic/log/root functions, memory keys, and color scheme.
 */
export function ScientificCalculator({ open, onClose }: ScientificCalculatorProps) {
  const [expression, setExpression] = useState("");
  const [display, setDisplay] = useState("0");
  const [angleMode, setAngleMode] = useState<"DEG" | "RAD">("DEG");
  const [memory, setMemory] = useState(0);
  const [minimized, setMinimized] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [pos, setPos] = useState({ x: 36, y: 76 });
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
      const result = safeEvalExpression(`${fnName}(${val})`, angleMode);
      setExpression(String(result));
      setDisplay(String(result));
    } catch {
      setDisplay("Error");
    }
  }

  function applyTransform(kind: "sq" | "cube" | "inv" | "neg" | "pct") {
    try {
      const source = expression.trim() || display;
      const val = safeEvalExpression(source, angleMode);
      let out = val;
      if (kind === "sq") out = val * val;
      if (kind === "cube") out = val * val * val;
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

  function handleMemory(op: "MC" | "MR" | "MS" | "M+" | "M-") {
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
      if (op === "MS") setMemory(current);
      if (op === "M+") setMemory((m) => m + current);
      if (op === "M-") setMemory((m) => m - current);
    } catch {
      setDisplay("Error");
    }
  }

  const startDrag = (e: React.MouseEvent) => {
    dragRef.current = {
      dragging: true,
      offsetX: e.clientX - pos.x,
      offsetY: e.clientY - pos.y,
    };
  };

  const btnBase =
    "h-8 rounded-[3px] border border-[#b5b5b5] text-[12px] font-medium transition-colors active:translate-y-[1px] select-none shadow-[inset_0_1px_0_rgba(255,255,255,0.65)]";
  const btnFn = `${btnBase} bg-[#eaeaea] text-[#222] hover:bg-[#dcdcdc]`;
  const btnNum = `${btnBase} bg-[#f5f5f5] text-[#111] font-bold hover:bg-[#e6e6e6]`;
  const btnRed = `${btnBase} bg-[#e0483e] border-[#c2362d] text-white font-bold hover:bg-[#cc3b31]`;

  return (
    <div
      style={{ left: pos.x, top: pos.y, width: "min(610px, 96vw)" }}
      className="fixed z-50 overflow-hidden rounded-[4px] border border-[#3a80e6] bg-[#d9d9d9] shadow-2xl no-print"
      role="dialog"
      aria-label="Scientific Calculator"
    >
      {/* Official Blue Title Bar */}
      <div
        onMouseDown={startDrag}
        className="flex cursor-move items-center justify-between bg-[#4a90f5] px-3 py-1.5 text-white select-none"
      >
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span>Scientific Calculator</span>
          {memory !== 0 && (
            <span className="rounded bg-[#22c55e] px-1.5 py-0.5 text-[10px] font-bold">M</span>
          )}
        </div>
        <div className="flex items-center gap-2" onMouseDown={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setShowHelp((v) => !v)}
            className="rounded-[2px] border border-white/40 bg-[#6ba5f7] px-2.5 py-0.5 text-xs font-semibold hover:bg-[#82b4f9]"
          >
            Help
          </button>
          <button
            type="button"
            onClick={() => setMinimized((v) => !v)}
            className="rounded p-0.5 hover:bg-white/20"
            title="Minimize"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-0.5 hover:bg-[#d93025]"
            title="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!minimized && (
        <div className="p-2.5">
          {showHelp && (
            <div className="mb-2 rounded border border-[#9cb7df] bg-[#eaf2f8] px-3 py-2 text-[11px] text-[#17365D]">
              <strong>Quick Help:</strong> Click buttons or enter expressions directly. For <code>logᵧx</code> and <code>ʸ√x</code>, enter <code>logy(x,base)</code> or <code>nthrt(x,y)</code>. Mode switch toggles Deg / Rad for trig functions.
            </div>
          )}

          {/* Dual Display Boxes */}
          <div className="mb-1.5 flex h-7 items-center justify-end overflow-hidden rounded-[2px] border border-[#a8a8a8] bg-white px-2.5 font-mono text-xs text-[#444]">
            {expression || ""}
          </div>
          <div className="mb-2 flex h-9 items-center justify-end overflow-hidden rounded-[2px] border border-[#a8a8a8] bg-white px-2.5 font-mono text-lg font-bold text-[#111]">
            {display}
          </div>

          {/* Row 1: mod | Deg/Rad | MC MR MS M+ M- */}
          <div className="mb-1 grid grid-cols-10 gap-1">
            <button type="button" onClick={() => appendToken("mod")} className={`${btnFn} col-span-1`}>
              mod
            </button>
            <div className="col-span-4 flex items-center justify-start gap-3 px-2 text-xs font-medium text-[#222]">
              <label className="flex cursor-pointer items-center gap-1">
                <input
                  type="radio"
                  name="calc-angle-mode"
                  checked={angleMode === "DEG"}
                  onChange={() => setAngleMode("DEG")}
                  className="accent-[#1f4e79]"
                />
                Deg
              </label>
              <label className="flex cursor-pointer items-center gap-1">
                <input
                  type="radio"
                  name="calc-angle-mode"
                  checked={angleMode === "RAD"}
                  onChange={() => setAngleMode("RAD")}
                  className="accent-[#1f4e79]"
                />
                Rad
              </label>
            </div>
            {(["MC", "MR", "MS", "M+", "M-"] as const).map((m) => (
              <button key={m} type="button" onClick={() => handleMemory(m)} className={btnFn}>
                {m}
              </button>
            ))}
          </div>

          {/* Main 10-column official TCS iON button matrix */}
          <div className="grid grid-cols-10 gap-1">
            {/* Row 2 */}
            <button type="button" onClick={() => applyUnary("sinh")} className={btnFn}>sinh</button>
            <button type="button" onClick={() => applyUnary("cosh")} className={btnFn}>cosh</button>
            <button type="button" onClick={() => applyUnary("tanh")} className={btnFn}>tanh</button>
            <button type="button" onClick={() => appendToken("e+")} className={btnFn}>Exp</button>
            <button type="button" onClick={() => appendToken("(")} className={btnFn}>(</button>
            <button type="button" onClick={() => appendToken(")")} className={btnFn}>)</button>
            <button type="button" onClick={handleBackspace} className={`${btnRed} col-span-2`}>←</button>
            <button type="button" onClick={clearAll} className={btnRed}>C</button>
            <button type="button" onClick={() => applyUnary("sqrt")} className={btnFn}>sqrt</button>

            {/* Row 3 */}
            <button type="button" onClick={() => applyUnary("asinh")} className={btnFn}>sinh⁻¹</button>
            <button type="button" onClick={() => applyUnary("acosh")} className={btnFn}>cosh⁻¹</button>
            <button type="button" onClick={() => applyUnary("atanh")} className={btnFn}>tanh⁻¹</button>
            <button type="button" onClick={() => applyUnary("log2")} className={btnFn}>log₂x</button>
            <button type="button" onClick={() => applyUnary("ln")} className={btnFn}>ln</button>
            <button type="button" onClick={() => applyUnary("log")} className={btnFn}>log</button>
            <button type="button" onClick={() => appendToken("7")} className={btnNum}>7</button>
            <button type="button" onClick={() => appendToken("8")} className={btnNum}>8</button>
            <button type="button" onClick={() => appendToken("9")} className={btnNum}>9</button>
            <button type="button" onClick={() => appendToken("/")} className={btnFn}>/</button>

            {/* Row 4 */}
            <button type="button" onClick={() => appendToken("π")} className={btnFn}>π</button>
            <button type="button" onClick={() => appendToken("e")} className={btnFn}>e</button>
            <button type="button" onClick={() => applyUnary("fact")} className={btnFn}>n!</button>
            <button type="button" onClick={() => appendToken("logy(")} className={btnFn}>logᵧx</button>
            <button type="button" onClick={() => applyUnary("exp")} className={btnFn}>eˣ</button>
            <button type="button" onClick={() => applyUnary("pow10")} className={btnFn}>10ˣ</button>
            <button type="button" onClick={() => appendToken("4")} className={btnNum}>4</button>
            <button type="button" onClick={() => appendToken("5")} className={btnNum}>5</button>
            <button type="button" onClick={() => appendToken("6")} className={btnNum}>6</button>
            <button type="button" onClick={() => appendToken("*")} className={btnFn}>*</button>

            {/* Row 5 */}
            <button type="button" onClick={() => applyUnary("sin")} className={btnFn}>sin</button>
            <button type="button" onClick={() => applyUnary("cos")} className={btnFn}>cos</button>
            <button type="button" onClick={() => applyUnary("tan")} className={btnFn}>tan</button>
            <button type="button" onClick={() => appendToken("^")} className={btnFn}>xʸ</button>
            <button type="button" onClick={() => applyTransform("cube")} className={btnFn}>x³</button>
            <button type="button" onClick={() => applyTransform("sq")} className={btnFn}>x²</button>
            <button type="button" onClick={() => appendToken("1")} className={btnNum}>1</button>
            <button type="button" onClick={() => appendToken("2")} className={btnNum}>2</button>
            <button type="button" onClick={() => appendToken("3")} className={btnNum}>3</button>
            <button type="button" onClick={() => appendToken("-")} className={btnFn}>-</button>

            {/* Row 6 */}
            <button type="button" onClick={() => applyUnary("asin")} className={btnFn}>sin⁻¹</button>
            <button type="button" onClick={() => applyUnary("acos")} className={btnFn}>cos⁻¹</button>
            <button type="button" onClick={() => applyUnary("atan")} className={btnFn}>tan⁻¹</button>
            <button type="button" onClick={() => appendToken("nthrt(")} className={btnFn}>ʸ√x</button>
            <button type="button" onClick={() => applyUnary("cbrt")} className={btnFn}>³√</button>
            <button type="button" onClick={() => applyUnary("abs")} className={btnFn}>|x|</button>
            <button type="button" onClick={() => appendToken("0")} className={`${btnNum} col-span-2`}>0</button>
            <button type="button" onClick={() => appendToken(".")} className={btnNum}>.</button>
            <button type="button" onClick={() => appendToken("+")} className={btnFn}>+</button>

            {/* Row 7: utility + tall green = */}
            <button type="button" onClick={() => applyTransform("inv")} className={`${btnFn} col-span-2`}>1/x</button>
            <button type="button" onClick={() => applyTransform("pct")} className={`${btnFn} col-span-2`}>%</button>
            <button type="button" onClick={() => applyTransform("neg")} className={`${btnRed} col-span-2`}>+/-</button>
            <button
              type="button"
              onClick={evaluate}
              className="col-span-4 h-8 rounded-[3px] border border-[#1d9a5b] bg-[#2bb673] text-base font-bold text-white shadow hover:bg-[#229a5f] active:translate-y-[1px]"
            >
              =
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
