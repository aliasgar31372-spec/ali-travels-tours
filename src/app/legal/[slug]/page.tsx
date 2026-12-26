import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { AlertTriangle } from "lucide-react";
import { LEGAL_DOCUMENTS, getLegalDocument } from "@/lib/data/legal";
import { cn } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const doc = getLegalDocument(slug);
  if (!doc) return { title: "Legal Document Not Found" };
  return { title: `${doc.title} (Draft)`, description: doc.summary };
}

export default async function LegalDocumentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const doc = getLegalDocument(slug);
  if (!doc) notFound();

  return (
    <div className="container-editorial py-16 lg:py-20">
      <div className="grid gap-10 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <p className="eyebrow">Legal Policies</p>
          <nav className="mt-4 flex flex-col gap-1.5">
            {LEGAL_DOCUMENTS.map((item) => (
              <Link
                key={item.slug}
                href={`/legal/${item.slug}`}
                className={cn(
                  "rounded-xl px-4 py-2.5 text-sm font-medium transition",
                  item.slug === doc.slug
                    ? "bg-navy text-white"
                    : "text-navy/75 hover:bg-navy/5 hover:text-navy"
                )}
              >
                {item.shortTitle}
              </Link>
            ))}
          </nav>
        </aside>

        <article className="rounded-3xl border border-navy/10 bg-white p-7 shadow-card sm:p-10 lg:col-span-9">
          <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              <strong>Requires Professional Legal Review:</strong> This document is an editable draft template prepared for software architecture purposes and does not constitute legal advice. It must be reviewed and approved by qualified Canadian legal counsel before commercial operation in Alberta, Ontario, or any other jurisdiction.
            </p>
          </div>

          <p className="mt-7 text-[11px] font-semibold uppercase tracking-widest text-gold-dark">
            {doc.lastUpdatedLabel}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-navy sm:text-4xl">
            {doc.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">{doc.summary}</p>

          <div className="mt-8 space-y-8 border-t border-navy/10 pt-8">
            {doc.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="font-serif text-xl font-semibold text-navy">
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-700">
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx}>{p}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </article>
      </div>
    </div>
  );
}
