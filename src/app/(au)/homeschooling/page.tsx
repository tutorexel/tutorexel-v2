import { buildMetadata } from "@/utils/seo";
import page from "@/data/page-v2/homeschooling";
import "@/app/(au)/exam-prep/naplan/naplan.css";
import PageV2 from "@/components/page-v2/PageV2";

export const metadata = buildMetadata({
  path: "/homeschooling",
  region: "au",
});

/** Redesigned page (test). The previous version rendered HomeschoolingView with HOMESCHOOLING_AU_COPY. */
export default function AuHomeschoolingPage() {
  return <PageV2 data={page} />;
}
