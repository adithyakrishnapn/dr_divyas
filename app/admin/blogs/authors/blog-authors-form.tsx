"use client";

import Link from "next/link";
import { useState } from "react";
import type { BlogAuthor } from "@/lib/blog";

type AuthorFields = Omit<BlogAuthor, "id">;

const emptyAuthor: AuthorFields = {
  name: "",
  credentials: "",
  role: "",
  registrationNumber: "",
  registrationAuthority: "",
};

export function BlogAuthorsForm({ authors }: { authors: BlogAuthor[] }) {
  const [values, setValues] = useState<AuthorFields>(emptyAuthor);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/blog-authors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = (await response.json()) as BlogAuthor | { error?: string };

      if (!response.ok) {
        throw new Error("error" in payload ? payload.error : "Unable to create blog author.");
      }

      setError(false);
      setMessage("Profile created. Refresh the page to use it in the blog editor.");
      setValues(emptyAuthor);
    } catch (submitError) {
      setError(true);
      setMessage(submitError instanceof Error ? submitError.message : "Unable to create blog author.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page-shell py-10">
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-amber-900">Blog Authors & Reviewers</h1>
            <p className="mt-2 text-sm text-slate-600">
              Create profiles for content authors and medical reviewers. Select each role independently in the blog editor.
            </p>
          </div>
          <Link
            href="/admin/blogs"
            className="rounded-lg border border-amber-200 px-4 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-50"
          >
            Manage Blogs
          </Link>
        </div>

        <section className="rounded-2xl bg-white p-8 shadow-xl">
          <h2 className="text-xl font-bold text-amber-900">Create a profile</h2>
          <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-amber-900">
              Name
              <input
                required
                value={values.name}
                onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
                className="mt-1 w-full rounded-lg border border-amber-200 px-3 py-2 font-normal"
              />
            </label>
            <label className="text-sm font-semibold text-amber-900">
              Credentials
              <input
                value={values.credentials}
                onChange={(event) => setValues((current) => ({ ...current, credentials: event.target.value }))}
                placeholder="MD (DVL)"
                className="mt-1 w-full rounded-lg border border-amber-200 px-3 py-2 font-normal"
              />
            </label>
            <label className="text-sm font-semibold text-amber-900">
              Professional role
              <input
                required
                value={values.role}
                onChange={(event) => setValues((current) => ({ ...current, role: event.target.value }))}
                placeholder="Dermatologist"
                className="mt-1 w-full rounded-lg border border-amber-200 px-3 py-2 font-normal"
              />
            </label>
            <label className="text-sm font-semibold text-amber-900">
              Registration number
              <input
                value={values.registrationNumber}
                onChange={(event) => setValues((current) => ({ ...current, registrationNumber: event.target.value }))}
                className="mt-1 w-full rounded-lg border border-amber-200 px-3 py-2 font-normal"
              />
            </label>
            <label className="text-sm font-semibold text-amber-900">
              Registration authority
              <input
                value={values.registrationAuthority}
                onChange={(event) => setValues((current) => ({ ...current, registrationAuthority: event.target.value }))}
                placeholder="Tamil Nadu Medical Council"
                className="mt-1 w-full rounded-lg border border-amber-200 px-3 py-2 font-normal"
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-gradient-warm px-4 py-3 font-semibold text-white disabled:opacity-60 sm:col-span-2"
            >
              {saving ? "Creating..." : "Create Profile"}
            </button>
          </form>
          {message ? <p role="status" className={`mt-4 text-sm ${error ? "text-rose-700" : "text-emerald-700"}`}>{message}</p> : null}
        </section>

        <section className="rounded-2xl bg-white p-8 shadow-xl">
          <h2 className="text-xl font-bold text-amber-900">Available author and reviewer profiles</h2>
          <ul className="mt-4 divide-y divide-slate-100">
            {authors.map((author) => (
              <li key={author.id} className="py-4">
                <p className="font-semibold text-slate-900">
                  {author.name}{author.credentials ? ` — ${author.credentials}` : ""}
                </p>
                <p className="text-sm text-slate-600">
                  {author.role}
                  {author.registrationNumber ? ` · Registration No: ${author.registrationNumber}` : ""}
                  {author.registrationAuthority ? ` (${author.registrationAuthority})` : ""}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
