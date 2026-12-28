import { notFound } from "next/navigation";
import SubjectDetailView from "@/components/subjects/SubjectDetailView";
import { getSubjectDetailData } from "@/data/subject-detail-props";
import { subjectsData } from "@/data/subjectsData";
import { getAllSubjectParams } from "@/data/years";
import year5Maths from "@/data/page-v2/year-5-maths";
import PageV2, { type PageV2Data } from "@/components/page-v2/PageV2";

/** Subject pages on the redesigned layout (test). Remove a line to go back to the standard page. */
const REDESIGNED: Record<string, PageV2Data> = { "year-5/maths": year5Maths };

export function generateStaticParams() {
  return getAllSubjectParams("au");
}

type Props = {
  params: Promise<{ yearId: string; subjectId: string }>;
};

export default async function SubjectDetailPage({ params }: Props) {
  const { yearId, subjectId } = await params;
  const yearData = (subjectsData as Record<string, Record<string, unknown>>)[yearId];
  if (!yearData || !yearData[subjectId]) {
    notFound();
  }
  const redesigned = REDESIGNED[`${yearId}/${subjectId}`];
  if (redesigned) return <PageV2 data={redesigned} />;
  return <SubjectDetailView region="au" {...getSubjectDetailData("au", yearId, subjectId)} />;
}

