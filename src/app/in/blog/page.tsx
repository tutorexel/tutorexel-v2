import { buildMetadata } from "@/utils/seo";
import { getPostsByRegion } from "@/lib/blog-data";
import BlogListView from "@/components/blog/BlogListView";
import JsonLd from "@/components/seo/JsonLd";
import { createBlogSchema } from "@/utils/schema";

export const revalidate = 60;

export const metadata = buildMetadata({
  path: "/blog",
  region: "in",
});

export default async function InBlogPage() {
  const posts = await getPostsByRegion("in");
  return (
    <>
      <JsonLd data={createBlogSchema(posts, "in")} />
      <BlogListView posts={posts} region="in" />
    </>
  );
}
