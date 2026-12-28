import type { Metadata } from "next";
import { buildMetadata } from "@/utils/seo";
import page from "@/data/page-v2/online-tutoring";
import "./online-tutoring.css";
import PageV2 from "@/components/page-v2/PageV2";

export const metadata: Metadata = buildMetadata({
  title: "Online Tutoring in Australia by City | TutorExel",
  description: "Live online maths, English and science tutoring for Years 2 to 10 in Sydney, Melbourne, Brisbane, Perth, Adelaide, Gold Coast and Canberra. Book a free assessment.",
  path: "/online-tutoring",
  region: "au",
});

/** Redesigned page (test). The previous version is in the git history of this file. */
export default function OnlineTutoringCitiesPage() {
  return <PageV2 data={page} />;
}
