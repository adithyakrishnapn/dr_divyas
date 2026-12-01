import type { Metadata } from "next";
import { requireAdminSession } from "@/lib/auth";
import { getBlogAuthors } from "@/lib/blog";
import { buildMetadata } from "@/lib/seo";
import { BlogAuthorsForm } from "./blog-authors-form";

export const metadata: Metadata = buildMetadata({
  title: "Blog Authors & Reviewers",
  description: "Create profiles for authors and reviewers available in the clinic blog editor.",
  path: "/admin/blogs/authors",
});

export default async function BlogAuthorsPage() {
  await requireAdminSession();
  const authors = await getBlogAuthors();
  return <BlogAuthorsForm authors={authors} />;
}
