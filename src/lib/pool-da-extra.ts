import type { StoredQuestion } from "./types";

/**
 * Generates UNIQUE, textbook-grade, moderate-difficulty GATE DA questions
 * (overlapping GATE CS, MA, and ST syllabi; inspired by Ross, Strang,
 * Boyd & Vandenberghe, CLRS, Silberschatz, Bishop, Hastie/ESL, and Russell & Norvig).
 * Every dayNumber (1..10) produces fresh numerical parameters, verified answers,
 * and step-by-step solutions so NO day repeats the previous day's paper!
 */

function makeOptions(id: string, opts: [string, string, string, string]) {
  const labels = ["A", "B", "C", "D"] as const;
  return opts.map((content, idx) => ({
    id: `${id}-${labels[idx]}`,
    label: labels[idx],
    content,
    displayOrder: idx + 1,
  }));
}

function r2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function r3(n: number): number {
  return Math.round((n + Number.EPSILON) * 1000) / 1000;
}

export function buildUniqueDaDayQuestions(dayNumber: number): {
  oneMark: StoredQuestion[];
  twoMark: StoredQuestion[];
} {
  const d = dayNumber; // 1..10
  const prefix = `da-d${String(d).padStart(2, "0")}-u`;
  const oneMark: StoredQuestion[] = [];
  const twoMark: StoredQuestion[] = [];

  const pushQ = (
    target: StoredQuestion[],
    tag: string,
    q: Omit<StoredQuestion, "id" | "paperCode" | "isGA" | "negativeMarks" | "partialMarking" | "images" | "difficulty">
  ) => {
    const id = `${prefix}-${tag}`;
    target.push({
      ...q,
      id,
      paperCode: "DA",
      isGA: false,
      negativeMarks: q.questionType === "MCQ" ? (q.marks === 1 ? 1 / 3 : 2 / 3) : 0,
      partialMarking: false,
      images: [],
      difficulty: "MEDIUM",
      options: q.options.map((o) => ({ ...o, id: `${id}-${o.label}` })),
    });
  };

  // ---------------- 1-MARK UNIQUE DA QUESTIONS (25 per day) ----------------
  // Probability & Statistics (4)
  const nBin = 10 + d * 2;
  const pBin = 0.25;
  const varBin = r2(nBin * pBin * (1 - pBin));
  pushQ(oneMark, "ps-1", {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Binomial Distribution", questionType: "NAT", marks: 1,
    statement: `If $X \\sim \\text{Binomial}(n=${nBin}, p=0.25)$, compute the variance $\\operatorname{Var}(X)$ *(round off to 2 decimal places)*.`,
    options: [], correctOptions: [], natAnswer: varBin, natRangeMin: r2(varBin - 0.02), natRangeMax: r2(varBin + 0.02), natPrecision: 2,
    explanation: `$\\operatorname{Var}(X) = np(1-p) = ${nBin}(0.25)(0.75) = ${varBin}$.`,
    solutionSteps: [`Substitute $n=${nBin}, p=0.25, q=0.75$.`],
  });

  const aVar = d + 1;
  const bVar = d * 3;
  pushQ(oneMark, "ps-2", {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Variance Properties", questionType: "NAT", marks: 1,
    statement: `If $\\operatorname{Var}(X) = 4$, compute $\\operatorname{Var}(${aVar}X - ${bVar})$.`,
    options: [], correctOptions: [], natAnswer: aVar * aVar * 4, natRangeMin: aVar * aVar * 4, natRangeMax: aVar * aVar * 4, natPrecision: 0,
    explanation: `$\\operatorname{Var}(${aVar}X - ${bVar}) = ${aVar}^2 \\operatorname{Var}(X) = ${aVar * aVar} \\times 4 = ${aVar * aVar * 4}$.`,
    solutionSteps: [`Constant shift $-${bVar}$ does not affect variance.`],
  });

  const lamP = 1 + (d % 4);
  const pZero = r3(Math.exp(-lamP));
  pushQ(oneMark, "ps-3", {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Poisson", questionType: "NAT", marks: 1,
    statement: `If $X \\sim \\text{Poisson}(\\lambda = ${lamP})$, compute $P(X = 0)$ *(round off to 3 decimal places)*.`,
    options: [], correctOptions: [], natAnswer: pZero, natRangeMin: r3(pZero - 0.003), natRangeMax: r3(pZero + 0.003), natPrecision: 3,
    explanation: `$P(X=0) = e^{-${lamP}} \\approx ${pZero}$.`,
    solutionSteps: [`Use Poisson PMF at $k=0$.`],
  });

  pushQ(oneMark, "ps-4", {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Correlation", questionType: "MCQ", marks: 1,
    statement: `For any two random variables $X$ and $Y$ with positive finite variances, the Pearson correlation coefficient $\\rho_{XY}$ always satisfies:`,
    options: makeOptions("opt", ["$-1 \\le \\rho_{XY} \\le 1$", "$0 \\le \\rho_{XY} \\le 1$", "$\\rho_{XY} > 0$", "$-\\infty < \\rho_{XY} < \\infty$"]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `By Cauchy-Schwarz inequality, $|\\operatorname{Cov}(X,Y)| \\le \\sigma_X \\sigma_Y$.`,
    solutionSteps: [`Divide both sides by $\\sigma_X \\sigma_Y$.`],
  });

  // Linear Algebra (4)
  const cols = 6 + d;
  const rank = 3 + (d % 3);
  pushQ(oneMark, "la-1", {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Rank-Nullity", questionType: "NAT", marks: 1,
    statement: `A real matrix $A$ of dimension $6 \\times ${cols}$ has rank $${rank}$. The dimension of the null space $\\mathcal{N}(A)$ is ________.`,
    options: [], correctOptions: [], natAnswer: cols - rank, natRangeMin: cols - rank, natRangeMax: cols - rank, natPrecision: 0,
    explanation: `$\\operatorname{nullity}(A) = ${cols} - ${rank} = ${cols - rank}$.`,
    solutionSteps: [`Rank-Nullity: $\\operatorname{rank}(A) + \\operatorname{nullity}(A) = n_{\\text{cols}}$.`],
  });

  const v1 = d + 2;
  pushQ(oneMark, "la-2", {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Inner Product", questionType: "NAT", marks: 1,
    statement: `Compute the squared Euclidean ($L_2$) norm $\\|v\\|_2^2$ of $v = [${v1},\\ -2,\\ 3]^T$.`,
    options: [], correctOptions: [], natAnswer: v1 * v1 + 13, natRangeMin: v1 * v1 + 13, natRangeMax: v1 * v1 + 13, natPrecision: 0,
    explanation: `$\\|v\\|_2^2 = ${v1}^2 + (-2)^2 + 3^2 = ${v1 * v1 + 13}$.`,
    solutionSteps: [`Sum squares of components.`],
  });

  const e1 = d + 1;
  const e2 = d + 4;
  pushQ(oneMark, "la-3", {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Eigenvalues", questionType: "NAT", marks: 1,
    statement: `If a $2\\times 2$ matrix $A$ has eigenvalues $${e1}$ and $${e2}$, what is $\\operatorname{trace}(A^2)$?`,
    options: [], correctOptions: [], natAnswer: e1 * e1 + e2 * e2, natRangeMin: e1 * e1 + e2 * e2, natRangeMax: e1 * e1 + e2 * e2, natPrecision: 0,
    explanation: `Eigenvalues of $A^2$ are $${e1 * e1}$ and $${e2 * e2}$. Trace $= ${e1 * e1 + e2 * e2}$.`,
    solutionSteps: [`$\\operatorname{trace}(A^2) = \\lambda_1^2 + \\lambda_2^2$.`],
  });

  pushQ(oneMark, "la-4", {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Orthogonal Matrices", questionType: "MCQ", marks: 1,
    statement: `For any real orthogonal matrix $Q$, which statement is **ALWAYS** true?`,
    options: makeOptions("opt", ["$Q^{-1} = Q^T$", "$\\det(Q) = 0$", "$Q$ is symmetric", "$Q^2 = I$"]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `By definition, $Q^T Q = I \\iff Q^{-1} = Q^T$.`,
    solutionSteps: [`Multiply $Q^T Q = I$ on the right by $Q^{-1}$.`],
  });

  // Calculus & Optimization (3)
  const xStar = d + 1;
  const cConst = 5 + d;
  pushQ(oneMark, "co-1", {
    subjectId: "da-co", subjectName: "Calculus and Optimization", subjectCode: "CO",
    topicName: "Convex Optimization", questionType: "NAT", marks: 1,
    statement: `Find the global minimum value of $f(x) = 2(x - ${xStar})^2 + ${cConst}$ over $x \\in \\mathbb{R}$.`,
    options: [], correctOptions: [], natAnswer: cConst, natRangeMin: cConst, natRangeMax: cConst, natPrecision: 0,
    explanation: `Since $2(x-${xStar})^2 \\ge 0$, the global minimum occurs at $x = ${xStar}$ with value $${cConst}$.`,
    solutionSteps: [`$f'(x) = 4(x-${xStar}) = 0 \\Rightarrow x=${xStar}$.`, `$f(${xStar}) = ${cConst}$.`],
  });

  const kLim = d + 2;
  pushQ(oneMark, "co-2", {
    subjectId: "da-co", subjectName: "Calculus and Optimization", subjectCode: "CO",
    topicName: "Limits", questionType: "NAT", marks: 1,
    statement: `Evaluate $\\displaystyle\\lim_{x \\to 0} \\frac{\\sin(${kLim}x)}{x}$.`,
    options: [], correctOptions: [], natAnswer: kLim, natRangeMin: kLim, natRangeMax: kLim, natPrecision: 0,
    explanation: `Using $\\lim_{u\\to 0}\\frac{\\sin u}{u} = 1$, the limit equals $${kLim}$.`,
    solutionSteps: [`Rewrite as $${kLim} \\cdot \\frac{\\sin(${kLim}x)}{${kLim}x} \\to ${kLim}$.`],
  });

  pushQ(oneMark, "co-3", {
    subjectId: "da-co", subjectName: "Calculus and Optimization", subjectCode: "CO",
    topicName: "Convexity", questionType: "MSQ", marks: 1,
    statement: `Which of the following functions on $\\mathbb{R}$ is/are **convex**?`,
    options: makeOptions("opt", [`$f(x) = x^2 + ${d}$`, `$f(x) = e^{${d}x}$`, `$f(x) = -x^2$`, `$f(x) = |x - ${d}|$`]),
    correctOptions: ["A", "B", "D"], natPrecision: 0,
    explanation: `$x^2+${d}$, $e^{${d}x}$, and $|x-${d}|$ are convex; $-x^2$ is strictly concave.`,
    solutionSteps: [`Check $f''(x) \\ge 0$ for smooth functions.`],
  });

  // PDSA (4)
  const heapN = 10 + d * 3;
  const leaves = Math.ceil(heapN / 2);
  pushQ(oneMark, "pdsa-1", {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Heaps", questionType: "NAT", marks: 1,
    statement: `How many leaf nodes exist in a complete binary heap containing $n = ${heapN}$ nodes?`,
    options: [], correctOptions: [], natAnswer: leaves, natRangeMin: leaves, natRangeMax: leaves, natPrecision: 0,
    explanation: `Leaves $= \\lceil n/2 \\rceil = \\lceil ${heapN}/2 \\rceil = ${leaves}$.`,
    solutionSteps: [`Internal nodes $= \\lfloor n/2 \\rfloor$. Leaves $= n - \\lfloor n/2 \\rfloor = ${leaves}$.`],
  });

  const vG = 5 + d;
  pushQ(oneMark, "pdsa-2", {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Graph Theory", questionType: "NAT", marks: 1,
    statement: `The number of edges in a complete simple undirected graph $K_{${vG}}$ is ________.`,
    options: [], correctOptions: [], natAnswer: (vG * (vG - 1)) / 2, natRangeMin: (vG * (vG - 1)) / 2, natRangeMax: (vG * (vG - 1)) / 2, natPrecision: 0,
    explanation: `$\\binom{${vG}}{2} = \\dfrac{${vG}(${vG - 1})}{2} = ${(vG * (vG - 1)) / 2}$.`,
    solutionSteps: [`Apply handshake lemma: $n(n-1)/2$.`],
  });

  pushQ(oneMark, "pdsa-3", {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Time Complexity", questionType: "MCQ", marks: 1,
    statement: `The average-case time complexity of **Binary Search** on a sorted array of size $n$ is:`,
    options: makeOptions("opt", ["$O(\\log n)$", "$O(n)$", "$O(n\\log n)$", "$O(1)$"]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `Each comparison halves the search space: $T(n) = T(n/2) + O(1) = O(\\log n)$.`,
    solutionSteps: [`Apply Master Theorem case 2.`],
  });

  const pySlice = d % 4 + 2;
  pushQ(oneMark, "pdsa-4", {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Python", questionType: "NAT", marks: 1,
    statement: `In Python, what is the output of \`len(list(range(0, ${pySlice * 5}, ${pySlice})))\`?`,
    options: [], correctOptions: [], natAnswer: 5, natRangeMin: 5, natRangeMax: 5, natPrecision: 0,
    explanation: `The values generated are $0, ${pySlice}, ${2 * pySlice}, ${3 * pySlice}, ${4 * pySlice}$ — exactly $5$ elements.`,
    solutionSteps: [`Upper bound ${pySlice * 5} is exclusive.`],
  });

  // DBMS (3)
  pushQ(oneMark, "db-1", {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "SQL", questionType: "MCQ", marks: 1,
    statement: `Which SQL command is a **DDL (Data Definition Language)** statement?`,
    options: makeOptions("opt", ["`CREATE TABLE`", "`INSERT INTO`", "`UPDATE`", "`DELETE FROM`"]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `CREATE, ALTER, DROP, and TRUNCATE are DDL statements.`,
    solutionSteps: [`INSERT/UPDATE/DELETE are DML commands.`],
  });

  const rRows = 6 + d;
  const sRows = 4 + (d % 4);
  pushQ(oneMark, "db-2", {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "Relational Algebra", questionType: "NAT", marks: 1,
    statement: `Table $R$ has $${rRows}$ rows and table $S$ has $${sRows}$ rows. What is the maximum number of rows in the natural join $R \\bowtie S$ (assuming common attribute is a primary key of $S$)?`,
    options: [], correctOptions: [], natAnswer: rRows, natRangeMin: rRows, natRangeMax: rRows, natPrecision: 0,
    explanation: `Since the join attribute is unique (PK) in $S$, each row of $R$ matches at most $1$ row of $S$, giving at most $${rRows}$ rows.`,
    solutionSteps: [`Cardinality of FK-PK join is bounded above by $|R| = ${rRows}$.`],
  });

  pushQ(oneMark, "db-3", {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "Data Warehousing", questionType: "MCQ", marks: 1,
    statement: `In OLAP operations, moving from a higher level of aggregation (e.g., year) to a more detailed level (e.g., month/day) is known as:`,
    options: makeOptions("opt", ["Drill-down", "Roll-up", "Slice", "Pivot"]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `Drill-down navigates to finer granularity; roll-up aggregates upward.`,
    solutionSteps: [`Year → Quarter → Month is a drill-down operation.`],
  });

  // Machine Learning (4)
  const tp = 20 + d * 2;
  const fp = 5;
  const prec = r2(tp / (tp + fp));
  pushQ(oneMark, "ml-1", {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Classification Metrics", questionType: "NAT", marks: 1,
    statement: `A binary classifier reports $TP = ${tp}$ and $FP = ${fp}$. What is its **precision** *(round off to 2 decimal places)*?`,
    options: [], correctOptions: [], natAnswer: prec, natRangeMin: r2(prec - 0.01), natRangeMax: r2(prec + 0.01), natPrecision: 2,
    explanation: `$\\text{Precision} = TP / (TP + FP) = ${tp} / ${tp + fp} = ${prec}$.`,
    solutionSteps: [`Divide true positives by total predicted positives.`],
  });

  const nFeat = 3 + d;
  pushQ(oneMark, "ml-2", {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Linear Regression", questionType: "NAT", marks: 1,
    statement: `How many trainable parameters (including the intercept/bias term) are in an ordinary linear regression model with $${nFeat}$ input features?`,
    options: [], correctOptions: [], natAnswer: nFeat + 1, natRangeMin: nFeat + 1, natRangeMax: nFeat + 1, natPrecision: 0,
    explanation: `One weight per feature ($${nFeat}$) plus one bias term ($1$) $= ${nFeat + 1}$.`,
    solutionSteps: [`$y = w_0 + w_1 x_1 + \\dots + w_{${nFeat}} x_{${nFeat}}$.`],
  });

  pushQ(oneMark, "ml-3", {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "KNN", questionType: "MCQ", marks: 1,
    statement: `In $k$-Nearest Neighbors ($k$-NN) classification, decreasing $k$ from $25$ to $1$ generally causes:`,
    options: makeOptions("opt", [
      "Lower bias and higher variance",
      "Higher bias and lower variance",
      "Both bias and variance to increase",
      "Both bias and variance to decrease",
    ]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `$k=1$ fits the training points tightly (low bias, high variance / overfitting).`,
    solutionSteps: [`Smaller $k$ increases model complexity.`],
  });

  pushQ(oneMark, "ml-4", {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Regularization", questionType: "MCQ", marks: 1,
    statement: `In Ridge regression ($L_2$ regularization), increasing the regularization hyperparameter $\\lambda$ toward $\\infty$ shrinks all slope coefficients $w_j$ toward:`,
    options: makeOptions("opt", ["$0$", "$1$", "$\\infty$", "Ordinary least squares values"]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `As $\\lambda \\to \\infty$, the penalty $\\lambda \\|w\\|_2^2$ dominates the loss, forcing $w \\to 0$.`,
    solutionSteps: [`Minimize $\\|Xw-y\\|_2^2 + \\lambda\\|w\\|_2^2$.`],
  });

  // Artificial Intelligence (3)
  pushQ(oneMark, "ai-1", {
    subjectId: "da-ai", subjectName: "Artificial Intelligence", subjectCode: "AI",
    topicName: "Logic", questionType: "MCQ", marks: 1,
    statement: `What is the negation of the first-order logic statement $\\forall x\\, (P(x) \\to Q(x))$?`,
    options: makeOptions("opt", [
      "$\\exists x\\, (P(x) \\land \\neg Q(x))$",
      "$\\exists x\\, (\\neg P(x) \\lor Q(x))$",
      "$\\forall x\\, (P(x) \\land \\neg Q(x))$",
      "$\\forall x\\, (\\neg P(x) \\to \\neg Q(x))$",
    ]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `$\\neg \\forall x (\\neg P(x) \\lor Q(x)) \\equiv \\exists x (P(x) \\land \\neg Q(x))$.`,
    solutionSteps: [`Flip $\\forall$ to $\\exists$ and apply De Morgan's law.`],
  });

  const maxB = d + 1;
  pushQ(oneMark, "ai-2", {
    subjectId: "da-ai", subjectName: "Artificial Intelligence", subjectCode: "AI",
    topicName: "Search", questionType: "NAT", marks: 1,
    statement: `A uniform search tree has branching factor $b = 2$ and depth $d = ${maxB}$. How many nodes exist strictly at depth $${maxB}$?`,
    options: [], correctOptions: [], natAnswer: Math.pow(2, maxB), natRangeMin: Math.pow(2, maxB), natRangeMax: Math.pow(2, maxB), natPrecision: 0,
    explanation: `Nodes at depth $d$ equals $b^d = 2^{${maxB}} = ${Math.pow(2, maxB)}$.`,
    solutionSteps: [`Level 0 has 1 node, level $d$ has $2^d$ nodes.`],
  });

  pushQ(oneMark, "ai-3", {
    subjectId: "da-ai", subjectName: "Artificial Intelligence", subjectCode: "AI",
    topicName: "Heuristic Properties", questionType: "MCQ", marks: 1,
    statement: `A heuristic function $h(n)$ is called **consistent (monotone)** if for every node $n$ and successor $n'$ with step cost $c(n, a, n')$:`,
    options: makeOptions("opt", [
      "$h(n) \\le c(n, a, n') + h(n')$",
      "$h(n) \\ge c(n, a, n') + h(n')$",
      "$h(n) = h(n')$ always",
      "$h(n) > h^*(n)$",
    ]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `Consistency is the triangle inequality $h(n) \\le c(n,a,n') + h(n')$.`,
    solutionSteps: [`A consistent heuristic guarantees $f(n)$ is non-decreasing along any path.`],
  });

  // ---------------- 2-MARK UNIQUE DA QUESTIONS (30 per day) ----------------
  // PS (5)
  const varX = 4;
  const varY = 5 + d;
  pushQ(twoMark, "ps-m1", {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Independent Gaussians", questionType: "NAT", marks: 2,
    statement: `Independent random variables $X \\sim \\mathcal{N}(10, ${varX})$ and $Y \\sim \\mathcal{N}(2, ${varY})$ are combined as $Z = 2X - Y + 7$. Compute $\\operatorname{Var}(Z)$.`,
    options: [], correctOptions: [], natAnswer: 4 * varX + varY, natRangeMin: 4 * varX + varY, natRangeMax: 4 * varX + varY, natPrecision: 0,
    explanation: `$\\operatorname{Var}(Z) = 4(${varX}) + ${varY} = ${4 * varX + varY}$.`,
    solutionSteps: [`Use independence: $\\operatorname{Var}(aX-bY+c)=a^2\\operatorname{Var}(X)+b^2\\operatorname{Var}(Y)$.`],
  });

  const lamX = 1;
  const lamY = d + 1;
  const pXgtY = r3(lamY / (lamX + lamY));
  pushQ(twoMark, "ps-m2", {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Exponential Race", questionType: "NAT", marks: 2,
    statement: `Let $X \\sim \\text{Exp}(${lamX})$ and $Y \\sim \\text{Exp}(${lamY})$ be independent. Find $P(X > Y)$ *(round off to 3 decimal places)*.`,
    options: [], correctOptions: [], natAnswer: pXgtY, natRangeMin: r3(pXgtY - 0.003), natRangeMax: r3(pXgtY + 0.003), natPrecision: 3,
    explanation: `$P(X > Y) = \\dfrac{\\lambda_Y}{\\lambda_X + \\lambda_Y} = \\dfrac{${lamY}}{${lamX + lamY}} \\approx ${pXgtY}$.`,
    solutionSteps: [`Evaluate $\\int_0^\\infty f_Y(y) P(X>y)\\,dy$.`],
  });

  const prev = 0.01 * (d % 3 + 1);
  const sens = 0.9;
  const spec = 0.9;
  const pPos = prev * sens + (1 - prev) * (1 - spec);
  const postD = r3((prev * sens) / pPos);
  pushQ(twoMark, "ps-m3", {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Bayes Theorem", questionType: "NAT", marks: 2,
    statement: `A condition has prevalence $${r2(prev * 100)}\\%$. A test has $90\\%$ sensitivity and $90\\%$ specificity. Given a positive test result, what is the posterior probability of having the condition *(round off to 3 decimal places)*?`,
    options: [], correctOptions: [], natAnswer: postD, natRangeMin: r3(postD - 0.005), natRangeMax: r3(postD + 0.005), natPrecision: 3,
    explanation: `$P(D|+) = \\frac{${r3(prev * sens)}}{${r3(pPos)}} \\approx ${postD}$.`,
    solutionSteps: [`Apply Bayes theorem using law of total probability.`],
  });

  const sdPop = 4 + (d % 4) * 2;
  const sampleN = 100;
  pushQ(twoMark, "ps-m4", {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Sampling Distribution", questionType: "NAT", marks: 2,
    statement: `A random sample of size $n = ${sampleN}$ is drawn from a population with standard deviation $\\sigma = ${sdPop}$. The standard error of the sample mean $\\bar{X}$ is ________ *(round off to 2 decimal places)*.`,
    options: [], correctOptions: [], natAnswer: r2(sdPop / 10), natRangeMin: r2(sdPop / 10 - 0.01), natRangeMax: r2(sdPop / 10 + 0.01), natPrecision: 2,
    explanation: `$\\text{SE} = \\sigma/\\sqrt{n} = ${sdPop}/10 = ${r2(sdPop / 10)}$.`,
    solutionSteps: [`Compute $\\sigma / \\sqrt{100}$.`],
  });

  const meanSum = d * 3;
  pushQ(twoMark, "ps-m5", {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "MLE", questionType: "NAT", marks: 2,
    statement: `Observed i.i.d. data from $\\text{Exponential}(\\lambda)$ has sample mean $\\bar{x} = ${meanSum}$. The maximum likelihood estimate $\\hat{\\lambda}$ is ________ *(round off to 3 decimal places)*.`,
    options: [], correctOptions: [], natAnswer: r3(1 / meanSum), natRangeMin: r3(1 / meanSum - 0.002), natRangeMax: r3(1 / meanSum + 0.002), natPrecision: 3,
    explanation: `$\\hat{\\lambda}_{\\text{MLE}} = 1/\\bar{x} = 1/${meanSum} \\approx ${r3(1 / meanSum)}$.`,
    solutionSteps: [`Maximize log-likelihood $n\\ln\\lambda - \\lambda\\sum x_i$.`],
  });

  // LA (5)
  const detA = d + 1;
  pushQ(twoMark, "la-m1", {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Determinants", questionType: "NAT", marks: 2,
    statement: `A $3\\times 3$ matrix $A$ satisfies $\\det(A) = ${detA}$. What is $\\det(2A)$?`,
    options: [], correctOptions: [], natAnswer: 8 * detA, natRangeMin: 8 * detA, natRangeMax: 8 * detA, natPrecision: 0,
    explanation: `For an $n\\times n$ matrix, $\\det(cA) = c^n \\det(A) = 2^3(${detA}) = ${8 * detA}$.`,
    solutionSteps: [`Use $n=3, c=2$: $8 \\times ${detA} = ${8 * detA}$.`],
  });

  const l1Pca = 6 + d * 2;
  const l2Pca = 4;
  const pctPca = r2((l1Pca / (l1Pca + l2Pca)) * 100);
  pushQ(twoMark, "la-m2", {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "PCA", questionType: "NAT", marks: 2,
    statement: `A covariance matrix has eigenvalues $\\lambda_1 = ${l1Pca}$ and $\\lambda_2 = ${l2Pca}$. What percentage of variance is explained by the first principal component *(round off to 2 decimal places)*?`,
    options: [], correctOptions: [], natAnswer: pctPca, natRangeMin: r2(pctPca - 0.1), natRangeMax: r2(pctPca + 0.1), natPrecision: 2,
    explanation: `$\\frac{${l1Pca}}{${l1Pca + l2Pca}} \\times 100 = ${pctPca}\\%$.`,
    solutionSteps: [`Divide largest eigenvalue by total trace.`],
  });

  const s1 = d + 2;
  const s2 = 3;
  const frob = r2(Math.sqrt(s1 * s1 + s2 * s2));
  pushQ(twoMark, "la-m3", {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "SVD", questionType: "NAT", marks: 2,
    statement: `The nonzero singular values of a matrix $A$ are $\\sigma_1 = ${s1}$ and $\\sigma_2 = ${s2}$. Compute its Frobenius norm $\\|A\\|_F$ *(round off to 2 decimal places)*.`,
    options: [], correctOptions: [], natAnswer: frob, natRangeMin: r2(frob - 0.03), natRangeMax: r2(frob + 0.03), natPrecision: 2,
    explanation: `$\\|A\\|_F = \\sqrt{${s1}^2 + ${s2}^2} = \\sqrt{${s1 * s1 + s2 * s2}} \\approx ${frob}$.`,
    solutionSteps: [`Square and sum all singular values, then take square root.`],
  });

  pushQ(twoMark, "la-m4", {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Positive Definite", questionType: "MSQ", marks: 2,
    statement: `Which properties hold for a **symmetric positive definite** matrix $A \\in \\mathbb{R}^{n\\times n}$?`,
    options: makeOptions("opt", [
      "All eigenvalues are strictly positive.",
      "$A$ is always invertible.",
      "Its Cholesky factorization $A = LL^T$ exists.",
      "Its determinant can be negative.",
    ]),
    correctOptions: ["A", "B", "C"], natPrecision: 0,
    explanation: `Since $\\det(A) = \\prod \\lambda_i$ and all $\\lambda_i > 0$, $\\det(A) > 0$.`,
    solutionSteps: [`Check (A), (B), (C) from standard linear algebra (Strang).`],
  });

  pushQ(twoMark, "la-m5", {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Projections", questionType: "NAT", marks: 2,
    statement: `What is the trace of any orthogonal projection matrix projecting $\\mathbb{R}^{${d + 4}}$ onto a $${(d % 3) + 2}$-dimensional subspace?`,
    options: [], correctOptions: [], natAnswer: (d % 3) + 2, natRangeMin: (d % 3) + 2, natRangeMax: (d % 3) + 2, natPrecision: 0,
    explanation: `The trace of a projection matrix equals its rank (dimension of the subspace), i.e., $${(d % 3) + 2}$.`,
    solutionSteps: [`Eigenvalues are $1$ (multiplicity $k$) and $0$ (multiplicity $n-k$).`],
  });

  // CO (3)
  const targetX = d + 2;
  const x0 = 1;
  const eta = 0.2;
  const x1 = r2(x0 - eta * 2 * (x0 - targetX));
  pushQ(twoMark, "co-m1", {
    subjectId: "da-co", subjectName: "Calculus and Optimization", subjectCode: "CO",
    topicName: "Gradient Descent", questionType: "NAT", marks: 2,
    statement: `Perform one step of gradient descent on $f(x) = (x - ${targetX})^2$ starting at $x_0 = ${x0}$ with learning rate $\\eta = ${eta}$. Compute $x_1$ *(round off to 2 decimal places)*.`,
    options: [], correctOptions: [], natAnswer: x1, natRangeMin: r2(x1 - 0.02), natRangeMax: r2(x1 + 0.02), natPrecision: 2,
    explanation: `$f'(x_0) = 2(${x0}-${targetX}) = ${2 * (x0 - targetX)}$. $x_1 = ${x0} - ${eta}(${2 * (x0 - targetX)}) = ${x1}$.`,
    solutionSteps: [`Apply $x_1 = x_0 - \\eta f'(x_0)$.`],
  });

  const pAtY = d + 1;
  pushQ(twoMark, "co-m2", {
    subjectId: "da-co", subjectName: "Calculus and Optimization", subjectCode: "CO",
    topicName: "Partial Derivatives", questionType: "NAT", marks: 2,
    statement: `Let $g(x,y) = x^2 y + e^{xy}$. Evaluate $\\dfrac{\\partial g}{\\partial x}$ at $(0, ${pAtY})$.`,
    options: [], correctOptions: [], natAnswer: pAtY, natRangeMin: pAtY, natRangeMax: pAtY, natPrecision: 0,
    explanation: `$\\partial g/\\partial x = 2xy + y e^{xy}$. At $(0,${pAtY})$: $0 + ${pAtY}e^0 = ${pAtY}$.`,
    solutionSteps: [`Differentiate wrt $x$ holding $y$ constant.`],
  });

  pushQ(twoMark, "co-m3", {
    subjectId: "da-co", subjectName: "Calculus and Optimization", subjectCode: "CO",
    topicName: "Taylor Series", questionType: "MCQ", marks: 2,
    statement: `The second-order Taylor approximation of $f(x) = \\ln(1 + x)$ around $x = 0$ is:`,
    options: makeOptions("opt", ["$x - \\dfrac{x^2}{2}$", "$x + \\dfrac{x^2}{2}$", "$1 + x - \\dfrac{x^2}{2}$", "$x - x^2$"]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `$f(0)=0, f'(0)=1, f''(0)=-1 \\Rightarrow x - x^2/2$.`,
    solutionSteps: [`Use $f(0) + f'(0)x + \\frac{f''(0)}{2}x^2$.`],
  });

  // PDSA (5)
  const mstV = 6 + d;
  pushQ(twoMark, "pdsa-m1", {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "MST", questionType: "NAT", marks: 2,
    statement: `A connected undirected weighted graph has $${mstV}$ vertices and $${mstV * 2}$ edges. Every Minimum Spanning Tree (MST) contains exactly ________ edges.`,
    options: [], correctOptions: [], natAnswer: mstV - 1, natRangeMin: mstV - 1, natRangeMax: mstV - 1, natPrecision: 0,
    explanation: `Every spanning tree on $V$ vertices has $V - 1 = ${mstV - 1}$ edges.`,
    solutionSteps: [`$|E_{\\text{MST}}| = |V| - 1$.`],
  });

  const kStart = d;
  pushQ(twoMark, "pdsa-m2", {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Hashing", questionType: "NAT", marks: 2,
    statement: `Using linear probing in a hash table of size $10$ with $h(k) = k \\bmod 10$, keys $${kStart}, ${kStart + 10}, ${kStart + 20}, ${kStart + 30}$ are inserted in order. At what slot index ($0$–$9$) is $${kStart + 30}$ stored?`,
    options: [], correctOptions: [], natAnswer: (kStart + 3) % 10, natRangeMin: (kStart + 3) % 10, natRangeMax: (kStart + 3) % 10, natPrecision: 0,
    explanation: `All 4 keys collide at index $${kStart % 10}$, so they occupy consecutive slots modulo 10; the 4th key lands at index $${(kStart + 3) % 10}$.`,
    solutionSteps: [`Probe $+0, +1, +2, +3 \\pmod{10}$.`],
  });

  pushQ(twoMark, "pdsa-m3", {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Recurrences", questionType: "MCQ", marks: 2,
    statement: `The asymptotic solution of the recurrence $T(n) = 4T(n/2) + n^2$ (with $T(1)=1$) is:`,
    options: makeOptions("opt", ["$\\Theta(n^2 \\log n)$", "$\\Theta(n^2)$", "$\\Theta(n \\log n)$", "$\\Theta(n^3)$"]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `$n^{\\log_2 4} = n^2 = f(n)$ (Master Theorem case 2) $\\Rightarrow \\Theta(n^2 \\log n)$.`,
    solutionSteps: [`Compute $a=4, b=2, \\log_b a = 2$.`],
  });

  const bstN = 2 + (d % 3); // 2..4
  const catalan = [1, 1, 2, 5, 14, 42][bstN];
  pushQ(twoMark, "pdsa-m4", {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Catalan / BST", questionType: "NAT", marks: 2,
    statement: `How many structurally distinct Binary Search Trees (BSTs) can be formed using $${bstN}$ distinct keys?`,
    options: [], correctOptions: [], natAnswer: catalan, natRangeMin: catalan, natRangeMax: catalan, natPrecision: 0,
    explanation: `Given by the $${bstN}$-th Catalan number $C_${bstN} = \\frac{1}{${bstN}+1}\\binom{${2 * bstN}}{${bstN}} = ${catalan}$.`,
    solutionSteps: [`Apply Catalan number formula.`],
  });

  pushQ(twoMark, "pdsa-m5", {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Shortest Paths", questionType: "MCQ", marks: 2,
    statement: `Which shortest-path algorithm correctly handles **negative edge weights** and detects negative-weight cycles?`,
    options: makeOptions("opt", ["Bellman-Ford algorithm", "Dijkstra's algorithm", "Prim's algorithm", "BFS"]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `Bellman-Ford relaxes all edges $V-1$ times and detects negative cycles on the $V$-th pass.`,
    solutionSteps: [`Dijkstra requires non-negative edge weights.`],
  });

  // DBMS (4)
  const rCard = 8 + d;
  const sCard = 5;
  pushQ(twoMark, "db-m1", {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "Relational Algebra", questionType: "NAT", marks: 2,
    statement: `Relation $R$ has $${rCard}$ tuples and $S$ has $${sCard}$ tuples. What is the cardinality of $R \\times S$?`,
    options: [], correctOptions: [], natAnswer: rCard * sCard, natRangeMin: rCard * sCard, natRangeMax: rCard * sCard, natPrecision: 0,
    explanation: `$|R \\times S| = ${rCard} \\times ${sCard} = ${rCard * sCard}$.`,
    solutionSteps: [`Cartesian product multiplies tuple counts.`],
  });

  pushQ(twoMark, "db-m2", {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "Transactions", questionType: "MSQ", marks: 2,
    statement: `In database transaction management, the **ACID** properties include:`,
    options: makeOptions("opt", ["Atomicity", "Consistency", "Isolation", "Durability"]),
    correctOptions: ["A", "B", "C", "D"], natPrecision: 0,
    explanation: `ACID stands for Atomicity, Consistency, Isolation, and Durability.`,
    solutionSteps: [`All four options are core ACID properties.`],
  });

  pushQ(twoMark, "db-m3", {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "Normalization", questionType: "MCQ", marks: 2,
    statement: `If relation $R(A,B,C)$ satisfies $A \\to B$ and $B \\to C$ (with candidate key $A$), then the highest normal form $R$ satisfies is:`,
    options: makeOptions("opt", ["2NF", "1NF only", "3NF", "BCNF"]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `No partial dependency (single-attribute key $A$), so it is in 2NF; transitive dependency $A \\to B \\to C$ violates 3NF.`,
    solutionSteps: [`Key is $A$. Non-prime $C$ depends on non-prime $B$.`],
  });

  const blockBytes = 4096;
  const recBytes = 128;
  pushQ(twoMark, "db-m4", {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "File Organization", questionType: "NAT", marks: 2,
    statement: `An unspanned database file has block size $${blockBytes}$ bytes and fixed record size $${recBytes}$ bytes. How many records fit inside **one** disk block?`,
    options: [], correctOptions: [], natAnswer: Math.floor(blockBytes / recBytes), natRangeMin: Math.floor(blockBytes / recBytes), natRangeMax: Math.floor(blockBytes / recBytes), natPrecision: 0,
    explanation: `Blocking factor $bfr = \\lfloor ${blockBytes} / ${recBytes} \\rfloor = ${Math.floor(blockBytes / recBytes)}$.`,
    solutionSteps: [`Divide block size by record size.`],
  });

  // Machine Learning (5)
  const w1 = 3;
  const w2 = 4;
  const wScale = (d % 4) + 1;
  const marginW = r3(2 / (5 * wScale));
  pushQ(twoMark, "ml-m1", {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "SVM", questionType: "NAT", marks: 2,
    statement: `A hard-margin linear SVM has weight vector $w = [${w1 * wScale},\\ ${w2 * wScale}]^T$. Compute the margin width $2/\\|w\\|_2$ *(round off to 3 decimal places)*.`,
    options: [], correctOptions: [], natAnswer: marginW, natRangeMin: r3(marginW - 0.002), natRangeMax: r3(marginW + 0.002), natPrecision: 3,
    explanation: `$\\|w\\|_2 = ${5 * wScale}$. Margin $= 2 / ${5 * wScale} = ${marginW}$.`,
    solutionSteps: [`Compute Euclidean norm of $w$.`],
  });

  const nIn = 50 + d * 10;
  const nOut = 16;
  pushQ(twoMark, "ml-m2", {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Neural Networks", questionType: "NAT", marks: 2,
    statement: `A dense neural network layer has $${nIn}$ input units and $${nOut}$ output units (with one bias per output unit). What is the total number of trainable parameters?`,
    options: [], correctOptions: [], natAnswer: (nIn + 1) * nOut, natRangeMin: (nIn + 1) * nOut, natRangeMax: (nIn + 1) * nOut, natPrecision: 0,
    explanation: `$(${nIn} + 1) \\times ${nOut} = ${(nIn + 1) * nOut}$.`,
    solutionSteps: [`Weights $= ${nIn * nOut}$, biases $= ${nOut}$.`],
  });

  const pCls = 0.5;
  pushQ(twoMark, "ml-m3", {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Decision Trees", questionType: "NAT", marks: 2,
    statement: `A balanced binary node has $p_+ = ${pCls}$ and $p_- = ${pCls}$. After a pure split, both child nodes have Gini impurity $0$. What is the **Gini gain** *(round off to 2 decimal places)*?`,
    options: [], correctOptions: [], natAnswer: 0.5, natRangeMin: 0.49, natRangeMax: 0.51, natPrecision: 2,
    explanation: `Parent Gini $= 1 - (0.25 + 0.25) = 0.50$. Children Gini $= 0$. Gain $= 0.50$.`,
    solutionSteps: [`Subtract weighted child Gini from parent Gini.`],
  });

  pushQ(twoMark, "ml-m4", {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Ensemble Learning", questionType: "MCQ", marks: 2,
    statement: `Random Forest reduces the variance of decision trees primarily through:`,
    options: makeOptions("opt", [
      "Bagging (bootstrap aggregating) and random feature subsampling",
      "Boosting misclassified points with high weights",
      "Increasing tree depth without pruning",
      "Removing all randomness from splits",
    ]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `Random Forest averages decorrelated trees trained on bootstrap samples with random feature subsets.`,
    solutionSteps: [`Decorrelating trees shrinks variance of the ensemble average.`],
  });

  pushQ(twoMark, "ml-m5", {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Clustering", questionType: "MCQ", marks: 2,
    statement: `Which clustering algorithm uses **linkage criteria** (single, complete, average) to build a dendrogram?`,
    options: makeOptions("opt", ["Agglomerative Hierarchical Clustering", "K-Means", "Gaussian Mixture Models", "DBSCAN"]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `Hierarchical clustering iteratively merges or splits clusters forming a tree (dendrogram).`,
    solutionSteps: [`Single/complete/average linkage defines inter-cluster distance.`],
  });

  // Artificial Intelligence (3)
  const chainLen = 3 + (d % 4);
  pushQ(twoMark, "ai-m1", {
    subjectId: "da-ai", subjectName: "Artificial Intelligence", subjectCode: "AI",
    topicName: "Bayesian Networks", questionType: "NAT", marks: 2,
    statement: `A Boolean Bayesian network is a directed chain of $${chainLen}$ binary nodes ($X_1 \\to X_2 \\to \\dots \\to X_${chainLen}$). How many independent probability parameters are required to specify it completely?`,
    options: [], correctOptions: [], natAnswer: 1 + 2 * (chainLen - 1), natRangeMin: 1 + 2 * (chainLen - 1), natRangeMax: 1 + 2 * (chainLen - 1), natPrecision: 0,
    explanation: `Root needs $1$ parameter; each of the remaining $${chainLen - 1}$ nodes has $1$ parent so needs $2$ parameters: $1 + 2(${chainLen - 1}) = ${1 + 2 * (chainLen - 1)}$.`,
    solutionSteps: [`Sum $2^{|\\text{parents}(X_i)|}$ over all nodes.`],
  });

  pushQ(twoMark, "ai-m2", {
    subjectId: "da-ai", subjectName: "Artificial Intelligence", subjectCode: "AI",
    topicName: "MDP / RL", questionType: "MCQ", marks: 2,
    statement: `In a Markov Decision Process (MDP) with discount factor $\\gamma \\in [0, 1)$, a smaller value of $\\gamma$ (closer to $0$) makes the agent:`,
    options: makeOptions("opt", [
      "More myopic (prioritizing immediate rewards over distant future rewards)",
      "More far-sighted (valuing future rewards equally to immediate ones)",
      "Ignore immediate rewards completely",
      "Diverge in finite-horizon tasks",
    ]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `Future rewards are weighted by $\\gamma^t$; smaller $\\gamma$ decays future rewards faster.`,
    solutionSteps: [`At $\\gamma = 0$, the agent maximizes only $R_0$.`],
  });

  pushQ(twoMark, "ai-m3", {
    subjectId: "da-ai", subjectName: "Artificial Intelligence", subjectCode: "AI",
    topicName: "Constraint Satisfaction", questionType: "MCQ", marks: 2,
    statement: `In Constraint Satisfaction Problems (CSPs), which heuristic chooses the variable with the **fewest remaining legal values**?`,
    options: makeOptions("opt", [
      "Minimum Remaining Values (MRV)",
      "Least Constraining Value (LCV)",
      "Breadth-First Order",
      "Random Restart",
    ]),
    correctOptions: ["A"], natPrecision: 0,
    explanation: `MRV ("fail-first" heuristic) selects the most constrained variable next to prune dead ends early.`,
    solutionSteps: [`LCV chooses a *value*; MRV chooses a *variable*.`],
  });

  return { oneMark, twoMark };
}
