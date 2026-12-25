import type { StoredQuestion } from "./types";
import { buildGeneralAptitudeQuestions } from "./seed-ga";
import { SVG_BST_DIAGRAM, SVG_SEARCH_GRAPH } from "./svg-diagrams";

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
    paperCode: "DA",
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

const DA_ONE_MARK: RawSpec[] = [
  // Q11-Q14 Probability & Statistics
  {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Distributions", type: "MCQ", marks: 1,
    statement: "If $X \\sim \\text{Binomial}(n=10, p=0.4)$, the variance of $X$ is:",
    options: ["$1.6$", "$2.4$", "$4.0$", "$6.0$"],
    correctOptions: ["B"],
    explanation: "$\\operatorname{Var}(X) = np(1-p) = 10 \\times 0.4 \\times 0.6 = 2.4$.",
    steps: ["Use $\\operatorname{Var}(X) = npq$ with $q = 1-p = 0.6$."],
  },
  {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Expectation", type: "NAT", marks: 1,
    statement: "For a random variable $X$ with $E[X] = 3$ and $E[X^2] = 13$, find $\\operatorname{Var}(2X - 5)$.",
    natAnswer: 16, natRangeMin: 16, natRangeMax: 16, natPrecision: 0,
    explanation: "$\\operatorname{Var}(X) = 13 - 9 = 4$. Thus $\\operatorname{Var}(2X-5) = 4 \\operatorname{Var}(X) = 16$.",
    steps: ["$\\operatorname{Var}(X) = E[X^2] - (E[X])^2 = 13 - 9 = 4$.", "$\\operatorname{Var}(aX+b) = a^2\\operatorname{Var}(X) = 4 \\times 4 = 16$."],
  },
  {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Hypothesis Testing", type: "MCQ", marks: 1,
    statement: "In statistical hypothesis testing, the probability of rejecting a **true** null hypothesis ($H_0$) is called:",
    options: ["Type I error ($\\alpha$)", "Type II error ($\\beta$)", "Statistical power ($1-\\beta$)", "Confidence level ($1-\\alpha$)"],
    correctOptions: ["A"],
    explanation: "Type I error (significance level $\\alpha$) is a false positive: rejecting $H_0$ when it is true.",
    steps: ["Type I = false positive ($\\alpha$).", "Type II = false negative ($\\beta$)."],
  },
  {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Poisson", type: "NAT", marks: 1,
    statement: "If $X \\sim \\text{Poisson}(\\lambda = 2)$, compute $P(X = 0)$ *(round off to 3 decimal places)*.",
    natAnswer: 0.135, natRangeMin: 0.133, natRangeMax: 0.138, natPrecision: 3,
    explanation: "$P(X=0) = e^{-\\lambda} = e^{-2} \\approx 0.1353$.",
    steps: ["$P(X=k) = e^{-\\lambda}\\lambda^k/k!$.", "For $k=0, \\lambda=2$: $e^{-2} \\approx 0.135$."],
  },
  // Q15-Q18 Linear Algebra
  {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Rank & Nullity", type: "NAT", marks: 1,
    statement: "Let $A$ be a $4 \\times 7$ real matrix of rank $3$. By the rank-nullity theorem, the dimension of the null space $\\mathcal{N}(A)$ is ________.",
    natAnswer: 4, natRangeMin: 4, natRangeMax: 4, natPrecision: 0,
    explanation: "$\\operatorname{rank}(A) + \\operatorname{nullity}(A) = 7 \\Rightarrow \\operatorname{nullity}(A) = 7 - 3 = 4$.",
    steps: ["Number of columns $= 7$.", "$\\operatorname{nullity}(A) = 7 - 3 = 4$."],
  },
  {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Eigenvalues", type: "MCQ", marks: 1,
    statement: "A real symmetric matrix **always** has:",
    options: ["Only positive eigenvalues", "All real eigenvalues and orthogonal eigenvectors for distinct eigenvalues", "Determinant equal to $1$", "Zero trace"],
    correctOptions: ["B"],
    explanation: "By the Spectral Theorem, every real symmetric matrix has real eigenvalues and an orthonormal eigenbasis.",
    steps: ["Real symmetric $\\Rightarrow A = A^T \\Rightarrow A = Q\\Lambda Q^T$ with real $\\Lambda$."],
  },
  {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Vector Norms", type: "NAT", marks: 1,
    statement: "For the vector $v = [3, -4, 0]^T$, compute the value of $\\|v\\|_1 + \\|v\\|_2 + \\|v\\|_\\infty$.",
    natAnswer: 16, natRangeMin: 16, natRangeMax: 16, natPrecision: 0,
    explanation: "$\\|v\\|_1 = 3+4=7$, $\\|v\\|_2 = 5$, $\\|v\\|_\\infty = 4$. Sum $= 7+5+4 = 16$.",
    steps: ["$L_1 = |3|+|-4|+|0|=7$.", "$L_2 = \\sqrt{9+16}=5$.", "$L_\\infty = \\max(3,4,0)=4$. Sum $= 16$."],
  },
  {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Orthogonality", type: "MCQ", marks: 1,
    statement: "If $Q$ is an orthogonal square matrix ($Q^T Q = I$), which of the following can be $\\det(Q)$?",
    options: ["$0$", "$\\pm 1$", "$2$", "Any real number"],
    correctOptions: ["B"],
    explanation: "$\\det(Q^T Q) = (\\det Q)^2 = \\det(I) = 1 \\Rightarrow \\det(Q) = \\pm 1$.",
    steps: ["Use $\\det(AB)=\\det(A)\\det(B)$ and $\\det(Q^T)=\\det(Q)$."],
  },
  // Q19-Q21 Calculus & Optimization
  {
    subjectId: "da-co", subjectName: "Calculus and Optimization", subjectCode: "CO",
    topicName: "Convexity", type: "MSQ", marks: 1,
    statement: "Which of the following functions $f: \\mathbb{R} \\to \\mathbb{R}$ is/are **convex** everywhere on their domains?",
    options: ["$f(x) = e^{2x}$", "$f(x) = x^2 - 4x + 7$", "$f(x) = -x^2$", "$f(x) = |x|$"],
    correctOptions: ["A", "B", "D"],
    explanation: "For smooth functions, convexity holds when $f''(x) \\ge 0$. Also $|x|$ is convex by the triangle inequality.",
    steps: ["(A) $f''=4e^{2x}>0$.", "(B) $f''=2>0$.", "(C) $f''=-2<0$ (concave).", "(D) $|x|$ is convex."],
  },
  {
    subjectId: "da-co", subjectName: "Calculus and Optimization", subjectCode: "CO",
    topicName: "Derivatives", type: "NAT", marks: 1,
    statement: "Find the global minimum value of $f(x) = 3x^2 - 12x + 17$ for $x \\in \\mathbb{R}$.",
    natAnswer: 5, natRangeMin: 5, natRangeMax: 5, natPrecision: 0,
    explanation: "$f'(x) = 6x - 12 = 0 \\Rightarrow x = 2$. $f(2) = 12 - 24 + 17 = 5$.",
    steps: ["Set $f'(x) = 0 \\Rightarrow x^* = 2$.", "Since $f''(2)=6>0$, $x^*=2$ is global minimizer with $f(2)=5$."],
  },
  {
    subjectId: "da-co", subjectName: "Calculus and Optimization", subjectCode: "CO",
    topicName: "Limits", type: "MCQ", marks: 1,
    statement: "The value of $\\displaystyle\\lim_{x \\to 0} \\frac{e^x - 1 - x}{x^2}$ is:",
    options: ["$0$", "$\\dfrac{1}{2}$", "$1$", "$2$"],
    correctOptions: ["B"],
    explanation: "Using $e^x = 1 + x + x^2/2 + O(x^3)$, the limit equals $1/2$.",
    steps: ["Apply L'Hôpital's rule twice: $\\lim \\frac{e^x-1}{2x} = \\lim \\frac{e^x}{2} = \\frac{1}{2}$."],
  },
  // Q22-Q25 PDSA
  {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Sorting Complexity", type: "MCQ", marks: 1,
    statement: "What is the **worst-case** time complexity of Merge Sort on an array of $n$ elements?",
    options: ["$O(n)$", "$O(n \\log n)$", "$O(n^2)$", "$O(\\log n)$"],
    correctOptions: ["B"],
    explanation: "$T(n) = 2T(n/2) + \\Theta(n) \\Rightarrow T(n) = \\Theta(n\\log n)$ in all cases.",
    steps: ["Master Theorem case 2 gives $\\Theta(n\\log n)$."],
  },
  {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Binary Search Tree", type: "MCQ", marks: 1,
    statement: "For the Binary Search Tree shown below, what is the **postorder** traversal sequence?",
    options: ["$10, 30, 20, 75, 60, 40$", "$10, 20, 30, 40, 60, 75$", "$40, 20, 10, 30, 60, 75$", "$10, 30, 20, 60, 75, 40$"],
    correctOptions: ["A"],
    explanation: "Postorder visits Left, Right, Root recursively.",
    steps: ["Left subtree of 40: $10, 30, 20$.", "Right subtree of 40: $75, 60$.", "Root: $40$. Result: $10, 30, 20, 75, 60, 40$."],
    svg: { markup: SVG_BST_DIAGRAM, caption: "Binary Search Tree rooted at 40.", alt: "Binary Search Tree diagram" },
  },
  {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Heaps", type: "NAT", marks: 1,
    statement: "The number of leaves in a complete binary heap containing $n = 15$ nodes is ________.",
    natAnswer: 8, natRangeMin: 8, natRangeMax: 8, natPrecision: 0,
    explanation: "Number of leaves in a binary heap $= \\lceil n/2 \\rceil = \\lceil 15/2 \\rceil = 8$.",
    steps: ["Internal nodes $= \\lfloor 15/2 \\rfloor = 7$.", "Leaves $= 15 - 7 = 8$."],
  },
  {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Python Data Types", type: "MCQ", marks: 1,
    statement: "In Python, what is the output of `len({1, 2, 2, 3, 3, 3})`?",
    options: ["$3$", "$4$", "$6$", "TypeError"],
    correctOptions: ["A"],
    explanation: "A Python `set` stores only unique elements, so `{1, 2, 2, 3, 3, 3}` becomes `{1, 2, 3}` with length $3$.",
    steps: ["Duplicate entries are removed automatically by sets."],
  },
  // Q26-Q28 DBMS
  {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "Normalization", type: "MCQ", marks: 1,
    statement: "Every relation that is in Boyce-Codd Normal Form (BCNF) is guaranteed to be in:",
    options: ["3NF, 2NF, and 1NF", "Only 1NF", "4NF", "5NF"],
    correctOptions: ["A"],
    explanation: "BCNF is strictly stronger than 3NF, which implies 2NF and 1NF.",
    steps: ["Hierarchy: $1\\text{NF} \\supset 2\\text{NF} \\supset 3\\text{NF} \\supset \\text{BCNF}$."],
  },
  {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "SQL", type: "MCQ", marks: 1,
    statement: "Which SQL clause is used to filter **aggregated groups** produced by `GROUP BY`?",
    options: ["`WHERE`", "`HAVING`", "`DISTINCT`", "`ORDER BY`"],
    correctOptions: ["B"],
    explanation: "`WHERE` filters individual rows before grouping; `HAVING` filters groups after aggregation.",
    steps: ["Execution order: `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT`."],
  },
  {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "Data Warehousing", type: "MCQ", marks: 1,
    statement: "In a star schema of a data warehouse, the central table storing numerical business measurements and foreign keys is called the:",
    options: ["Dimension table", "Fact table", "Lookup table", "Bridge table"],
    correctOptions: ["B"],
    explanation: "A star schema has one central Fact table linked to denormalized Dimension tables.",
    steps: ["Fact table = metrics + foreign keys.", "Dimension table = descriptive attributes."],
  },
  // Q29-Q32 Machine Learning
  {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Evaluation Metrics", type: "NAT", marks: 1,
    statement: "A binary classifier produces $TP = 40$, $FP = 10$, $FN = 10$, $TN = 40$. What is its $F_1$ score? *(Round off to 2 decimal places.)*",
    natAnswer: 0.8, natRangeMin: 0.79, natRangeMax: 0.81, natPrecision: 2,
    explanation: "Precision $= 40/50 = 0.8$, Recall $= 40/50 = 0.8$, so $F_1 = 0.80$.",
    steps: ["$P = 40/(40+10) = 0.80$.", "$R = 40/(40+10) = 0.80$.", "$F_1 = 2PR/(P+R) = 0.80$."],
  },
  {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Regularization", type: "MCQ", marks: 1,
    statement: "Which regularization method directly encourages **sparsity** (exact zero weights) in linear regression?",
    options: ["$L_2$ (Ridge)", "$L_1$ (Lasso)", "Dropout only", "Batch normalization"],
    correctOptions: ["B"],
    explanation: "The diamond-shaped $L_1$ constraint ball has corners on the coordinate axes, promoting exact zero weights.",
    steps: ["Lasso adds $\\lambda \\|w\\|_1$ to the MSE loss."],
  },
  {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Bias-Variance", type: "MCQ", marks: 1,
    statement: "A very deep decision tree with no pruning trained on noisy data typically suffers from:",
    options: ["High bias and low variance", "Low bias and high variance", "High bias and high variance", "Zero generalization error"],
    correctOptions: ["B"],
    explanation: "Unpruned deep trees memorize training noise (overfitting): low training bias, high variance.",
    steps: ["Overfitting corresponds to high variance and low bias."],
  },
  {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Activation Functions", type: "MCQ", marks: 1,
    statement: "The derivative of the sigmoid function $\\sigma(z) = \\dfrac{1}{1+e^{-z}}$ attains its maximum value of:",
    options: ["$0.25$", "$0.50$", "$1.00$", "$2.00$"],
    correctOptions: ["A"],
    explanation: "$\\sigma'(z) = \\sigma(z)(1-\\sigma(z))$, maximized at $\\sigma(z)=0.5$ giving $0.25$.",
    steps: ["Set $p = \\sigma(z) \\in (0,1)$. Max of $p(1-p)$ is $0.5 \\times 0.5 = 0.25$."],
  },
  // Q33-Q35 Artificial Intelligence
  {
    subjectId: "da-ai", subjectName: "Artificial Intelligence", subjectCode: "AI",
    topicName: "Informed Search", type: "MCQ", marks: 1,
    statement: "A* tree search is guaranteed to return an optimal path if the heuristic function $h(n)$ is:",
    options: ["Always greater than $h^*(n)$", "Admissible ($0 \\le h(n) \\le h^*(n)$)", "Zero everywhere only", "Strictly negative"],
    correctOptions: ["B"],
    explanation: "An admissible heuristic never overestimates the true minimum cost to the goal.",
    steps: ["A* tree search is optimal for admissible $h$; graph search requires consistency."],
  },
  {
    subjectId: "da-ai", subjectName: "Artificial Intelligence", subjectCode: "AI",
    topicName: "Propositional Logic", type: "MCQ", marks: 1,
    statement: "The propositional formula $(P \\to Q)$ is logically equivalent to:",
    options: ["$\\neg P \\lor Q$", "$P \\land \\neg Q$", "$\\neg Q \\to P$", "$P \\lor Q$"],
    correctOptions: ["A"],
    explanation: "Material implication states $P \\to Q \\equiv \\neg P \\lor Q$.",
    steps: ["Only false when $P=\\text{True}, Q=\\text{False}$, matching $\\neg P \\lor Q$."],
  },
  {
    subjectId: "da-ai", subjectName: "Artificial Intelligence", subjectCode: "AI",
    topicName: "Uninformed Search", type: "MCQ", marks: 1,
    statement: "Which uninformed search strategy has space complexity $O(b \\cdot d)$ (where $b$ is branching factor and $d$ is depth) while still being optimal for uniform step costs?",
    options: ["Breadth-First Search (BFS)", "Iterative Deepening Depth-First Search (IDDFS)", "Uniform Cost Search (UCS)", "Greedy Best-First Search"],
    correctOptions: ["B"],
    explanation: "IDDFS combines DFS's linear $O(bd)$ space with BFS's completeness and optimality for unit costs.",
    steps: ["BFS uses $O(b^d)$ memory.", "IDDFS uses $O(bd)$ memory."],
  },
];

const DA_TWO_MARK: RawSpec[] = [
  // Q36-Q40 Probability & Statistics
  {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Bayes Theorem", type: "NAT", marks: 2,
    statement: "A disease affects $1\\%$ of a population. A diagnostic test has $90\\%$ sensitivity ($P(+|D)=0.9$) and $90\\%$ specificity ($P(-|D')=0.9$). If a randomly selected person tests positive, what is the probability they actually have the disease? *(Round off to 3 decimal places.)*",
    natAnswer: 0.083, natRangeMin: 0.08, natRangeMax: 0.086, natPrecision: 3,
    explanation: "$P(D|+) = \\frac{0.01\\times 0.9}{0.01\\times 0.9 + 0.99\\times 0.1} = \\frac{0.009}{0.108} = \\frac{1}{12} \\approx 0.083$.",
    steps: ["$P(+) = 0.01(0.9) + 0.99(0.1) = 0.108$.", "$P(D|+) = 0.009/0.108 = 0.0833$."],
  },
  {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Normal Distribution", type: "NAT", marks: 2,
    statement: "Let $X \\sim \\mathcal{N}(10, 4)$ (mean $10$, variance $4$) and $Y \\sim \\mathcal{N}(5, 5)$ be independent. Find the variance of $Z = 2X - Y + 3$.",
    natAnswer: 21, natRangeMin: 21, natRangeMax: 21, natPrecision: 0,
    explanation: "$\\operatorname{Var}(Z) = 4\\operatorname{Var}(X) + \\operatorname{Var}(Y) = 4(4) + 5 = 21$.",
    steps: ["Independence eliminates covariance term.", "$\\operatorname{Var}(2X-Y+3) = 4(4) + (-1)^2(5) = 21$."],
  },
  {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "MLE", type: "MCQ", marks: 2,
    statement: "Given i.i.d. samples $x_1, \\dots, x_n$ from $\\text{Exponential}(\\lambda)$ with PDF $f(x|\\lambda) = \\lambda e^{-\\lambda x}$ ($x \\ge 0$), the Maximum Likelihood Estimator (MLE) $\\hat{\\lambda}$ is:",
    options: ["$\\bar{x}$", "$\\dfrac{1}{\\bar{x}}$", "$\\dfrac{n}{\\sum x_i^2}$", "$\\sqrt{\\bar{x}}$"],
    correctOptions: ["B"],
    explanation: "Log-likelihood $\\ell(\\lambda) = n\\ln\\lambda - \\lambda\\sum x_i$. Setting $\\ell'(\\lambda)=0$ yields $\\hat{\\lambda} = n/\\sum x_i = 1/\\bar{x}$.",
    steps: ["$\\frac{d\\ell}{d\\lambda} = \\frac{n}{\\lambda} - \\sum x_i = 0$.", "Solve for $\\lambda$: $\\hat{\\lambda} = 1/\\bar{x}$."],
  },
  {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Joint PDF", type: "NAT", marks: 2,
    statement: "Independent random variables $X \\sim \\text{Exp}(1)$ and $Y \\sim \\text{Exp}(3)$ have PDFs $e^{-x}$ and $3e^{-3y}$ for $x, y \\ge 0$. Find $P(X > Y)$ *(round off to 2 decimal places)*.",
    natAnswer: 0.75, natRangeMin: 0.74, natRangeMax: 0.76, natPrecision: 2,
    explanation: "$P(X>Y) = \\frac{\\lambda_Y}{\\lambda_X + \\lambda_Y} = \\frac{3}{1+3} = 0.75$.",
    steps: ["$\\int_0^\\infty 3e^{-3y} e^{-y}\\,dy = \\int_0^\\infty 3e^{-4y}\\,dy = 3/4 = 0.75$."],
  },
  {
    subjectId: "da-ps", subjectName: "Probability and Statistics", subjectCode: "PS",
    topicName: "Central Limit Theorem", type: "MCQ", marks: 2,
    statement: "If $X_1, \\dots, X_{100}$ are i.i.d. with mean $\\mu = 5$ and variance $\\sigma^2 = 16$, then by the Central Limit Theorem, the standard deviation of the sample mean $\\bar{X}$ is:",
    options: ["$0.16$", "$0.40$", "$1.60$", "$4.00$"],
    correctOptions: ["B"],
    explanation: "$\\text{SD}(\\bar{X}) = \\sigma/\\sqrt{n} = 4/\\sqrt{100} = 4/10 = 0.40$.",
    steps: ["$\\operatorname{Var}(\\bar{X}) = 16/100 = 0.16$.", "$\\text{SD}(\\bar{X}) = \\sqrt{0.16} = 0.40$."],
  },
  // Q41-Q45 Linear Algebra
  {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Eigenvalues & Trace", type: "NAT", marks: 2,
    statement: "Let $A = \\begin{bmatrix} 4 & 1 \\\\ 2 & 3 \\end{bmatrix}$. Compute the determinant of $A^3$.",
    natAnswer: 1000, natRangeMin: 1000, natRangeMax: 1000, natPrecision: 0,
    explanation: "$\\det(A) = 12 - 2 = 10$. Thus $\\det(A^3) = (\\det A)^3 = 1000$.",
    steps: ["$\\det(A) = (4)(3) - (1)(2) = 10$.", "$\\det(A^3) = 10^3 = 1000$."],
  },
  {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "SVD", type: "NAT", marks: 2,
    statement: "If the eigenvalues of $A^T A$ are $25, 9,$ and $0$, what is the **Frobenius norm** $\\|A\\|_F$ of matrix $A$? *(Round off to 2 decimal places.)*",
    natAnswer: 5.83, natRangeMin: 5.8, natRangeMax: 5.86, natPrecision: 2,
    explanation: "$\\|A\\|_F = \\sqrt{\\sum \\sigma_i^2} = \\sqrt{25 + 9 + 0} = \\sqrt{34} \\approx 5.83$.",
    steps: ["Squared singular values are eigenvalues of $A^T A$.", "$\\|A\\|_F = \\sqrt{34} \\approx 5.831$."],
  },
  {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Projections", type: "MCQ", marks: 2,
    statement: "The orthogonal projection matrix $P = \\dfrac{u u^T}{u^T u}$ onto a nonzero vector $u \\in \\mathbb{R}^n$ satisfies:",
    options: ["$P^2 = I$", "$P^2 = P$ and $P^T = P$", "$\\det(P) = 1$ for all $n \\ge 2$", "$\\operatorname{trace}(P) = n$"],
    correctOptions: ["B"],
    explanation: "Every orthogonal projection matrix is both symmetric ($P^T = P$) and idempotent ($P^2 = P$), with trace $= 1$.",
    steps: ["Check $P^2 = \\frac{u(u^Tu)u^T}{(u^Tu)^2} = P$.", "Clearly $(uu^T)^T = uu^T$, so $P^T = P$."],
  },
  {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "Positive Definite", type: "MSQ", marks: 2,
    statement: "Which of the following conditions is/are equivalent to a real symmetric matrix $A \\in \\mathbb{R}^{n \\times n}$ being **positive definite**?",
    options: [
      "$x^T A x > 0$ for all nonzero $x \\in \\mathbb{R}^n$.",
      "All eigenvalues of $A$ are strictly positive.",
      "All leading principal minors of $A$ are strictly positive.",
      "All diagonal entries of $A$ are strictly positive (sufficient condition).",
    ],
    correctOptions: ["A", "B", "C"],
    explanation: "Positive diagonal entries are *necessary* but NOT *sufficient* (e.g., $\\begin{bmatrix}1&2\\\\2&1\\end{bmatrix}$ has positive diagonal entries yet eigenvalue $-1$).",
    steps: ["(A), (B), (C) are standard equivalent definitions/tests (Sylvester's criterion)."],
  },
  {
    subjectId: "da-la", subjectName: "Linear Algebra", subjectCode: "LA",
    topicName: "PCA", type: "NAT", marks: 2,
    statement: "The covariance matrix of centered 2D data has eigenvalues $\\lambda_1 = 8$ and $\\lambda_2 = 2$. What percentage of total variance is explained by the first principal component?",
    natAnswer: 80, natRangeMin: 80, natRangeMax: 80, natPrecision: 0,
    explanation: "$\\frac{\\lambda_1}{\\lambda_1 + \\lambda_2} \\times 100 = \\frac{8}{10} \\times 100 = 80\\%$.",
    steps: ["Total variance $= 8 + 2 = 10$.", "PC1 share $= 8/10 = 80\\%$."],
  },
  // Q46-Q48 Calculus & Optimization
  {
    subjectId: "da-co", subjectName: "Calculus and Optimization", subjectCode: "CO",
    topicName: "Gradient Descent", type: "NAT", marks: 2,
    statement: "Apply one step of gradient descent to $f(x) = (x - 4)^2$ starting at $x_0 = 1$ with learning rate $\\eta = 0.25$. What is $x_1$?",
    natAnswer: 2.5, natRangeMin: 2.49, natRangeMax: 2.51, natPrecision: 2,
    explanation: "$f'(x_0) = 2(1-4) = -6$. $x_1 = 1 - 0.25(-6) = 1 + 1.5 = 2.5$.",
    steps: ["$f'(x) = 2(x-4)$, so $f'(1) = -6$.", "$x_1 = x_0 - \\eta f'(x_0) = 1 + 1.5 = 2.5$."],
  },
  {
    subjectId: "da-co", subjectName: "Calculus and Optimization", subjectCode: "CO",
    topicName: "Multivariable Optimization", type: "MCQ", marks: 2,
    statement: "For $f(x, y) = x^2 - y^2$, the critical point $(0, 0)$ is a:",
    options: ["Local minimum", "Local maximum", "Saddle point", "Global minimum"],
    correctOptions: ["C"],
    explanation: "The Hessian $H = \\operatorname{diag}(2, -2)$ has determinant $-4 < 0$, so $(0,0)$ is a saddle point.",
    steps: ["$H$ is indefinite (eigenvalues $+2$ and $-2$).", "Hence $(0,0)$ is a saddle point."],
  },
  {
    subjectId: "da-co", subjectName: "Calculus and Optimization", subjectCode: "CO",
    topicName: "Chain Rule", type: "NAT", marks: 2,
    statement: "Let $g(x, y) = e^{xy} + x^2 y$. Compute $\\dfrac{\\partial g}{\\partial x}$ evaluated at $(0, 3)$.",
    natAnswer: 3, natRangeMin: 3, natRangeMax: 3, natPrecision: 0,
    explanation: "$\\frac{\\partial g}{\\partial x} = y e^{xy} + 2xy$. At $(0,3)$: $3e^0 + 0 = 3$.",
    steps: ["Differentiate treating $y$ as constant.", "Substitute $x=0, y=3$: $3(1) + 0 = 3$."],
  },
  // Q49-Q53 PDSA
  {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Recurrence Relations", type: "MCQ", marks: 2,
    statement: "The solution to the recurrence $T(n) = 2T(n/2) + n^2$ with $T(1) = 1$ is:",
    options: ["$\\Theta(n \\log n)$", "$\\Theta(n^2)$", "$\\Theta(n^2 \\log n)$", "$\\Theta(n^3)$"],
    correctOptions: ["B"],
    explanation: "By Master Theorem, $a=2, b=2, n^{\\log_2 2}=n$. Since $f(n)=n^2 = \\Omega(n^{1+\\epsilon})$, $T(n) = \\Theta(n^2)$.",
    steps: ["Case 3 of Master Theorem applies.", "Regularity holds since $2(n/2)^2 = n^2/2 \\le c n^2$."],
  },
  {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Dijkstra", type: "MCQ", marks: 2,
    statement: "Using a binary min-heap, the time complexity of Dijkstra's single-source shortest path algorithm on a graph with $V$ vertices and $E$ edges (non-negative weights) is:",
    options: ["$O(V + E)$", "$O((V + E)\\log V)$", "$O(V^2 E)$", "$O(E \\log E)$ only when $E < V$"],
    correctOptions: ["B"],
    explanation: "Each vertex extraction and edge relaxation takes $O(\\log V)$ time.",
    steps: ["$V$ extract-min ops + $E$ decrease-key ops $= O((V+E)\\log V)$."],
  },
  {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Hashing", type: "NAT", marks: 2,
    statement: "A hash table uses linear probing with size $m = 10$ and $h(k) = k \\bmod 10$. Keys $12, 22, 32, 42$ are inserted in that order. At which slot index ($0$ to $9$) is key $42$ placed?",
    natAnswer: 5, natRangeMin: 5, natRangeMax: 5, natPrecision: 0,
    explanation: "$12 \\to 2$, $22 \\to 3$, $32 \\to 4$, $42 \\to 5$.",
    steps: ["All hash to index $2$.", "Linear probing places them sequentially at $2, 3, 4, 5$."],
  },
  {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "Dynamic Programming", type: "NAT", marks: 2,
    statement: "What is the length of the Longest Common Subsequence (LCS) of strings `ABCDGH` and `AEDFHR`?",
    natAnswer: 3, natRangeMin: 3, natRangeMax: 3, natPrecision: 0,
    explanation: "The LCS is `ADH` of length $3$.",
    steps: ["Matching ordered characters: `A`, `D`, `H`.", "Length $= 3$."],
  },
  {
    subjectId: "da-pdsa", subjectName: "Programming, Data Structures and Algorithms", subjectCode: "PDSA",
    topicName: "MST", type: "NAT", marks: 2,
    statement: "A connected weighted graph has $7$ vertices. Every Minimum Spanning Tree (MST) of this graph contains exactly how many edges?",
    natAnswer: 6, natRangeMin: 6, natRangeMax: 6, natPrecision: 0,
    explanation: "Any spanning tree on $V$ vertices has $V - 1 = 6$ edges.",
    steps: ["$|E_{MST}| = |V| - 1 = 7 - 1 = 6$."],
  },
  // Q54-Q57 DBMS
  {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "Functional Dependencies", type: "MSQ", marks: 2,
    statement: "Given relation $R(A, B, C, D)$ with functional dependencies $F = \\{A \\to B,\\ B \\to C,\\ C \\to D\\}$, which of the following statements is/are **TRUE**?",
    options: [
      "$A$ is the only candidate key of $R$.",
      "The closure $B^+ = \\{B, C, D\\}$.",
      "$R$ is already in 3NF.",
      "Decomposition into $R_1(A,B), R_2(B,C), R_3(C,D)$ is lossless and dependency-preserving.",
    ],
    correctOptions: ["A", "B", "D"],
    explanation: "$B \\to C$ is a transitive dependency on candidate key $A$, so $R$ is NOT in 3NF.",
    steps: ["$A^+ = \\{A,B,C,D\\}$ so $A$ is the sole candidate key.", "$B^+ = \\{B,C,D\\}$.", "Splitting at $B$ and $C$ preserves both dependencies and losslessness."],
  },
  {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "B+ Trees", type: "MCQ", marks: 2,
    statement: "Why are B+ trees preferred over standard B-trees for database range queries?",
    options: [
      "B+ trees never require splitting.",
      "All leaf nodes in a B+ tree are linked sequentially and hold all data pointers.",
      "B+ trees store data only at the root node.",
      "B+ trees have height $O(n)$.",
    ],
    correctOptions: ["B"],
    explanation: "Sequential leaf linkage enables fast sequential range scans after finding the starting key.",
    steps: ["Internal nodes store only routing keys, maximizing fanout.", "Linked leaves support efficient range scans."],
  },
  {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "Relational Algebra", type: "NAT", marks: 2,
    statement: "Relation $R$ has $12$ tuples and relation $S$ has $5$ tuples. What is the cardinality of the Cartesian product $R \\times S$?",
    natAnswer: 60, natRangeMin: 60, natRangeMax: 60, natPrecision: 0,
    explanation: "$|R \\times S| = |R| \\cdot |S| = 12 \\times 5 = 60$.",
    steps: ["Each tuple in $R$ pairs with every tuple in $S$: $12 \\times 5 = 60$."],
  },
  {
    subjectId: "da-dbms", subjectName: "Database Management and Warehousing", subjectCode: "DBMS",
    topicName: "Indexing", type: "MCQ", marks: 2,
    statement: "In a database table ordered on a **non-key** attribute, a single index entry per distinct attribute value is known as a:",
    options: ["Primary index", "Clustering index", "Secondary dense index", "Bitmap hash"],
    correctOptions: ["B"],
    explanation: "An index on an ordering non-key field is a clustering index.",
    steps: ["Primary = ordered + key.", "Clustering = ordered + non-key.", "Secondary = non-ordering field."],
  },
  // Q58-Q62 Machine Learning
  {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Decision Trees", type: "NAT", marks: 2,
    statement: "A binary classification dataset node has $8$ positive and $8$ negative examples. After splitting on feature $F$, the left child has $(6+, 2-)$ and the right child has $(2+, 6-)$. Compute the **Gini gain** (reduction in Gini impurity) *(round off to 3 decimal places)*.",
    natAnswer: 0.125, natRangeMin: 0.12, natRangeMax: 0.13, natPrecision: 3,
    explanation: "Parent Gini $= 1 - (0.5^2+0.5^2) = 0.50$. Each child Gini $= 1 - (0.75^2+0.25^2) = 0.375$. Gain $= 0.50 - 0.375 = 0.125$.",
    steps: ["Parent Gini $= 0.5$.", "Child Gini $= 1 - (9/16 + 1/16) = 6/16 = 0.375$.", "Weighted child Gini $= 0.375$. Gain $= 0.125$."],
  },
  {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "SVM", type: "NAT", marks: 2,
    statement: "For a linear hard-margin SVM with weight vector $w = [3, 4]^T$ and bias $b = -1$, what is the total margin width $\\dfrac{2}{\\|w\\|_2}$?",
    natAnswer: 0.4, natRangeMin: 0.39, natRangeMax: 0.41, natPrecision: 2,
    explanation: "$\\|w\\|_2 = \\sqrt{3^2+4^2} = 5$. Margin width $= 2/5 = 0.40$.",
    steps: ["Compute $\\|w\\|_2 = 5$.", "Distance between $w^Tx+b=+1$ and $w^Tx+b=-1$ is $2/\\|w\\|_2 = 0.40$."],
  },
  {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "K-Means", type: "MCQ", marks: 2,
    statement: "During the execution of Lloyd's K-means clustering algorithm, the within-cluster sum of squared errors (inertia) objective function:",
    options: ["Always increases on every iteration", "Monotonically decreases (or stays constant) and converges to a local minimum", "Always finds the global optimum", "Is independent of initialization"],
    correctOptions: ["B"],
    explanation: "Both the assignment step and centroid update step never increase the sum of squared distances.",
    steps: ["Alternating minimization guarantees monotonic non-increase, converging to a local optimum."],
  },
  {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Logistic Regression", type: "MCQ", marks: 2,
    statement: "The binary cross-entropy loss function used to train logistic regression is:",
    options: ["Non-convex with many local minima", "Strictly convex in the weight vector $w$", "Identical to hinge loss", "Undefined for probabilities in $(0,1)$"],
    correctOptions: ["B"],
    explanation: "The negative log-likelihood for logistic regression is convex, ensuring gradient descent converges to the global optimum.",
    steps: ["Hessian is $X^T D X$ with $D_{ii} = p_i(1-p_i) > 0$, hence positive semidefinite."],
  },
  {
    subjectId: "da-ml", subjectName: "Machine Learning", subjectCode: "ML",
    topicName: "Neural Networks", type: "NAT", marks: 2,
    statement: "A fully connected layer has $100$ input neurons and $32$ output neurons (including one bias term per output neuron). What is the total number of trainable parameters in this layer?",
    natAnswer: 3232, natRangeMin: 3232, natRangeMax: 3232, natPrecision: 0,
    explanation: "Weights $= 100 \\times 32 = 3200$; biases $= 32$. Total $= 3232$.",
    steps: ["$(100 + 1) \\times 32 = 101 \\times 32 = 3232$."],
  },
  // Q63-Q65 Artificial Intelligence
  {
    subjectId: "da-ai", subjectName: "Artificial Intelligence", subjectCode: "AI",
    topicName: "A* Search", type: "NAT", marks: 2,
    statement: "Consider the weighted undirected graph below with heuristic values $h(n)$ shown next to each node. Start node is `S` and goal node is `G`. What is the **optimal path cost** $f^*(G)$ found by A* search from `S` to `G`?",
    natAnswer: 5, natRangeMin: 5, natRangeMax: 5, natPrecision: 0,
    explanation: "Path `S -> A -> B -> G` has minimum total cost $2 + 1 + 2 = 5$, beating `S -> B -> G` ($6$) and `S -> A -> G` ($8$).",
    steps: ["Check all simple paths from `S` to `G`:", "`S -> A -> G`: $2 + 6 = 8$.", "`S -> B -> G`: $4 + 2 = 6$.", "`S -> A -> B -> G`: $2 + 1 + 2 = 5$ (optimal)."],
    svg: { markup: SVG_SEARCH_GRAPH, caption: "Weighted search graph with heuristic estimates h(n).", alt: "A star search weighted graph" },
  },
  {
    subjectId: "da-ai", subjectName: "Artificial Intelligence", subjectCode: "AI",
    topicName: "Adversarial Search", type: "MCQ", marks: 2,
    statement: "In Alpha-Beta pruning applied to a Minimax game tree, pruning a subtree can **never**:",
    options: [
      "Reduce the number of evaluated leaf nodes",
      "Change the optimal minimax value at the root node",
      "Depend on the ordering of child nodes",
      "Achieve $O(b^{d/2})$ complexity with ideal ordering",
    ],
    correctOptions: ["B"],
    explanation: "Alpha-Beta pruning returns the exact same minimax decision and root value as full Minimax.",
    steps: ["It only skips branches that cannot influence the final decision."],
  },
  {
    subjectId: "da-ai", subjectName: "Artificial Intelligence", subjectCode: "AI",
    topicName: "Bayesian Networks", type: "NAT", marks: 2,
    statement: "A Boolean Bayesian network is a simple chain $A \\to B \\to C \\to D$ (each node has 2 states). How many independent conditional probability parameters are needed to specify the full joint distribution completely?",
    natAnswer: 7, natRangeMin: 7, natRangeMax: 7, natPrecision: 0,
    explanation: "$P(A)$ needs $1$ parameter; each of $P(B|A)$, $P(C|B)$, $P(D|C)$ needs $2$ parameters. Total $= 1 + 2 + 2 + 2 = 7$.",
    steps: ["Root $A$: $2^0 = 1$ param.", "Each child with 1 parent: $2^1 = 2$ params.", "Sum $= 1 + 2 + 2 + 2 = 7$ (vs $15$ for full joint table)."],
  },
];

export function buildDaFullLengthQuestions(idPrefix: string): StoredQuestion[] {
  const ga = buildGeneralAptitudeQuestions("DA", idPrefix);
  const tech1 = DA_ONE_MARK.map((spec, i) => materialize(idPrefix, 11 + i, spec));
  const tech2 = DA_TWO_MARK.map((spec, i) => materialize(idPrefix, 36 + i, spec));
  return [...ga, ...tech1, ...tech2];
}
