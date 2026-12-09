// Bentuk data polos yang dikirim ke komponen React (aman diserialisasi untuk island).
import { difficultyLevel, tagCounts, tagGroups } from './data';
import type { Problem, Tag } from './data';
import { href } from './url';

export interface TagView {
  slug: string;
  name: string;
  href: string;
  count?: number;
}

export interface ProblemRow {
  slug: string;
  code: string;
  title: string;
  href: string;
  context: string;
  series: string;
  difficulty?: number;
  level?: number;
  tags: TagView[];
  pdf?: string;
  tlx?: string;
  codeforces?: string;
}

export interface TagGroupView {
  category: string;
  tags: TagView[];
}

export function toTagView(tag: Tag, count?: number): TagView {
  return { slug: tag.slug, name: tag.name, href: href(`/soal/?tag=${tag.slug}`), count };
}

export function toRow(p: Problem): ProblemRow {
  return {
    slug: p.slug,
    code: p.code,
    title: p.title,
    href: href(`/soal/${p.slug}/`),
    context: p.edition.label,
    series: p.edition.series.slug,
    difficulty: p.difficulty,
    level: p.difficulty ? difficultyLevel(p.difficulty) : undefined,
    tags: p.tags.map((t) => toTagView(t)),
    pdf: p.pdfPath ? href(p.pdfPath) : undefined,
    tlx: p.links.tlx,
    codeforces: p.links.codeforces,
  };
}

/** Kelompok tag yang benar-benar dipakai minimal satu soal, lengkap dengan jumlahnya. */
export function usedTagGroups(): TagGroupView[] {
  const counts = tagCounts();
  return tagGroups
    .map((g) => ({
      category: g.category,
      tags: g.tags.filter((t) => counts.has(t.slug)).map((t) => toTagView(t, counts.get(t.slug))),
    }))
    .filter((g) => g.tags.length > 0);
}
