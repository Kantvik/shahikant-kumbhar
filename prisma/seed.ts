import { PrismaClient, PaperCode, QuestionType } from "@prisma/client";
import { hashPassword } from "../src/lib/auth";
import { ALL_SUBJECTS } from "../src/lib/seed-subjects";
import { buildDaFullLengthQuestions } from "../src/lib/seed-da";
import { buildEcFullLengthQuestions } from "../src/lib/seed-ec";

const prisma = new PrismaClient();

async function seedPaperQuestions(
  paperId: string,
  paperCode: PaperCode,
  mockCode: string,
  title: string,
  examYear: number,
  questions: ReturnType<typeof buildDaFullLengthQuestions>
) {
  const subjects = await prisma.subject.findMany({ where: { paperId } });
  const subjectByCode = new Map(subjects.map((s) => [s.code, s]));

  const mock = await prisma.mockTest.upsert({
    where: { code: mockCode },
    update: { title, examYear, isPublished: true },
    create: {
      paperId,
      title,
      code: mockCode,
      examYear,
      description: `Official-pattern full-length ${paperCode} mock examination (${examYear}).`,
      durationMinutes: 180,
      totalQuestions: 65,
      totalMarks: 100,
      gaQuestions: 10,
      gaMarks: 15,
      techQuestions: 55,
      techMarks: 85,
      isPublished: true,
      settings: {
        create: {},
      },
    },
  });

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const subject = subjectByCode.get(q.subjectCode);
    if (!subject) continue;

    const topic = await prisma.topic.upsert({
      where: { subjectId_name: { subjectId: subject.id, name: q.topicName } },
      update: {},
      create: { subjectId: subject.id, name: q.topicName },
    });

    const createdQ = await prisma.question.create({
      data: {
        paperId,
        subjectId: subject.id,
        topicId: topic.id,
        questionType: q.questionType as QuestionType,
        marks: q.marks,
        negativeMarks: q.negativeMarks,
        partialMarking: q.partialMarking,
        statement: q.statement,
        correctOptionIds: q.correctOptions,
        natAnswer: q.natAnswer ?? undefined,
        natRangeMin: q.natRangeMin ?? undefined,
        natRangeMax: q.natRangeMax ?? undefined,
        natTolerance: q.natTolerance ?? undefined,
        natPrecision: q.natPrecision,
        explanation: q.explanation,
        solutionSteps: q.solutionSteps,
        difficulty: q.difficulty,
        options: {
          create: q.options.map((o) => ({
            label: o.label,
            content: o.content,
            isCorrect: q.correctOptions.includes(o.label),
            displayOrder: o.displayOrder,
          })),
        },
        images: {
          create: q.images.map((im) => ({
            url: im.url ?? undefined,
            svgMarkup: im.svgMarkup ?? undefined,
            caption: im.caption ?? undefined,
            altText: im.altText,
          })),
        },
      },
    });

    await prisma.testQuestion.upsert({
      where: { testId_questionNumber: { testId: mock.id, questionNumber: i + 1 } },
      update: { questionId: createdQ.id },
      create: {
        testId: mock.id,
        questionId: createdQ.id,
        questionNumber: i + 1,
        sectionName: i < 10 ? "General Aptitude" : "Technical Section",
      },
    });
  }
}

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@gatecbt.local").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "ChangeMe@GATE2026";

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "GATE CBT Administrator",
      passwordHash: hashPassword(adminPassword),
      role: "ADMIN",
    },
  });

  const daPaper = await prisma.gatePaper.upsert({
    where: { code: PaperCode.DA },
    update: {},
    create: {
      code: PaperCode.DA,
      name: "Data Science and Artificial Intelligence",
      shortName: "GATE DA",
      description: "Full-length mock examinations for GATE Data Science & Artificial Intelligence.",
    },
  });

  const ecPaper = await prisma.gatePaper.upsert({
    where: { code: PaperCode.EC },
    update: {},
    create: {
      code: PaperCode.EC,
      name: "Electronics and Communication Engineering",
      shortName: "GATE EC",
      description: "Full-length mock examinations for GATE Electronics & Communication Engineering.",
    },
  });

  for (const s of ALL_SUBJECTS) {
    const paperId = s.paperCode === "DA" ? daPaper.id : ecPaper.id;
    await prisma.subject.upsert({
      where: { paperId_code: { paperId, code: s.code } },
      update: { name: s.name, isGA: s.isGA, displayOrder: s.displayOrder },
      create: {
        paperId,
        code: s.code,
        name: s.name,
        isGA: s.isGA,
        displayOrder: s.displayOrder,
      },
    });
  }

  await seedPaperQuestions(
    daPaper.id,
    PaperCode.DA,
    "DA-2026-FL-01",
    "GATE DA 2026 — Full-Length Mock Examination 01",
    2026,
    buildDaFullLengthQuestions("seed-da-1")
  );
  await seedPaperQuestions(
    ecPaper.id,
    PaperCode.EC,
    "EC-2026-FL-01",
    "GATE EC 2026 — Full-Length Mock Examination 01",
    2026,
    buildEcFullLengthQuestions("seed-ec-1")
  );

  console.log("Seeded GATE DA and GATE EC PostgreSQL database successfully.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
