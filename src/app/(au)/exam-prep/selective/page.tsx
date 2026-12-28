import type { Metadata } from "next";
import { buildMetadata } from "@/utils/seo";
import page from "@/data/page-v2/selective";
import "./selective.css";
import PageV2 from "@/components/page-v2/PageV2";

export const metadata: Metadata = buildMetadata({
  title: "Selective School Test Preparation Online | NSW and VIC | TutorExel",
  description: "Online selective high school test preparation for NSW Year 6 and Victorian Year 8. Reading, writing, maths and thinking skills. Book a free assessment today.",
  path: "/exam-prep/selective",
  region: "au",
});

/** Redesigned page (test). The previous version is in the git history of this file. */
export default function SelectivePreparationPage() {
  return <PageV2 data={page} />;
}
