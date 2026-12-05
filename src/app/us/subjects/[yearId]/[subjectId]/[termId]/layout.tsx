import type { Metadata } from "next";
import { NOINDEX_ROBOTS } from "@/utils/seo";

// Practice-test pages hold sample questions only and are not meant for search results.
export const metadata: Metadata = {
  title: "Practice Test | TutorExel",
  robots: NOINDEX_ROBOTS,
  alternates: { canonical: null, languages: {} },
};

export default function PracticeTestLayout({ children }: { children: React.ReactNode }) {
  return children;
}
