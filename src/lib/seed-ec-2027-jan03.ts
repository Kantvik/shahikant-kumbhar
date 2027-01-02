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

const SVG_JAN03_OPAMP = `<svg viewBox="0 0 380 155" width="380" height="155" xmlns="http://www.w3.org/2000/svg">
  <rect width="380" height="155" fill="#fff"/>
  <text x="14" y="64" font-family="Arial" font-size="11">Vi</text>
  <line x1="30" y1="60" x2="60" y2="60" stroke="#222" stroke-width="1.8"/>
  <rect x="60" y="52" width="42" height="16" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <text x="58" y="45" font-family="Arial" font-size="10">R1=2 kΩ</text>
  <line x1="102" y1="60" x2="180" y2="60" stroke="#222" stroke-width="1.8"/>
  <rect x="135" y="18" width="42" height="16" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <text x="130" y="12" font-family="Arial" font-size="10">R2=20 kΩ</text>
  <rect x="200" y="18" width="42" height="16" fill="#fff" stroke="#222" stroke-width="1.8"/>
  <text x="195" y="12" font-family="Arial" font-size="10">R3=20 kΩ</text>
  <line x1="120" y1="60" x2="120" y2="26" stroke="#222" stroke-width="1.6"/>
  <line x1="120" y1="26" x2="135" y2="26" stroke="#222" stroke-width="1.6"/>
  <line x1="177" y1="26" x2="200" y2="26" stroke="#222" stroke-width="1.6"/>
  <line x1="188" y1="26" x2="188" y2="48" stroke="#222" stroke-width="1.6"/>
  <text x="194" y="43" font-family="Arial" font-size="9.5">R4=4 kΩ → GND</text>
  <line x1="242" y1="26" x2="290" y2="26" stroke="#222" stroke-width="1.6"/>
  <line x1="290" y1="26" x2="290" y2="75" stroke="#222" stroke-width="1.6"/>
  <polygon points="180,45 180,105 265,75" fill="#eaf2f8" stroke="#17365d" stroke-width="2"/>
  <text x="188" y="64" font-family="Arial" font-size="12">−</text>
  <text x="188" y="94" font-family="Arial" font-size="12">+</text>
  <line x1="160" y1="90" x2="180" y2="90" stroke="#222" stroke-width="1.8"/>
  <line x1="160" y1="90" x2="160" y2="125" stroke="#222" stroke-width="1.8"/>
  <line x1="148" y1="125" x2="172" y2="125" stroke="#222" stroke-width="2"/>
  <line x1="265" y1="75" x2="325" y2="75" stroke="#1f4e79" stroke-width="2"/>
  <circle cx="328" cy="75" r="3.5" fill="#fff" stroke="#1f4e79" stroke-width="2"/>
  <text x="338" y="79" font-family="Arial" font-size="11">Vo</text>
</svg>`;

const SVG_JAN03_BODE = `<svg viewBox="0 0 380 155" width="380" height="155" xmlns="http://www.w3.org/2000/svg">
  <rect width="380" height="155" fill="#fff"/>
  <line x1="50" y1="20" x2="50" y2="125" stroke="#222" stroke-width="1.6"/>
  <line x1="50" y1="125" x2="345" y2="125" stroke="#222" stroke-width="1.6"/>
  <line x1="50" y1="80" x2="345" y2="80" stroke="#d1d5db" stroke-dasharray="3 3"/>
  <polyline points="55,48 125,48 215,80 315,120" fill="none" stroke="#1f4e79" stroke-width="2.5"/>
  <circle cx="125" cy="48" r="3.5" fill="#d93025"/>
  <circle cx="215" cy="80" r="3.5" fill="#d93025"/>
  <text x="12" y="52" font-family="Arial" font-size="9.5">+26 dB</text>
  <text x="20" y="83" font-family="Arial" font-size="9.5">0 dB</text>
  <text x="64" y="42" font-family="Arial" font-size="9.5" fill="#17365d">0 dB/dec</text>
  <text x="150" y="58" font-family="Arial" font-size="9.5" fill="#17365d">−20 dB/dec</text>
  <text x="242" y="96" font-family="Arial" font-size="9.5" fill="#17365d">−40 dB/dec</text>
  <text x="120" y="140" font-family="Arial" font-size="10">ω=2</text>
  <text x="206" y="140" font-family="Arial" font-size="10">ω=40</text>
</svg>`;

const SVG_JAN03_MUX = `<svg viewBox="0 0 320 155" width="320" height="155" xmlns="http://www.w3.org/2000/svg">
  <rect width="320" height="155" fill="#fff"/>
  <rect x="115" y="20" width="90" height="105" fill="#eaf2f8" stroke="#17365d" stroke-width="2"/>
  <text x="142" y="76" font-family="Arial" font-size="12" font-weight="bold" fill="#17365d">4:1 MUX</text>
  <line x1="65" y1="36" x2="115" y2="36" stroke="#222" stroke-width="1.6"/><text x="44" y="40" font-family="Arial" font-size="11">1</text><text x="120" y="40" font-family="Arial" font-size="9.5">I0</text>
  <line x1="65" y1="60" x2="115" y2="60" stroke="#222" stroke-width="1.6"/><text x="44" y="64" font-family="Arial" font-size="11">C</text><text x="120" y="64" font-family="Arial" font-size="9.5">I1</text>
  <line x1="65" y1="84" x2="115" y2="84" stroke="#222" stroke-width="1.6"/><text x="44" y="88" font-family="Arial" font-size="11">C'</text><text x="120" y="88" font-family="Arial" font-size="9.5">I2</text>
  <line x1="65" y1="108" x2="115" y2="108" stroke="#222" stroke-width="1.6"/><text x="44" y="112" font-family="Arial" font-size="11">0</text><text x="120" y="112" font-family="Arial" font-size="9.5">I3</text>
  <line x1="205" y1="72" x2="265" y2="72" stroke="#1f4e79" stroke-width="2"/><text x="272" y="76" font-family="Arial" font-size="11">F(A,B,C)</text>
  <line x1="142" y1="125" x2="142" y2="145" stroke="#222" stroke-width="1.6"/><text x="115" y="152" font-family="Arial" font-size="10">S1=A(MSB)</text>
  <line x1="178" y1="125" x2="178" y2="145" stroke="#222" stroke-width="1.6"/><text x="172" y="152" font-family="Arial" font-size="10">S0=B</text>
</svg>`;

const RAW_EC_JAN03: RawQ[] = [
  // ===================== GA: Q1–Q5 (1M) =====================
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Verbal Aptitude", type: "MCQ", marks: 1,
    statement: "The architect's design was rejected not because it was ________, but because its implementation cost proved ________.",
    options: ["unfeasible, prohibitive", "innovative, prohibitive", "archaic, negligible", "mediocre, trivial"],
    correctOptions: ["B"],
    explanation: "'Not because X, but because Y' contrasts a positive trait ('innovative') with a disqualifying cost ('prohibitive').",
    steps: ["Second clause requires an unfavorable cost term ('prohibitive').", "'Innovative' creates the natural logical contrast."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Verbal Logic", type: "MCQ", marks: 1,
    statement: "Given: *\"All minimal-phase systems have all zeros inside the left-half plane. System X has a zero in the right-half plane.\"* Which conclusion **must** be true?",
    options: [
      "System X is not a minimal-phase system.",
      "System X is unstable.",
      "System X is non-causal.",
      "System X is an FIR system.",
    ],
    correctOptions: ["A"],
    explanation: "By modus tollens, since System X fails the necessary condition for being minimal-phase, it is not minimal-phase.",
    steps: ["$M \\Rightarrow Z_{\\text{LHP}}$. Given $\\neg Z_{\\text{LHP}}$, conclude $\\neg M$."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Quantitative Aptitude", type: "MCQ", marks: 1,
    statement: "What is the remainder when $5^{2027}$ is divided by $13$?",
    options: ["$1$", "$5$", "$8$", "$12$"],
    correctOptions: ["C"],
    explanation: "$5^2 = 25 \\equiv -1 \\pmod{13} \\Rightarrow 5^4 \\equiv 1 \\pmod{13}$. Since $2027 = 4(506) + 3$, $5^{2027} \\equiv 5^3 = 125 \\equiv 8 \\pmod{13}$.",
    steps: ["Compute $125 = 9(13) + 8 \\equiv 8 \\pmod{13}$."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Spatial Aptitude", type: "MCQ", marks: 1,
    statement: "A chord of length $16\\text{ cm}$ of a larger concentric circle is tangent to a smaller concentric circle. The area of the annular ring between the two circles (in $\\text{cm}^2$) is:",
    options: ["$32\\pi$", "$64\\pi$", "$128\\pi$", "$256\\pi$"],
    correctOptions: ["B"],
    explanation: "Half-chord length $= 8\\text{ cm}$. By Pythagoras, $R^2 - r^2 = 8^2 = 64$. Annular area $= \\pi(R^2 - r^2) = 64\\pi\\text{ cm}^2$.",
    steps: ["Area depends only on $(AB/2)^2 = 64$."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Analytical Aptitude", type: "MCQ", marks: 1,
    statement: "A 3-letter code is formed from the alphabet $\\{A, B, C, D, E\\}$ with repetition allowed. How many distinct codes contain **at least one vowel** (`A` or `E`)?",
    options: ["$98$", "$100$", "$112$", "$125$"],
    correctOptions: ["A"],
    explanation: "Total $= 5^3 = 125$. No-vowel codes (using `{B,C,D}`) $= 3^3 = 27$. At least one vowel $= 125 - 27 = 98$.",
    steps: ["Use complement counting: $5^3 - 3^3 = 125 - 27 = 98$."],
  },

  // ===================== GA: Q6–Q10 (2M) =====================
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Quantitative & Probability", type: "MCQ", marks: 2,
    statement: "Two fair six-sided dice are rolled. What is the probability that the sum is a **prime number**, given that both dice show **different** numbers?",
    options: ["$\\dfrac{7}{15}$", "$\\dfrac{1}{2}$", "$\\dfrac{5}{12}$", "$\\dfrac{2}{5}$"],
    correctOptions: ["A"],
    explanation: "Different outcomes: $36 - 6 = 30$. Prime sums (excluding doubles `1+1`): $3$ (2 ways), $5$ (4 ways), $7$ (6 ways), $11$ (2 ways). Total $= 14$. $14/30 = 7/15$.",
    steps: ["Count valid pairs: $2 + 4 + 6 + 2 = 14$.", "Divide by $30$: $14/30 = 7/15$."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Quantitative Aptitude", type: "MCQ", marks: 2,
    statement: "A, B, and C can finish a project individually in $10$, $15$, and $30$ days, respectively. All three start together, but A leaves after $2$ days and B leaves $3$ days before completion. How many **total days** does the project take?",
    options: ["$8$", "$9$", "$10$", "$12$"],
    correctOptions: ["C"],
    explanation: "Take total work $= 30$ units (rates: A=3, B=2, C=1). Let total days be $T$: A works $2$ days ($6$ units), B works $T-3$ days ($2T-6$ units), and C works $T$ days ($T$ units). Summing: $6 + 2T - 6 + T = 30 \\Rightarrow 3T = 30 \\Rightarrow T = 10$ days.",
    steps: ["LCM(10,15,30) = 30 units: A=3, B=2, C=1.", "Let total days $= T$: $2(3) + (T-3)(2) + T(1) = 30 \\Rightarrow 3T = 30 \\Rightarrow T = 10$ days."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Reading & Coherence", type: "MCQ", marks: 2,
    statement: "Arrange sentences P, Q, R, S into the most coherent paragraph:\n**P.** Therefore, error-correcting codes introduce controlled redundancy before transmission.\n**Q.** Noise and interference in physical channels inevitably corrupt transmitted symbols.\n**R.** By exploiting this structured redundancy, receivers can detect and correct bit errors without retransmission.\n**S.** In deep-space links where round-trip delay is large, relying solely on retransmission is impractical.",
    options: ["$Q \\to S \\to P \\to R$", "$Q \\to P \\to S \\to R$", "$S \\to Q \\to P \\to R$", "$P \\to Q \\to R \\to S$"],
    correctOptions: ["A"],
    explanation: "Q states the noise issue; S explains why retransmission fails; P introduces ECC redundancy ('Therefore'); R describes how it works.",
    steps: ["Trace 'this structured redundancy' in R directly back to P."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Quantitative Aptitude", type: "MCQ", marks: 2,
    statement: "A trader blends two solutions of concentration $20\\%$ and $50\\%$ acid to obtain $30\\text{ L}$ of a $32\\%$ acid solution. The volume (in $\\text{L}$) of the **$50\\%$ solution** used is:",
    options: ["$10$", "$12$", "$15$", "$18$"],
    correctOptions: ["B"],
    explanation: "By alligation: $(50-32) : (32-20) = 18 : 12 = 3 : 2$. Volume of $50\\%$ solution $= \\frac{2}{5} \\times 30 = 12\\text{ L}$.",
    steps: ["Check: $18(0.20) + 12(0.50) = 3.6 + 6.0 = 9.6 = 30(0.32)$."],
  },
  {
    subjectId: "ec-ga", subjectName: "General Aptitude", subjectCode: "GA", isGA: true,
    topicName: "Analytical Deduction", type: "MCQ", marks: 2,
    statement: "Six signals $A, B, C, D, E, F$ are scheduled in six consecutive slots `1` to `6`. (i) $A$ is before $B$ with exactly one slot between them. (ii) $C$ is in slot `2`. (iii) $D$ is immediately after $E$. (iv) $F$ is in slot `6`. Which signal **must** be in slot `1`?",
    options: ["$A$", "$B$", "$D$", "$E$"],
    correctOptions: ["A"],
    explanation: "Slots fixed: C=2, F=6. Only placing the adjacent block (E, D) at {4, 5} leaves {1, 3} with exactly one slot between A and B (slot 2). Thus the unique order is A(1), C(2), B(3), E(4), D(5), F(6).",
    steps: ["Slots fixed: C=2, F=6.", "Try (E,D) adjacent: only `{4,5}` leaves `{1,3}` with 1 slot between A and B (slot 2).", "Thus unique order: A(1), C(2), B(3), E(4), D(5), F(6)."],
  },

  // ===================== TECH 1-MARK: Q11–Q35 (25 Qs / 25M) =====================
  // EM (5 x 1M)
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Linear Algebra", type: "NAT", marks: 1,
    statement: "Let $A$ be a $5 \\times 7$ matrix whose null space has dimension $3$. What is the rank of $A^T A$ *(answer in integer)*?",
    natAnswer: 4, natRangeMin: 4, natRangeMax: 4, natPrecision: 0,
    explanation: "$\\operatorname{rank}(A^T A) = \\operatorname{rank}(A) = 7 - 3 = 4$.",
    steps: ["Rank-nullity: $\\operatorname{rank}(A) = 7 - 3 = 4$.", "Always $\\operatorname{rank}(A^T A) = \\operatorname{rank}(A)$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Complex Analysis", type: "MSQ", marks: 1,
    statement: "Consider $f(z) = \\dfrac{1}{z(z-3)}$ expanded in the annulus $0 < |z| < 3$. Which statements is/are **TRUE**?",
    options: [
      "The residue of $f(z)$ at $z = 0$ is $-1/3$.",
      "The principal part contains only one nonzero term.",
      "The series converges at $z = 2 + j$.",
      "The coefficient of $z^0$ is $-1/9$.",
    ],
    correctOptions: ["A", "B", "C", "D"],
    explanation: "$f(z) = -\\frac{1}{3z} - \\frac{1}{9}\\sum_{n=0}^\\infty (z/3)^n$. Also $|2+j|=\\sqrt{5}<3$. All four are TRUE.",
    steps: ["Partial fractions: $\\frac{-1/3}{z} + \\frac{1/3}{z-3}$.", "Factor out $-3$ from $(z-3)$ for convergence on $|z|<3$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Differential Equations", type: "MCQ", marks: 1,
    statement: "The partial differential equation $2u_{xx} - 4u_{xy} + 5u_{yy} = 0$ is classified as:",
    options: ["Elliptic", "Parabolic", "Hyperbolic", "Mixed type"],
    correctOptions: ["A"],
    explanation: "$B^2 - 4AC = (-4)^2 - 4(2)(5) = 16 - 40 = -24 < 0 \\Rightarrow$ Elliptic.",
    steps: ["Compute discriminant $\\Delta = B^2 - 4AC = -24 < 0$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Calculus", type: "NAT", marks: 1,
    statement: "Evaluate the improper integral $\\displaystyle\\int_0^\\infty x^4 e^{-2x}\\,dx$ *(round off to 3 decimal places)*.",
    natAnswer: 0.75, natRangeMin: 0.745, natRangeMax: 0.755, natPrecision: 3,
    explanation: "Substitute $u=2x$: $\\frac{1}{2^5}\\Gamma(5) = \\frac{24}{32} = 0.750$.",
    steps: ["Use $\\int_0^\\infty x^n e^{-ax}dx = n!/a^{n+1}$.", "$4!/2^5 = 24/32 = 0.750$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Probability", type: "NAT", marks: 1,
    statement: "Packets arrive at a router as a Poisson process with mean rate $\\lambda = 3$ packets/slot. Compute the probability that a slot sees **at least 2** packets *(round off to 3 decimal places)*.",
    natAnswer: 0.801, natRangeMin: 0.797, natRangeMax: 0.805, natPrecision: 3,
    explanation: "$1 - P(0) - P(1) = 1 - 4e^{-3} = 1 - 4(0.04979) = 0.8008 \\approx 0.801$.",
    steps: ["$P(0)=e^{-3}$, $P(1)=3e^{-3}$.", "$1 - 4e^{-3} = 0.801$."],
  },

  // Networks (3 x 1M)
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Two-Port Y Parameters", type: "NAT", marks: 1,
    statement: "A reciprocal two-port network has $Z = \\begin{bmatrix} 5 & 2 \\\\ 2 & 4 \\end{bmatrix}\\ \\Omega$. Find $Y_{22}$ (in Siemens) *(round off to 3 decimal places)*.",
    natAnswer: 0.313, natRangeMin: 0.308, natRangeMax: 0.317, natPrecision: 3,
    explanation: "$\\det(Z) = 20 - 4 = 16$. $Y_{22} = Z_{11}/\\det(Z) = 5/16 = 0.3125 \\approx 0.313\\text{ S}$.",
    steps: ["$[Y] = [Z]^{-1} \\Rightarrow Y_{22} = 5/16 = 0.3125$."],
  },
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Source-Free RC Transient", type: "NAT", marks: 1,
    statement: "A capacitor $C = 5\\ \\mu\\text{F}$ initially charged to $20\\text{ V}$ discharges through $R = 4\\text{ k}\\Omega$. Find the capacitor voltage (in $\\text{V}$) at $t = 20\\text{ ms}$ *(round off to 2 decimal places)*.",
    natAnswer: 7.36, natRangeMin: 7.3, natRangeMax: 7.42, natPrecision: 2,
    explanation: "$\\tau = RC = 20\\text{ ms}$. At $t = \\tau$: $v(t) = 20 e^{-1} = 20(0.3679) = 7.36\\text{ V}$.",
    steps: ["Compute $\\tau = (4\\times 10^3)(5\\times 10^{-6}) = 0.02\\text{ s} = 20\\text{ ms}$.", "$v(\\tau) = 20/e = 7.36\\text{ V}$."],
  },
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Graph Theory", type: "MCQ", marks: 1,
    statement: "A connected graph has $N = 7$ nodes and $B = 12$ branches. The number of fundamental **cut-sets** and fundamental **tie-sets (loops)** are respectively:",
    options: ["$6$ and $6$", "$7$ and $5$", "$5$ and $7$", "$6$ and $5$"],
    correctOptions: ["A"],
    explanation: "Fundamental cut-sets = twigs $= N-1 = 6$. Fundamental loops = links $= B-N+1 = 6$.",
    steps: ["Twigs $= 7-1 = 6$. Links $= 12-7+1 = 6$."],
  },

  // Signals & Systems (3 x 1M)
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "Convolution Duration", type: "NAT", marks: 1,
    statement: "A continuous-time signal $x(t)$ is nonzero on $[-2, 5]$ and $h(t)$ is nonzero on $[1, 4]$. What is the total duration (in seconds) over which $y(t) = x(t)*h(t)$ is nonzero?",
    natAnswer: 10, natRangeMin: 10, natRangeMax: 10, natPrecision: 0,
    explanation: "Support of convolution is $[-2+1,\\ 5+4] = [-1, 9]$. Duration $= 9 - (-1) = 10\\text{ s}$.",
    steps: ["Duration of convolution = sum of individual durations $= 7 + 3 = 10\\text{ s}$."],
  },
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "DTFT Parseval", type: "NAT", marks: 1,
    statement: "Compute the total energy $\\sum_{n=-\\infty}^{\\infty} |x[n]|^2$ of $x[n] = (0.5)^n u[n]$ *(round off to 2 decimal places)*.",
    natAnswer: 1.33, natRangeMin: 1.31, natRangeMax: 1.35, natPrecision: 2,
    explanation: "$\\sum_{n=0}^\\infty (0.25)^n = \\frac{1}{1 - 0.25} = \\frac{4}{3} \\approx 1.33$.",
    steps: ["Geometric series with ratio $r = (0.5)^2 = 0.25$."],
  },
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "Laplace Final Value Theorem", type: "NAT", marks: 1,
    statement: "A causal system has output Laplace transform $Y(s) = \\dfrac{6s + 12}{s(s^2 + 3s + 4)}$. Find $\\lim_{t\\to\\infty} y(t)$ *(answer in integer)*.",
    natAnswer: 3, natRangeMin: 3, natRangeMax: 3, natPrecision: 0,
    explanation: "Poles of $sY(s)$ are in the open LHP (roots of $s^2+3s+4=0$). FVT gives $12/4 = 3$.",
    steps: ["Verify all poles of $sY(s)$ lie in LHP.", "Evaluate $\\lim_{s\\to 0} sY(s) = 12/4 = 3$."],
  },

  // Electronic Devices (2 x 1M)
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "Drift Current", type: "NAT", marks: 1,
    statement: "A silicon bar with $n = 10^{16}\\text{ cm}^{-3}$, $\\mu_n = 1250\\text{ cm}^2/\\text{V}\\cdot\\text{s}$, and $q = 1.6\\times 10^{-19}\\text{ C}$ carries drift current density $J_n = 40\\text{ A/cm}^2$. Find the applied electric field $E$ (in $\\text{V/cm}$) *(answer in integer)*.",
    natAnswer: 20, natRangeMin: 20, natRangeMax: 20, natPrecision: 0,
    explanation: "Conductivity $\\sigma = q n \\mu_n = 2\\ \\text{S/cm}$. $E = J/\\sigma = 40/2 = 20\\text{ V/cm}$.",
    steps: ["$\\sigma = (1.6\\times 10^{-19})(10^{16})(1250) = 2\\text{ S/cm}$."],
  },
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "Abrupt Junction Field", type: "MCQ", marks: 1,
    statement: "In an abrupt silicon p-n junction with $N_A = 10^{18}\\text{ cm}^{-3}$ and $N_D = 10^{16}\\text{ cm}^{-3}$, the depletion width ratio $x_n / x_p$ equals:",
    options: ["$100$", "$10$", "$1$", "$0.01$"],
    correctOptions: ["A"],
    explanation: "Charge neutrality $N_A x_p = N_D x_n \\implies x_n/x_p = N_A/N_D = 100$.",
    steps: ["Depletion extends $100\\times$ deeper into the lightly doped n-side."],
  },

  // Analog Circuits (2 x 1M)
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Op-Amp T-Network", type: "NAT", marks: 1,
    statement: "For the ideal op-amp T-network inverting amplifier shown below ($R_1=2\\text{ k}\\Omega, R_2=20\\text{ k}\\Omega, R_3=20\\text{ k}\\Omega, R_4=4\\text{ k}\\Omega$), find the closed-loop gain magnitude $|V_o/V_i|$ *(answer in integer)*.",
    natAnswer: 70, natRangeMin: 70, natRangeMax: 70, natPrecision: 0,
    explanation: "$|A_v| = \\frac{R_2 + R_3 + R_2 R_3 / R_4}{R_1} = \\frac{20 + 20 + 100}{2} = 70$.",
    steps: ["T-network effective feedback resistance $= 20 + 20 + (400/4) = 140\\text{ k}\\Omega$.", "Divide by $R_1 = 2\\text{ k}\\Omega$: $70$."],
    svg: { markup: SVG_JAN03_OPAMP, caption: "Op-amp inverting amplifier with T-feedback network.", alt: "Op-amp T-network feedback schematic" },
  },
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Diode Clipper", type: "NAT", marks: 1,
    statement: "An ideal sinusoidal source $v_i(t) = 10\\sin(\\omega t)\\text{ V}$ drives a $1\\text{ k}\\Omega$ series resistor into a practical silicon diode ($V_\\gamma = 0.7\\text{ V}$) in series with a $3.3\\text{ V}$ DC battery (cathode to $+3.3\\text{ V}$). The maximum positive output voltage $V_{o,\\max}$ (in $\\text{V}$) is ________.",
    natAnswer: 4, natRangeMin: 3.98, natRangeMax: 4.02, natPrecision: 2,
    explanation: "Diode conducts when $v_i > 3.3 + 0.7 = 4.0\\text{ V}$, clamping the output at $+4.0\\text{ V}$.",
    steps: ["Add diode cut-in voltage ($0.7\\text{ V}$) to DC bias ($3.3\\text{ V}$)."],
  },

  // Digital Circuits (3 x 1M)
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "MUX Logic Realization", type: "MCQ", marks: 1,
    statement: "The 4:1 multiplexer shown below (with $A$ as MSB and $C$ as LSB) realizes which canonical minterm expansion of $F(A,B,C)$?",
    options: ["$\\sum m(0, 1, 3, 4)$", "$\\sum m(0, 1, 2, 5)$", "$\\sum m(1, 3, 4, 6)$", "$\\sum m(0, 2, 5, 7)$"],
    correctOptions: ["A"],
    explanation: "$AB=00 \\Rightarrow 1 (m_0,m_1)$; $AB=01 \\Rightarrow C (m_3)$; $AB=10 \\Rightarrow C' (m_4)$; $AB=11 \\Rightarrow 0$. Total: $\\sum m(0,1,3,4)$.",
    steps: ["Evaluate each pair $(2i, 2i+1)$ directly from input $I_i$."],
    svg: { markup: SVG_JAN03_MUX, caption: "4:1 multiplexer logic circuit.", alt: "4 to 1 MUX diagram" },
  },
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "Hold Time Margin", type: "NAT", marks: 1,
    statement: "A synchronous register-to-register path has $t_{cq,\\min} = 2\\text{ ns}$, $t_{cd,\\min} = 3\\text{ ns}$, $t_h = 3.5\\text{ ns}$. What is the maximum permissible positive clock skew $t_{\\text{skew}}$ (in $\\text{ns}$) to avoid any hold-time violation *(round off to 2 decimal places)*?",
    natAnswer: 1.5, natRangeMin: 1.48, natRangeMax: 1.52, natPrecision: 2,
    explanation: "$t_{cq,\\min} + t_{cd,\\min} \\ge t_h + t_{\\text{skew}} \\implies t_{\\text{skew}} \\le 5 - 3.5 = 1.50\\text{ ns}$.",
    steps: ["Apply hold inequality directly."],
  },
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "Cache Direct Mapping", type: "MCQ", marks: 1,
    statement: "A 32-bit byte-addressed CPU has a $64\\text{ KB}$ direct-mapped cache with $64$-byte blocks. How many bits are required for the **Tag** field?",
    options: ["$16$", "$18$", "$20$", "$22$"],
    correctOptions: ["A"],
    explanation: "Offset $= \\log_2(64) = 6$. Lines $= 64\\text{ KB}/64 = 1024 \\Rightarrow$ Index $= 10$. Tag $= 32 - 10 - 6 = 16$ bits.",
    steps: ["Tag = Address bits − Index bits − Offset bits."],
  },

  // Control Systems (2 x 1M)
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Routh-Hurwitz Special Case", type: "MCQ", marks: 1,
    statement: "How many roots of $s^4 + s^3 + 2s^2 + 2s + 3 = 0$ lie in the open right-half $s$-plane?",
    options: ["$0$", "$1$", "$2$", "$3$"],
    correctOptions: ["C"],
    explanation: "Routh array: $s^4:1,2,3$; $s^3:1,2,0$; $s^2:\\epsilon,3$; $s^1:(2\\epsilon-3)/\\epsilon < 0$; $s^0:3$. Sign changes: $+,+,+,-,+$ → $2$ RHP roots.",
    steps: ["Replace zero in $s^2$ row with $+\\epsilon$ and take $\\epsilon \\to 0^+$."],
  },
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Second-Order Settling Time", type: "NAT", marks: 1,
    statement: "A second-order underdamped system has transfer function $T(s) = \\dfrac{16}{s^2 + 4s + 16}$. Using the $2\\%$ criterion ($t_s = 4/(\\zeta\\omega_n)$), find the settling time (in $\\text{s}$) *(answer in integer)*.",
    natAnswer: 2, natRangeMin: 2, natRangeMax: 2, natPrecision: 0,
    explanation: "$2\\zeta\\omega_n = 4 \\Rightarrow \\zeta\\omega_n = 2$. $t_s = 4/2 = 2\\text{ s}$.",
    steps: ["Read $\\zeta\\omega_n$ directly from coefficient of $s$ divided by 2."],
  },

  // Communications (3 x 1M)
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "PCM Bandwidth", type: "NAT", marks: 1,
    statement: "An analog signal bandlimited to $5\\text{ kHz}$ is sampled at $20\\%$ above the Nyquist rate and uniformly quantized into $1024$ levels. Find the minimum baseband PCM transmission bandwidth (in $\\text{kHz}$) *(answer in integer)*.",
    natAnswer: 60, natRangeMin: 60, natRangeMax: 60, natPrecision: 0,
    explanation: "$f_s = 1.2 \\times 10 = 12\\text{ kHz}$. $n = \\log_2(1024) = 10$. $R_b = 120\\text{ kbps}$. $BW_{\\min} = R_b/2 = 60\\text{ kHz}$.",
    steps: ["Compute $R_b = n f_s = 120\\text{ kbps}$, then halve for minimum Nyquist baseband bandwidth."],
  },
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "BPSK vs QPSK", type: "MCQ", marks: 1,
    statement: "For identical bit rate $R_b$ and identical $E_b/N_0$ over an AWGN channel, comparing coherent Gray-coded QPSK with coherent BPSK:",
    options: [
      "QPSK has the same BER and requires half the bandwidth of BPSK.",
      "QPSK has twice the BER and half the bandwidth of BPSK.",
      "QPSK requires $3\\text{ dB}$ higher $E_b/N_0$ for the same BER.",
      "QPSK has half the BER and the same bandwidth as BPSK.",
    ],
    correctOptions: ["A"],
    explanation: "QPSK consists of two orthogonal BPSK channels (I and Q), yielding identical $P_b = Q(\\sqrt{2E_b/N_0})$ at half the symbol rate/bandwidth.",
    steps: ["Compare $P_b$ and null-to-null bandwidth $2R_s$."],
  },
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "Hamming Code", type: "NAT", marks: 1,
    statement: "For a $(7,4)$ Hamming code, the minimum Hamming distance $d_{\\min}$ is $3$. The maximum number of single-bit errors it can **correct** per codeword is ________.",
    natAnswer: 1, natRangeMin: 1, natRangeMax: 1, natPrecision: 0,
    explanation: "$t = \\lfloor (d_{\\min} - 1)/2 \\rfloor = \\lfloor 2/2 \\rfloor = 1$.",
    steps: ["Error correction capability $t = \\lfloor (d_{\\min}-1)/2 \\rfloor$."],
  },

  // Electromagnetics (2 x 1M)
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Surface Resistance", type: "MCQ", marks: 1,
    statement: "If the frequency of a uniform plane wave incident on a good conductor is increased by a factor of $9$, the conductor's surface resistance $R_s = 1/(\\sigma\\delta)$ changes by a factor of:",
    options: ["$3$", "$9$", "$1/3$", "$1/9$"],
    correctOptions: ["A"],
    explanation: "$\\delta \\propto f^{-1/2} \\implies R_s = 1/(\\sigma\\delta) \\propto f^{1/2}$. Thus $R_s$ increases by $\\sqrt{9} = 3$.",
    steps: ["Remember $R_s = \\sqrt{\\pi f \\mu / \\sigma} \\propto \\sqrt{f}$."],
  },
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Antenna Directivity", type: "NAT", marks: 1,
    statement: "An antenna has maximum radiation intensity $U_{\\max} = 6\\text{ W/sr}$ and total radiated power $P_{\\text{rad}} = 8\\pi\\text{ W}$. Compute its directivity $D$ (dimensionless) *(answer in integer)*.",
    natAnswer: 3, natRangeMin: 3, natRangeMax: 3, natPrecision: 0,
    explanation: "$D = \\frac{4\\pi U_{\\max}}{P_{\\text{rad}}} = \\frac{24\\pi}{8\\pi} = 3$.",
    steps: ["Divide $U_{\\max}$ by isotropic intensity $U_0 = P_{\\text{rad}}/(4\\pi)$."],
  },

  // ===================== TECH 2-MARK: Q36–Q65 (30 Qs / 60M) =====================
  // EM (4 x 2M)
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Probability — Joint PDF", type: "NAT", marks: 2,
    statement: "Let $X$ and $Y$ be independent exponential random variables with PDFs $f_X(x) = 2e^{-2x}$ ($x\\ge 0$) and $f_Y(y) = 3e^{-3y}$ ($y\\ge 0$). Compute $P(X < Y)$ *(round off to 2 decimal places)*.",
    natAnswer: 0.4, natRangeMin: 0.38, natRangeMax: 0.42, natPrecision: 2,
    explanation: "$P(X < Y) = \\frac{\\lambda_X}{\\lambda_X + \\lambda_Y} = \\frac{2}{2+3} = 0.40$.",
    steps: ["Integrate $\\int_0^\\infty 2e^{-2x} e^{-3x}\\,dx = 2/5 = 0.40$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Linear Algebra — SVD", type: "NAT", marks: 2,
    statement: "The eigenvalues of $A^T A$ for a real matrix $A$ are $36, 16, 4,$ and $0$. Find the **Frobenius norm** $\\|A\\|_F$ *(round off to 2 decimal places)*.",
    natAnswer: 7.48, natRangeMin: 7.44, natRangeMax: 7.52, natPrecision: 2,
    explanation: "$\\|A\\|_F = \\sqrt{36 + 16 + 4 + 0} = \\sqrt{56} \\approx 7.48$.",
    steps: ["Frobenius norm is the square root of $\\operatorname{trace}(A^T A)$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Differential Equations — IVP", type: "NAT", marks: 2,
    statement: "Let $y(x)$ satisfy $y'' + 6y' + 9y = 0$ with $y(0) = 2$ and $y'(0) = -2$. Find $y(1)$ *(round off to 3 decimal places)*.",
    natAnswer: 0.299, natRangeMin: 0.293, natRangeMax: 0.305, natPrecision: 3,
    explanation: "Repeated root $r=-3$: $y=(c_1+c_2 x)e^{-3x}$. $c_1=2$, $-3(2)+c_2=-2 \\Rightarrow c_2=4$. $y(1) = 6e^{-3} \\approx 0.299$.",
    steps: ["Compute $6 \\times e^{-3} = 6 \\times 0.04979 = 0.2987 \\approx 0.299$."],
  },
  {
    subjectId: "ec-em", subjectName: "Engineering Mathematics", subjectCode: "EM",
    topicName: "Complex Analysis — Integral", type: "NAT", marks: 2,
    statement: "Evaluate $\\displaystyle\\frac{1}{2\\pi j}\\oint_{|z|=3} \\frac{e^{2z}}{z(z-2)}\\,dz$ *(round off to 2 decimal places)*.",
    natAnswer: 26.8, natRangeMin: 26.5, natRangeMax: 27.1, natPrecision: 2,
    explanation: "Both simple poles $z=0$ and $z=2$ are inside $|z|=3$. Sum of residues $= -0.5 + 0.5 e^4 = 0.5(54.598 - 1) = 26.80$.",
    steps: ["Res(0) $= e^0/(-2) = -0.5$.", "Res(2) $= e^4/2 = 27.299$.", "Total $= 26.80$."],
  },

  // Networks (4 x 2M)
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "ABCD Cascade", type: "NAT", marks: 2,
    statement: "Two identical lossless two-port sections each have $ABCD = \\begin{bmatrix} 2 & 3 \\\\ 1 & 2 \\end{bmatrix}$. Compute the $A$-parameter of their cascade connection *(answer in integer)*.",
    natAnswer: 7, natRangeMin: 7, natRangeMax: 7, natPrecision: 0,
    explanation: "Multiply $[ABCD]^2$: $(1,1)$ entry is $2(2) + 3(1) = 7$.",
    steps: ["Cascade multiplies transmission matrices in order."],
  },
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Wye-Delta Transform", type: "NAT", marks: 2,
    statement: "Three identical resistors of $12\\ \\Omega$ each are connected in a balanced **Delta ($\\Delta$)** network. What is the resistance (in $\\Omega$) of each branch in the equivalent **Wye ($Y$)** network?",
    natAnswer: 4, natRangeMin: 4, natRangeMax: 4, natPrecision: 0,
    explanation: "For balanced networks, $R_Y = R_\\Delta / 3 = 12/3 = 4\\ \\Omega$.",
    steps: ["Use $R_Y = R_\\Delta / 3$."],
  },
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Mutual Inductance", type: "NAT", marks: 2,
    statement: "Two coupled coils have $L_1 = 4\\text{ H}, L_2 = 9\\text{ H}$, and coupling coefficient $k = 0.5$. Find the total inductance (in $\\text{H}$) when connected in **series-aiding** *(answer in integer)*.",
    natAnswer: 19, natRangeMin: 19, natRangeMax: 19, natPrecision: 0,
    explanation: "$M = k\\sqrt{L_1 L_2} = 0.5(6) = 3\\text{ H}$. $L_{\\text{eq}} = 4 + 9 + 2(3) = 19\\text{ H}$.",
    steps: ["Compute $M = 3\\text{ H}$, then add $2M$ for series-aiding."],
  },
  {
    subjectId: "ec-nt", subjectName: "Networks", subjectCode: "NT",
    topicName: "Second-Order RLC Damping", type: "MCQ", marks: 2,
    statement: "A series $RLC$ circuit with $L = 1\\text{ H}$ and $C = 0.25\\text{ F}$ is **critically damped** when the resistance $R$ equals:",
    options: ["$2\\ \\Omega$", "$4\\ \\Omega$", "$1\\ \\Omega$", "$8\\ \\Omega$"],
    correctOptions: ["B"],
    explanation: "Critical damping: $\\alpha = \\omega_0 \\Rightarrow R/(2L) = 1/\\sqrt{LC} \\Rightarrow R = 2\\sqrt{L/C} = 2\\sqrt{4} = 4\\ \\Omega$.",
    steps: ["Set discriminant $(R/L)^2 - 4/(LC) = 0$."],
  },

  // Signals & Systems (3 x 2M)
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "DFT Symmetry", type: "NAT", marks: 2,
    statement: "An 8-point real sequence $x[n]$ has DFT $X[k]$. Given $X[1] = 3 - j4$, what is the magnitude $|X[7]|$ *(answer in integer)*?",
    natAnswer: 5, natRangeMin: 5, natRangeMax: 5, natPrecision: 0,
    explanation: "Conjugate symmetry for real sequences: $X[8-k] = X^*[k]$, so $X[7] = 3 + j4$, giving $|X[7]| = 5$.",
    steps: ["$|X[7]| = |X^*[1]| = \\sqrt{3^2 + 4^2} = 5$."],
  },
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "Sampling Reconstruction", type: "MCQ", marks: 2,
    statement: "The signal $x(t) = 2\\cos(300\\pi t) + \\cos(900\\pi t)$ is ideally sampled at $f_s = 600\\text{ Hz}$ and passed through an ideal LPF ($f_c = 300\\text{ Hz}$, unity gain). The reconstructed signal $y(t)$ is:",
    options: [
      "$2\\cos(300\\pi t) + \\cos(300\\pi t) = 3\\cos(300\\pi t)$",
      "$2\\cos(300\\pi t)$",
      "$2\\cos(300\\pi t) + \\cos(900\\pi t)$",
      "$\\cos(300\\pi t)$",
    ],
    correctOptions: ["A"],
    explanation: "$f_1 = 150\\text{ Hz}$ passes. $f_2 = 450\\text{ Hz}$ aliases to $|600-450| = 150\\text{ Hz}$. Cosine is even, so phases align: $3\\cos(300\\pi t)$.",
    steps: ["Check aliasing of $450\\text{ Hz}$ under $f_s = 600\\text{ Hz}$."],
  },
  {
    subjectId: "ec-ss", subjectName: "Signals and Systems", subjectCode: "SS",
    topicName: "LTI Impulse Response", type: "NAT", marks: 2,
    statement: "A discrete-time LTI system has step response $s[n] = \\{2, 5, 4, 4, 4, \\dots\\}$ for $n \\ge 0$ (zero for $n<0$). Compute $h[2]$ *(answer in integer)*.",
    natAnswer: -1, natRangeMin: -1, natRangeMax: -1, natPrecision: 0,
    explanation: "$h[n] = s[n] - s[n-1]$, so $h[2] = s[2] - s[1] = 4 - 5 = -1$.",
    steps: ["Use first backward difference of step response."],
  },

  // Electronic Devices (3 x 2M)
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "MOSFET Saturation Current", type: "NAT", marks: 2,
    statement: "An NMOS transistor has $V_{TH} = 1\\text{ V}$, $\\mu_n C_{ox}(W/L) = 1\\text{ mA/V}^2$, and $\\lambda = 0.05\\text{ V}^{-1}$. Biased in saturation at $V_{GS} = 3\\text{ V}, V_{DS} = 4\\text{ V}$, find $I_D$ (in $\\text{mA}$) *(round off to 2 decimal places)*.",
    natAnswer: 2.4, natRangeMin: 2.38, natRangeMax: 2.42, natPrecision: 2,
    explanation: "$I_D = \\frac{1}{2}(1)(3-1)^2(1 + 0.05\\times 4) = 2(1.2) = 2.40\\text{ mA}$.",
    steps: ["Include channel-length modulation factor $(1 + \\lambda V_{DS})$."],
  },
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "Diffusion Current", type: "NAT", marks: 2,
    statement: "In n-type silicon ($D_n = 25\\text{ cm}^2/\\text{s}, q = 1.6\\times 10^{-19}\\text{ C}$), the electron concentration decreases linearly from $10^{16}\\text{ cm}^{-3}$ at $x=0$ to $0$ at $x=2\\ \\mu\\text{m}$. Compute the magnitude of electron diffusion current density $|J_{\\text{diff},n}|$ (in $\\text{A/cm}^2$) *(answer in integer)*.",
    natAnswer: 200, natRangeMin: 199, natRangeMax: 201, natPrecision: 0,
    explanation: "$|dn/dx| = 10^{16} / (2\\times 10^{-4}) = 5\\times 10^{19}\\text{ cm}^{-4}$. $|J| = q D_n |dn/dx| = (1.6\\times 10^{-19})(25)(5\\times 10^{19}) = 200\\text{ A/cm}^2$.",
    steps: ["Convert $2\\ \\mu\\text{m} = 2\\times 10^{-4}\\text{ cm}$ before computing gradient."],
  },
  {
    subjectId: "ec-ed", subjectName: "Electronic Devices", subjectCode: "ED",
    topicName: "Photodetector Cutoff", type: "NAT", marks: 2,
    statement: "A direct-bandgap semiconductor photodetector has $E_g = 0.8\\text{ eV}$. Using $\\lambda_c(\\mu\\text{m}) = 1.24 / E_g(\\text{eV})$, find its cutoff wavelength (in $\\mu\\text{m}$) *(round off to 2 decimal places)*.",
    natAnswer: 1.55, natRangeMin: 1.53, natRangeMax: 1.57, natPrecision: 2,
    explanation: "$\\lambda_c = 1.24 / 0.8 = 1.55\\ \\mu\\text{m}$ (telecom C-band).",
    steps: ["Apply $\\lambda_c = hc/E_g = 1.24/0.8$."],
  },

  // Analog Circuits (4 x 2M)
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Cascode Output Resistance", type: "NAT", marks: 2,
    statement: "An NMOS cascode stage has identical transistors with $g_m = 4\\text{ mS}$ and $r_o = 25\\text{ k}\\Omega$. Find the approximate output resistance $R_{\\text{out}} \\approx r_o + r_o + g_m r_o^2$ (in $\\text{M}\\Omega$) *(round off to 2 decimal places)*.",
    natAnswer: 2.55, natRangeMin: 2.5, natRangeMax: 2.6, natPrecision: 2,
    explanation: "$g_m r_o = 100$. $R_{\\text{out}} = 25\\text{ k} + 25\\text{ k} + 100(25\\text{ k}) = 2550\\text{ k}\\Omega = 2.55\\text{ M}\\Omega$.",
    steps: ["Compute intrinsic gain $g_m r_o = 100$, then add $2r_o + g_m r_o^2$."],
  },
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Differential Pair CMRR", type: "NAT", marks: 2,
    statement: "A BJT differential amplifier has differential gain $|A_d| = 200$ and common-mode gain $|A_{cm}| = 0.05$. Find its CMRR in $\\text{dB}$ *(round off to 1 decimal place)*.",
    natAnswer: 72.0, natRangeMin: 71.8, natRangeMax: 72.2, natPrecision: 1,
    explanation: "$\\text{CMRR} = 20\\log_{10}(200/0.05) = 20\\log_{10}(4000) = 20(3.602) \\approx 72.0\\text{ dB}$.",
    steps: ["Compute linear ratio $4000$, then convert using $20\\log_{10}$."],
  },
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Op-Amp Active Filter", type: "MCQ", marks: 2,
    statement: "In an ideal inverting op-amp active low-pass filter ($R_1$ at input, $R_f \\parallel C_f$ in feedback), the DC gain magnitude and $-3\\text{ dB}$ corner frequency $\\omega_c$ are:",
    options: [
      "$R_f/R_1$ and $1/(R_f C_f)$",
      "$R_f/R_1$ and $1/(R_1 C_f)$",
      "$1 + R_f/R_1$ and $1/(R_f C_f)$",
      "$R_1/R_f$ and $1/(R_f C_f)$",
    ],
    correctOptions: ["A"],
    explanation: "$H(s) = -\\frac{R_f/R_1}{1 + s R_f C_f}$, giving DC gain $R_f/R_1$ and pole $\\omega_c = 1/(R_f C_f)$.",
    steps: ["Evaluate $Z_f(s) = R_f/(1 + s R_f C_f)$ and divide by $-R_1$."],
  },
  {
    subjectId: "ec-ac", subjectName: "Analog Circuits", subjectCode: "AC",
    topicName: "Feedback Topologies", type: "MSQ", marks: 2,
    statement: "For a **current-shunt** (shunt-series) negative feedback amplifier with loop gain $T = A\\beta > 0$, which statements is/are **TRUE**?",
    options: [
      "Input impedance decreases by $(1 + T)$.",
      "Output impedance increases by $(1 + T)$.",
      "Current gain decreases by $(1 + T)$.",
      "Input impedance increases by $(1 + T)$.",
    ],
    correctOptions: ["A", "B", "C"],
    explanation: "Shunt mixing at input lowers $R_{in}$; series sampling at output raises $R_{out}$.",
    steps: ["Shunt = decrease impedance; Series = increase impedance."],
  },

  // Digital Circuits (3 x 2M)
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "K-Map with Don't Cares", type: "MCQ", marks: 2,
    statement: "Given $F(A,B,C,D) = \\sum m(1,3,7,11,15) + d(0,2,5)$, the minimal SOP expression is:",
    options: ["$A'B' + CD$", "$A'C + BD$", "$B'D + AC$", "$CD + B'C'$"],
    correctOptions: ["A"],
    explanation: "Quad $(m_0,m_1,m_2,m_3)$ gives $A'B'$; quad $(m_3,m_7,m_{11},m_{15})$ gives $CD$. Covers all required minterms (including $m_1$).",
    steps: ["Group `(3,7,11,15)` → $CD$; group `(0,1,2,3)` using don't-cares `0,2` → $A'B'$."],
  },
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "Flash ADC", type: "NAT", marks: 2,
    statement: "How many analog comparators are required to construct a **6-bit** Flash (parallel) ADC?",
    natAnswer: 63, natRangeMin: 63, natRangeMax: 63, natPrecision: 0,
    explanation: "An $n$-bit Flash ADC requires $2^n - 1 = 2^6 - 1 = 63$ comparators.",
    steps: ["Apply $2^n - 1$ comparator formula."],
  },
  {
    subjectId: "ec-dc", subjectName: "Digital Circuits", subjectCode: "DC",
    topicName: "CMOS Noise Margin", type: "NAT", marks: 2,
    statement: "A logic family has $V_{OH}=4.4\\text{ V}, V_{IH}=3.1\\text{ V}, V_{IL}=1.2\\text{ V}, V_{OL}=0.3\\text{ V}$. Find the **minimum** of its two noise margins ($\\min(NM_H, NM_L)$ in $\\text{V}$) *(round off to 1 decimal place)*.",
    natAnswer: 0.9, natRangeMin: 0.88, natRangeMax: 0.92, natPrecision: 1,
    explanation: "$NM_H = 4.4 - 3.1 = 1.3\\text{ V}$. $NM_L = 1.2 - 0.3 = 0.9\\text{ V}$. Minimum $= 0.9\\text{ V}$.",
    steps: ["Compute both $NM_H = V_{OH}-V_{IH}$ and $NM_L = V_{IL}-V_{OL}$."],
  },

  // Control Systems (3 x 2M)
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Bode Plot Identification", type: "MCQ", marks: 2,
    statement: "The asymptotic Bode magnitude plot of a minimum-phase transfer function $G(s)$ is shown below. What is $G(s)$?",
    options: [
      "$\\dfrac{20}{(1 + 0.5s)(1 + 0.025s)}$",
      "$\\dfrac{20}{s(1 + 0.025s)}$",
      "$\\dfrac{200}{(1 + 0.5s)(1 + 0.025s)}$",
      "$\\dfrac{20(1 + 0.025s)}{1 + 0.5s}$",
    ],
    correctOptions: ["A"],
    explanation: "Low-frequency plateau $+26\\text{ dB} \\Rightarrow K = 10^{26/20} \\approx 20$. Corners at $\\omega=2$ (slope $-20$) and $\\omega=40$ (slope $-40$).",
    steps: ["Corner $2\\text{ rad/s} \\Rightarrow (1+0.5s)^{-1}$.", "Corner $40\\text{ rad/s} \\Rightarrow (1+0.025s)^{-1}$."],
    svg: { markup: SVG_JAN03_BODE, caption: "Asymptotic Bode magnitude plot of G(s).", alt: "Bode magnitude plot" },
  },
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Root Locus Centroid", type: "NAT", marks: 2,
    statement: "A unity feedback system has $G(s) = \\dfrac{K(s+3)}{s(s+4)(s+6)(s+8)}$. Find the centroid $\\sigma_a$ of the root locus asymptotes *(answer in integer)*.",
    natAnswer: -5, natRangeMin: -5.05, natRangeMax: -4.95, natPrecision: 1,
    explanation: "Sum of poles $= 0 - 4 - 6 - 8 = -18$; sum of zeros $= -3$. Centroid $\\sigma_a = \\frac{-18 - (-3)}{4 - 1} = \\frac{-15}{3} = -5$.",
    steps: ["Sum of poles $= -18$; sum of zeros $= -3$.", "$\\sigma_a = (-18 - (-3))/(4 - 1) = -15/3 = -5$."],
  },
  {
    subjectId: "ec-cs", subjectName: "Control Systems", subjectCode: "CS",
    topicName: "Controllability", type: "MSQ", marks: 2,
    statement: "Consider $\\dot{x} = \\begin{bmatrix} -1 & 0 \\\\ 0 & -2 \\end{bmatrix}x + \\begin{bmatrix} 1 \\\\ 0 \\end{bmatrix}u$, $y = \\begin{bmatrix} 1 & 1 \\end{bmatrix}x$. Which statements is/are **TRUE**?",
    options: [
      "The system is NOT state controllable.",
      "The system is completely observable.",
      "The system is BIBO stable.",
      "The controllability matrix has rank $2$.",
    ],
    correctOptions: ["A", "B", "C"],
    explanation: "$\\mathcal{C} = \\begin{bmatrix}1 & -1\\\\0 & 0\\end{bmatrix}$ (rank $1$, uncontrollable). $\\mathcal{O} = \\begin{bmatrix}1 & 1\\\\-1 & -2\\end{bmatrix}$ (rank $2$, observable). Poles are $-1,-2$ (stable).",
    steps: ["Check rank of $\\mathcal{C} = [B\\ AB]$ and $\\mathcal{O} = [C;\\ CA]$."],
  },

  // Communications (3 x 2M)
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "16-QAM Spectral Efficiency", type: "NAT", marks: 2,
    statement: "A 16-QAM system transmits at $R_b = 40\\text{ Mbps}$ using raised-cosine pulse shaping with roll-off factor $\\alpha = 0.25$. Compute the required passband channel bandwidth (in $\\text{MHz}$) *(round off to 2 decimal places)*.",
    natAnswer: 12.5, natRangeMin: 12.4, natRangeMax: 12.6, natPrecision: 2,
    explanation: "$R_s = R_b / \\log_2(16) = 40/4 = 10\\text{ Mbaud}$. $BW = R_s(1+\\alpha) = 10(1.25) = 12.50\\text{ MHz}$.",
    steps: ["Divide bit rate by $4$ bits/symbol, then multiply by $(1+0.25)$."],
  },
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "Matched Filter SNR", type: "NAT", marks: 2,
    statement: "A binary antipodal signal has energy per bit $E_b = 10^{-5}\\text{ J}$ in AWGN with two-sided PSD $N_0/2 = 10^{-6}\\text{ W/Hz}$. Compute the maximum output SNR ($2E_b/N_0$) of the matched filter *(answer in integer)*.",
    natAnswer: 10, natRangeMin: 10, natRangeMax: 10, natPrecision: 0,
    explanation: "$N_0 = 2 \\times 10^{-6}$. $\\text{SNR}_{\\max} = \\frac{2 E_b}{N_0} = \\frac{2 \\times 10^{-5}}{2 \\times 10^{-6}} = 10$.",
    steps: ["Watch the factor of 2 between $N_0/2$ and $N_0$."],
  },
  {
    subjectId: "ec-cm", subjectName: "Communications", subjectCode: "CM",
    topicName: "White Noise through LPF", type: "NAT", marks: 2,
    statement: "White noise of two-sided PSD $N_0/2 = 10^{-4}\\text{ W/Hz}$ passes through an ideal LPF with passband gain $2$ and cutoff $f_c = 5\\text{ kHz}$. Find the total output noise power (in $\\text{W}$) *(answer in integer)*.",
    natAnswer: 4, natRangeMin: 3.98, natRangeMax: 4.02, natPrecision: 2,
    explanation: "$P_n = \\int_{-5000}^{5000} (2^2)(10^{-4})\\,df = 10^4 \\times 4\\times 10^{-4} = 4\\text{ W}$.",
    steps: ["Multiply two-sided PSD by $|H|^2 = 4$ and two-sided bandwidth $2f_c = 10\\text{ kHz}$."],
  },

  // Electromagnetics (3 x 2M)
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Waveguide Phase Velocity", type: "NAT", marks: 2,
    statement: "An air-filled rectangular waveguide has cutoff frequency $f_c = 8\\text{ GHz}$ and operates at $f = 10\\text{ GHz}$. Find its **phase velocity** $v_p$ (in $\\times 10^8\\text{ m/s}$) *(answer in integer)*.",
    natAnswer: 5, natRangeMin: 4.98, natRangeMax: 5.02, natPrecision: 2,
    explanation: "$\\sqrt{1-(8/10)^2} = 0.6$. $v_p = c / 0.6 = 3 / 0.6 = 5.00 \\times 10^8\\text{ m/s}$.",
    steps: ["Check $v_p v_g = c^2$: $v_p = 5$, $v_g = 1.8$, product $= 9$."],
  },
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Poynting Vector", type: "NAT", marks: 2,
    statement: "A uniform plane wave propagates in free space ($\\eta_0 = 120\\pi\\ \\Omega$) with peak electric field amplitude $E_0 = 60\\text{ V/m}$. Compute the time-average power density $S_{\\text{avg}}$ (in $\\text{W/m}^2$) *(round off to 2 decimal places)*.",
    natAnswer: 4.77, natRangeMin: 4.7, natRangeMax: 4.85, natPrecision: 2,
    explanation: "$S_{\\text{avg}} = \\frac{E_0^2}{2\\eta_0} = \\frac{3600}{240\\pi} = \\frac{15}{\\pi} \\approx 4.77\\text{ W/m}^2$.",
    steps: ["Divide $E_0^2$ by $2\\eta_0$ (not $\\eta_0$!)."],
  },
  {
    subjectId: "ec-ew", subjectName: "Electromagnetics", subjectCode: "EW",
    topicName: "Oblique Incidence Reflection", type: "MSQ", marks: 2,
    statement: "A plane wave travels from a denser dielectric ($n_1 = 2$) toward air ($n_2 = 1$). Which statements is/are **TRUE**?",
    options: [
      "The critical angle for total internal reflection is $30^\\circ$.",
      "For incidence angles $\\theta_i > 30^\\circ$, $|\\Gamma| = 1$.",
      "For $\\theta_i > 30^\\circ$, an evanescent field exists in air decaying exponentially away from the interface.",
      "Total internal reflection occurs only when going from air to glass.",
    ],
    correctOptions: ["A", "B", "C"],
    explanation: "$\\sin\\theta_c = n_2/n_1 = 1/2 \\Rightarrow \\theta_c = 30^\\circ$. TIR only occurs from denser ($n_1$) to rarer ($n_2$) media.",
    steps: ["Apply Snell's law with $\\theta_t = 90^\\circ$."],
  },
];

export function buildEcVeryToughJan03(): StoredQuestion[] {
  return build("ec-vt-20270103", RAW_EC_JAN03);
}
