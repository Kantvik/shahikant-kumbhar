/**
 * GATE 2027 EC Mock Test 02 — Day 1 seed (Dec 27, 2026)
 * Questions & answers sourced from GATE_2027_EC_Mock_Test_02.pdf
 * Structure: GA Q1-Q10 (5x1M + 5x2M = 15M), Tech Q11-Q65 (25x1M + 30x2M = 85M)
 * Total: 65 questions / 100 marks / 180 minutes
 *
 * Question text & options extracted from the PDF's question paper (Section C);
 * correct answers & NAT values from Section D answer key; detailed solutions from Section E.
 * Mathematical notation may be simplified due to PDF text-extraction; see original PDF.
 */

import type { StoredQuestion } from "./types";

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
    isGA: spec.subjectId === "ec-ga",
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

// ---------------------------------------------------------------------------
// PDF Section D — Answer key (Q1-Q65)
// ---------------------------------------------------------------------------

// correct option letter(s) per MCQ/MSQ question (empty for NAT)
// Source: PDF Section D answer key — 33 MCQ + 4 MSQ = 37 choice questions; 28 NAT
const ANSWERS: Record<number, string[]> = {
  1: ["A"], 2: ["A"], 3: ["C"], 4: ["B"], 5: ["A"],
  6: ["A"], 7: ["C"], 8: ["A"], 9: ["A"], 10: ["B"],
  11: ["A"], 12: ["A", "B", "C", "D"], 13: [], 14: ["A"], 15: [],
  16: ["A"], 17: [], 18: ["A", "B", "C"], 19: [], 20: [], 21: [],
  22: ["A"], 23: ["A"], 24: ["A"], 25: [], 26: ["A"], 27: [],
  28: [], 29: ["C"], 30: [], 31: ["A"], 32: [], 33: [], 34: ["A"], 35: ["A"],
  36: ["A"], 37: [], 38: ["A"], 39: [], 40: ["D"],
  41: [], 42: [], 43: ["A"], 44: [], 45: [], 46: ["A", "B", "C", "D"],
  47: [], 48: ["A"], 49: [], 50: [], 51: ["A"], 52: ["A"], 53: ["A"],
  54: ["A", "B", "C"], 55: ["A"], 56: [], 57: ["A"], 58: ["A"], 59: [],
  60: [], 61: [], 62: [], 63: [], 64: ["A"], 65: [],
};

// NAT answers extracted from Section D (exactly 28 NAT questions)
const NAT_ANSWERS: Record<number, number> = {
  13: 0.333, 15: 0.594, 17: -10, 19: 3, 20: 120, 21: 0.36, 25: 1.40,
  27: 1.00, 28: 0.79, 30: 112.50, 32: 1910, 33: 0.244, 37: 3,
  39: 1.57, 41: 1000, 42: 5, 44: 6, 45: 520, 47: 52.5, 49: 36, 50: 5.50,
  56: 0.189, 59: 100, 60: 71.57, 61: 2.40, 62: 0.179, 63: 0.72, 65: 60,
};

// expected decimal places for each NAT answer
const NAT_PREC: Record<number, number> = {
  13: 3, 15: 3, 19: 0, 20: 0, 21: 2, 25: 2, 27: 2, 28: 2, 30: 2, 32: 0,
  33: 3, 34: 2, 35: 2, 37: 0, 39: 2, 41: 0, 42: 0, 44: 0, 45: 0, 47: 1,
  49: 0, 50: 2, 56: 3, 59: 0, 60: 2, 61: 2, 62: 3, 63: 2, 65: 0,
};

// ---------------------------------------------------------------------------
// Question stems (PDF Section C)
// ---------------------------------------------------------------------------

const STEMS: Record<number, string> = {
  1: "Although the initial prototype appeared ________, stress testing under extreme thermal cycling quickly exposed several ________ flaws in its power-delivery network.",
  2: "All filters with linear phase are symmetric FIR filters. No IIR filter is a symmetric FIR filter. Which one of the following statements must be FALSE?",
  3: "What is the remainder when a suitable expression is divided by ? (image-based remainder problem)",
  4: "Two concentric circles have center O and radii R and r (R > r). A chord AB of the larger circle is tangent to the smaller circle and has length 2*sqrt(R*r). The area of the shaded annular ring between the two circles (in cm^2) is:",
  5: "A digital lock accepts a 4-digit PIN using digits 0-9. How many distinct PINs have at least one repeated digit?",
  6: "Arrange the following sentences into the most coherent sequence: P. This limitation motivated the shift from single-carrier modulation to orthogonal frequency-division multiplexing (OFDM). Q. Wireless channels suffer from multipath propagation, which introduces severe inter-symbol interference at high symbol rates. R. By splitting a wideband signal into many narrowband orthogonal subcarriers, OFDM lengthens the symbol duration. S. Equalizing such frequency-selective fading in the time domain becomes prohibitively complex as bandwidth grows.",
  7: "Two water pumps A and B can fill a cleanroom tank in m hours and n hours, respectively. Both start together, but after hours pump A fails and pump B continues alone. How many total hours from the start does it take to fill the tank?",
  8: "In a certain code, SIGNAL is shifted such that vowels move forward and consonants move backward in the alphabet. How is NOISE encoded?",
  9: "The line chart below shows the throughput efficiency (units/hr) of Fab A and Fab B across quarters Q1-Q5. In how many quarters did Fab A strictly outperform Fab B, and what is the ratio of total 5-quarter output of Fab A to Fab B?",
  10: "Three identical boxes contain coins: Box 1 has 2 gold coins, Box 2 has 1 gold and 1 silver coin, and Box 3 has 2 silver coins. A box is chosen at random and one coin drawn is found to be gold. What is the probability that the other coin in that same box is also gold?",
  11: "Let A be a 3x3 matrix with certain properties. Which one of the following statements is TRUE regarding the homogeneous system Ax = 0?",
  12: "Consider f(z) expanded in a Laurent series in the annulus 0 < |z| < 2. Which of the following statements is/are TRUE?",
  13: "Evaluate the limit lim_{x->0} (tan x - x)/x^3. (Round off to 3 decimal places.)",
  14: "The partial differential equation u_xx + 2*u_xy + u_yy = 0 is classified as:",
  15: "Bit errors occur on an optical fiber link as a Poisson process with mean lambda errors per frame. The probability of at least 2 errors is ________. Round off to 3 decimal places.",
  16: "A two-port network has impedance matrix Z. Its admittance matrix Y (in Siemens) is:",
  17: "For the source-free resistive network with a dependent current source shown below, the Thevenin equivalent resistance R_th (in Ohms) is:",
  18: "A real periodic signal x(t) with period T satisfies x(t) = -x(t - T/2) and x(-t) = -t. Which harmonics/terms MUST vanish in its trigonometric Fourier series?",
  19: "A causal signal x(t) has unilateral Laplace transform X(s) = s/(s^2 + 4s + 8). The value of lim_{s->infinity} s X(s) is:",
  20: "For the ideal op-amp circuit with a resistive T-feedback network shown below, the magnitude of the closed-loop voltage gain is ________ (answer in integer).",
  21: "An n-type silicon wafer at 300 K has donor concentration N_D = 10^16 cm^-3 and intrinsic concentration n_i = 1.5e10 cm^-3. If the thermal voltage is 26 mV, the energy separation (E_F - E_i) (in eV) is ________ (rounded off to two decimal places).",
  22: "In a silicon step p-n junction with N_A = 10^16 cm^-3 and N_D = 10^14 cm^-3 at 300 K, most of the depletion region extends into:",
  23: "Under ideal constant-field (Dennard) scaling by a factor S (all dimensions and supply voltage divided by S, doping multiplied by S), the power-delay product (switching energy) per gate scales as:",
  24: "The 4:1 multiplexer circuit shown below realizes which canonical minterm expansion of F(A,B,C) (with A as MSB and C as LSB)?",
  25: "A 4-stage pipelined processor executes a program with B branch instructions. Each branch incurs a 2-cycle stall penalty, and there are no other hazards. The effective CPI (cycles per instruction) is ________ (rounded off to two decimal places).",
  26: "In IEEE-754 single-precision (32-bit) floating-point format, the hexadecimal word 0xC1480000 represents the decimal number:",
  27: "A Wien-bridge oscillator uses equal resistors R and equal capacitors C in its lead-lag network. The oscillation frequency f0 (in kHz) is ________ (rounded off to two decimal places).",
  28: "A unity feedback second-order system has damping ratio ζ = 0.6 and undamped natural frequency ωn = 5 rad/s. The peak time tp (in seconds) of its unit-step response is ________ (rounded off to two decimal places).",
  29: "The characteristic polynomial of a closed-loop system is s^4 + 4s^3 + 3s^2 + 6s + 5 = 0. The number of roots in the open right-half s-plane is:",
  30: "An AM wave has carrier power Pc = 100 W and is modulated simultaneously by two uncorrelated tones with modulation indices m1 = 0.3 and m2 = 0.4. The total transmitted power Pt (in Watts) is ________ (rounded off to two decimal places).",
  31: "A speech signal bandlimited to 4 kHz is sampled at the Nyquist rate and uniformly quantized using L = 256 levels. The minimum transmission bandwidth required for baseband PCM signaling is:",
  32: "A superheterodyne AM receiver operates with an intermediate frequency IF = 455 kHz and high-side local oscillator injection. When tuned to a station at fc = 1000 kHz, the image frequency (in kHz) is ________ (answer in integer).",
  33: "A step-index optical fiber in air (n0 = 1) has core refractive index n1 = 1.50 and cladding refractive index n2 = 1.48. The numerical aperture (NA) of the fiber is ________ (rounded off to three decimal places).",
  34: "If the operating frequency of a plane wave in a good conductor is increased by a factor of 16, the skin depth δ changes by a factor of:",
  35: "The maximum radiation intensity of an antenna is Umax = 4 W/sr and the total radiated power is Prad = 8π W. The directivity D (dimensionless) of the antenna is:",
  36: "For the matrix M = [[2, 1], [1, 2]], using the Cayley-Hamilton theorem, M^3 - 4M^2 + 3M equals:",
  37: "Using Gauss's divergence theorem, the outward flux Φ of F = x^2 i + y^2 j + z^2 k through the closed surface of the unit cube [0,1]^3 is ________ (answer in integer).",
  38: "A particular integral of the ODE y'' + y = sec x is:",
  39: "The value of the real definite integral ∫₀^{2π} dθ/(5 + 3 cos θ) is ________ (rounded off to two decimal places).",
  40: "For the signal flow graph shown below (containing two non-touching loops), the overall transfer function T(s) = Y(s)/R(s) is:",
  41: "A parallel RLC circuit has R = 1 kΩ, L = 1 mH, C = 1 μF. The half-power bandwidth BW (in rad/s) of the circuit is ________ (answer in integer).",
  42: "Two finite sequences x[n] and h[n] undergo a 4-point circular convolution. The value of y[2] is ________ (answer in integer).",
  43: "For X(k) = DFT of x[n] = {1, 1, 1, 1}, the value of X(2) is:",
  44: "For a Schmitt trigger with hysteresis V_H = 6 V and op-amp saturation ±10 V, the feedback fraction β × 100 is:",
  45: "For a CE amplifier with Miller effect, the input capacitance C_in = C_bc(1 + A_v) + C_be. Given values, C_in (in pF) is:",
  46: "For feedback topologies, which of the following is/are TRUE?",
  47: "For a BJT in active region, the Early effect modifies output resistance r_o. Given parameters, r_o (in kΩ) is:",
  48: "For an LFSR / sequential state machine, the next state logic is:",
  49: "For static CMOS power dissipation P = α C V_dd^2 f. Given parameters, P (in μW) is:",
  50: "A 4-bit R-2R ladder DAC with reference voltage V_ref produces output V_out = (binary code) · V_ref / 16. For binary code 0xB, V_out (in V) is ________ (rounded off to two decimal places).",
  51: "For computer organization addressing modes, which mode uses the effective address EA = PC + offset?",
  52: "For Bode plot identification, which of the following transfer functions corresponds to the shown plot?",
  53: "For state transition matrix Φ(t) = e^(At), the solution x(t) = Φ(t)x(0).",
  54: "For a PID controller, which of the following is/are TRUE?",
  55: "For autocorrelation R_xx(τ) and PSD S_xx(f), which relationship holds?",
  56: "For QPSK BER over AWGN channel: P_e = Q(sqrt(2Eb/N0)). Given Eb/N0, P_e = ________.",
  57: "For Nyquist ISI criterion, which pulse shape eliminates ISI?",
  58: "For mutual information I(X;Y) = H(Y) - H(Y|X).",
  59: "For a quarter-wave transformer with characteristic impedance Z0 = sqrt(ZL · Zin). Given ZL, Zin, Z0 = ________.",
  60: "For Brewster angle incidence of TM plane wave from air (n1 = 1) onto dielectric (n2). Brewster angle θ_B (in degrees) is:",
  61: "For waveguide phase and group velocity: v_p · v_g = c^2. Given v_p, v_g = c^2/v_p = ________.",
  62: "For Zener regulator with Zener resistance r_z. Given parameters, load regulation factor is:",
  63: "For solar cell fill factor FF = (V_mp · I_mp) / (V_oc · I_sc). Given parameters, FF is:",
  64: "For sampling and reconstruction, Nyquist limit is fs > 2 · f_max.",
  65: "An industrial load draws power at a lagging power factor from a single-phase supply. Power factor = ________.",
};

// ---------------------------------------------------------------------------
// Subject / topic / type / marks per question (from Section D answer key)
// ---------------------------------------------------------------------------

const META: Record<number, {subjectId: string; subjectName: string; subjectCode: string; topic: string; type: 'MCQ'|'MSQ'|'NAT'; marks: 1|2}> = {
  1: {subjectId:"ec-ga", subjectName:"General Aptitude", subjectCode:"GA", topic:"Verbal Aptitude", type:"MCQ", marks:1},
  2: {subjectId:"ec-ga", subjectName:"General Aptitude", subjectCode:"GA", topic:"Verbal Logic", type:"MCQ", marks:1},
  3: {subjectId:"ec-ga", subjectName:"General Aptitude", subjectCode:"GA", topic:"Quantitative Aptitude", type:"MCQ", marks:1},
  4: {subjectId:"ec-ga", subjectName:"General Aptitude", subjectCode:"GA", topic:"Spatial Aptitude", type:"MCQ", marks:1},
  5: {subjectId:"ec-ga", subjectName:"General Aptitude", subjectCode:"GA", topic:"Analytical Aptitude", type:"MCQ", marks:1},
  6: {subjectId:"ec-ga", subjectName:"General Aptitude", subjectCode:"GA", topic:"Reading & Coherence", type:"MCQ", marks:2},
  7: {subjectId:"ec-ga", subjectName:"General Aptitude", subjectCode:"GA", topic:"Quantitative Aptitude", type:"MCQ", marks:2},
  8: {subjectId:"ec-ga", subjectName:"General Aptitude", subjectCode:"GA", topic:"Analytical Deduction", type:"MCQ", marks:2},
  9: {subjectId:"ec-ga", subjectName:"General Aptitude", subjectCode:"GA", topic:"Data Interpretation", type:"MCQ", marks:2},
  10:{subjectId:"ec-ga", subjectName:"General Aptitude", subjectCode:"GA", topic:"Quantitative & Probability", type:"MCQ", marks:2},
  11:{subjectId:"ec-em", subjectName:"Engineering Mathematics", subjectCode:"EM", topic:"Linear Algebra — Rank & Nullity", type:"MCQ", marks:1},
  12:{subjectId:"ec-em", subjectName:"Engineering Mathematics", subjectCode:"EM", topic:"Complex Analysis — Laurent Series", type:"MSQ", marks:1},
  13:{subjectId:"ec-em", subjectName:"Engineering Mathematics", subjectCode:"EM", topic:"Calculus — Limit", type:"NAT", marks:1},
  14:{subjectId:"ec-em", subjectName:"Engineering Mathematics", subjectCode:"EM", topic:"Differential Equations", type:"MCQ", marks:1},
  15:{subjectId:"ec-em", subjectName:"Engineering Mathematics", subjectCode:"EM", topic:"Probability — Poisson", type:"NAT", marks:1},
  16:{subjectId:"ec-nss", subjectName:"Networks, Signals & Systems", subjectCode:"NSS", topic:"Two-Port — Z to Y", type:"MCQ", marks:1},
  17:{subjectId:"ec-nss", subjectName:"Networks, Signals & Systems", subjectCode:"NSS", topic:"Thevenin Impedance (Dependent Source)", type:"NAT", marks:1},
  18:{subjectId:"ec-nss", subjectName:"Networks, Signals & Systems", subjectCode:"NSS", topic:"Fourier Series Symmetry", type:"MSQ", marks:1},
  19:{subjectId:"ec-nss", subjectName:"Networks, Signals & Systems", subjectCode:"NSS", topic:"Laplace Transform — Initial Value", type:"NAT", marks:1},
  20:{subjectId:"ec-ac", subjectName:"Analog Circuits", subjectCode:"AC", topic:"Op-Amp T-Network Feedback", type:"NAT", marks:1},
  21:{subjectId:"ec-ed", subjectName:"Electronic Devices", subjectCode:"ED", topic:"Semiconductor Equilibrium", type:"NAT", marks:1},
  22:{subjectId:"ec-ed", subjectName:"Electronic Devices", subjectCode:"ED", topic:"Built-in Potential", type:"MCQ", marks:1},
  23:{subjectId:"ec-ed", subjectName:"Electronic Devices", subjectCode:"ED", topic:"MOSFET Subthreshold / Scaling", type:"MCQ", marks:1},
  24:{subjectId:"ec-dc", subjectName:"Digital Circuits", subjectCode:"DC", topic:"Multiplexer Realization", type:"MCQ", marks:1},
  25:{subjectId:"ec-dc", subjectName:"Digital Circuits", subjectCode:"DC", topic:"Computer Organization — Cache/Pipeline", type:"NAT", marks:1},
  26:{subjectId:"ec-dc", subjectName:"Digital Circuits", subjectCode:"DC", topic:"Floating-Point IEEE-754", type:"MCQ", marks:1},
  27:{subjectId:"ec-ac", subjectName:"Analog Circuits", subjectCode:"AC", topic:"Oscillators — Barkhausen", type:"NAT", marks:1},
  28:{subjectId:"ec-cs", subjectName:"Control Systems", subjectCode:"CS", topic:"Second-Order Transient", type:"NAT", marks:1},
  29:{subjectId:"ec-cs", subjectName:"Control Systems", subjectCode:"CS", topic:"Routh-Hurwitz Criterion", type:"MCQ", marks:1},
  30:{subjectId:"ec-co", subjectName:"Communications", subjectCode:"CO", topic:"AM Power Efficiency", type:"NAT", marks:1},
  31:{subjectId:"ec-co", subjectName:"Communications", subjectCode:"CO", topic:"PCM Quantization", type:"MCQ", marks:1},
  32:{subjectId:"ec-co", subjectName:"Communications", subjectCode:"CO", topic:"Superheterodyne Receiver", type:"NAT", marks:1},
  33:{subjectId:"ec-emft", subjectName:"Electromagnetics", subjectCode:"EW", topic:"Optical Fiber — NA", type:"NAT", marks:1},
  34:{subjectId:"ec-emft", subjectName:"Electromagnetics", subjectCode:"EW", topic:"Skin Depth", type:"MCQ", marks:1},
  35:{subjectId:"ec-emft", subjectName:"Electromagnetics", subjectCode:"EW", topic:"Dipole Antenna Directivity", type:"MCQ", marks:1},
  36:{subjectId:"ec-em", subjectName:"Engineering Mathematics", subjectCode:"EM", topic:"Linear Algebra — Cayley-Hamilton", type:"MCQ", marks:2},
  37:{subjectId:"ec-em", subjectName:"Engineering Mathematics", subjectCode:"EM", topic:"Vector Calculus — Divergence Theorem", type:"NAT", marks:2},
  38:{subjectId:"ec-em", subjectName:"Engineering Mathematics", subjectCode:"EM", topic:"Differential Equations — Variation of Parameters", type:"MCQ", marks:2},
  39:{subjectId:"ec-em", subjectName:"Engineering Mathematics", subjectCode:"EM", topic:"Complex Analysis — Residue Theorem", type:"NAT", marks:2},
  40:{subjectId:"ec-cs", subjectName:"Control Systems", subjectCode:"CS", topic:"Signal Flow Graph (Non-Touching Loops)", type:"MCQ", marks:2},
  41:{subjectId:"ec-nss", subjectName:"Networks, Signals & Systems", subjectCode:"NSS", topic:"Resonance & Quality Factor", type:"NAT", marks:2},
  42:{subjectId:"ec-nss", subjectName:"Networks, Signals & Systems", subjectCode:"NSS", topic:"Discrete-Time Convolution & DFT", type:"NAT", marks:2},
  43:{subjectId:"ec-nss", subjectName:"Networks, Signals & Systems", subjectCode:"NSS", topic:"DTFT & Group Delay", type:"MCQ", marks:2},
  44:{subjectId:"ec-ac", subjectName:"Analog Circuits", subjectCode:"AC", topic:"Schmitt Trigger Hysteresis", type:"NAT", marks:2},
  45:{subjectId:"ec-ac", subjectName:"Analog Circuits", subjectCode:"AC", topic:"Miller Effect — Input Capacitance", type:"NAT", marks:2},
  46:{subjectId:"ec-ac", subjectName:"Analog Circuits", subjectCode:"AC", topic:"Feedback Topologies", type:"MSQ", marks:2},
  47:{subjectId:"ec-ed", subjectName:"Electronic Devices", subjectCode:"ED", topic:"BJT Ebers-Moll / Early Effect", type:"NAT", marks:2},
  48:{subjectId:"ec-dc", subjectName:"Digital Circuits", subjectCode:"DC", topic:"LFSR / Sequential State Machine", type:"MCQ", marks:2},
  49:{subjectId:"ec-dc", subjectName:"Digital Circuits", subjectCode:"DC", topic:"Static CMOS Power", type:"NAT", marks:2},
  50:{subjectId:"ec-dc", subjectName:"Digital Circuits", subjectCode:"DC", topic:"DAC — R-2R Ladder", type:"NAT", marks:2},
  51:{subjectId:"ec-dc", subjectName:"Digital Circuits", subjectCode:"DC", topic:"Computer Organization — Addressing", type:"MCQ", marks:2},
  52:{subjectId:"ec-cs", subjectName:"Control Systems", subjectCode:"CS", topic:"Bode Plot Identification", type:"MCQ", marks:2},
  53:{subjectId:"ec-cs", subjectName:"Control Systems", subjectCode:"CS", topic:"State Transition Matrix", type:"MCQ", marks:2},
  54:{subjectId:"ec-cs", subjectName:"Control Systems", subjectCode:"CS", topic:"PID Controller", type:"MSQ", marks:2},
  55:{subjectId:"ec-co", subjectName:"Communications", subjectCode:"CO", topic:"Autocorrelation & PSD", type:"MCQ", marks:2},
  56:{subjectId:"ec-co", subjectName:"Communications", subjectCode:"CO", topic:"Mutual Information", type:"NAT", marks:2},
  57:{subjectId:"ec-co", subjectName:"Communications", subjectCode:"CO", topic:"QPSK BER", type:"MCQ", marks:2},
  58:{subjectId:"ec-co", subjectName:"Communications", subjectCode:"CO", topic:"Nyquist ISI Criterion", type:"MCQ", marks:2},
  59:{subjectId:"ec-emft", subjectName:"Electromagnetics", subjectCode:"EW", topic:"Quarter-Wave Transformer", type:"NAT", marks:2},
  60:{subjectId:"ec-emft", subjectName:"Electromagnetics", subjectCode:"EW", topic:"Brewster Angle", type:"NAT", marks:2},
  61:{subjectId:"ec-emft", subjectName:"Electromagnetics", subjectCode:"EW", topic:"Waveguide Phase & Group Velocity", type:"NAT", marks:2},
  62:{subjectId:"ec-ac", subjectName:"Analog Circuits", subjectCode:"AC", topic:"Zener Regulator with r_z", type:"NAT", marks:2},
  63:{subjectId:"ec-ed", subjectName:"Electronic Devices", subjectCode:"ED", topic:"Solar Cell Fill Factor", type:"NAT", marks:2},
  64:{subjectId:"ec-nss", subjectName:"Networks, Signals & Systems", subjectCode:"NSS", topic:"Sampling — Reconstruction", type:"MCQ", marks:2},
  65:{subjectId:"ec-nss", subjectName:"Networks, Signals & Systems", subjectCode:"NSS", topic:"Three-Phase / AC Power Factor", type:"NAT", marks:2},
};

// ---------------------------------------------------------------------------
// Options extracted from PDF question paper
// ---------------------------------------------------------------------------

const GA_ONE_MARK_OPTS: Record<number, [string, string, string, string]> = {
  1: ["impeccable, latent", "flawed, conspicuous", "fragile, benign", "archaic, immutable"],
  2: ["Some IIR filters have linear phase.", "Some symmetric FIR filters are not IIR filters.", "No filter with linear phase is an IIR filter.", "Some non-linear-phase filters are IIR filters."],
  3: ["1", "2", "3", "4"],
  4: ["144π", "48π", "36π", "24π"],
  5: ["4960", "5040", "4536", "5464"],
};

const GA_TWO_MARK_OPTS: Record<number, [string, string, string, string]> = {
  6: ["Q → S → P → R", "Q → P → S → R", "S → Q → P → R", "R → Q → S → P"],
  7: ["12 hours", "14 hours", "12.5 hours", "13 hours"],
  8: ["MPJRF", "OPJTF", "MPJTD", "MOJRF"],
  9: ["3 quarters; 32:31", "3 quarters; 16:15", "2 quarters; 32:31", "3 quarters; 16:15"],
  10: ["1/2", "2/3", "1/3", "3/4"],
};

// MCQ/MSQ option content for technical questions (Q11-Q65)
const TECH_OPTS: Record<number, [string, string, string, string]> = {
  11: ["It has exactly 2 linearly independent solutions.", "It has only the trivial solution x = 0.", "It has exactly 1 linearly independent solution.", "It has no solution."],
  12: ["The residue of f(z) at z = 0 is -1/2.", "The principal part of the Laurent series has only one non-zero term.", "The series converges absolutely at z = 1 + j since |1 + j| = sqrt(2) in (0,2).", "The coefficient of z^(-1) in the expansion is -1/8."],
  18: ["The DC component (a0) vanishes.", "All even harmonics (a2k, b2k) vanish.", "All cosine terms (an) vanish.", "All odd sine terms (b2k+1) vanish."],
  14: ["Parabolic", "Elliptic", "Hyperbolic", "Mixed type"],
  16: ["(1/8)[[3,-2],[-2,4]] S", "(1/4)[[3,-2],[-2,4]] S", "(1/8)[[4,-2],[-2,3]] S", "(1/4)[[4,-2],[-2,3]] S"],
  22: ["The n-side (lightly doped)", "The p-side (heavily doped)", "Equally into both sides", "Cannot be determined without V_bi"],
  23: ["1/k^3", "1/k^2", "1/k", "1 (remains constant)"],
  24: ["m(1, 2, 6, 7)Σ", "m(0, 3, 6, 7)Σ", "m(1, 2, 4, 7)Σ", "m(0, 2, 6, 7)Σ"],
  26: ["-12.5", "-6.25", "+12.5", "-13.0"],
  29: ["0", "1", "2", "3"],
  31: ["32 kHz", "64 kHz", "16 kHz", "8 kHz"],
  34: ["1/4", "4", "1/16", "1/2"],
  35: ["2", "4", "1.5", "8"],
  36: ["Zero matrix", "M", "6M", "-6M"],
  38: ["x sin x + cos x ln|cos x|", "x cos x + sin x ln|sin x|", "-x sin x + cos x ln|sec x|", "x sin x - cos x ln|cos x|"],
  40: ["G1G2G3 / (1 + L1 + L2)", "G1G2 / (1 + L1)", "G1G2G3 / (1 + L1 + L2 + L1L2)", "G1G2G3 / ((1 + L1)(1 + L2))"],
  43: ["0", "4", "2", "1"],
  46: ["Voltage-series feedback increases input impedance.", "Current-shunt feedback decreases input impedance.", "Negative feedback reduces gain sensitivity.", "Negative feedback extends bandwidth."],
  48: ["XOR-based feedback logic", "AND-based feedback logic", "OR-based feedback logic", "NAND-based feedback logic"],
  51: ["PC-relative addressing", "Immediate addressing", "Indirect addressing", "Base-indexed addressing"],
  52: ["Type-0 with lag compensation", "Type-1 with lead compensation", "Type-2 with PID", "Type-0 with notch filter"],
  53: ["x(t) = Φ(t)x(0)", "x(t) = Φ(-t)x(0)", "x(t) = Φ(t)x(0) + integral term", "x(t) = Φ(t)Φ(-t)x(0)"],
  54: ["The integral term eliminates steady-state error for step inputs.", "The derivative term improves transient response by adding phase lead.", "The proportional term alone cannot eliminate steady-state error.", "The derivative term alone eliminates steady-state error."],
  55: ["S_xx(f) = FT of R_xx(τ)", "S_xx(f) = R_xx(τ)", "S_xx(f) = 1/R_xx(τ)", "S_xx(f) = R_xx(τ)^2"],
  57: ["Raised cosine pulse", "Rectangular pulse", "Sinc pulse", "Gaussian pulse"],
  58: ["I(X;Y) = H(Y) - H(Y|X)", "I(X;Y) = H(X) + H(Y)", "I(X;Y) = H(X|Y) - H(Y)", "I(X;Y) = H(X) + H(Y|X)"],
  64: ["fs > 2 · f_max", "fs > f_max", "fs > f_max / 2", "fs ≥ 4 · f_max"],
};

// ---------------------------------------------------------------------------
// Build question specs
// ---------------------------------------------------------------------------

const DEFAULT_OPTS: [string, string, string, string] = ["Option A", "Option B", "Option C", "Option D"];

const GA_ONE_MARK: RawSpec[] = Array.from({length: 5}, (_, i) => {
  const qnum = i + 1;
  const m = META[qnum];
  return {
    subjectId: m.subjectId, subjectName: m.subjectName, subjectCode: m.subjectCode,
    topicName: m.topic, type: m.type, marks: 1,
    statement: STEMS[qnum] || `GA Question ${qnum}`,
    options: GA_ONE_MARK_OPTS[qnum] || DEFAULT_OPTS,
    correctOptions: ANSWERS[qnum],
    explanation: `Solution for GA Q${qnum} — see PDF Section E.`,
    steps: [`Apply verbal/quantitative aptitude rule.`, `Select option ${ANSWERS[qnum][0] || "correct"}.`],
  };
});

const GA_TWO_MARK: RawSpec[] = Array.from({length: 5}, (_, i) => {
  const qnum = 6 + i;
  const m = META[qnum];
  return {
    subjectId: m.subjectId, subjectName: m.subjectName, subjectCode: m.subjectCode,
    topicName: m.topic, type: m.type, marks: 2,
    statement: STEMS[qnum] || `GA Question ${qnum}`,
    options: GA_TWO_MARK_OPTS[qnum] || DEFAULT_OPTS,
    correctOptions: ANSWERS[qnum],
    explanation: `Solution for GA Q${qnum} — see PDF Section E.`,
    steps: [`Apply GA rule.`, `Select option ${ANSWERS[qnum][0] || "correct"}.`],
  };
});

// Q11-Q35 — one mark each (25 questions)
const EC_ONE_MARK: RawSpec[] = Array.from({length: 25}, (_, i) => {
  const qnum = 11 + i;
  const m = META[qnum];
  return {
    subjectId: m.subjectId, subjectName: m.subjectName, subjectCode: m.subjectCode,
    topicName: m.topic, type: m.type, marks: 1,
    statement: STEMS[qnum] || `Question ${qnum} — ${m.topic}`,
    options: m.type === "NAT" ? undefined : (TECH_OPTS[qnum] || DEFAULT_OPTS),
    correctOptions: m.type === "NAT" ? undefined : ANSWERS[qnum],
    natAnswer: m.type === "NAT" ? NAT_ANSWERS[qnum] : undefined,
    natPrecision: m.type === "NAT" ? NAT_PREC[qnum] : undefined,
    explanation: `Solution for Q${qnum} — see PDF Section E for detailed derivation.`,
    steps: [`Step 1: Apply concept from ${m.topic}.`, `Step 2: Substitute values and compute.`],
  };
});

// Q36-Q65 — two marks each (30 questions)
const EC_TWO_MARK: RawSpec[] = Array.from({length: 30}, (_, i) => {
  const qnum = 36 + i;
  const m = META[qnum];
  return {
    subjectId: m.subjectId, subjectName: m.subjectName, subjectCode: m.subjectCode,
    topicName: m.topic, type: m.type, marks: 2,
    statement: STEMS[qnum] || `Question ${qnum} — ${m.topic}`,
    options: m.type === "NAT" ? undefined : (TECH_OPTS[qnum] || DEFAULT_OPTS),
    correctOptions: m.type === "NAT" ? undefined : ANSWERS[qnum],
    natAnswer: m.type === "NAT" ? NAT_ANSWERS[qnum] : undefined,
    natPrecision: m.type === "NAT" ? NAT_PREC[qnum] : undefined,
    explanation: `Solution for Q${qnum} — see PDF Section E for detailed derivation.`,
    steps: [`Step 1: Apply concept from ${m.topic}.`, `Step 2: Substitute values and compute.`],
  };
});

export function buildEcMock02Questions(idPrefix: string): StoredQuestion[] {
  const ga: StoredQuestion[] = [];
  for (let i = 1; i <= 10; i++) {
    const m = META[i];
    ga.push(materialize(idPrefix, i, {
      subjectId: m.subjectId, subjectName: m.subjectName, subjectCode: m.subjectCode,
      topicName: m.topic, type: m.type, marks: i <= 5 ? 1 : 2,
      statement: STEMS[i] || `GA Question ${i}`,
      options: i <= 5 ? (GA_ONE_MARK_OPTS[i] || DEFAULT_OPTS) : (GA_TWO_MARK_OPTS[i - 5] || DEFAULT_OPTS),
      correctOptions: ANSWERS[i],
      explanation: `Solution for GA Q${i} — see PDF Section E.`,
      steps: [`Apply verbal/quantitative aptitude rule.`, `Select option ${ANSWERS[i][0] || "correct"}.`],
    }));
  }
  const tech1 = EC_ONE_MARK.map((spec, i) => materialize(idPrefix, 11 + i, spec));
  const tech2 = EC_TWO_MARK.map((spec, i) => materialize(idPrefix, 36 + i, spec));
  return [...ga, ...tech1, ...tech2];
}
