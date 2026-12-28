import type { Metadata } from "next";
import { buildMetadata } from "@/utils/seo";
import { notFound } from "next/navigation";
import AuYearLandingView from "@/components/subjects/AuYearLandingView";
import { AU_YEAR_PAGES_DATA } from "@/data/au-year-pages";
import year8 from "@/data/page-v2/year-8";
import PageV2, { type PageV2Data } from "@/components/page-v2/PageV2";

/** Year pages on the redesigned layout (test). Remove a line to go back to the standard page. */
const REDESIGNED: Record<string, PageV2Data> = { "year-8": year8 };

export function generateStaticParams() {
  return [2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => ({
    yearId: `year-${num}`,
  }));
}

type Props = {
  params: Promise<{ yearId: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { yearId } = await params;
  const yearData = AU_YEAR_PAGES_DATA[yearId];

  if (!yearData) {
    return {};
  }

  return buildMetadata({
    title: yearData.meta.title,
    description: yearData.meta.description,
    path: `/subjects/${yearId}`,
    region: "au",
  });
}

export default async function AuYearLandingPage({ params }: Props) {
  const { yearId } = await params;
  const yearData = AU_YEAR_PAGES_DATA[yearId];

  if (!yearData) {
    notFound();
  }

  if (REDESIGNED[yearId]) return <PageV2 data={REDESIGNED[yearId]} />;
  return <AuYearLandingView data={yearData} />;
}
