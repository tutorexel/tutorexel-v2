import PageV2Client from "./PageV2Client";
import "./page-v2.css";

export type PageV2Data = {
  /** Full page body. Our own static content (no user input), rendered on the server so search engines read all of it. */
  html: string;
  jsonLd: Record<string, unknown>[];
};

/** Redesigned page layout, on test for a few Australian pages. Content lives in src/data/page-v2. */
export default function PageV2({ data }: { data: PageV2Data }) {
  return (
    <>
      {data.jsonLd.map((d, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d) }} />
      ))}
      <div className="v2-page" dangerouslySetInnerHTML={{ __html: data.html }} />
      <PageV2Client />
    </>
  );
}
