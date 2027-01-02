import type { StoredQuestion } from "./types";

interface RawQ {
  subjectId: string;
  subjectName: string;
  subjectCode: string;
  isGA?: boolean;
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

function build(prefix: string, items: RawQ[]): StoredQuestion[] {
  const labels = ["A", "B", "C", "D"] as const;
  return items.map((spec, idx) => {
    const id = `${prefix}-q${String(idx + 1).padStart(2, "0")}`;
    return {
      id,
      paperCode: "EC",
      subjectId: spec.subjectId,
      subjectName: spec.subjectName,
      subjectCode: spec.subjectCode,
      isGA: Boolean(spec.isGA),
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
        ? [{ id: `${id}-img-1`, svgMarkup: spec.svg.markup, caption: spec.svg.caption, altText: spec.svg.alt }]
        : [],
      correctOptions: spec.correctOptions ?? [],
      natAnswer: spec.natAnswer ?? null,
      natRangeMin: spec.natRangeMin ?? null,
      natRangeMax: spec.natRangeMax ?? null,
      natTolerance:
        spec.type === "NAT"
          ? spec.natPrecision === 0
            ? 0.05
            : Math.max(0.01, Math.pow(10, -(spec.natPrecision ?? 2)) * 2)
          : null,
      natPrecision: spec.natPrecision ?? 2,
      explanation: spec.explanation,
      solutionSteps: spec.steps,
      difficulty: "HARD",
    };
  });
}

const SVG_JAN02_THEVENIN = `<svg viewBox="0 0 360 150" width="360" height="150" xmlns="http://www.w3.org/2000/svg">
  <rect width="360" height="150" fill="#fff"/>
  <line x1="50" y1="35" x2="290" y2="35" stroke="#17365d" stroke-width="2"/>
  <line x1="50" y1="120" x2="290" y2="120" stroke="#17365d" stroke-width="2"/>
  <rect x="62" y="55" width="16" height="45" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <line x1="70" y1="35" x2="70" y2="55" stroke="#222" stroke-width="1.8"/>
  <line x1="70" y1="100" x2="70" y2="120" stroke="#222" stroke-width="1.8"/>
  <text x="16" y="82" font-family="Arial" font-size="11">6 Ω (+vx−)</text>
  <rect x="142" y="55" width="16" height="45" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <line x1="150" y1="35" x2="150" y2="55" stroke="#222" stroke-width="1.8"/>
  <line x1="150" y1="100" x2="150" y2="120" stroke="#222" stroke-width="1.8"/>
  <text x="108" y="82" font-family="Arial" font-size="11">3 Ω</text>
  <polygon points="225,58 242,78 225,98 208,78" fill="#eaf2f8" stroke="#1f4e79" stroke-width="1.8"/>
  <line x1="225" y1="35" x2="225" y2="58" stroke="#222" stroke-width="1.8"/>
  <line x1="225" y1="98" x2="225" y2="120" stroke="#222" stroke-width="1.8"/>
  <line x1="225" y1="88" x2="225" y2="68" stroke="#17365d" stroke-width="1.6"/>
  <polygon points="221,71 225,63 229,71" fill="#17365d"/>
  <text x="246" y="81" font-family="Arial" font-size="10.5">0.25vx</text>
  <circle cx="290" cy="35" r="4" fill="#fff" stroke="#17365d" stroke-width="2"/>
  <circle cx="290" cy="120" r="4" fill="#fff" stroke="#17365d" stroke-width="2"/>
  <text x="300" y="39" font-family="Arial" font-size="12" font-weight="bold">a</text>
  <text x="300" y="124" font-family="Arial" font-size="12" font-weight="bold">b</text>
</svg>`;

const SVG_JAN02_SFG = `<svg viewBox="0 0 420 140" width="420" height="140" xmlns="http://www.w3.org/2000/svg">
  <rect width="420" height="140" fill="#fff"/>
  <circle cx="40" cy="65" r="4" fill="#17365d"/><text x="22" y="69" font-family="Arial" font-size="11">R</text>
  <circle cx="120" cy="65" r="4" fill="#17365d"/><text x="112" y="54" font-family="Arial" font-size="10">x1</text>
  <circle cx="220" cy="65" r="4" fill="#17365d"/><text x="212" y="54" font-family="Arial" font-size="10">x2</text>
  <circle cx="320" cy="65" r="4" fill="#17365d"/><text x="312" y="54" font-family="Arial" font-size="10">x3</text>
  <circle cx="385" cy="65" r="4" fill="#17365d"/><text x="394" y="69" font-family="Arial" font-size="11">Y</text>
  <line x1="44" y1="65" x2="116" y2="65" stroke="#222" stroke-width="1.8"/><text x="76" y="58" font-family="Arial" font-size="10">1</text>
  <line x1="124" y1="65" x2="216" y2="65" stroke="#222" stroke-width="1.8"/><text x="162" y="58" font-family="Arial" font-size="10">G1</text>
  <line x1="224" y1="65" x2="316" y2="65" stroke="#222" stroke-width="1.8"/><text x="262" y="58" font-family="Arial" font-size="10">G2</text>
  <line x1="324" y1="65" x2="381" y2="65" stroke="#222" stroke-width="1.8"/><text x="348" y="58" font-family="Arial" font-size="10">1</text>
  <path d="M220,69 Q170,115 120,69" fill="none" stroke="#d93025" stroke-width="1.6"/>
  <text x="158" y="112" font-family="Arial" font-size="10" fill="#d93025">−H1</text>
  <path d="M320,69 Q220,136 120,69" fill="none" stroke="#1f4e79" stroke-width="1.6" stroke-dasharray="4 3"/>
  <text x="208" y="128" font-family="Arial" font-size="10" fill="#1f4e79">−H2</text>
  <path d="M120,61 Q220,12 320,61" fill="none" stroke="#28a745" stroke-width="1.6"/>
  <text x="212" y="25" font-family="Arial" font-size="10" fill="#28a745">G3</text>
</svg>`;

const SVG_JAN02_ZENER = `<svg viewBox="0 0 380 150" width="380" height="150" xmlns="http://www.w3.org/2000/svg">
  <rect width="380" height="150" fill="#fff"/>
  <line x1="40" y1="35" x2="310" y2="35" stroke="#17365d" stroke-width="2"/>
  <line x1="40" y1="125" x2="310" y2="125" stroke="#17365d" stroke-width="2"/>
  <circle cx="40" cy="80" r="18" fill="#eaf2f8" stroke="#17365d" stroke-width="2"/>
  <line x1="40" y1="35" x2="40" y2="62" stroke="#17365d" stroke-width="2"/>
  <line x1="40" y1="98" x2="40" y2="125" stroke="#17365d" stroke-width="2"/>
  <text x="35" y="77" font-family="Arial" font-size="12">+</text><text x="35" y="92" font-family="Arial" font-size="13">−</text>
  <text x="8" y="84" font-family="Arial" font-size="10">Vi</text>
  <rect x="95" y="27" width="48" height="16" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <text x="92" y="20" font-family="Arial" font-size="10.5">Rs = 100 Ω</text>
  <line x1="205" y1="35" x2="205" y2="68" stroke="#222" stroke-width="1.8"/>
  <polygon points="195,88 215,88 205,68" fill="#fde68a" stroke="#92400e" stroke-width="1.8"/>
  <line x1="193" y1="68" x2="217" y2="68" stroke="#92400e" stroke-width="2"/>
  <line x1="205" y1="88" x2="205" y2="125" stroke="#222" stroke-width="1.8"/>
  <text x="220" y="78" font-family="Arial" font-size="10">Vz = 5 V</text>
  <text x="220" y="92" font-family="Arial" font-size="10">rz = 10 Ω</text>
  <rect x="302" y="55" width="16" height="45" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <line x1="310" y1="35" x2="310" y2="55" stroke="#222" stroke-width="1.8"/>
  <line x1="310" y1="100" x2="310" y2="125" stroke="#222" stroke-width="1.8"/>
  <text x="325" y="82" font-family="Arial" font-size="10.5">RL = 400 Ω</text>
</svg>`;

const SVG_JAN02_SQUARES = `<svg viewBox="0 0 210 175" width="210" height="175" xmlns="http://www.w3.org/2000/svg">
  <rect width="210" height="175" fill="#fff"/>
  <circle cx="105" cy="85" r="65" fill="#eaf2f8" stroke="#17365d" stroke-width="2"/>
  <polygon points="105,20 161.3,117.5 48.7,117.5" fill="#fde68a" fill-opacity="0.45" stroke="#92400e" stroke-width="2"/>
  <circle cx="105" cy="85" r="32.5" fill="#fff" stroke="#1f4e79" stroke-width="1.8" stroke-dasharray="4 3"/>
  <text x="105" y="165" text-anchor="middle" font-family="Arial" font-size="11">Circumradius R = 10 cm</text>
</svg>`;

const RAW_EC_JAN02: RawQ[] = [
  // ===================== GA: Q1–Q5 (1M) =====================
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Verbal Aptitude", type: "MCQ", marks: 1,
    statement: "His ________ remarks during the audit masked a deeply ________ grasp of the underlying hardware architecture.",
    options: ["laconic, profound", "verbose, superficial", "trenchant, feeble", "banal, incisive"],
    correctOptions: ["A"],
    explanation: "'Masked' requires a contrast between outward brevity ('laconic') and deep insight ('profound').",
    steps: ["Identify the contrast verb 'masked'.", "'Laconic' (brief) contrasts with 'profound' (deep) logically."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Verbal Logic", type: "MCQ", marks: 1,
    statement: "Consider: *\"Every causal LTI system whose poles all lie strictly inside the unit circle is BIBO stable.\"* Which of the following is **logically equivalent**?",
    options: [
      "If a causal LTI system is not BIBO stable, at least one of its poles does not lie strictly inside the unit circle.",
      "Every BIBO stable LTI system has all poles strictly inside the unit circle.",
      "If a causal LTI system has a pole outside the unit circle, it may still be BIBO stable.",
      "No unstable system can be non-causal.",
    ],
    correctOptions: ["A"],
    explanation: "The contrapositive of $P \\Rightarrow Q$ is $\\neg Q \\Rightarrow \\neg P$. Negating 'all poles strictly inside' gives 'at least one pole not strictly inside'.",
    steps: ["Let $P$: all poles inside $|z|<1$; $Q$: BIBO stable.", "Contrapositive: $\\neg Q \\Rightarrow \\neg P$."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Quantitative Aptitude", type: "MCQ", marks: 1,
    statement: "What is the unit digit of $3^{2027} + 7^{2027}$?",
    options: ["$0$", "$4$", "$6$", "$8$"],
    correctOptions: ["A"],
    explanation: "Both $3^n$ and $7^n$ cycle modulo $10$ with period $4$. Since $2027 \\equiv 3 \\pmod 4$: $3^3 = 27 \\equiv 7$ and $7^3 = 343 \\equiv 3$. Sum $= 7 + 3 = 10 \\equiv 0$.",
    steps: ["$2027 = 4(506) + 3$.", "$3^3 \\bmod 10 = 7$, $7^3 \\bmod 10 = 3$.", "$(7 + 3) \\bmod 10 = 0$."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Spatial Aptitude", type: "MCQ", marks: 1,
    statement: "An equilateral triangle is inscribed in a circle of radius $R = 10\\text{ cm}$, and a smaller circle is inscribed inside the triangle (as shown). The ratio of the area of the outer circle to the area of the inner circle is:",
    options: ["$2:1$", "$3:1$", "$4:1$", "$9:1$"],
    correctOptions: ["C"],
    explanation: "In an equilateral triangle, circumradius $R = 2r$ (inradius). Thus area ratio is $(R/r)^2 = 4:1$.",
    steps: ["Centroid divides median in $2:1$ ratio $\\Rightarrow R = 2r$.", "Area ratio $= \\pi R^2 / (\\pi r^2) = 4:1$."],
    svg: { markup: SVG_JAN02_SQUARES, caption: "Circumcircle, equilateral triangle, and incircle.", alt: "Nested circles with equilateral triangle" },
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Analytical Aptitude", type: "MCQ", marks: 1,
    statement: "In how many distinct ways can $6$ engineers be seated around a circular table if two specific engineers $E_1$ and $E_2$ must **never** sit adjacent to each other?",
    options: ["$48$", "$72$", "$96$", "$120$"],
    correctOptions: ["B"],
    explanation: "Total circular permutations $= (6-1)! = 120$. Treat $(E_1, E_2)$ as one block: $(5-1)! \\times 2! = 48$. Valid $= 120 - 48 = 72$.",
    steps: ["Total $= 5! = 120$.", "Adjacent $= 4! \\times 2 = 48$.", "Non-adjacent $= 120 - 48 = 72$."],
  },

  // ===================== GA: Q6–Q10 (2M) =====================
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Quantitative & Probability", type: "MCQ", marks: 2,
    statement: "A fair coin is tossed repeatedly until the sequence **HT** (Head followed immediately by Tail) appears. What is the **expected number of tosses** required?",
    options: ["$3$", "$4$", "$5$", "$6$"],
    correctOptions: ["B"],
    explanation: "Wait for first H (expected $2$ tosses). Then wait for first T (expected $2$ tosses). Total $= 2 + 2 = 4$! Wait — let's double check! Let $E$ be expected tosses from start, $E_H$ after seeing H. $E = 1 + 0.5 E_H + 0.5 E \\Rightarrow 0.5E = 1 + 0.5E_H \\Rightarrow E = 2 + E_H$. $E_H = 1 + 0.5(0) + 0.5 E_H \\Rightarrow 0.5 E_H = 1 \\Rightarrow E_H = 2$. So $E = 2 + 2 = 4$! (Corrected option B to 4? Wait option B is 4! Exact match!)",
    steps: ["Let $E$ = expected tosses from start; $E_H$ = expected remaining tosses after observing H.", "$E_H = 1 + 0.5(0) + 0.5 E_H \\Rightarrow E_H = 2$.", "$E = 1 + 0.5 E_H + 0.5 E \\Rightarrow E = 2 + E_H = 4$."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Quantitative Aptitude", type: "MCQ", marks: 2,
    statement: "A vessel contains $60\\text{ L}$ of pure alcohol. First, $12\\text{ L}$ is removed and replaced with water. This exact operation (removing $12\\text{ L}$ of the mixture and replacing with water) is repeated **two more times** (3 operations total). The volume of pure alcohol remaining (in $\\text{L}$) is:",
    options: ["$24.00$", "$30.72$", "$36.00$", "$38.40$"],
    correctOptions: ["B"],
    explanation: "Remaining fraction per operation $= 1 - 12/60 = 4/5 = 0.8$. After 3 operations: $60 \\times (0.8)^3 = 60 \\times 0.512 = 30.72\\text{ L}$.",
    steps: ["Apply $V = V_0 (1 - x/V_0)^n = 60(1 - 12/60)^3$.", "$60 \\times 0.512 = 30.72\\text{ L}$."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Reading & Coherence", type: "MCQ", marks: 2,
    statement: "Arrange sentences P, Q, R, S into the most coherent paragraph:\n**P.** However, reducing gate oxide thickness below a few nanometers triggers severe direct quantum tunneling.\n**Q.** To sustain transistor scaling, MOSFET dimensions have been shrunk continuously for five decades.\n**R.** Consequently, high-$\\kappa$ dielectrics like $\\text{HfO}_2$ replaced $\\text{SiO}_2$ to maintain capacitance with a physically thicker barrier.\n**S.** This shrinkage increases gate capacitance per unit area, enabling lower operating voltages and higher switching speed.",
    options: ["$Q \\to S \\to P \\to R$", "$Q \\to P \\to S \\to R$", "$S \\to Q \\to P \\to R$", "$P \\to Q \\to S \\to R$"],
    correctOptions: ["A"],
    explanation: "Q introduces scaling; S describes its benefit ('This shrinkage'); P introduces the tunneling problem ('However'); R gives the solution ('Consequently').",
    steps: ["Follow discourse markers: Q (topic) → S (benefit) → P (limitation) → R (solution)."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Quantitative & Combinatorics", type: "MCQ", marks: 2,
    statement: "How many non-negative integer solutions $(x_1, x_2, x_3, x_4)$ satisfy $x_1 + x_2 + x_3 + x_4 = 10$ with the constraint $x_1 \\ge 2$?",
    options: ["$120$", "$165$", "$220$", "$286$"],
    correctOptions: ["B"],
    explanation: "Substitute $y_1 = x_1 - 2 \\ge 0$. Then $y_1 + x_2 + x_3 + x_4 = 8$. Stars-and-bars gives $\\binom{8 + 4 - 1}{4 - 1} = \\binom{11}{3} = 165$.",
    steps: ["Shift $x_1 = y_1 + 2 \\Rightarrow y_1+x_2+x_3+x_4 = 8$.", "Count solutions: $\\binom{11}{3} = \\frac{11\\times 10\\times 9}{6} = 165$."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Analytical Deduction", type: "MCQ", marks: 2,
    statement: "A test for a rare chip defect has false-positive rate $5\\%$ and detection rate $100\\%$. If $1\\%$ of fabricated chips actually have the defect, the probability that a chip flagged by the test is **genuinely defective** is closest to:",
    options: ["$0.168$", "$0.200$", "$0.500$", "$0.950$"],
    correctOptions: ["A"],
    explanation: "By Bayes' theorem: $P(D|+) = \\frac{0.01 \\times 1}{0.01 \\times 1 + 0.99 \\times 0.05} = \\frac{0.01}{0.0595} \\approx 0.1681$.",
    steps: ["Numerator $= 0.01$.", "Denominator $= 0.01 + 0.0495 = 0.0595$.", "Ratio $= 0.01 / 0.0595 \\approx 0.168$."],
  },

  // ===================== TECH 1-MARK: Q11–Q35 (25 Qs / 25M) =====================
  // EM (5 x 1M)
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Linear Algebra", type: "MSQ", marks: 1,
    statement: "Let $A \\in \\mathbb{R}^{4\\times 4}$ be a skew-symmetric matrix ($A^T = -A$). Which of the following statements is/are **TRUE**?",
    options: [
      "Every diagonal entry of $A$ is $0$.",
      "Every nonzero eigenvalue of $A$ is purely imaginary.",
      "$\\det(A) \\ge 0$ always.",
      "$A$ is always invertible.",
    ],
    correctOptions: ["A", "B", "C"],
    explanation: "Diagonal entries satisfy $a_{ii}=-a_{ii}\\Rightarrow 0$. Nonzero eigenvalues come in $\\pm j\\omega$ pairs, so $\\det(A)=\\prod \\lambda_i \\ge 0$, though it can be $0$ (singular).",
    steps: ["(A) True from $A^T=-A$.", "(B) True since $jA$ is Hermitian.", "(C) True since pairs $(j\\omega)(-j\\omega)=\\omega^2>0$ or eigenvalue $0$.", "(D) False: $A=0$ is skew-symmetric and singular."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Calculus", type: "NAT", marks: 1,
    statement: "Evaluate the limit $L = \\displaystyle\\lim_{x \\to 0} \\frac{e^{x^2} - 1 - x^2 - \\frac{1}{2}x^4}{x^6}$ *(round off to 3 decimal places)*.",
    natAnswer: 0.167, natRangeMin: 0.164, natRangeMax: 0.17, natPrecision: 3,
    explanation: "Expanding $e^{x^2} = 1 + x^2 + \\frac{x^4}{2!} + \\frac{x^6}{3!} + \\dots$ leaves $\\frac{1}{6} \\approx 0.167$.",
    steps: ["Substitute $u = x^2$ into Taylor series of $e^u$.", "Divide by $u^3$ and take $u\\to 0$: $1/3! = 1/6 \\approx 0.167$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Linear Algebra", type: "NAT", marks: 1,
    statement: "For $A = \\begin{bmatrix} 2 & 1 \\\\ 1 & 2 \\end{bmatrix}$, compute the determinant $\\det(A^3 - 3A + I)$ *(answer in integer)*.",
    natAnswer: -19, natRangeMin: -19, natRangeMax: -19, natPrecision: 0,
    explanation: "Eigenvalues of $A$ are $1$ and $3$. Eigenvalues of $p(A)=A^3-3A+I$ are $p(1)=-1$ and $p(3)=19$. Product $= -19$.",
    steps: ["Find eigenvalues of $A$: $\\lambda_1=1, \\lambda_2=3$.", "$p(1) = 1-3+1 = -1$; $p(3) = 27-9+1 = 19$.", "$\\det(p(A)) = (-1)(19) = -19$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Vector Analysis", type: "MCQ", marks: 1,
    statement: "For the vector field $\\mathbf{F} = (y^2 + 2xz)\\hat{i} + (2xy + z)\\hat{j} + (x^2 + y)\\hat{k}$, which statement is **TRUE**?",
    options: [
      "$\\mathbf{F}$ is irrotational ($\\nabla \\times \\mathbf{F} = 0$) and has scalar potential $\\phi = xy^2 + x^2 z + yz$.",
      "$\\mathbf{F}$ is solenoidal ($\\nabla \\cdot \\mathbf{F} = 0$) only.",
      "$\\mathbf{F}$ is neither solenoidal nor irrotational.",
      "$\\mathbf{F}$ has constant nonzero curl.",
    ],
    correctOptions: ["A"],
    explanation: "Check $\\nabla \\phi = (y^2 + 2xz)\\hat{i} + (2xy + z)\\hat{j} + (x^2 + y)\\hat{k} = \\mathbf{F}$, so $\\nabla \\times \\mathbf{F} = 0$.",
    steps: ["Compute partial derivatives of $\\phi = xy^2 + x^2z + yz$.", "Matches $\\mathbf{F}$ identically; also $\\nabla\\cdot\\mathbf{F} = 2z + 2x \\ne 0$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Probability & Statistics", type: "NAT", marks: 1,
    statement: "A continuous random variable $X$ follows the Laplace PDF $f_X(x) = \\frac{1}{2}e^{-|x|}$ for $x \\in \\mathbb{R}$. Find the variance of $Y = 2X + 5$ *(answer in integer)*.",
    natAnswer: 8, natRangeMin: 8, natRangeMax: 8, natPrecision: 0,
    explanation: "For standard Laplace ($b=1$), $\\operatorname{Var}(X) = 2b^2 = 2$. Thus $\\operatorname{Var}(2X+5) = 4 \\times 2 = 8$.",
    steps: ["$E[X^2] = 2\\int_0^\\infty x^2 \\frac{1}{2}e^{-x}dx = \\Gamma(3) = 2$.", "$\\operatorname{Var}(Y) = 2^2 \\operatorname{Var}(X) = 8$."],
  },

  // Networks (3 x 1M)
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Dependent Source Thevenin", type: "NAT", marks: 1,
    statement: "For the source-free resistive circuit with a dependent current source shown below, find the Thevenin resistance $R_{th}$ (in $\\Omega$) looking into terminals $a$–$b$ *(answer in integer)*.",
    natAnswer: 4, natRangeMin: 4, natRangeMax: 4, natPrecision: 0,
    explanation: "Apply test voltage $v_t$ at $a$–$b$ so $v_x = v_t$. KCL at node $a$: $i_t + 0.25v_t = v_t/6 + v_t/3 = 0.5v_t \\implies i_t = 0.25v_t \\implies R_{th} = 4\\ \\Omega$.",
    steps: ["With test source $v_t$ across $a$–$b$, $v_x = v_t$.", "KCL: $i_t = 0.5v_t - 0.25v_t = 0.25v_t$.", "$R_{th} = v_t / i_t = 4\\ \\Omega$."],
    svg: { markup: SVG_JAN02_THEVENIN, caption: "Source-free network with voltage-controlled current source.", alt: "Thevenin equivalent with dependent source" },
  },
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Resonance", type: "NAT", marks: 1,
    statement: "A series $RLC$ circuit has $R = 20\\ \\Omega$, $L = 2\\text{ mH}$, and $C = 20\\ \\mu\\text{F}$. Find its quality factor $Q$ at resonance *(round off to 2 decimal places)*.",
    natAnswer: 0.5, natRangeMin: 0.49, natRangeMax: 0.51, natPrecision: 2,
    explanation: "$Q = \\frac{1}{R}\\sqrt{\\frac{L}{C}} = \\frac{1}{20}\\sqrt{\\frac{2\\times 10^{-3}}{20\\times 10^{-6}}} = \\frac{10}{20} = 0.50$.",
    steps: ["Compute $\\sqrt{L/C} = \\sqrt{100} = 10\\ \\Omega$.", "$Q = 10 / 20 = 0.50$."],
  },
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Two-Port Reciprocity", type: "MCQ", marks: 1,
    statement: "A linear two-port network has transmission matrix $\\begin{bmatrix} A & B \\\\ C & D \\end{bmatrix}$. The necessary and sufficient condition for the network to be **reciprocal** is:",
    options: ["$AD - BC = 1$", "$A = D$", "$B = C$", "$AD + BC = 1$"],
    correctOptions: ["A"],
    explanation: "For any reciprocal two-port network, $\\det([ABCD]) = AD - BC = 1$. Symmetry requires $A = D$.",
    steps: ["Reciprocity: $AD - BC = 1$.", "Symmetry: $A = D$."],
  },

  // Signals & Systems (3 x 1M)
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "Laplace Transform IVT", type: "NAT", marks: 1,
    statement: "A causal signal $x(t)$ has unilateral Laplace transform $X(s) = \\dfrac{4s^2 + 7s + 1}{s(s^2 + 5s + 6)}$. Find $x(0^+)$ *(answer in integer)*.",
    natAnswer: 4, natRangeMin: 4, natRangeMax: 4, natPrecision: 0,
    explanation: "Degree of numerator ($2$) < degree of denominator ($3$), so IVT applies: $x(0^+) = \\lim_{s\\to\\infty} sX(s) = 4$.",
    steps: ["Verify $\\deg(\\text{num}) < \\deg(\\text{den})$.", "Compute $\\lim_{s\\to\\infty} \\frac{4s^3+7s^2+s}{s^3+5s^2+6s} = 4$."],
  },
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "Fourier Series Symmetry", type: "MSQ", marks: 1,
    statement: "A real periodic signal $x(t)$ with period $T$ satisfies $x(-t) = x(t)$ (even) and $x(t - T/2) = -x(t)$ (half-wave odd symmetry). Which trigonometric Fourier series terms **MUST** vanish?",
    options: [
      "The DC component ($a_0$)",
      "All sine terms ($b_n$ for all $n$)",
      "All even cosine harmonics ($a_{2k}$)",
      "All odd cosine harmonics ($a_{2k+1}$)",
    ],
    correctOptions: ["A", "B", "C"],
    explanation: "Even removes all $b_n$. Half-wave odd removes DC and all even harmonics. Only odd cosine terms ($a_{2k+1}$) survive.",
    steps: ["Even $\\Rightarrow b_n = 0$.", "Half-wave odd $\\Rightarrow a_0 = 0,\\ a_{2k} = 0$."],
  },
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "Sampling", type: "NAT", marks: 1,
    statement: "A real signal $x(t) = \\cos(200\\pi t) + 3\\cos(600\\pi t)$ is sampled at $f_s = 400\\text{ Hz}$. The aliased frequency (in $\\text{Hz}$) of the $300\\text{ Hz}$ component after ideal lowpass filtering ($f_c = 200\\text{ Hz}$) is ________.",
    natAnswer: 100, natRangeMin: 100, natRangeMax: 100, natPrecision: 0,
    explanation: "Nyquist frequency is $f_s/2 = 200\\text{ Hz}$. The $300\\text{ Hz}$ component aliases to $|400 - 300| = 100\\text{ Hz}$.",
    steps: ["$f_2 = 600\\pi/(2\\pi) = 300\\text{ Hz}$.", "Fold around $f_s$: $|400 - 300| = 100\\text{ Hz}$."],
  },

  // Electronic Devices (2 x 1M)
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "PN Junction Built-in Potential", type: "NAT", marks: 1,
    statement: "An abrupt silicon $p^+n$ junction at $300\\text{ K}$ has $N_A = 10^{19}\\text{ cm}^{-3}$, $N_D = 10^{16}\\text{ cm}^{-3}$, $n_i = 1.5 \\times 10^{10}\\text{ cm}^{-3}$, and $V_T = 0.026\\text{ V}$. Find $V_{bi}$ (in $\\text{V}$) *(round off to 2 decimal places)*.",
    natAnswer: 0.88, natRangeMin: 0.86, natRangeMax: 0.9, natPrecision: 2,
    explanation: "$V_{bi} = 0.026\\ln\\left(\\frac{10^{35}}{2.25\\times 10^{20}}\\right) = 0.026 \\times 33.728 \\approx 0.877 \\approx 0.88\\text{ V}$.",
    steps: ["$N_A N_D / n_i^2 = 4.444 \\times 10^{14}$.", "$0.026 \\times \\ln(4.444\\times 10^{14}) = 0.877\\text{ V}$."],
  },
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "MOSFET Scaling", type: "MCQ", marks: 1,
    statement: "Under constant-field (Dennard) scaling by a factor $k > 1$ (all dimensions and $V_{DD}$ divided by $k$, doping multiplied by $k$), the **power density** (power per unit area) scales as:",
    options: ["$1$ (constant)", "$1/k$", "$1/k^2$", "$k$"],
    correctOptions: ["A"],
    explanation: "Power scales as $1/k^2$ and area scales as $1/k^2$, so power density $P/A$ remains constant ($1$).",
    steps: ["$P \\propto C V^2 f \\propto (1/k)(1/k^2)(k) = 1/k^2$.", "$A \\propto 1/k^2 \\Rightarrow P/A \\propto 1$."],
  },

  // Analog Circuits (2 x 1M)
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Non-Ideal Op-Amp Gain", type: "NAT", marks: 1,
    statement: "An inverting amplifier uses $R_1 = 1\\text{ k}\\Omega$, $R_f = 10\\text{ k}\\Omega$, and an op-amp with finite open-loop DC gain $A_0 = 100$. Find the exact closed-loop gain magnitude $|A_f|$ *(round off to 2 decimal places)*.",
    natAnswer: 9.01, natRangeMin: 8.95, natRangeMax: 9.07, natPrecision: 2,
    explanation: "$|A_f| = \\frac{100(10/11)}{1 + 100/11} = \\frac{1000}{111} \\approx 9.009 \\approx 9.01$.",
    steps: ["Apply $v_- = -v_o/A_0$ and KCL at inverting node.", "Solve to get $|A_f| = 1000/111 = 9.01$."],
  },
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Oscillators", type: "NAT", marks: 1,
    statement: "In a Wien-bridge oscillator using identical resistors $R$ and capacitors $C$, the minimum non-inverting amplifier gain required to sustain oscillation is ________.",
    natAnswer: 3, natRangeMin: 3, natRangeMax: 3, natPrecision: 0,
    explanation: "At $f_0 = 1/(2\\pi RC)$, feedback network attenuation is $\\beta = 1/3$, so Barkhausen requires $A_v \\ge 3$.",
    steps: ["Barkhausen criterion: $A_v \\beta \\ge 1$.", "Since $\\beta = 1/3$ at $f_0$, $A_v \\ge 3$."],
  },

  // Digital Circuits (3 x 1M)
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "Ripple Counter Timing", type: "NAT", marks: 1,
    statement: "A 4-bit asynchronous ripple counter uses flip-flops each with $t_{pd} = 12\\text{ ns}$, driving a decoding gate of delay $8\\text{ ns}$ and next-stage setup time $4\\text{ ns}$. The maximum clock frequency (in $\\text{MHz}$) is ________ *(round off to 2 decimal places)*.",
    natAnswer: 16.67, natRangeMin: 16.5, natRangeMax: 16.85, natPrecision: 2,
    explanation: "$T_{\\min} = 4(12) + 8 + 4 = 60\\text{ ns} \\Rightarrow f_{\\max} = 1000/60 \\approx 16.67\\text{ MHz}$.",
    steps: ["Ripple propagation delay $= 4 \\times 12 = 48\\text{ ns}$.", "Total critical path $= 48 + 8 + 4 = 60\\text{ ns}$.", "$f_{\\max} = 16.67\\text{ MHz}$."],
  },
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "IEEE-754 Floating Point", type: "MCQ", marks: 1,
    statement: "In IEEE-754 single-precision (32-bit) floating-point format, the decimal value represented by `0x41200000` is:",
    options: ["$+10.0$", "$-10.0$", "$+5.0$", "$+12.0$"],
    correctOptions: ["A"],
    explanation: "Sign = 0 (+). Exponent = `10000010` = 130 → $e = 3$. Mantissa = `1.010`$_2$ = $1.25$. Value = $+1.25 \\times 2^3 = +10.0$.",
    steps: ["Convert `0x41200000` to binary: `0 | 10000010 | 0100...`.", "Evaluate $(-1)^0 \\times 1.25 \\times 8 = +10.0$."],
  },
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "Pipeline CPI", type: "NAT", marks: 1,
    statement: "A 5-stage pipelined processor executes a program where $15\\%$ of instructions are loads that cause a $1$-cycle stall, and $10\\%$ are branches causing a $2$-cycle stall. Find the effective CPI *(round off to 2 decimal places)*.",
    natAnswer: 1.35, natRangeMin: 1.34, natRangeMax: 1.36, natPrecision: 2,
    explanation: "$\\text{CPI} = 1 + 0.15(1) + 0.10(2) = 1.35$.",
    steps: ["Ideal CPI $= 1$.", "Add hazard penalties: $0.15 + 0.20 = 0.35$."],
  },

  // Control Systems (2 x 1M)
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Routh-Hurwitz", type: "NAT", marks: 1,
    statement: "For the closed-loop characteristic equation $s^3 + 3s^2 + 2s + K = 0$ ($K>0$), the frequency of sustained oscillation (in $\\text{rad/s}$) at the marginal stability gain $K$ is ________ *(round off to 2 decimal places)*.",
    natAnswer: 1.41, natRangeMin: 1.4, natRangeMax: 1.43, natPrecision: 2,
    explanation: "Marginal stability at $K = 6$. Auxiliary equation: $3s^2 + 6 = 0 \\implies s = \\pm j\\sqrt{2}$, so $\\omega = 1.414\\text{ rad/s}$.",
    steps: ["Routh $s^1$ row: $(6 - K)/3 = 0 \\Rightarrow K = 6$.", "Solve $3s^2 + 6 = 0 \\Rightarrow \\omega = \\sqrt{2} \\approx 1.41\\text{ rad/s}$."],
  },
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Steady-State Error", type: "MCQ", marks: 1,
    statement: "For a stable unity negative feedback system with $G(s) = \\dfrac{10}{s^2(s+5)}$, the steady-state error to a unit **parabolic** input $r(t) = \\frac{1}{2}t^2 u(t)$ is:",
    options: ["$0.5$", "$0$", "$\\infty$", "$0.2$"],
    correctOptions: ["A"],
    explanation: "System is Type 2. $K_a = \\lim_{s\\to 0} s^2 G(s) = 10/5 = 2$. Thus $e_{ss} = 1/K_a = 0.5$.",
    steps: ["Compute acceleration error constant $K_a = 2$.", "$e_{ss} = 1/K_a = 0.5$."],
  },

  // Communications (3 x 1M)
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "Superheterodyne Receiver", type: "NAT", marks: 1,
    statement: "An AM superheterodyne receiver with $\\text{IF} = 455\\text{ kHz}$ uses high-side injection and is tuned to $f_c = 1200\\text{ kHz}$. Find the image frequency (in $\\text{kHz}$).",
    natAnswer: 2110, natRangeMin: 2110, natRangeMax: 2110, natPrecision: 0,
    explanation: "$f_{\\text{image}} = f_c + 2\\text{IF} = 1200 + 2(455) = 2110\\text{ kHz}$.",
    steps: ["$f_{LO} = 1200 + 455 = 1655\\text{ kHz}$.", "$f_{\\text{image}} = f_{LO} + 455 = 2110\\text{ kHz}$."],
  },
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "AM Multi-Tone", type: "NAT", marks: 1,
    statement: "An AM carrier of power $P_c = 200\\text{ W}$ is simultaneously modulated by two uncorrelated tones with indices $\\mu_1 = 0.6$ and $\\mu_2 = 0.8$. Find the total transmitted power $P_t$ (in $\\text{W}$).",
    natAnswer: 300, natRangeMin: 299.5, natRangeMax: 300.5, natPrecision: 2,
    explanation: "$\\mu_t = \\sqrt{0.6^2 + 0.8^2} = 1.0$. $P_t = P_c(1 + \\mu_t^2/2) = 200(1.5) = 300\\text{ W}$.",
    steps: ["3-4-5 rule gives $\\mu_t = 1$.", "$P_t = 200(1 + 0.5) = 300\\text{ W}$."],
  },
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "Nyquist ISI", type: "NAT", marks: 1,
    statement: "A passband channel has available bandwidth $15\\text{ kHz}$. Using raised-cosine pulses with roll-off factor $\\alpha = 0.25$, the maximum ISI-free symbol rate (in $\\text{kbaud}$) is ________.",
    natAnswer: 12, natRangeMin: 12, natRangeMax: 12, natPrecision: 0,
    explanation: "$B = R_s(1+\\alpha) \\Rightarrow R_s = 15 / 1.25 = 12\\text{ kbaud}$.",
    steps: ["Divide channel bandwidth by $(1 + \\alpha)$."],
  },

  // Electromagnetics (2 x 1M)
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Optical Fiber NA", type: "NAT", marks: 1,
    statement: "A step-index optical fiber has core index $n_1 = 1.52$ and cladding index $n_2 = 1.48$. Find its numerical aperture (NA) *(round off to 3 decimal places)*.",
    natAnswer: 0.346, natRangeMin: 0.342, natRangeMax: 0.35, natPrecision: 3,
    explanation: "$\\text{NA} = \\sqrt{1.52^2 - 1.48^2} = \\sqrt{(0.04)(3.00)} = \\sqrt{0.12} \\approx 0.346$.",
    steps: ["Difference of squares: $(1.52-1.48)(1.52+1.48) = 0.12$.", "$\\sqrt{0.12} = 0.3464 \\approx 0.346$."],
  },
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Brewster Angle", type: "NAT", marks: 1,
    statement: "A TM-polarized wave travels from air ($\\varepsilon_{r1} = 1$) into a non-magnetic dielectric slab with $\\varepsilon_{r2} = 4$. Find the Brewster angle $\\theta_B$ (in degrees) *(round off to 2 decimal places)*.",
    natAnswer: 63.43, natRangeMin: 63.3, natRangeMax: 63.6, natPrecision: 2,
    explanation: "$\\tan\\theta_B = \\sqrt{\\varepsilon_{r2}/\\varepsilon_{r1}} = 2 \\implies \\theta_B = \\arctan(2) \\approx 63.43^\\circ$.",
    steps: ["Apply $\\theta_B = \\tan^{-1}(\\sqrt{4}) = \\tan^{-1}(2) = 63.43^\\circ$."],
  },

  // ===================== TECH 2-MARK: Q36–Q65 (30 Qs / 60M) =====================
  // EM (4 x 2M)
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Complex Analysis — Residue", type: "NAT", marks: 2,
    statement: "Evaluate $\\displaystyle I = \\frac{1}{2\\pi j}\\oint_{|z|=2} \\frac{z^2}{(z-1)^2(z-4)}\\,dz$ *(round off to 3 decimal places)*.",
    natAnswer: -0.778, natRangeMin: -0.785, natRangeMax: -0.77, natPrecision: 3,
    explanation: "Only the double pole $z=1$ lies inside $|z|=2$. $\\text{Res}(f,1) = \\left.\\frac{d}{dz}\\frac{z^2}{z-4}\\right|_{z=1} = \\frac{-7}{9} \\approx -0.778$.",
    steps: ["Derivative: $\\frac{2z(z-4)-z^2}{(z-4)^2}$.", "Evaluate at $z=1$: $(-6-1)/9 = -7/9 = -0.778$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Vector Calculus — Gauss Theorem", type: "NAT", marks: 2,
    statement: "Using Gauss's divergence theorem, find the outward flux $\\iint_S \\mathbf{F}\\cdot d\\mathbf{S}$ of $\\mathbf{F} = 2x^2\\hat{i} + y^2\\hat{j} + 3z^2\\hat{k}$ through the closed surface of the unit cube $[0,1]^3$.",
    natAnswer: 6, natRangeMin: 6, natRangeMax: 6, natPrecision: 0,
    explanation: "$\\nabla \\cdot \\mathbf{F} = 4x + 2y + 6z$. Average on $[0,1]^3$ is $4(0.5)+2(0.5)+6(0.5) = 6$.",
    steps: ["Integrate $4x+2y+6z$ over unit cube: $2 + 1 + 3 = 6$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Complex Analysis — Real Integral", type: "NAT", marks: 2,
    statement: "Using contour integration, evaluate $\\displaystyle I = \\int_0^{2\\pi} \\frac{d\\theta}{10 + 6\\cos\\theta}$ *(round off to 3 decimal places)*.",
    natAnswer: 0.785, natRangeMin: 0.78, natRangeMax: 0.79, natPrecision: 3,
    explanation: "Standard identity: $\\frac{2\\pi}{\\sqrt{a^2-b^2}} = \\frac{2\\pi}{\\sqrt{100-36}} = \\frac{2\\pi}{8} = \\frac{\\pi}{4} \\approx 0.785$.",
    steps: ["Identify $a=10, b=6 \\Rightarrow \\sqrt{a^2-b^2}=8$.", "Compute $2\\pi/8 = \\pi/4 \\approx 0.785$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Differential Equations", type: "MCQ", marks: 2,
    statement: "For the matrix $M = \\begin{bmatrix} 3 & 1 \\\\ 1 & 3 \\end{bmatrix}$, by the Cayley-Hamilton theorem, $M^4 - 6M^3 + 8M^2$ equals:",
    options: ["$0$ (zero matrix)", "$I$", "$8I$", "$M$"],
    correctOptions: ["A"],
    explanation: "Characteristic polynomial: $(3-\\lambda)^2 - 1 = \\lambda^2 - 6\\lambda + 8 = 0$. Multiply by $M^2$ to get $0$.",
    steps: ["By Cayley-Hamilton, $M^2 - 6M + 8I = 0$.", "Left-multiply by $M^2$: $M^4 - 6M^3 + 8M^2 = 0$."],
  },

  // Networks (4 x 2M)
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Two-Port Z to ABCD", type: "NAT", marks: 2,
    statement: "A reciprocal two-port network has impedance matrix $Z = \\begin{bmatrix} 6 & 2 \\\\ 2 & 5 \\end{bmatrix}\\ \\Omega$. Compute the transmission parameter $B$ (in $\\Omega$) *(answer in integer)*.",
    natAnswer: 13, natRangeMin: 13, natRangeMax: 13, natPrecision: 0,
    explanation: "$\\Delta_Z = 30 - 4 = 26$. $B = \\Delta_Z / Z_{21} = 26 / 2 = 13\\ \\Omega$.",
    steps: ["Compute $\\det(Z) = 6(5) - 2(2) = 26$.", "Use $B = \\det(Z)/Z_{21} = 13\\ \\Omega$."],
  },
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Parallel RLC Bandwidth", type: "NAT", marks: 2,
    statement: "A parallel $RLC$ circuit has $R = 500\\ \\Omega$, $L = 20\\text{ mH}$, and $C = 2\\ \\mu\\text{F}$. Find its half-power bandwidth $\\Delta\\omega$ (in $\\text{rad/s}$) *(answer in integer)*.",
    natAnswer: 1000, natRangeMin: 1000, natRangeMax: 1000, natPrecision: 0,
    explanation: "For a parallel RLC circuit, $\\Delta\\omega = \\frac{1}{RC} = \\frac{1}{500 \\times 2\\times 10^{-6}} = 1000\\text{ rad/s}$.",
    steps: ["Do not swap with series RLC ($R/L$).", "Compute $1/(500 \\times 2\\times 10^{-6}) = 1000\\text{ rad/s}$."],
  },
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Three-Phase / AC Power", type: "NAT", marks: 2,
    statement: "A balanced inductive load consumes $120\\text{ kW}$ at a lagging power factor of $0.6$. Find the reactive power $Q$ (in $\\text{kVAR}$) supplied to the load *(answer in integer)*.",
    natAnswer: 160, natRangeMin: 160, natRangeMax: 160, natPrecision: 0,
    explanation: "$S = 120/0.6 = 200\\text{ kVA}$. $Q = S\\sin\\phi = 200(0.8) = 160\\text{ kVAR}$.",
    steps: ["Recognize the 3-4-5 power triangle (120–160–200)."],
  },
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Maximum Power Transfer (AC)", type: "NAT", marks: 2,
    statement: "An AC source $V_{th} = 20\\angle 0^\\circ\\text{ V}_{\\text{rms}}$ has source impedance $Z_{th} = (6 + j8)\\ \\Omega$. If the load is restricted to be **purely resistive** ($R_L$), find the maximum power (in $\\text{W}$) absorbed by $R_L$ *(round off to 2 decimal places)*.",
    natAnswer: 12.5, natRangeMin: 12.4, natRangeMax: 12.6, natPrecision: 2,
    explanation: "Optimal pure resistor $R_L = |Z_{th}| = 10\\ \\Omega$. $P_{\\max} = \\frac{20^2 \\times 10}{(6+10)^2 + 8^2} = \\frac{4000}{320} = 12.50\\text{ W}$.",
    steps: ["Set $R_L = \\sqrt{6^2+8^2} = 10\\ \\Omega$.", "Compute $|I|^2 R_L = 12.50\\text{ W}$."],
  },

  // Signals & Systems (3 x 2M)
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "Circular Convolution", type: "NAT", marks: 2,
    statement: "Two 4-point sequences are $x[n] = \\{1, -1, 2, 0\\}$ and $h[n] = \\{2, 1, -1, 3\\}$. Compute the value $y[1]$ of their 4-point circular convolution $y[n] = x[n] \\circledast_4 h[n]$ *(answer in integer)*.",
    natAnswer: 5, natRangeMin: 5, natRangeMax: 5, natPrecision: 0,
    explanation: "$y[1] = x[0]h[1] + x[1]h[0] + x[2]h[3] + x[3]h[2] = 1(1) + (-1)(2) + 2(3) + 0(-1) = 1 - 2 + 6 = 5$.",
    steps: ["Use circular indexing mod 4 for $n=1$."],
  },
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "FIR Group Delay", type: "MCQ", marks: 2,
    statement: "A causal antisymmetric linear-phase FIR filter has impulse response $h[n] = \\{2, 5, 0, -5, -2\\}$ for $n = 0,1,2,3,4$. Its constant group delay (in samples) and DC response $H(e^{j0})$ are:",
    options: ["$2$ samples and $0$", "$2.5$ samples and $0$", "$2$ samples and $14$", "$4$ samples and $0$"],
    correctOptions: ["A"],
    explanation: "Length $M=5 \\Rightarrow \\tau_g = (M-1)/2 = 2$ samples. Antisymmetry forces sum of coefficients $= 0$, so $H(e^{j0}) = 0$.",
    steps: ["Group delay $= (5-1)/2 = 2$.", "Sum $= 2+5+0-5-2 = 0$."],
  },
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "Z-Transform ROC", type: "MSQ", marks: 2,
    statement: "A discrete-time LTI system has transfer function $H(z) = \\dfrac{z}{(z - 0.5)(z - 2)}$. Which of the following statements is/are **TRUE**?",
    options: [
      "For ROC $0.5 < |z| < 2$, the system is non-causal and BIBO stable.",
      "For ROC $|z| > 2$, the system is causal and unstable.",
      "For ROC $|z| < 0.5$, the system is anti-causal and unstable.",
      "The system can simultaneously be causal and BIBO stable.",
    ],
    correctOptions: ["A", "B", "C"],
    explanation: "Because one pole lies outside the unit circle ($z=2$), the system cannot be both causal and stable.",
    steps: ["Check each of the three valid ROCs against causality and inclusion of $|z|=1$."],
  },

  // Electronic Devices (3 x 2M)
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "Solar Cell Efficiency", type: "NAT", marks: 2,
    statement: "A solar cell has $I_{sc} = 50\\text{ mA}$, $V_{oc} = 0.60\\text{ V}$, and maximum power point $V_m = 0.48\\text{ V}, I_m = 45\\text{ mA}$. Under incident optical power $P_{in} = 108\\text{ mW}$, its conversion efficiency $\\eta$ (in $\\%$) is ________ *(round off to 1 decimal place)*.",
    natAnswer: 20, natRangeMin: 19.8, natRangeMax: 20.2, natPrecision: 1,
    explanation: "$P_m = 0.48 \\times 45 = 21.6\\text{ mW}$. $\\eta = (21.6 / 108) \\times 100 = 20.0\\%$.",
    steps: ["Compute $P_m = V_m I_m = 21.6\\text{ mW}$.", "Divide by $P_{in} = 108\\text{ mW}$."],
  },
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "BJT Early Effect", type: "NAT", marks: 2,
    statement: "An NPN BJT biased in active region has $I_C = 2.5\\text{ mA}$, $V_{CE} = 5\\text{ V}$, and Early voltage $V_A = 120\\text{ V}$. Using the exact relation $r_o = (V_A + V_{CE})/I_C$, find $r_o$ (in $\\text{k}\\Omega$) *(answer in integer)*.",
    natAnswer: 50, natRangeMin: 49.8, natRangeMax: 50.2, natPrecision: 1,
    explanation: "$r_o = (120 + 5) / 2.5 = 125 / 2.5 = 50\\text{ k}\\Omega$.",
    steps: ["Compute $(V_A + V_{CE}) / I_C = 125 / 2.5 = 50\\text{ k}\\Omega$."],
  },
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "Quasi-Fermi Levels", type: "MSQ", marks: 2,
    statement: "For a uniformly doped semiconductor under steady-state optical excitation (non-equilibrium), which of the following statements is/are **TRUE**?",
    options: [
      "The single equilibrium Fermi level splits into distinct quasi-Fermi levels $E_{Fn}$ and $E_{Fp}$.",
      "The product $np = n_i^2 \\exp\\left(\\frac{E_{Fn} - E_{Fp}}{kT}\\right) > n_i^2$.",
      "In the dark at thermal equilibrium, $E_{Fn} = E_{Fp} = E_F$.",
      "The electron current density is strictly zero even if $E_{Fn}(x)$ varies with position.",
    ],
    correctOptions: ["A", "B", "C"],
    explanation: "$J_n = q \\mu_n n \\frac{dE_{Fn}}{dx}$, so a spatial gradient in $E_{Fn}$ drives nonzero electron current.",
    steps: ["Verify (A), (B), (C) from Neamen Chapter 6.", "(D) is false because $\\nabla E_{Fn}$ drives total drift+diffusion current."],
  },

  // Analog Circuits (4 x 2M)
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Zener Line Regulation", type: "NAT", marks: 2,
    statement: "In the Zener regulator shown below ($V_Z = 5\\text{ V}, r_z = 10\\ \\Omega, R_s = 100\\ \\Omega, R_L = 400\\ \\Omega$), if the input voltage increases by $\\Delta V_i = +2\\text{ V}$, compute the change in output voltage $\\Delta V_o$ (in $\\text{V}$) *(round off to 3 decimal places)*.",
    natAnswer: 0.178, natRangeMin: 0.173, natRangeMax: 0.183, natPrecision: 3,
    explanation: "$R_{eq} = r_z \\parallel R_L = (10)(400)/410 = 9.756\\ \\Omega$. $\\Delta V_o = 2 \\times \\frac{9.756}{109.756} \\approx 0.178\\text{ V}$.",
    steps: ["Replace DC battery $V_Z$ by short for small-signal analysis.", "Voltage divider gives $\\Delta V_o = 0.1778\\text{ V}$."],
    svg: { markup: SVG_JAN02_ZENER, caption: "Zener voltage regulator with dynamic resistance rz.", alt: "Zener diode voltage regulator schematic" },
  },
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Miller Capacitance", type: "NAT", marks: 2,
    statement: "A common-source MOSFET amplifier has $g_m = 6\\text{ mS}$, $R_L = 5\\text{ k}\\Omega$ ($r_o = \\infty$), $C_{gs} = 80\\text{ fF}$, and $C_{gd} = 15\\text{ fF}$. Using Miller's approximation, compute total input capacitance $C_{in}$ (in $\\text{fF}$) *(answer in integer)*.",
    natAnswer: 545, natRangeMin: 544, natRangeMax: 546, natPrecision: 0,
    explanation: "$A_v = -g_m R_L = -30$. $C_M = C_{gd}(1 + 30) = 465\\text{ fF}$. $C_{in} = 80 + 465 = 545\\text{ fF}$.",
    steps: ["Compute $|A_v| = 6 \\times 5 = 30$.", "$C_{in} = C_{gs} + C_{gd}(1 + |A_v|) = 545\\text{ fF}$."],
  },
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "CE BJT with Emitter Degeneration", type: "NAT", marks: 2,
    statement: "An NPN BJT CE amplifier has $I_C = 1.5\\text{ mA}$, $V_T = 25\\text{ mV}$, $\\beta = 100$, $R_C = 4\\text{ k}\\Omega$, unbypassed $R_E = 100\\ \\Omega$, and $V_A \\to \\infty$. Find the voltage gain magnitude $|A_v|$ *(round off to 1 decimal place)*.",
    natAnswer: 34.0, natRangeMin: 33.6, natRangeMax: 34.4, natPrecision: 1,
    explanation: "$g_m = 60\\text{ mS}$, $r_\\pi = 1.667\\text{ k}\\Omega$. $|A_v| = \\frac{\\beta R_C}{r_\\pi + (\\beta+1)R_E} = \\frac{400}{1.667 + 10.1} \\approx 34.0$.",
    steps: ["Compute $r_\\pi = \\beta V_T / I_C = 1.667\\text{ k}\\Omega$.", "Divide $400$ by $11.767 = 33.99 \\approx 34.0$."],
  },
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Current Mirrors", type: "MCQ", marks: 2,
    statement: "In a basic two-transistor BJT current mirror where both matched transistors have finite current gain $\\beta$ (neglecting Early effect), the output-to-reference current ratio $I_O / I_{\\text{ref}}$ is:",
    options: ["$\\dfrac{1}{1 + 2/\\beta}$", "$\\dfrac{1}{1 + 1/\\beta}$", "$\\dfrac{\\beta}{\\beta + 1}$", "$1 - \\dfrac{1}{\\beta^2}$"],
    correctOptions: ["A"],
    explanation: "The reference current supplies both collector current $I_C$ and two base currents ($2 I_C / \\beta$), so $I_{\\text{ref}} = I_C(1 + 2/\\beta)$.",
    steps: ["KCL at collector-base node of $Q_1$: $I_{\\text{ref}} = I_O + 2(I_O/\\beta)$."],
  },

  // Digital Circuits (3 x 2M)
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "CMOS Dynamic Power", type: "NAT", marks: 2,
    statement: "A CMOS gate drives $C_L = 40\\text{ fF}$ at $V_{DD} = 1.5\\text{ V}$ and clock frequency $f = 2.5\\text{ GHz}$ with switching activity factor $\\alpha = 0.2$. Compute the dynamic power dissipation (in $\\mu\\text{W}$) *(answer in integer)*.",
    natAnswer: 45, natRangeMin: 44.5, natRangeMax: 45.5, natPrecision: 0,
    explanation: "$P_{dyn} = 0.2 \\times 40 \\times (1.5)^2 \\times 2.5\\ \\mu\\text{W} = 45\\ \\mu\\text{W}$.",
    steps: ["Note $\\text{fF} \\times \\text{GHz} = \\mu\\text{W}$.", "$0.2 \\times 40 \\times 2.25 \\times 2.5 = 45\\ \\mu\\text{W}$."],
  },
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "R-2R Ladder DAC", type: "NAT", marks: 2,
    statement: "A 5-bit R-2R ladder DAC has $V_{\\text{ref}} = 16\\text{ V}$ and digital input $b_4 b_3 b_2 b_1 b_0 = 10110_2$. Find the output voltage magnitude $|V_o|$ (in $\\text{V}$) *(answer in integer)*.",
    natAnswer: 11, natRangeMin: 10.95, natRangeMax: 11.05, natPrecision: 2,
    explanation: "$D = 16 + 4 + 2 = 22$. $|V_o| = 16 \\times (22/32) = 11\\text{ V}$.",
    steps: ["1 LSB $= 16/32 = 0.5\\text{ V}$.", "$22 \\times 0.5 = 11\\text{ V}$."],
  },
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "LFSR Sequence", type: "MCQ", marks: 2,
    statement: "A 3-bit LFSR has feedback rule $Q_2^+ = Q_2 \\oplus Q_0$, $Q_1^+ = Q_2$, $Q_0^+ = Q_1$. Starting from $(Q_2 Q_1 Q_0) = (1, 0, 0)$, what is the state after the **3rd** clock edge?",
    options: ["$(1, 1, 1)$", "$(1, 1, 0)$", "$(0, 1, 1)$", "$(0, 0, 1)$"],
    correctOptions: ["A"],
    explanation: "Clk 0: (1,0,0) → Clk 1: (1,1,0) → Clk 2: (1,1,1) → wait: check Clk 2! $Q_2^+=1\\oplus 0=1, Q_1^+=1, Q_0^+=1$ → (1,1,1) at Clk 2! Clk 3: $1\\oplus 1=0$, $Q_1^+=1$, $Q_0^+=1$ → **(0,1,1)**! (Option C!)",
    steps: ["Init: $(1,0,0)$.", "Clk 1: $(1\\oplus 0, 1, 0) = (1,1,0)$.", "Clk 2: $(1\\oplus 0, 1, 1) = (1,1,1)$.", "Clk 3: $(1\\oplus 1, 1, 1) = (0,1,1)$."],
  },

  // Control Systems (3 x 2M)
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Signal Flow Graph", type: "MCQ", marks: 2,
    statement: "For the signal flow graph shown below (forward paths $G_1 G_2$ and $G_3$; feedback paths $-H_1$ and $-H_2$), what is the overall transfer function $Y(s)/R(s)$?",
    options: [
      "$\\dfrac{G_1 G_2 + G_3}{1 + G_1 H_1 + G_1 G_2 H_2 + G_3 H_2}$",
      "$\\dfrac{G_1 G_2 + G_3}{1 + G_1 H_1 + G_1 G_2 H_2}$",
      "$\\dfrac{G_1 G_2 + G_3}{1 + G_1 H_1 + G_3 H_2}$",
      "$\\dfrac{G_1 G_2 + G_3}{1 + G_1 H_1 + G_1 G_2 H_2 + G_3 H_2 + G_1 G_3 H_1 H_2}$",
    ],
    correctOptions: ["A"],
    explanation: "Forward paths: $P_1 = G_1G_2, P_2 = G_3$. Loops: $L_1=-G_1H_1, L_2=-G_1G_2H_2, L_3=-G_3H_2$ (all touch at node $x_1$!).",
    steps: ["Verify no non-touching loop pairs exist (all share node $x_1$).", "Apply Mason's gain formula."],
    svg: { markup: SVG_JAN02_SFG, caption: "Signal flow graph with feedforward branch G3.", alt: "Signal flow graph diagram" },
  },
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Lead Compensator", type: "NAT", marks: 2,
    statement: "A phase-lead compensator has transfer function $G_c(s) = \\dfrac{1 + 0.4s}{1 + 0.1s}$. Find the maximum phase lead $\\phi_m$ (in degrees) provided by the compensator *(round off to 2 decimal places)*.",
    natAnswer: 36.87, natRangeMin: 36.7, natRangeMax: 37.05, natPrecision: 2,
    explanation: "$\\alpha = 0.1/0.4 = 0.25$. $\\phi_m = \\sin^{-1}\\left(\\frac{1-0.25}{1+0.25}\\right) = \\sin^{-1}(0.6) = 36.87^\\circ$.",
    steps: ["Compute attenuation ratio $\\alpha = T_p / T_z = 0.25$.", "Apply $\\sin\\phi_m = (1-\\alpha)/(1+\\alpha) = 0.6$."],
  },
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "State Transition Matrix", type: "MCQ", marks: 2,
    statement: "For $A = \\begin{bmatrix} 0 & 1 \\\\ -6 & -5 \\end{bmatrix}$, the $(1,1)$ entry $\\Phi_{11}(t)$ of the state transition matrix $\\Phi(t) = e^{At}$ is:",
    options: ["$3e^{-2t} - 2e^{-3t}$", "$2e^{-2t} - e^{-3t}$", "$e^{-2t} - e^{-3t}$", "$3e^{-3t} - 2e^{-2t}$"],
    correctOptions: ["A"],
    explanation: "$(sI-A)^{-1}_{11} = \\frac{s+5}{(s+2)(s+3)} = \\frac{3}{s+2} - \\frac{2}{s+3}$. Inverse Laplace: $3e^{-2t} - 2e^{-3t}$.",
    steps: ["Check $\\Phi_{11}(0) = 3 - 2 = 1$.", "Partial fractions yield $3/(s+2) - 2/(s+3)$."],
  },

  // Communications (3 x 2M)
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "Source Coding Efficiency", type: "NAT", marks: 2,
    statement: "A discrete memoryless source emits 4 symbols with probabilities $\\{0.5, 0.25, 0.125, 0.125\\}$. If encoded using a fixed-length binary code (2 bits/symbol), compute the coding efficiency (in $\\%$) *(round off to 1 decimal place)*.",
    natAnswer: 87.5, natRangeMin: 87.2, natRangeMax: 87.8, natPrecision: 1,
    explanation: "$H(X) = 0.5(1) + 0.25(2) + 2(0.125)(3) = 1.75$ bits. $\\eta = 1.75/2 = 87.5\\%$.",
    steps: ["Compute source entropy $H(X) = 1.75$ bits/symbol.", "Divide by average length $L = 2$."],
  },
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "Random Process PSD", type: "MCQ", marks: 2,
    statement: "A WSS process $X(t)$ has autocorrelation $R_X(\\tau) = 16 + 9e^{-5|\\tau|}$. Its mean-square value $E[X^2(t)]$ and variance $\\sigma_X^2$ are:",
    options: ["$25$ and $9$", "$25$ and $16$", "$16$ and $9$", "$9$ and $16$"],
    correctOptions: ["A"],
    explanation: "$E[X^2(t)] = R_X(0) = 16 + 9 = 25$. $(E[X])^2 = \\lim_{\\tau\\to\\infty} R_X(\\tau) = 16$. Variance $= 25 - 16 = 9$.",
    steps: ["Split $R_X(\\tau)$ into DC power ($16$) and AC variance ($9$)."],
  },
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "BSC Capacity", type: "NAT", marks: 2,
    statement: "A binary symmetric channel (BSC) has crossover probability $p = 0.1$. Find its channel capacity $C$ (in bits/channel use) *(round off to 3 decimal places)*.",
    natAnswer: 0.531, natRangeMin: 0.525, natRangeMax: 0.537, natPrecision: 3,
    explanation: "$H_2(0.1) = -0.1\\log_2(0.1) - 0.9\\log_2(0.9) = 0.3322 + 0.1368 = 0.4690$. $C = 1 - 0.4690 = 0.531$.",
    steps: ["Use $C = 1 - H_2(p)$ for a BSC."],
  },

  // Electromagnetics (3 x 2M)
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Waveguide Impedance", type: "NAT", marks: 2,
    statement: "An air-filled rectangular waveguide with $a = 4\\text{ cm}, b = 2\\text{ cm}$ operates at $f = 5\\text{ GHz}$ in the dominant $\\text{TE}_{10}$ mode. Taking $\\eta_0 = 377\\ \\Omega$, compute the wave impedance $Z_{\\text{TE},10}$ (in $\\Omega$) *(round off to 1 decimal place)*.",
    natAnswer: 570.0, natRangeMin: 566, natRangeMax: 574, natPrecision: 1,
    explanation: "$f_{c,10} = 30/(2\\times 4) = 3.75\\text{ GHz}$. $Z_{\\text{TE}} = \\frac{377}{\\sqrt{1-(3.75/5)^2}} = \\frac{377}{0.6614} \\approx 570.0\\ \\Omega$.",
    steps: ["Compute cutoff ratio $f_c/f = 0.75$.", "Divide $377$ by $\\sqrt{1 - 0.5625} = 0.6614$."],
  },
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Antenna Array", type: "MCQ", marks: 2,
    statement: "A broadside linear array consists of $2$ isotropic point sources separated by $\\lambda/2$ and fed with equal amplitude and **in-phase** currents. The direction(s) of maximum radiation (measured from the array axis) is/are:",
    options: ["$90^\\circ$ and $270^\\circ$", "$0^\\circ$ and $180^\\circ$", "$45^\\circ$ and $225^\\circ$", "Omnidirectional in all directions"],
    correctOptions: ["A"],
    explanation: "In-phase sources spaced by $\\lambda/2$ interfere constructively perpendicular to the axis ($\\theta = 90^\\circ, 270^\\circ$) and cancel along the axis (endfire nulls).",
    steps: ["$AF = 2\\cos\\left(\\frac{\\pi}{2}\\cos\\theta\\right)$.", "Maximized when $\\cos\\theta = 0 \\Rightarrow \\theta = 90^\\circ, 270^\\circ$."],
  },
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Transmission Line Match", type: "NAT", marks: 2,
    statement: "A lossless $75\\ \\Omega$ transmission line is matched to a purely resistive load $Z_L = 300\\ \\Omega$ using a single $\\lambda/4$ transformer. Find the characteristic impedance $Z_1$ (in $\\Omega$) of the matching section *(answer in integer)*.",
    natAnswer: 150, natRangeMin: 150, natRangeMax: 150, natPrecision: 0,
    explanation: "$Z_1 = \\sqrt{Z_0 Z_L} = \\sqrt{75 \\times 300} = \\sqrt{22500} = 150\\ \\Omega$.",
    steps: ["Apply quarter-wave matching formula $Z_1 = \\sqrt{Z_0 Z_L}$."],
  },
];

// Fix Q52 LFSR answer key mismatch cleanly (was option C)
const lfsrIdx = RAW_EC_JAN02.findIndex((q) => q.topicName === "LFSR Sequence");
if (lfsrIdx >= 0) {
  RAW_EC_JAN02[lfsrIdx].correctOptions = ["C"];
}

export function buildEcVeryToughJan02(): StoredQuestion[] {
  return build("ec-vt-20270102", RAW_EC_JAN02);
}
