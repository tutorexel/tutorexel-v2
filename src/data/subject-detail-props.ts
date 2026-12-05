import { subjectsData } from "@/data/subjectsData";
import { getSubjectData, type LearningOutcome } from "@/data/years";
import { IN_SUBJECT_PAGES_DATA, type InSubjectPageData } from "@/data/in-subject-pages";
import { getSubjectCopy } from "@/data/copy/au-subject-copy";
import type { SubjectCopyData } from "@/data/copy/subject-copy-types";

type SubjectKey = "maths" | "english" | "science";
const SUBJECTS: SubjectKey[] = ["maths", "english", "science"];

export interface SubjectDetailData {
  /** Curriculum content for the page's year, all three subjects (visitors can switch subject in place). */
  yearData?: Record<string, unknown>;
  /** Learning outcomes for each subject in that year. */
  learningOutcomes?: Partial<Record<SubjectKey, LearningOutcome[]>>;
  /** Detailed page copy for each subject in that year (null where a region has none). */
  subjectCopy?: Partial<Record<SubjectKey, SubjectCopyData | null>>;
  /** India class/subject page content. */
  inSubjectData?: InSubjectPageData;
}

/**
 * Loads only the data one subject page needs, on the server. Passing this to
 * SubjectDetailView as props keeps the full curriculum datasets (every year
 * and subject, and the India pages) out of the browser bundle.
 */
export function getSubjectDetailData(region: string, levelId: string, subjectId: string): SubjectDetailData {
  const levelNum = parseInt(levelId.replace(/^(year|grade|class)-/, ""), 10);
  const subjectKey: SubjectKey =
    subjectId === "math" || subjectId === "maths" ? "maths" : subjectId === "science" ? "science" : "english";

  if (region === "in") {
    return { inSubjectData: IN_SUBJECT_PAGES_DATA[`class-${levelNum}`]?.[subjectKey] };
  }

  const yearKey = `year-${levelNum}`;
  const learningOutcomes: Partial<Record<SubjectKey, LearningOutcome[]>> = {};
  const subjectCopy: Partial<Record<SubjectKey, SubjectCopyData | null>> = {};
  for (const s of SUBJECTS) {
    learningOutcomes[s] = getSubjectData(yearKey, s)?.learningOutcomes ?? [];
    subjectCopy[s] = getSubjectCopy(region, yearKey, s);
  }
  return {
    yearData: (subjectsData as Record<string, Record<string, unknown>>)[yearKey],
    learningOutcomes,
    subjectCopy,
  };
}
