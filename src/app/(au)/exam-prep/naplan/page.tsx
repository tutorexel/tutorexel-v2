import type { Metadata } from "next";
import { buildMetadata } from "@/utils/seo";
import page from "@/data/page-v2/naplan";
import "./naplan.css";
import PageV2 from "@/components/page-v2/PageV2";

export const metadata: Metadata = buildMetadata({
  title: "NAPLAN Preparation Online Australia | Years 3, 5, 7, 9 | TutorExel",
  description: "Online NAPLAN preparation for Years 3, 5, 7 and 9. Live maths and English lessons, practice tests and parent reports. Book a free assessment today.",
  path: "/exam-prep/naplan",
  region: "au",
});

/** Redesigned page (test). The previous version is in the git history of this file. */
export default function NaplanPreparationPage() {
  return <PageV2 data={page} />;
}
