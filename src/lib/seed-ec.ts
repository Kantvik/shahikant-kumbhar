import type { StoredQuestion } from "./types";
import { buildGeneralAptitudeQuestions } from "./seed-ga";
import {
  SVG_NMOS_CS,
  SVG_RLC_SWITCH,
  SVG_UNITY_FEEDBACK,
} from "./svg-diagrams";

interface RawSpec {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  topicName: string;
  type: "MCQ" | "MSQ" | "NAT";
  marks: 1 | 2;
  statement: string;
  options?: [string, string, string, string];
  correctOptions?: string[];
  natAnswer?: number;
  natRangeMin?: number;
  natRangeMax?: number;
  natPrecision?: number;
  explanation: string;
  steps: string[];
  svg?: { markup: string; caption: string; alt: string };
}

function materialize(idPrefix: string, idx: number, spec: RawSpec): StoredQuestion {
  const qNum = String(idx).padStart(2, "0");
  const id = `${idPrefix}-q${qNum}`;
  const labels = ["A", "B", "C", "D"] as const;
  return {
    id,
    paperCode: "EC",
    subjectId: spec.subjectId,
    subjectName: spec.subjectName,
    subjectCode: spec.subjectCode,
    isGA: false,
    topicName: spec.topicName,
    questionType: spec.type,
    marks: spec.marks,
    negativeMarks: spec.type === "MCQ" ? (spec.marks === 1 ? 1 / 3 : 2 / 3) : 0,
    partialMarking: false,
    statement: spec.statement,
    options: spec.options
      ? spec.options.map((content, i) => ({
          id: `${id}-${labels[i]}`,
          label: labels[i],
          content,
          displayOrder: i + 1,
        }))
      : [],
    images: spec.svg
      ? [
          {
            id: `${id}-img`,
            svgMarkup: spec.svg.markup,
            caption: spec.svg.caption,
            altText: spec.svg.alt,
          },
        ]
      : [],
    correctOptions: spec.correctOptions ?? [],
    natAnswer: spec.natAnswer ?? null,
    natRangeMin: spec.natRangeMin ?? null,
    natRangeMax: spec.natRangeMax ?? null,
    natTolerance: spec.type === "NAT" ? Math.pow(10, -(spec.natPrecision ?? 2)) * 1.5 : null,
    natPrecision: spec.natPrecision ?? 2,
    explanation: spec.explanation,
    solutionSteps: spec.steps,
    difficulty: spec.marks === 1 ? "MEDIUM" : "HARD",
  };
}

const EC_ONE_MARK: RawSpec[] = [
  // Q11 - EM Linear Algebra
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Linear Algebra", type: "MCQ", marks: 1,
    statement: "Let $A$ be a $3 \\times 3$ real matrix satisfying $A^2 - 5A + 6I = 0$. Which one of the following statements is **NOT** necessarily true?",
    options: ["$A$ is invertible.", "$A$ is diagonalizable over $\\mathbb{R}$.", "Every eigenvalue of $A$ is a positive integer.", "$\\det(A)$ must be either $12$ or $18$."],
    correctOptions: ["D"],
    explanation: "The minimal polynomial divides $(\\lambda-2)(\\lambda-3)$, so eigenvalues belong to $\\{2,3\\}$. However, $A=2I$ gives $\\det(A)=8$, and $A=3I$ gives $\\det(A)=27$.",
    steps: ["Factor $A^2 - 5A + 6I = (A-2I)(A-3I)=0$.", "Eigenvalues can only be $2$ or $3$, so $A$ is invertible and diagonalizable.", "If $A=2I$, $\\det(A)=8 \\notin \\{12,18\\}$."],
  },
  // Q12 - EM Calculus
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Calculus", type: "NAT", marks: 1,
    statement: "Evaluate the limit $\\displaystyle\\lim_{x \\to 0} \\frac{\\sin(5x) - 5x}{x^3}$. *(Round off to 2 decimal places.)*",
    natAnswer: -20.83, natRangeMin: -21.0, natRangeMax: -20.6, natPrecision: 2,
    explanation: "Using the Taylor series $\\sin(5x) = 5x - \\frac{(5x)^3}{6} + O(x^5)$, the limit is $-125/6 \\approx -20.83$.",
    steps: ["$\\sin(5x) - 5x = -\\frac{125x^3}{6} + O(x^5)$.", "Divide by $x^3$ and take $x\\to 0$: $-\\frac{125}{6} \\approx -20.833$."],
  },
  // Q13 - EM Vector Analysis
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Vector Analysis", type: "MCQ", marks: 1,
    statement: "For the vector field $\\mathbf{F} = x^2 \\hat{i} + y^2 \\hat{j} + z^2 \\hat{k}$, the divergence $\\nabla \\cdot \\mathbf{F}$ evaluated at the point $(1, 2, -1)$ is:",
    options: ["$2$", "$4$", "$6$", "$8$"],
    correctOptions: ["B"],
    explanation: "$\\nabla \\cdot \\mathbf{F} = 2x + 2y + 2z$. At $(1,2,-1)$: $2 + 4 - 2 = 4$.",
    steps: ["$\\partial F_x/\\partial x = 2x$, $\\partial F_y/\\partial y = 2y$, $\\partial F_z/\\partial z = 2z$.", "Sum at $(1,2,-1)$: $2(1)+2(2)+2(-1)=4$."],
  },
  // Q14 - Networks
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Maximum Power Transfer", type: "MCQ", marks: 1,
    statement: "A sinusoidal AC source of RMS voltage $10\\text{ V}$ has internal impedance $Z_S = (3 + j4)\\ \\Omega$. Connected to a purely resistive load $R_L$, the optimal $R_L$ and maximum power transferred to $R_L$ are:",
    options: ["$5\\ \\Omega$ and $6.25\\text{ W}$", "$3\\ \\Omega$ and $8.33\\text{ W}$", "$5\\ \\Omega$ and $5.00\\text{ W}$", "$3\\ \\Omega$ and $5.77\\text{ W}$"],
    correctOptions: ["A"],
    explanation: "For a purely resistive load, maximum power occurs when $R_L = |Z_S| = 5\\ \\Omega$.",
    steps: ["$R_L = |3+j4| = 5\\ \\Omega$.", "$P_{\\max} = \\dfrac{10^2 \\times 5}{(3+5)^2 + 4^2} = \\dfrac{500}{80} = 6.25\\text{ W}$."],
  },
  // Q15 - Networks Graph Theory
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Network Topology", type: "NAT", marks: 1,
    statement: "A connected planar electrical network graph has $N = 6$ nodes and $B = 10$ branches. The number of independent KVL loop equations (fundamental loops / links) is ________.",
    natAnswer: 5, natRangeMin: 5, natRangeMax: 5, natPrecision: 0,
    explanation: "Number of links (co-tree branches) $= B - N + 1 = 10 - 6 + 1 = 5$.",
    steps: ["Twigs in a spanning tree $= N - 1 = 5$.", "Links $= B - (N - 1) = 10 - 5 = 5$."],
  },
  // Q16 - Networks Resonance
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Resonance", type: "MCQ", marks: 1,
    statement: "A series $RLC$ circuit has $R = 10\\ \\Omega$, $L = 1\\text{ mH}$, and $C = 10\\ \\mu\\text{F}$. The quality factor $Q$ at resonance is:",
    options: ["$0.1$", "$1$", "$10$", "$100$"],
    correctOptions: ["B"],
    explanation: "$Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}} = \\frac{1}{10}\\sqrt{\\frac{10^{-3}}{10^{-5}}} = \\frac{1}{10}(10) = 1$.",
    steps: ["$\\sqrt{L/C} = \\sqrt{100} = 10\\ \\Omega$.", "$Q = 10 / 10 = 1$."],
  },
  // Q17 - Signals & Systems
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "LTI Systems", type: "MSQ", marks: 1,
    statement: "Which of the following discrete-time systems with input $x[n]$ and output $y[n]$ is/are **linear and time-invariant (LTI)**?",
    options: ["$y[n] = x[n] - x[n-1]$", "$y[n] = n\\,x[n]$", "$y[n] = x[n] + 2$", "$y[n] = \\dfrac{1}{2}(x[n] + x[n-2])$"],
    correctOptions: ["A", "D"],
    explanation: "(B) is time-varying due to explicit factor $n$. (C) is nonlinear due to additive constant $2$.",
    steps: ["Check superposition and shift invariance for each option.", "(A) and (D) satisfy both linearity and time-invariance."],
  },
  // Q18 - Signals & Systems
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "Sampling", type: "NAT", marks: 1,
    statement: "A real bandlimited signal $x(t)$ has maximum frequency component $f_m = 4\\text{ kHz}$. The Nyquist sampling rate (in $\\text{kHz}$) for the signal $y(t) = x(2t) + x(t)^2$ is ________.",
    natAnswer: 16, natRangeMin: 16, natRangeMax: 16, natPrecision: 0,
    explanation: "Bandwidth of $x(2t)$ is $2f_m = 8\\text{ kHz}$ and bandwidth of $x^2(t)$ is also $2f_m = 8\\text{ kHz}$. Nyquist rate $= 2 \\times 8 = 16\\text{ kHz}$.",
    steps: ["$x(2t)$ scales spectrum by $2 \\Rightarrow f_{\\max} = 8\\text{ kHz}$.", "$x^2(t)$ convolves spectrum with itself $\\Rightarrow f_{\\max} = 8\\text{ kHz}$.", "Nyquist rate $= 2 \\times 8 = 16\\text{ kHz}$."],
  },
  // Q19 - Signals & Systems
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "Z-Transform", type: "MCQ", marks: 1,
    statement: "The Region of Convergence (ROC) of the Z-transform of a causal, BIBO-stable discrete-time LTI system with rational transfer function $H(z)$ MUST contain:",
    options: ["$z = 0$", "The unit circle $|z| = 1$", "Only the interior $|z| < 1$", "The poles of $H(z)$"],
    correctOptions: ["B"],
    explanation: "BIBO stability requires the ROC of $H(z)$ to include the unit circle $|z| = 1$.",
    steps: ["A system is BIBO stable iff $\\sum |h[n]| < \\infty$.", "This holds iff the Z-transform converges on $|z|=1$."],
  },
  // Q20 - Electronic Devices
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "PN Junction", type: "MCQ", marks: 1,
    statement: "An abrupt silicon $p^+n$ junction has built-in potential $V_{bi} = 0.7\\text{ V}$. When the reverse bias is increased from $2.0\\text{ V}$ to $10.1\\text{ V}$, the capacitance ratio $C_{j2}/C_{j1}$ is:",
    options: ["$0.25$", "$0.50$", "$2.00$", "$4.00$"],
    correctOptions: ["B"],
    explanation: "For an abrupt junction, $C_j \\propto (V_{bi} + V_R)^{-1/2}$. Thus $C_{j2}/C_{j1} = \\sqrt{2.7 / 10.8} = 0.50$.",
    steps: ["$V_{bi}+V_{R1} = 2.7\\text{ V}$, $V_{bi}+V_{R2} = 10.8\\text{ V}$.", "$C_{j2}/C_{j1} = \\sqrt{2.7/10.8} = \\sqrt{1/4} = 0.50$."],
  },
  // Q21 - Electronic Devices
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "Semiconductor Physics", type: "MCQ", marks: 1,
    statement: "In an n-type semiconductor in thermal equilibrium at $300\\text{ K}$, if the donor doping concentration is increased by a factor of $10$ (non-degenerate, complete ionization), the equilibrium hole concentration $p_0$:",
    options: ["Increases by a factor of $10$", "Decreases by a factor of $10$", "Remains unchanged", "Decreases by a factor of $100$"],
    correctOptions: ["B"],
    explanation: "By the mass-action law $n_0 p_0 = n_i^2$, increasing $n_0 \\approx N_D$ by $10\\times$ reduces $p_0$ by $10\\times$.",
    steps: ["$n_0 p_0 = n_i^2$ (constant at fixed $T$).", "$p_0' = n_i^2 / (10 N_D) = p_0 / 10$."],
  },
  // Q22 - Electronic Devices
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "MOSFET", type: "MCQ", marks: 1,
    statement: "For an ideal long-channel NMOS transistor operating in the saturation region (ignoring channel-length modulation), the drain current $I_D$ varies with $(V_{GS} - V_{TH})$ as:",
    options: ["Linearly", "Quadratically", "Exponentially", "Inversely"],
    correctOptions: ["B"],
    explanation: "In saturation, $I_D = \\frac{1}{2}\\mu_n C_{ox}\\frac{W}{L}(V_{GS}-V_{TH})^2$.",
    steps: ["Long-channel square-law model gives $I_D \\propto (V_{GS}-V_{TH})^2$."],
  },
  // Q23 - Analog Circuits
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Op-Amp Circuits", type: "NAT", marks: 1,
    statement: "An ideal inverting op-amp amplifier has input resistor $R_1 = 2\\text{ k}\\Omega$ and feedback resistor $R_f = 15\\text{ k}\\Omega$. For an input DC voltage of $V_{in} = -0.4\\text{ V}$, the output voltage $V_o$ (in $\\text{V}$) is ________.",
    natAnswer: 3, natRangeMin: 2.98, natRangeMax: 3.02, natPrecision: 2,
    explanation: "$V_o = -(R_f/R_1) V_{in} = -(15/2)(-0.4) = +3.00\\text{ V}$.",
    steps: ["Gain $A_v = -R_f/R_1 = -7.5$.", "$V_o = (-7.5)(-0.4) = 3.00\\text{ V}$."],
  },
  // Q24 - Analog Circuits
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Oscillators", type: "MCQ", marks: 1,
    statement: "The frequency of oscillation of a standard RC phase-shift oscillator using three identical $RC$ sections is:",
    options: ["$\\dfrac{1}{2\\pi RC}$", "$\\dfrac{1}{2\\pi RC\\sqrt{6}}$", "$\\dfrac{\\sqrt{6}}{2\\pi RC}$", "$\\dfrac{1}{\\pi RC\\sqrt{3}}$"],
    correctOptions: ["B"],
    explanation: "For a 3-section RC ladder phase-shift network, $f_0 = \\frac{1}{2\\pi RC\\sqrt{6}}$.",
    steps: ["At $f_0$, the phase shift is $180^\\circ$ when $\\omega RC = 1/\\sqrt{6}$."],
  },
  // Q25 - Analog Circuits
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "BJT Circuits", type: "MCQ", marks: 1,
    statement: "A BJT with common-emitter current gain $\\beta = 99$ has a common-base current gain $\\alpha$ equal to:",
    options: ["$0.98$", "$0.99$", "$0.995$", "$1.01$"],
    correctOptions: ["B"],
    explanation: "$\\alpha = \\frac{\\beta}{\\beta+1} = \\frac{99}{100} = 0.99$.",
    steps: ["$\\alpha = \\beta / (1 + \\beta) = 99/100 = 0.99$."],
  },
  // Q26 - Digital Circuits
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "Sequential Timing", type: "NAT", marks: 1,
    statement: "A 2-stage synchronous pipeline has two positive-edge-triggered D flip-flops (zero skew) with $t_{cq} = 3\\text{ ns}$, $t_{su} = 2\\text{ ns}$, $t_h = 1\\text{ ns}$. The combinational logic between them has $t_{pd} = 7\\text{ ns}$ and $t_{cd} = 2\\text{ ns}$. The maximum clock frequency (in $\\text{MHz}$) without setup violation is ________ *(round off to 2 decimal places)*.",
    natAnswer: 83.33, natRangeMin: 83.0, natRangeMax: 83.6, natPrecision: 2,
    explanation: "$T_{\\min} = t_{cq}+t_{pd}+t_{su} = 12\\text{ ns} \\Rightarrow f_{\\max} = 1000/12 = 83.33\\text{ MHz}$.",
    steps: ["Hold check: $t_{cq}+t_{cd} = 5\\text{ ns} \\ge t_h = 1\\text{ ns}$ (safe).", "Setup check: $T_{\\min} = 3+7+2 = 12\\text{ ns}$.", "$f_{\\max} = 1/(12\\text{ ns}) = 83.33\\text{ MHz}$."],
  },
  // Q27 - Digital Circuits
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "Number Systems", type: "MCQ", marks: 1,
    statement: "The 8-bit 2's complement representation of the decimal integer $-45$ is:",
    options: ["$11010011$", "$11010010$", "$10101101$", "$11010111$"],
    correctOptions: ["A"],
    explanation: "$+45 = 00101101$. 1's complement $= 11010010$. Add 1: $11010011$.",
    steps: ["$45 = 32 + 8 + 4 + 1 = (00101101)_2$.", "Invert bits: $11010010$.", "Add 1: $11010011$."],
  },
  // Q28 - Digital Circuits
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "Boolean Algebra", type: "MCQ", marks: 1,
    statement: "The simplified Boolean expression for $F = AB + A'C + BC$ is:",
    options: ["$AB + A'C$", "$AB + BC$", "$A'C + BC$", "$A + B + C$"],
    correctOptions: ["A"],
    explanation: "By the consensus theorem, the term $BC$ is redundant.",
    steps: ["$BC = (A+A')BC = ABC + A'BC$.", "Absorb into $AB$ and $A'C$ to obtain $AB + A'C$."],
  },
  // Q29 - Control Systems
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Stability & Root Locus", type: "MSQ", marks: 1,
    statement: "For a unity negative feedback system with $G(s) = \\dfrac{K}{s(s+2)(s+4)}$, $K > 0$, which of the following statements is/are **TRUE**?",
    options: [
      "The closed-loop system is BIBO stable for $0 < K < 48$.",
      "The root locus has a breakaway point at $s = -2 + \\dfrac{2}{\\sqrt{3}}$.",
      "At $K = 48$, the closed-loop system has a pair of poles at $s = \\pm j2\\sqrt{2}$.",
      "For $K = 24$, the steady-state error to a unit step input is $\\dfrac{1}{3}$.",
    ],
    correctOptions: ["A", "B", "C"],
    explanation: "Characteristic equation: $s^3 + 6s^2 + 8s + K = 0$. Routh gives $0<K<48$; Type 1 gives zero unit-step steady-state error.",
    steps: ["Routh $s^1$ entry: $(48-K)/6 > 0 \\Rightarrow K < 48$.", "Breakaway: $3s^2+12s+8=0 \\Rightarrow s=-2+2/\\sqrt{3}$.", "At $K=48$, $6s^2+48=0 \\Rightarrow s=\\pm j2\\sqrt{2}$.", "Unit step error of a stable Type-1 system is $0$, not $1/3$."],
    svg: { markup: SVG_UNITY_FEEDBACK, caption: "Unity negative feedback loop.", alt: "Unity negative feedback block diagram" },
  },
  // Q30 - Control Systems
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Time Response", type: "NAT", marks: 1,
    statement: "A standard second-order underdamped system has transfer function $T(s) = \\dfrac{25}{s^2 + 6s + 25}$. The damped natural frequency $\\omega_d$ (in $\\text{rad/s}$) is ________.",
    natAnswer: 4, natRangeMin: 4, natRangeMax: 4, natPrecision: 0,
    explanation: "$\\omega_n = 5$, $\\zeta = 6/10 = 0.6$, so $\\omega_d = \\omega_n\\sqrt{1-\\zeta^2} = 5(0.8) = 4\\text{ rad/s}$.",
    steps: ["Compare with $\\omega_n^2/(s^2 + 2\\zeta\\omega_n s + \\omega_n^2)$.", "$\\omega_n = 5$, $\\zeta\\omega_n = 3$.", "$\\omega_d = \\sqrt{\\omega_n^2 - (\\zeta\\omega_n)^2} = \\sqrt{25-9} = 4\\text{ rad/s}$."],
  },
  // Q31 - Communications
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "Information Theory", type: "NAT", marks: 1,
    statement: "An AWGN channel has bandwidth $B = 4\\text{ kHz}$ and signal-to-noise ratio $\\text{SNR} = 15$ (linear scale). The Shannon channel capacity $C$ (in $\\text{kbps}$) is ________.",
    natAnswer: 16, natRangeMin: 16, natRangeMax: 16, natPrecision: 0,
    explanation: "$C = B\\log_2(1 + \\text{SNR}) = 4\\log_2(16) = 4 \\times 4 = 16\\text{ kbps}$.",
    steps: ["$1 + \\text{SNR} = 16 = 2^4$.", "$C = 4\\text{ kHz} \\times 4 = 16\\text{ kbps}$."],
  },
  // Q32 - Communications
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "Amplitude Modulation", type: "MCQ", marks: 1,
    statement: "In standard AM (DSB-LC) modulated by a single tone with modulation index $\\mu = 1$, the percentage of total transmitted power carried in the two sidebands combined is:",
    options: ["$25\\%$", "$33.33\\%$", "$50\\%$", "$66.67\\%$"],
    correctOptions: ["B"],
    explanation: "$P_{SB}/P_T = \\frac{\\mu^2/2}{1 + \\mu^2/2} = \\frac{0.5}{1.5} = \\frac{1}{3} \\approx 33.33\\%$.",
    steps: ["$P_T = P_c(1 + \\mu^2/2)$.", "Fraction in sidebands $= \\frac{\\mu^2}{2+\\mu^2} = \\frac{1}{3} = 33.33\\%$."],
  },
  // Q33 - Communications
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "PCM", type: "MCQ", marks: 1,
    statement: "Increasing the number of bits per sample in a uniform PCM system by $1$ bit increases the signal-to-quantization noise ratio (SQNR) by approximately:",
    options: ["$3\\text{ dB}$", "$6\\text{ dB}$", "$9\\text{ dB}$", "$12\\text{ dB}$"],
    correctOptions: ["B"],
    explanation: "$\\text{SQNR}_{\\text{dB}} \\approx 6.02n + 1.76$, so $+1$ bit gives $\\approx +6\\text{ dB}$.",
    steps: ["Doubling quantization levels halves step size $\\Delta$, reducing noise power $\\Delta^2/12$ by a factor of $4$ ($\\approx 6\\text{ dB}$)."],
  },
  // Q34 - Electromagnetics
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Uniform Plane Waves", type: "MCQ", marks: 1,
    statement: "The intrinsic impedance $\\eta$ of free space is approximately:",
    options: ["$120\\ \\Omega$", "$120\\pi\\ \\Omega$", "$50\\ \\Omega$", "$300\\ \\Omega$"],
    correctOptions: ["B"],
    explanation: "$\\eta_0 = \\sqrt{\\mu_0/\\varepsilon_0} \\approx 120\\pi \\approx 377\\ \\Omega$.",
    steps: ["$\\mu_0 = 4\\pi\\times 10^{-7}\\text{ H/m}$, $\\varepsilon_0 \\approx 1/(36\\pi\\times 10^9)\\text{ F/m}$.", "$\\eta_0 = \\sqrt{14400\\pi^2} = 120\\pi\\ \\Omega$."],
  },
  // Q35 - Electromagnetics
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Maxwell's Equations", type: "MCQ", marks: 1,
    statement: "Which Maxwell equation directly expresses the absence of isolated magnetic monopoles?",
    options: ["$\\nabla \\cdot \\mathbf{D} = \\rho_v$", "$\\nabla \\cdot \\mathbf{B} = 0$", "$\\nabla \\times \\mathbf{E} = -\\dfrac{\\partial \\mathbf{B}}{\\partial t}$", "$\\nabla \\times \\mathbf{H} = \\mathbf{J} + \\dfrac{\\partial \\mathbf{D}}{\\partial t}$"],
    correctOptions: ["B"],
    explanation: "Gauss's law for magnetism ($\\nabla \\cdot \\mathbf{B} = 0$) states that magnetic flux lines always form closed loops.",
    steps: ["Net magnetic flux out of any closed surface is zero: $\\oint \\mathbf{B}\\cdot d\\mathbf{S} = 0 \\iff \\nabla\\cdot\\mathbf{B}=0$."],
  },
];

const EC_TWO_MARK: RawSpec[] = [
  // Q36 - EM Probability
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Probability and Statistics", type: "NAT", marks: 2,
    statement: "Let $X$ and $Y$ be independent random variables with PDFs $f_X(x) = e^{-x}$ ($x \\ge 0$) and $f_Y(y) = 3e^{-3y}$ ($y \\ge 0$), and zero elsewhere. The probability $P(X + Y \\le 1)$ is ________ *(round off to 2 decimal places)*.",
    natAnswer: 0.47, natRangeMin: 0.45, natRangeMax: 0.49, natPrecision: 2,
    explanation: "$P(X+Y\\le 1) = \\int_0^1 e^{-x}(1 - e^{-3(1-x)})\\,dx = 1 - \\frac{3}{2}e^{-1} + \\frac{1}{2}e^{-3} \\approx 0.473 \\to 0.47$.",
    steps: ["Integrate $f_X(x)f_Y(y)$ over $x\\ge 0, y\\ge 0, x+y\\le 1$.", "Obtain $1 - 1.5e^{-1} + 0.5e^{-3}$.", "Evaluate numerically: $1 - 0.5518 + 0.0249 = 0.4731 \\approx 0.47$."],
  },
  // Q37 - EM Complex Analysis
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Complex Analysis", type: "NAT", marks: 2,
    statement: "Let $C$ be the circle $|z| = 2$ traversed counterclockwise. Evaluate the contour integral $\\displaystyle I = \\frac{1}{2\\pi j}\\oint_C \\frac{z^2 + 3}{(z-1)^2(z-3)}\\,dz$.",
    natAnswer: -2, natRangeMin: -2.01, natRangeMax: -1.99, natPrecision: 2,
    explanation: "Only the double pole at $z = 1$ lies inside $C$. Its residue is $-2$.",
    steps: ["$z=1$ is inside $|z|=2$; $z=3$ is outside.", "$\\text{Res}(f,1) = \\left.\\frac{d}{dz}\\left(\\frac{z^2+3}{z-3}\\right)\\right|_{z=1} = \\left.\\frac{z^2-6z-3}{(z-3)^2}\\right|_{z=1} = \\frac{-8}{4} = -2$."],
  },
  // Q38 - EM Differential Equations
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Differential Equations", type: "MCQ", marks: 2,
    statement: "The solution of $y'' - 4y' + 4y = 0$ with $y(0) = 1$ and $y'(0) = 5$ is:",
    options: ["$(1 + 3x)e^{2x}$", "$(1 + 5x)e^{2x}$", "$(1 - 3x)e^{2x}$", "$e^{2x} + 4xe^{-2x}$"],
    correctOptions: ["A"],
    explanation: "Repeated root $r = 2 \\Rightarrow y = (c_1 + c_2 x)e^{2x}$. From $y(0)=1, y'(0)=5$, we get $c_1=1, c_2=3$.",
    steps: ["$y(0)=c_1=1$.", "$y'(x) = (2c_1 + c_2 + 2c_2 x)e^{2x} \\Rightarrow 2 + c_2 = 5 \\Rightarrow c_2 = 3$."],
  },
  // Q39 - Networks Transient
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Transient Analysis", type: "MCQ", marks: 2,
    statement: "In the circuit shown below, switch $S$ has been closed for a long time and opens at $t = 0$. Given $V_s = 10\\text{ V}$, $R_1 = 1\\ \\Omega$, $C = 0.2\\text{ F}$, $R_2 = 4\\ \\Omega$, and $L = 1\\text{ H}$, the inductor current $i_L(t)$ for $t \\ge 0$ is:",
    options: ["$e^{-2t}(2\\cos t + 4\\sin t)\\text{ A}$", "$e^{-2t}(2\\cos t - 4\\sin t)\\text{ A}$", "$e^{-2t}(2\\cos t + 2\\sin t)\\text{ A}$", "$2e^{-2t}\\cos t\\text{ A}$"],
    correctOptions: ["A"],
    explanation: "At $t=0^-$, $i_L(0^-)=2\\text{ A}$ and $v_C(0^-)=8\\text{ V}$. For $t>0$, $i_L'' + 4i_L' + 5i_L = 0$ with $i_L(0^+)=2$ and $i_L'(0^+)=0$.",
    steps: ["Steady state at $t=0^-$: $i_L(0^-)=10/(1+4)=2\\text{ A}$, $v_C(0^-)=8\\text{ V}$.", "Roots of $s^2+4s+5=0$ are $s=-2\\pm j1$.", "$i_L(t) = e^{-2t}(A\\cos t + B\\sin t)$ with $A=2$ and $-2A+B=0 \\Rightarrow B=4$."],
    svg: { markup: SVG_RLC_SWITCH, caption: "Switched RLC circuit opening at t = 0.", alt: "Switched RLC circuit diagram" },
  },
  // Q40 - Networks Two-Port
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Two-Port Networks", type: "NAT", marks: 2,
    statement: "A symmetrical reciprocal two-port network has $Z$-parameters $Z_{11} = Z_{22} = 10\\ \\Omega$ and $Z_{12} = Z_{21} = 4\\ \\Omega$. What is the value of the $Y_{11}$ parameter (in Siemens, $\\text{S}$)? *(Round off to 3 decimal places.)*",
    natAnswer: 0.119, natRangeMin: 0.115, natRangeMax: 0.123, natPrecision: 3,
    explanation: "$\\det(Z) = 100 - 16 = 84$. $Y_{11} = Z_{22}/\\det(Z) = 10/84 \\approx 0.119\\text{ S}$.",
    steps: ["$[Y] = [Z]^{-1}$.", "$\\Delta_Z = (10)(10) - (4)(4) = 84$.", "$Y_{11} = 10/84 = 0.1190\\text{ S}$."],
  },
  // Q41 - Networks Steady State
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Thevenin Equivalent", type: "NAT", marks: 2,
    statement: "A DC circuit has a voltage source of $12\\text{ V}$ in series with $4\\ \\Omega$, connected in parallel with a $6\\ \\Omega$ resistor and a $2\\text{ A}$ current source pointing upward into the load terminal. The magnitude of the Thevenin voltage $V_{th}$ (in $\\text{V}$) across the load terminals is ________ *(round off to 2 decimal places)*.",
    natAnswer: 12, natRangeMin: 11.95, natRangeMax: 12.05, natPrecision: 2,
    explanation: "Convert $12\\text{ V}$ in series with $4\\ \\Omega$ to $3\\text{ A} \\parallel 4\\ \\Omega$. Combine with $2\\text{ A}$ and $6\\ \\Omega$: $I_N = 5\\text{ A}$, $R_{th} = 4\\parallel 6 = 2.4\\ \\Omega \\Rightarrow V_{th} = 5 \\times 2.4 = 12\\text{ V}$.",
    steps: ["Source transform: $I_1 = 12/4 = 3\\text{ A}$.", "Total current $I_N = 3 + 2 = 5\\text{ A}$.", "Total resistance $R_{th} = (4\\times 6)/(4+6) = 2.4\\ \\Omega$.", "$V_{th} = 5 \\times 2.4 = 12.00\\text{ V}$."],
  },
  // Q42 - Networks AC Power
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "AC Power", type: "MCQ", marks: 2,
    statement: "A single-phase load draws $10\\text{ A}$ (RMS) at $200\\text{ V}$ (RMS) with a lagging power factor of $0.8$. The reactive power $Q$ (in $\\text{VAR}$) absorbed by the load is:",
    options: ["$800\\text{ VAR}$", "$1200\\text{ VAR}$", "$1600\\text{ VAR}$", "$2000\\text{ VAR}$"],
    correctOptions: ["B"],
    explanation: "$\\cos\\phi = 0.8 \\Rightarrow \\sin\\phi = 0.6$. $Q = VI\\sin\\phi = 200 \\times 10 \\times 0.6 = 1200\\text{ VAR}$.",
    steps: ["$S = VI = 2000\\text{ VA}$.", "$Q = S\\sin\\phi = 2000 \\times 0.6 = 1200\\text{ VAR}$."],
  },
  // Q43 - Signals & Systems
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "Fourier Transform & Parseval", type: "NAT", marks: 2,
    statement: "An ideal LPF has $H(j\\omega) = 1.5 e^{-j2\\omega}$ for $|\\omega| \\le 2\\pi\\text{ rad/s}$ and $0$ otherwise. Input $x(t) = 4\\operatorname{sinc}(2t)\\cos(\\pi t)$ (with $\\operatorname{sinc}(u)=\\frac{\\sin(\\pi u)}{\\pi u}$) produces output $y(t)$. The total energy $\\int_{-\\infty}^{\\infty}|y(t)|^2 dt$ is ________ *(round off to 2 decimal places)*.",
    natAnswer: 11.25, natRangeMin: 11.15, natRangeMax: 11.35, natPrecision: 2,
    explanation: "Write $x(t) = \\frac{\\sin(3\\pi t)+\\sin(\\pi t)}{\\pi t}$. Passband magnitude is $1.5$; energy is $1.5^2 \\times 5 = 11.25\\text{ J}$.",
    steps: ["$X(j\\omega) = 2$ for $|\\omega|<\\pi$, $1$ for $\\pi<|\\omega|<3\\pi$.", "After filter, $|Y(j\\omega)| = 3$ for $|\\omega|<\\pi$, $1.5$ for $\\pi<|\\omega|<2\\pi$.", "$E_y = \\frac{1}{2\\pi}[9(2\\pi) + 2(2.25)(\\pi)] = \\frac{22.5\\pi}{2\\pi} = 11.25$."],
  },
  // Q44 - Signals & Systems
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "Laplace Transform", type: "MCQ", marks: 2,
    statement: "The inverse Laplace transform of $X(s) = \\dfrac{s+3}{(s+1)(s+2)}$ for $\\text{Re}(s) > -1$ is:",
    options: ["$(2e^{-t} - e^{-2t})u(t)$", "$(e^{-t} + 2e^{-2t})u(t)$", "$(2e^{-t} + e^{-2t})u(t)$", "$(3e^{-t} - 2e^{-2t})u(t)$"],
    correctOptions: ["A"],
    explanation: "Partial fractions: $\\frac{s+3}{(s+1)(s+2)} = \\frac{2}{s+1} - \\frac{1}{s+2}$.",
    steps: ["$A = \\left.\\frac{s+3}{s+2}\\right|_{s=-1} = 2$.", "$B = \\left.\\frac{s+3}{s+1}\\right|_{s=-2} = -1$.", "ROC $\\text{Re}(s)>-1$ implies right-sided signal $(2e^{-t}-e^{-2t})u(t)$."],
  },
  // Q45 - Signals & Systems
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "DFT", type: "NAT", marks: 2,
    statement: "Let $X[k]$ be the 4-point DFT of $x[n] = \\{1, 2, 3, 4\\}$. What is the value of $X[2]$?",
    natAnswer: -2, natRangeMin: -2, natRangeMax: -2, natPrecision: 0,
    explanation: "$X[2] = x[0] - x[1] + x[2] - x[3] = 1 - 2 + 3 - 4 = -2$.",
    steps: ["$W_4^{2n} = (-1)^n$.", "$X[2] = 1 - 2 + 3 - 4 = -2$."],
  },
  // Q46 - Electronic Devices
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "Fermi Level", type: "NAT", marks: 2,
    statement: "An n-type silicon sample at $300\\text{ K}$ has $n_i = 1.5 \\times 10^{10}\\text{ cm}^{-3}$ and $N_D = 1.5 \\times 10^{16}\\text{ cm}^{-3}$. Taking $kT/q = 0.0259\\text{ V}$ and $\\ln(10) = 2.3026$, find $E_F - E_{Fi}$ (in $\\text{eV}$). *(Round off to 3 decimal places.)*",
    natAnswer: 0.358, natRangeMin: 0.352, natRangeMax: 0.364, natPrecision: 3,
    explanation: "$E_F - E_{Fi} = kT\\ln(N_D/n_i) = 0.0259 \\times \\ln(10^6) = 0.0259 \\times 6 \\times 2.3026 \\approx 0.358\\text{ eV}$.",
    steps: ["$N_D/n_i = 10^6$.", "$\\ln(10^6) = 6\\ln(10) = 13.8156$.", "$0.0259 \\times 13.8156 = 0.3578 \\approx 0.358\\text{ eV}$."],
  },
  // Q47 - Electronic Devices
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "BJT Physics", type: "MCQ", marks: 2,
    statement: "In an active-region NPN BJT, if the base width $W_B$ is reduced by a factor of $2$ (while keeping doping and minority carrier diffusion length constant), the collector current $I_C$ approximately:",
    options: ["Halves", "Remains unchanged", "Doubles", "Quadruples"],
    correctOptions: ["C"],
    explanation: "In the narrow-base approximation, $I_C \\approx \\frac{q A D_n n_{p0}}{W_B} e^{V_{BE}/V_T} \\propto 1/W_B$.",
    steps: ["Halving $W_B$ doubles the minority carrier concentration gradient in the base.", "Thus $I_C$ approximately doubles."],
  },
  // Q48 - Electronic Devices
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "MOS Capacitor", type: "MSQ", marks: 2,
    statement: "For an ideal p-type silicon MOS capacitor, which of the following statements is/are **TRUE**?",
    options: [
      "Positive gate bias $V_G > 0$ drives the surface toward depletion and then inversion.",
      "Negative gate bias $V_G < 0$ produces accumulation of holes at the oxide-semiconductor interface.",
      "At the onset of strong inversion, surface potential $\\psi_s \\approx 2\\phi_F$.",
      "In the strong inversion region at high measurement frequency, the MOS capacitance equals $C_{ox}$.",
    ],
    correctOptions: ["A", "B", "C"],
    explanation: "At high frequency in strong inversion, inversion charge cannot follow the fast AC signal, so $C = C_{\\min} < C_{ox}$.",
    steps: ["(A), (B), and (C) describe standard ideal p-type MOS behavior.", "(D) is true only at *low* frequency."],
  },
  // Q49 - Analog Circuits
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "MOSFET Amplifier", type: "NAT", marks: 2,
    statement: "For the NMOS common-source amplifier shown below ($V_{DD}=10\\text{ V}, R_1=70\\text{ k}\\Omega, R_2=30\\text{ k}\\Omega, R_D=2\\text{ k}\\Omega, R_S=1\\text{ k}\\Omega$, $\\mu_n C_{ox}(W/L)=2\\text{ mA/V}^2$, $V_{TH}=1\\text{ V}$, $\\lambda=0$), find the magnitude of the small-signal voltage gain $|A_v| = |v_o/v_{in}|$. *(Round off to 2 decimal places.)*",
    natAnswer: 1.33, natRangeMin: 1.30, natRangeMax: 1.36, natPrecision: 2,
    explanation: "$V_G = 3\\text{ V}$, $I_D = 1\\text{ mA}$, $g_m = 2\\text{ mS}$. Gain $|A_v| = \\frac{g_m R_D}{1 + g_m R_S} = \\frac{4}{3} \\approx 1.33$.",
    steps: ["$V_G = 10 \\times \\frac{30}{70+30} = 3\\text{ V}$.", "$I_D = (2-I_D)^2 \\Rightarrow I_D = 1\\text{ mA}$ (check $V_{DS}=7\\text{ V} \\ge 1\\text{ V}$).", "$g_m = 2(V_{GS}-V_{TH}) = 2\\text{ mS}$.", "$|A_v| = \\frac{2\\times 2}{1 + 2\\times 1} = \\frac{4}{3} = 1.33$."],
    svg: { markup: SVG_NMOS_CS, caption: "NMOS common-source amplifier with source degeneration.", alt: "NMOS common-source amplifier schematic" },
  },
  // Q50 - Analog Circuits
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Feedback Amplifiers", type: "MCQ", marks: 2,
    statement: "An amplifier with open-loop gain $A = 1000$ and feedback factor $\\beta = 0.009$ uses negative voltage-series feedback. If the open-loop input impedance is $R_i = 10\\text{ k}\\Omega$, the closed-loop input impedance $R_{if}$ is:",
    options: ["$1\\text{ k}\\Omega$", "$10\\text{ k}\\Omega$", "$100\\text{ k}\\Omega$", "$1\\text{ M}\\Omega$"],
    correctOptions: ["C"],
    explanation: "Loop gain $A\\beta = 9$, so $1 + A\\beta = 10$. Series mixing multiplies input impedance by $(1+A\\beta) = 10$, giving $100\\text{ k}\\Omega$.",
    steps: ["$1 + A\\beta = 1 + 1000(0.009) = 10$.", "$R_{if} = R_i(1 + A\\beta) = 10\\text{ k}\\Omega \\times 10 = 100\\text{ k}\\Omega$."],
  },
  // Q51 - Analog Circuits
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Op-Amp Applications", type: "NAT", marks: 2,
    statement: "A Schmitt trigger built with an ideal op-amp saturating at $\\pm 12\\text{ V}$ uses positive feedback with $R_1 = 10\\text{ k}\\Omega$ (from non-inverting input to GND) and $R_2 = 50\\text{ k}\\Omega$ (from output to non-inverting input). The hysteresis width $V_H = V_{UT} - V_{LT}$ (in $\\text{V}$) is ________.",
    natAnswer: 4, natRangeMin: 3.98, natRangeMax: 4.02, natPrecision: 2,
    explanation: "$V_{UT} = +12 \\times \\frac{10}{60} = +2\\text{ V}$, $V_{LT} = -2\\text{ V}$. Hysteresis width $= 2 - (-2) = 4\\text{ V}$.",
    steps: ["Feedback fraction $\\beta = R_1/(R_1+R_2) = 1/6$.", "$V_H = 2\\beta V_{sat} = 2(1/6)(12) = 4\\text{ V}$."],
  },
  // Q52 - Analog Circuits
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "CMOS Logic", type: "MCQ", marks: 2,
    statement: "A symmetrical CMOS inverter drives a load capacitance $C_L = 10\\text{ pF}$ from a supply $V_{DD} = 2\\text{ V}$ at a switching frequency $f = 50\\text{ MHz}$ with activity factor $\\alpha = 1$. The dynamic power dissipation is:",
    options: ["$0.5\\text{ mW}$", "$1.0\\text{ mW}$", "$2.0\\text{ mW}$", "$4.0\\text{ mW}$"],
    correctOptions: ["C"],
    explanation: "$P_{dyn} = \\alpha C_L V_{DD}^2 f = 1 \\times 10^{-11} \\times 4 \\times 5\\times 10^7 = 2\\text{ mW}$.",
    steps: ["$P_{dyn} = C_L V_{DD}^2 f = 10\\text{ pF} \\times 4\\text{ V}^2 \\times 50\\text{ MHz} = 2000\\ \\mu\\text{W} = 2\\text{ mW}$."],
  },
  // Q53 - Digital Circuits
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "DAC / ADC", type: "NAT", marks: 2,
    statement: "An 8-bit successive approximation ADC has a full-scale input voltage range of $0$ to $5.12\\text{ V}$. The step size (resolution, in $\\text{mV}$) of the ADC is ________.",
    natAnswer: 20, natRangeMin: 19.8, natRangeMax: 20.2, natPrecision: 2,
    explanation: "Step size $= \\frac{V_{FS}}{2^n} = \\frac{5120\\text{ mV}}{256} = 20\\text{ mV}$.",
    steps: ["$2^8 = 256$ levels.", "$\\Delta = 5.12\\text{ V} / 256 = 0.02\\text{ V} = 20\\text{ mV}$."],
  },
  // Q54 - Digital Circuits
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "Counters", type: "MCQ", marks: 2,
    statement: "The minimum number of JK flip-flops required to design a synchronous Mod-19 counter is:",
    options: ["$4$", "$5$", "$6$", "$19$"],
    correctOptions: ["B"],
    explanation: "$2^4 = 16 < 19 \\le 32 = 2^5$, so $5$ flip-flops are required.",
    steps: ["$n = \\lceil \\log_2(19) \\rceil = 5$."],
  },
  // Q55 - Digital Circuits
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "K-Map Minimization", type: "MCQ", marks: 2,
    statement: "Consider $F(A,B,C) = \\sum m(0, 2, 4, 5, 6)$. The minimal Sum-of-Products (SOP) expression for $F$ is:",
    options: ["$C' + AB'$", "$C' + A'B$", "$B' + AC'$", "$A' + BC'$"],
    correctOptions: ["A"],
    explanation: "Minterms $0, 2, 4, 6$ form a quad giving $C'$. Minterms $4, 5$ form a pair giving $AB'$.",
    steps: ["Quad $(0,2,4,6) \\Rightarrow C'$.", "Pair $(4,5) \\Rightarrow AB'$.", "Minimal SOP: $C' + AB'$."],
  },
  // Q56 - Control Systems
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "State Space", type: "NAT", marks: 2,
    statement: "A system is given by $\\dot{x} = \\begin{bmatrix} 0 & 1 \\\\ -6 & -5 \\end{bmatrix} x + \\begin{bmatrix} 0 \\\\ 1 \\end{bmatrix} u$. The sum of the eigenvalues (trace of $A$) of the system matrix is ________.",
    natAnswer: -5, natRangeMin: -5, natRangeMax: -5, natPrecision: 0,
    explanation: "Eigenvalues are $-2$ and $-3$. Sum $= \\operatorname{trace}(A) = 0 + (-5) = -5$.",
    steps: ["$\\operatorname{trace}(A) = a_{11} + a_{22} = 0 - 5 = -5$."],
  },
  // Q57 - Control Systems
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Frequency Response", type: "MCQ", marks: 2,
    statement: "For an open-loop transfer function $G(s) = \\dfrac{10}{s(s+1)(s+10)}$, the phase crossover frequency $\\omega_{pc}$ (in $\\text{rad/s}$) is:",
    options: ["$1$", "$\\sqrt{10}$", "$5$", "$10$"],
    correctOptions: ["B"],
    explanation: "$\\angle G(j\\omega) = -90^\\circ - \\tan^{-1}(\\omega) - \\tan^{-1}(\\omega/10) = -180^\\circ \\Rightarrow \\omega_{pc} = \\sqrt{1 \\times 10} = \\sqrt{10}$.",
    steps: ["Set $\\tan^{-1}(\\omega) + \\tan^{-1}(\\omega/10) = 90^\\circ$.", "Then $\\omega(\\omega/10) = 1 \\Rightarrow \\omega_{pc} = \\sqrt{10}\\text{ rad/s}$."],
  },
  // Q58 - Control Systems
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Nyquist Criterion", type: "MCQ", marks: 2,
    statement: "An open-loop transfer function has $P = 1$ pole in the right-half $s$-plane. If the Nyquist plot of $G(s)H(s)$ encircles the point $(-1 + j0)$ once in the **counterclockwise** direction ($N = -1$ clockwise), the number of closed-loop poles in the RHP is:",
    options: ["$0$", "$1$", "$2$", "$3$"],
    correctOptions: ["A"],
    explanation: "$Z = N + P = -1 + 1 = 0$, so the closed-loop system is stable.",
    steps: ["Nyquist formula: $N = Z - P$ (clockwise encirclements).", "Given $N=-1$ and $P=1$: $Z = N + P = 0$."],
  },
  // Q59 - Communications
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "Matched Filter & OOK", type: "MCQ", marks: 2,
    statement: "Equiprobable OOK signals $s_0(t) = 0$ and $s_1(t) = A\\text{ V}$ ($0 \\le t \\le T$, $T = 1\\ \\mu\\text{s}$) are sent over AWGN with two-sided PSD $N_0/2 = 10^{-6}\\text{ W/Hz}$. Using an optimal matched filter receiver, for $P_e = Q(3)$, the required amplitude $A$ is:",
    options: ["$3\\text{ V}$", "$3\\sqrt{2}\\text{ V}$", "$6\\text{ V}$", "$6\\sqrt{2}\\text{ V}$"],
    correctOptions: ["C"],
    explanation: "For OOK, $P_e = Q\\left(\\sqrt{\\frac{A^2 T}{2 N_0}}\\right)$. With $N_0 = 2\\times 10^{-6}$, $A^2/4 = 9 \\Rightarrow A = 6\\text{ V}$.",
    steps: ["$d_{10}^2 = A^2 T = 10^{-6} A^2$.", "$N_0 = 2 \\times 10^{-6}\\text{ W/Hz}$.", "$\\sqrt{d^2/(2N_0)} = \\sqrt{A^2/4} = 3 \\Rightarrow A = 6\\text{ V}$."],
  },
  // Q60 - Communications
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "Frequency Modulation", type: "NAT", marks: 2,
    statement: "An FM signal is given by $s(t) = 10\\cos(2\\pi \\times 10^6 t + 5\\sin(2\\pi \\times 2000 t))$. Using Carson's rule, the approximate transmission bandwidth (in $\\text{kHz}$) is ________.",
    natAnswer: 24, natRangeMin: 24, natRangeMax: 24, natPrecision: 0,
    explanation: "$\\beta = 5$, $f_m = 2\\text{ kHz}$. By Carson's rule, $BW = 2(\\beta + 1)f_m = 2(6)(2) = 24\\text{ kHz}$.",
    steps: ["$\\Delta f = \\beta f_m = 10\\text{ kHz}$.", "$BW = 2(\\Delta f + f_m) = 2(10 + 2) = 24\\text{ kHz}$."],
  },
  // Q61 - Communications
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "Random Processes", type: "NAT", marks: 2,
    statement: "A zero-mean WSS random process $X(t)$ has autocorrelation $R_X(\\tau) = 9e^{-4|\\tau|}$. The average power $E[X^2(t)]$ of the process is ________.",
    natAnswer: 9, natRangeMin: 9, natRangeMax: 9, natPrecision: 0,
    explanation: "Average power $= R_X(0) = 9e^0 = 9\\text{ W}$.",
    steps: ["$E[X^2(t)] = R_X(0) = 9$."],
  },
  // Q62 - Electromagnetics
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Transmission Lines", type: "MSQ", marks: 2,
    statement: "A lossless transmission line with $Z_0 = 50\\ \\Omega$ and length $l = \\lambda/8$ is terminated in $Z_L = (30 + j40)\\ \\Omega$. Which of the following statements is/are **TRUE**?",
    options: [
      "The VSWR on the line is $3$.",
      "The input impedance at the generator end is purely resistive and equal to $150\\ \\Omega$.",
      "If the length were instead $l = \\lambda/4$, the input impedance would be $(30 - j40)\\ \\Omega$.",
      "The first voltage minimum from the load occurs at $d = \\lambda/8$ from the load.",
    ],
    correctOptions: ["A", "B", "C"],
    explanation: "$\\Gamma_L = j0.5$, so $|\\Gamma_L|=0.5 \\Rightarrow S=3$. At $d=\\lambda/8$, $\\Gamma_{in}=+0.5$ (voltage maximum, $Z_{in}=150\\ \\Omega$).",
    steps: ["$\\Gamma_L = \\frac{-20+j40}{80+j40} = j0.5 \\Rightarrow S = 3$.", "$\\Gamma(\\lambda/8) = j0.5 e^{-j\\pi/2} = +0.5 \\Rightarrow Z_{in} = 150\\ \\Omega$ (Vmax).", "$Z_{in}(\\lambda/4) = Z_0^2/Z_L = 30-j40\\ \\Omega$.", "First voltage minimum is at $3\\lambda/8$ from the load."],
  },
  // Q63 - Electromagnetics
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Waveguides", type: "NAT", marks: 2,
    statement: "An air-filled rectangular waveguide has inner dimensions $a = 3\\text{ cm}$ and $b = 1.5\\text{ cm}$. The cutoff frequency (in $\\text{GHz}$) of the dominant $\\text{TE}_{10}$ mode is ________.",
    natAnswer: 5, natRangeMin: 4.98, natRangeMax: 5.02, natPrecision: 2,
    explanation: "$f_{c,10} = \\frac{c}{2a} = \\frac{3\\times 10^8}{2 \\times 0.03} = 5\\text{ GHz}$.",
    steps: ["Dominant mode is $\\text{TE}_{10}$ ($m=1, n=0$).", "$f_c = c/(2a) = 3\\times 10^8 / 0.06 = 5\\text{ GHz}$."],
  },
  // Q64 - Electromagnetics
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Antennas", type: "MCQ", marks: 2,
    statement: "The maximum directivity of a lossless half-wave dipole antenna ($l = \\lambda/2$) is approximately:",
    options: ["$1.5$ ($1.76\\text{ dBi}$)", "$1.64$ ($2.15\\text{ dBi}$)", "$2.0$ ($3.01\\text{ dBi}$)", "$4.0$ ($6.02\\text{ dBi}$)"],
    correctOptions: ["B"],
    explanation: "Standard half-wave dipole has directivity $D = 1.641$ ($2.15\\text{ dBi}$), vs $1.5$ for a Hertzian dipole.",
    steps: ["$D_{\\text{Hertzian}} = 1.5\\ (1.76\\text{ dBi})$.", "$D_{\\lambda/2} = 1.64\\ (2.15\\text{ dBi})$."],
  },
  // Q65 - Electromagnetics
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Skin Depth", type: "MCQ", marks: 2,
    statement: "For a good conductor, if the frequency of an incident electromagnetic wave is increased by a factor of $4$, the skin depth $\\delta$:",
    options: ["Increases by a factor of $2$", "Decreases by a factor of $2$", "Decreases by a factor of $4$", "Remains unchanged"],
    correctOptions: ["B"],
    explanation: "$\\delta = \\frac{1}{\\sqrt{\\pi f \\mu \\sigma}} \\propto f^{-1/2}$. Increasing $f$ by $4\\times$ halves $\\delta$.",
    steps: ["$\\delta_2 / \\delta_1 = \\sqrt{f_1/f_2} = \\sqrt{1/4} = 1/2$."],
  },
];

export function buildEcFullLengthQuestions(idPrefix: string): StoredQuestion[] {
  const ga = buildGeneralAptitudeQuestions("EC", idPrefix);
  const tech1 = EC_ONE_MARK.map((spec, i) => materialize(idPrefix, 11 + i, spec));
  const tech2 = EC_TWO_MARK.map((spec, i) => materialize(idPrefix, 36 + i, spec));
  return [...ga, ...tech1, ...tech2];
}
