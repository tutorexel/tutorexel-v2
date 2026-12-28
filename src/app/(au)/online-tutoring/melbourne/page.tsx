import type { Metadata } from "next";
import { buildMetadata } from "@/utils/seo";
import page from "@/data/page-v2/melbourne";
import "./melbourne.css";
import PageV2 from "@/components/page-v2/PageV2";

export const metadata: Metadata = buildMetadata({
  title: "Online Tutoring in Melbourne | Maths, English & Science | TutorExel",
  description: "Live online tutoring for Melbourne students in Years 2 to 10. Maths, English and science aligned to the Victorian Curriculum, plus NAPLAN, Selective Test, Scholarship Tests and ICAS prep. Book a free assessment.",
  path: "/online-tutoring/melbourne",
  region: "au",
});

/** Redesigned page (test). The previous version is in the git history of this file. */
export default function AuMelbourneCityPage() {
  return <PageV2 data={page} />;
}
