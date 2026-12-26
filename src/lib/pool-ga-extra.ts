import type { PaperCode, StoredQuestion } from "./types";

function makeOptions(id: string, opts: [string, string, string, string]) {
  const labels = ["A", "B", "C", "D"] as const;
  return opts.map((content, idx) => ({
    id: `${id}-${labels[idx]}`,
    label: labels[idx],
    content,
    displayOrder: idx + 1,
  }));
}

interface GaSpec {
  topic: string;
  marks: 1 | 2;
  statement: string;
  options: [string, string, string, string];
  correct: string;
  explanation: string;
  steps: string[];
}

const GA_ONE_MARK_POOL: GaSpec[] = [
  {
    topic: "Verbal Aptitude", marks: 1,
    statement: "Select the word most similar in meaning to **PRAGMATIC**.",
    options: ["Idealistic", "Practical", "Erratic", "Dogmatic"],
    correct: "B",
    explanation: "'Pragmatic' means dealing with things sensibly and realistically in a practical way.",
    steps: ["Pragmatic = practical, realistic, matter-of-fact.", "Option (B) is the exact synonym."],
  },
  {
    topic: "Verbal Aptitude", marks: 1,
    statement: "Choose the grammatically correct sentence.",
    options: [
      "Neither the manager nor the engineers was present at the review.",
      "Neither the manager nor the engineers were present at the review.",
      "Neither the manager or the engineers were present at the review.",
      "Neither the manager nor the engineers is present at the review.",
    ],
    correct: "B",
    explanation: "With 'neither...nor', the verb agrees with the nearer subject ('engineers', plural → 'were').",
    steps: ["Apply proximity rule for 'neither...nor'.", "Plural noun 'engineers' requires 'were'."],
  },
  {
    topic: "Verbal Aptitude", marks: 1,
    statement: "Complete the analogy: **Ammeter : Current :: Barometer : ?**",
    options: ["Temperature", "Atmospheric pressure", "Humidity", "Voltage"],
    correct: "B",
    explanation: "An ammeter measures electric current; a barometer measures atmospheric pressure.",
    steps: ["Identify relationship: measuring instrument → physical quantity."],
  },
  {
    topic: "Verbal Aptitude", marks: 1,
    statement: "Choose the option that best fills the blank: The engineer's report was praised for its ________, conveying complex findings in just two pages.",
    options: ["verbosity", "brevity", "ambiguity", "redundancy"],
    correct: "B",
    explanation: "'Brevity' means concise and exact use of words.",
    steps: ["Clue: 'in just two pages' indicates conciseness → 'brevity'."],
  },
  {
    topic: "Quantitative Aptitude", marks: 1,
    statement: "If $3^{x-1} = 27$ and $2^{y+1} = 16$, then the value of $x + y$ is:",
    options: ["$5$", "$6$", "$7$", "$8$"],
    correct: "C",
    explanation: "$x-1 = 3 \\Rightarrow x = 4$ and $y+1 = 4 \\Rightarrow y = 3$, so $x+y = 7$.",
    steps: ["$27 = 3^3 \\Rightarrow x=4$.", "$16 = 2^4 \\Rightarrow y=3$.", "$x+y = 7$."],
  },
  {
    topic: "Quantitative Aptitude", marks: 1,
    statement: "The average of five consecutive odd integers is $27$. What is the largest of these five integers?",
    options: ["$29$", "$31$", "$33$", "$35$"],
    correct: "B",
    explanation: "For an odd number of consecutive integers, the average equals the middle term ($27$). The integers are $23, 25, 27, 29, 31$.",
    steps: ["Middle term = $27$.", "Largest = $27 + 4 = 31$."],
  },
  {
    topic: "Quantitative Aptitude", marks: 1,
    statement: "A shopkeeper marks an item $25\\%$ above cost price and offers a $20\\%$ discount on the marked price. The net profit or loss percentage is:",
    options: ["$5\\%$ profit", "$5\\%$ loss", "$0\\%$ (no profit, no loss)", "$4\\%$ profit"],
    correct: "C",
    explanation: "$SP = 1.25 \\times 0.80 \\times CP = 1.00 \\times CP$.",
    steps: ["Let $CP = 100$. $MP = 125$.", "$SP = 125 \\times 0.8 = 100$.", "Profit/Loss $= 0\\%$."],
  },
  {
    topic: "Quantitative Aptitude", marks: 1,
    statement: "If $\\log_{10}(2) \\approx 0.301$, the number of digits in $2^{10}$ is:",
    options: ["$3$", "$4$", "$5$", "$10$"],
    correct: "B",
    explanation: "$2^{10} = 1024$, which has $4$ digits. Also $\\lfloor 10 \\times 0.301 \\rfloor + 1 = 3 + 1 = 4$.",
    steps: ["Number of digits $= \\lfloor \\log_{10}(2^{10}) \\rfloor + 1 = \\lfloor 3.01 \\rfloor + 1 = 4$."],
  },
  {
    topic: "Analytical Aptitude", marks: 1,
    statement: "In a certain code, `SIGNAL` is written as `TJHOAM`. Wait — if each letter moves $+1$ in the alphabet, how is `LOGIC` written?",
    options: ["`MPHJD`", "`MPHID`", "`KOHJB`", "`MPHJC`"],
    correct: "A",
    explanation: "Shift every letter forward by 1: L→M, O→P, G→H, I→J, C→D.",
    steps: ["Apply $+1$ Caesar shift to each character of `LOGIC` → `MPHJD`."],
  },
  {
    topic: "Analytical Aptitude", marks: 1,
    statement: "A clock shows `3:00`. What is the smaller angle between the hour hand and the minute hand at `3:30`?",
    options: ["$60^\\circ$", "$75^\\circ$", "$90^\\circ$", "$105^\\circ$"],
    correct: "B",
    explanation: "Minute hand at $180^\\circ$. Hour hand at $3 \\times 30 + 30 \\times 0.5 = 105^\\circ$. Difference $= 75^\\circ$.",
    steps: ["Angle $= |30H - 5.5M| = |90 - 165| = 75^\\circ$."],
  },
];

const GA_TWO_MARK_POOL: GaSpec[] = [
  {
    topic: "Analytical Aptitude", marks: 2,
    statement: "Three children $P, Q, R$ and two grown-ups $X, Y$ play a badminton doubles tournament. $X$ and $Y$ are parents to two different children among $P, Q, R$, and exactly one child has no parent playing. Rules: (i) A parent and his/her child cannot be on the same team. (ii) At most one parent-child pair can play in a match. Matches played: Match 1: $(P, X)$ vs $(Q, R)$; Match 2: $(P, R)$ vs $(X, Y)$; Match 3: $(R, X)$ vs $(Q, Y)$. Which statement is **CORRECT**?",
    options: [
      "$P$ does not have any parent playing.",
      "$X$ does not have a child playing.",
      "$R$ does not have any parent playing.",
      "$Q$ does not have any parent playing.",
    ],
    correct: "C",
    explanation: "In Match 1, $X$ is with $P$ (so $X$'s child $\\ne P$). In Match 3, $X$ is with $R$ (so $X$'s child $\\ne R$). Therefore $X$'s child must be $Q$. In Match 3, $Y$ is with $Q$ (so $Y$'s child $\\ne Q$). Since $X$'s child is $Q$, in Match 3 one parent-child pair $(X, Q)$ already plays, so $(Y, R)$ cannot be a pair (violating rule ii). Hence $Y$'s child must be $P$, leaving $R$ without a parent playing.",
    steps: [
      "From Match 1 $(P,X)$ and Match 3 $(R,X)$, rule (i) eliminates $P$ and $R$ as $X$'s child $\\Rightarrow$ $X$'s child is $Q$.",
      "In Match 3: $(R, X)$ vs $(Q, Y)$ already contains the parent-child pair $(X, Q)$.",
      "By rule (ii), $(R, Y)$ cannot also be a parent-child pair, so $Y$'s child $\\ne R$.",
      "Thus $Y$'s child is $P$, and $R$ has no parent playing.",
    ],
  },
  {
    topic: "Quantitative Aptitude", marks: 2,
    statement: "Two trains of lengths $150\\text{ m}$ and $250\\text{ m}$ travel in opposite directions at speeds of $54\\text{ km/h}$ and $36\\text{ km/h}$, respectively. How many seconds do they take to completely cross each other?",
    options: ["$12\\text{ s}$", "$16\\text{ s}$", "$20\\text{ s}$", "$24\\text{ s}$"],
    correct: "B",
    explanation: "Relative speed $= (54+36) \\times \\frac{5}{18} = 25\\text{ m/s}$. Total distance $= 150 + 250 = 400\\text{ m}$. Time $= 400/25 = 16\\text{ s}$.",
    steps: ["Convert speeds: $54\\text{ km/h} = 15\\text{ m/s}$, $36\\text{ km/h} = 10\\text{ m/s}$.", "Relative speed $= 25\\text{ m/s}$.", "Time $= 400 / 25 = 16\\text{ s}$."],
  },
  {
    topic: "Quantitative Aptitude", marks: 2,
    statement: "A sum of money invested at compound interest doubles itself in $4$ years. In how many years will it become $8$ times itself at the same annual rate?",
    options: ["$8$ years", "$12$ years", "$16$ years", "$24$ years"],
    correct: "B",
    explanation: "$2^3 = 8$, so it takes $3 \\times 4 = 12$ years.",
    steps: ["$(1+r)^4 = 2$.", "Cube both sides: $(1+r)^{12} = 8$.", "Required time $= 12$ years."],
  },
  {
    topic: "Spatial Aptitude", marks: 2,
    statement: "A solid wooden cube of side $4\\text{ cm}$ is painted red on all six faces and then cut into $64$ smaller identical cubes of side $1\\text{ cm}$. How many smaller cubes have **exactly two** faces painted red?",
    options: ["$16$", "$24$", "$32$", "$36$"],
    correct: "B",
    explanation: "Cubes with exactly two painted faces lie along the $12$ edges (excluding corners): $12(n-2) = 12(4-2) = 24$.",
    steps: ["$n = 4$, number of edges $= 12$.", "Non-corner edge cubes $= 12 \\times (4-2) = 24$."],
  },
  {
    topic: "Quantitative Aptitude", marks: 2,
    statement: "In a class of $60$ students, $35$ study Python, $30$ study SQL, and $15$ study both. If a student is selected at random, what is the probability that the student studies **neither** Python nor SQL?",
    options: ["$\\dfrac{1}{6}$", "$\\dfrac{1}{5}$", "$\\dfrac{1}{4}$", "$\\dfrac{1}{3}$"],
    correct: "A",
    explanation: "$|P \\cup S| = 35 + 30 - 15 = 50$. Neither $= 60 - 50 = 10$. Probability $= 10/60 = 1/6$.",
    steps: ["Inclusion-exclusion: $35 + 30 - 15 = 50$.", "Remaining students $= 10$. Probability $= 1/6$."],
  },
  {
    topic: "Analytical Aptitude", marks: 2,
    statement: "Six books $A, B, C, D, E, F$ are stacked vertically. $A$ is immediately above $B$. $C$ is below $D$ but above $A$. $E$ is at the top of the stack. $F$ is at the bottom. Which book is **third from the top**?",
    options: ["$A$", "$B$", "$C$", "$D$"],
    correct: "C",
    explanation: "Top-to-bottom order is $E, D, C, A, B, F$. Third from the top is $C$.",
    steps: ["Top = $E$, Bottom = $F$.", "Middle order from clues: $D > C > A > B$.", "Full stack: $E, D, C, A, B, F$."],
  },
  {
    topic: "Quantitative Aptitude", marks: 2,
    statement: "The ratio of present ages of Anil and Bina is $4:5$. Six years from now, the ratio of their ages will be $5:6$. What is Bina's present age?",
    options: ["$24$ years", "$30$ years", "$36$ years", "$40$ years"],
    correct: "B",
    explanation: "Let ages be $4k$ and $5k$. $\\frac{4k+6}{5k+6} = \\frac{5}{6} \\Rightarrow 24k+36 = 25k+30 \\Rightarrow k=6$. Bina $= 30$.",
    steps: ["Cross-multiply: $6(4k+6) = 5(5k+6)$.", "$k = 6 \\Rightarrow 5k = 30$ years."],
  },
  {
    topic: "Spatial Aptitude", marks: 2,
    statement: "A regular hexagon is inscribed in a circle of radius $r$. What is the ratio of the perimeter of the hexagon to the diameter of the circle?",
    options: ["$2:1$", "$3:1$", "$\\pi:1$", "$3\\sqrt{3}:2$"],
    correct: "B",
    explanation: "Each side of an inscribed regular hexagon equals the radius $r$, so perimeter $= 6r$ and diameter $= 2r$. Ratio $= 3:1$.",
    steps: ["Perimeter $= 6r$.", "Diameter $= 2r$.", "Ratio $= 6r / 2r = 3:1$."],
  },
  {
    topic: "Quantitative Aptitude", marks: 2,
    statement: "If $a + b + c = 0$, what is the value of $\\dfrac{a^2}{bc} + \\dfrac{b^2}{ca} + \\dfrac{c^2}{ab}$ (assuming $a, b, c \\neq 0$)?",
    options: ["$0$", "$1$", "$3$", "$-3$"],
    correct: "C",
    explanation: "Sum $= \\frac{a^3+b^3+c^3}{abc}$. When $a+b+c=0$, $a^3+b^3+c^3 = 3abc$, so the ratio is $3$.",
    steps: ["Common denominator $abc$ gives $(a^3+b^3+c^3)/(abc)$.", "Use identity $a^3+b^3+c^3 - 3abc = (a+b+c)(\\dots) = 0$."],
  },
  {
    topic: "Quantitative Aptitude", marks: 2,
    statement: "A boat travels $24\\text{ km}$ downstream in $2$ hours and returns the same distance upstream in $3$ hours. What is the speed of the stream (in $\\text{km/h}$)?",
    options: ["$1.5$", "$2.0$", "$2.5$", "$3.0$"],
    correct: "B",
    explanation: "Downstream speed $= 12\\text{ km/h}$, upstream speed $= 8\\text{ km/h}$. Stream speed $= (12-8)/2 = 2\\text{ km/h}$.",
    steps: ["$v_b + v_s = 12$, $v_b - v_s = 8$.", "Subtract and divide by 2: $v_s = 2\\text{ km/h}$."],
  },
];

export function buildGaExtraQuestions(paperCode: PaperCode): {
  oneMark: StoredQuestion[];
  twoMark: StoredQuestion[];
} {
  const subjectId = paperCode === "DA" ? "da-ga" : "ec-ga";
  const convert = (spec: GaSpec, idx: number, tag: string): StoredQuestion => {
    const id = `${paperCode.toLowerCase()}-ga-${tag}-${idx}`;
    return {
      id,
      paperCode,
      subjectId,
      subjectName: "General Aptitude",
      subjectCode: "GA",
      isGA: true,
      topicName: spec.topic,
      questionType: "MCQ",
      marks: spec.marks,
      negativeMarks: spec.marks === 1 ? 1 / 3 : 2 / 3,
      partialMarking: false,
      statement: spec.statement,
      options: makeOptions(id, spec.options),
      images: [],
      correctOptions: [spec.correct],
      natPrecision: 0,
      explanation: spec.explanation,
      solutionSteps: spec.steps,
      difficulty: "MEDIUM",
    };
  };

  return {
    oneMark: GA_ONE_MARK_POOL.map((s, i) => convert(s, i + 1, "1m")),
    twoMark: GA_TWO_MARK_POOL.map((s, i) => convert(s, i + 1, "2m")),
  };
}
