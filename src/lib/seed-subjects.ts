import type { PaperCode } from "./types";

export interface SubjectDef {
  id: string;
  paperCode: PaperCode;
  name: string;
  code: string;
  isGA: boolean;
  displayOrder: number;
}

export const DA_SUBJECTS: SubjectDef[] = [
  { id: "da-ga", paperCode: "DA", name: "General Aptitude", code: "GA", isGA: true, displayOrder: 1 },
  { id: "da-ps", paperCode: "DA", name: "Probability and Statistics", code: "PS", isGA: false, displayOrder: 2 },
  { id: "da-la", paperCode: "DA", name: "Linear Algebra", code: "LA", isGA: false, displayOrder: 3 },
  { id: "da-co", paperCode: "DA", name: "Calculus and Optimization", code: "CO", isGA: false, displayOrder: 4 },
  { id: "da-pdsa", paperCode: "DA", name: "Programming, Data Structures and Algorithms", code: "PDSA", isGA: false, displayOrder: 5 },
  { id: "da-dbms", paperCode: "DA", name: "Database Management and Warehousing", code: "DBMS", isGA: false, displayOrder: 6 },
  { id: "da-ml", paperCode: "DA", name: "Machine Learning", code: "ML", isGA: false, displayOrder: 7 },
  { id: "da-ai", paperCode: "DA", name: "Artificial Intelligence", code: "AI", isGA: false, displayOrder: 8 },
];

export const EC_SUBJECTS: SubjectDef[] = [
  { id: "ec-ga", paperCode: "EC", name: "General Aptitude", code: "GA", isGA: true, displayOrder: 1 },
  { id: "ec-em", paperCode: "EC", name: "Engineering Mathematics", code: "EM", isGA: false, displayOrder: 2 },
  { id: "ec-nt", paperCode: "EC", name: "Networks", code: "NT", isGA: false, displayOrder: 3 },
  { id: "ec-ss", paperCode: "EC", name: "Signals and Systems", code: "SS", isGA: false, displayOrder: 4 },
  { id: "ec-ed", paperCode: "EC", name: "Electronic Devices", code: "ED", isGA: false, displayOrder: 5 },
  { id: "ec-ac", paperCode: "EC", name: "Analog Circuits", code: "AC", isGA: false, displayOrder: 6 },
  { id: "ec-dc", paperCode: "EC", name: "Digital Circuits", code: "DC", isGA: false, displayOrder: 7 },
  { id: "ec-cs", paperCode: "EC", name: "Control Systems", code: "CS", isGA: false, displayOrder: 8 },
  { id: "ec-cm", paperCode: "EC", name: "Communications", code: "CM", isGA: false, displayOrder: 9 },
  { id: "ec-ew", paperCode: "EC", name: "Electromagnetics", code: "EW", isGA: false, displayOrder: 10 },
];

export const ALL_SUBJECTS = [...DA_SUBJECTS, ...EC_SUBJECTS];
