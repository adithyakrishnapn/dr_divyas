import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createBlogAuthor, getBlogAuthors } from "@/lib/blog";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json(await getBlogAuthors());
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const author = await createBlogAuthor({
      name: String(body.name ?? ""),
      credentials: String(body.credentials ?? ""),
      role: String(body.role ?? ""),
      registrationNumber: String(body.registrationNumber ?? ""),
      registrationAuthority: String(body.registrationAuthority ?? ""),
    });

    return NextResponse.json(author, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create blog author.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
