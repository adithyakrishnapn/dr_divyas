import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getBlogAuthors,
  getBlogReferences,
  getDefaultBlogAuthor,
  getDefaultBlogReviewer,
  getPostBySlug,
  type BlogAuthor,
} from "@/lib/blog";
import { buildMetadata } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { BlogDetailClient } from "./blog-detail-client";

export const dynamic = "force-dynamic";

type BlogDetailPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: BlogDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    return buildMetadata({
      title: "Blog Not Found",
      description: "The requested blog article was not found.",
      path: `/blog/${slug}`,
    });
  }

  return buildMetadata({
    title: post.metaTitle,
    description: post.metaDescription,
    path: `/blog/${post.slug}`,
    keywords: post.keywords,
    image: post.image,
    // Pass the custom canonical when explicitly set; otherwise buildMetadata
    // auto-generates a self-referencing canonical from the path above.
    canonicalUrl: post.canonicalUrl || undefined,
  });
}


function buildBlogSchema(
  post: NonNullable<Awaited<ReturnType<typeof getPostBySlug>>>,
  author: BlogAuthor,
  reviewer: BlogAuthor,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    image: post.image,
    datePublished: post.date,
    dateModified: post.reviewedAt ?? post.date,
    author:
      author.id === getDefaultBlogAuthor().id
        ? { "@type": "Organization", name: author.name }
        : {
            "@type": "Person",
            name: author.name,
            jobTitle: author.role,
            honorificSuffix: author.credentials || undefined,
          },
    reviewedBy: {
      "@type": "Person",
      name: reviewer.name,
      jobTitle: reviewer.role,
      honorificSuffix: reviewer.credentials || undefined,
    },
    publisher: {
      "@type": "MedicalClinic",
      "@id": `${siteConfig.url}/#clinic`,
      name: siteConfig.name,
      url: `${siteConfig.url}/`,
    },
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": post.canonicalUrl ?? `${siteConfig.url}/blog/${post.slug}`,
    },
  };
}

export default async function BlogDetailPage({ params }: BlogDetailPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const authors = await getBlogAuthors();
  const author = authors.find((item) => item.id === post.authorId) ?? getDefaultBlogAuthor();
  const reviewer = authors.find((item) => item.id === post.reviewerId) ?? getDefaultBlogReviewer();

  return (
    <>
      <BlogDetailClient post={post} author={author} reviewer={reviewer} references={getBlogReferences(post)} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildBlogSchema(post, author, reviewer)) }}
      />
    </>
  );
}
