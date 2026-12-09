import seriesRaw from '../data/series.json';
import tagGroupsRaw from '../data/tags.json';

export const SITE = {
  name: 'ArsipCP',
  tagline: 'Arsip soal competitive programming Indonesia',
};

export interface Series {
  slug: string;
  name: string;
  fullName?: string;
  organizer?: string;
}

export interface Tag {
  slug: string;
  name: string;
  category: string;
}

export interface Problem {
  slug: string;
  /** Huruf soal; string kosong kalau belum diketahui. */
  code: string;
  title: string;
  timeLimit?: string;
  memoryLimit?: string;
  /** Path PDF relatif terhadap public/, atau null kalau soal ditulis sebagai teks. */
  pdfPath: string | null;
  statement?: string;
  difficulty?: number;
  tags: Tag[];
  links: { tlx?: string; codeforces?: string };
  edition: Edition;
}

export interface Edition {
  slug: string;
  series: Series;
  year: number;
  round: string;
  roundOrder: number;
  /** Nama edisi kalau berbeda dari "<lomba> <tahun>", mis. "COMPFEST 18". */
  name?: string;
  /** Asal tag: analisis solusi (belum/sudah dicek ke editorial) atau tag resmi dari TLX. */
  tagNote: string;
  label: string;
  problems: Problem[];
}

interface RawEdition {
  series: string;
  year: number;
  round: string;
  roundOrder?: number;
  name?: string;
  tagsVerified?: boolean;
  tagSource?: 'analisis' | 'tlx';
  problems: {
    /** Huruf soal di lomba. Boleh dikosongkan kalau belum diketahui. */
    code?: string;
    title: string;
    timeLimit?: string;
    memoryLimit?: string;
    pdf?: string;
    statement?: string;
    difficulty?: number;
    tags?: string[];
    links?: { tlx?: string; codeforces?: string };
  }[];
}

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export const seriesList: Series[] = seriesRaw;

export const tagGroups: { category: string; tags: Tag[] }[] = tagGroupsRaw.map((g) => ({
  category: g.category,
  tags: g.tags.map((t) => ({ ...t, category: g.category })),
}));

const tagBySlug = new Map<string, Tag>(tagGroups.flatMap((g) => g.tags).map((t) => [t.slug, t]));

const rawEditions = Object.entries(
  import.meta.glob<RawEdition>('../data/editions/*.json', { eager: true, import: 'default' }),
);

export const editions: Edition[] = rawEditions
  .map(([file, raw]) => {
    const series = seriesList.find((s) => s.slug === raw.series);
    if (!series) throw new Error(`${file}: lomba "${raw.series}" belum ada di series.json`);

    const slug = `${series.slug}-${raw.year}-${slugify(raw.round)}`;
    const edition: Edition = {
      slug,
      series,
      year: raw.year,
      round: raw.round,
      roundOrder: raw.roundOrder ?? 0,
      name: raw.name,
      tagNote:
        raw.tagSource === 'tlx'
          ? 'Tag diambil dari TLX.'
          : raw.tagsVerified
            ? ''
            : 'Tag dari analisis solusi, belum dicocokkan dengan editorial resmi.',
      label: `${raw.name ?? `${series.name} ${raw.year}`} · ${raw.round}`,
      problems: [],
    };

    edition.problems = raw.problems.map((p) => ({
      slug: `${slug}-${p.code ? p.code.toLowerCase() : slugify(p.title)}`,
      code: p.code ?? '',
      title: p.title,
      timeLimit: p.timeLimit,
      memoryLimit: p.memoryLimit,
      pdfPath: p.pdf ? `/pdf/${series.slug}/${raw.year}-${slugify(raw.round)}/${p.pdf}` : null,
      statement: p.statement,
      difficulty: p.difficulty,
      tags: (p.tags ?? []).map((t) => {
        const tag = tagBySlug.get(t);
        // Tag wajib terdaftar di tags.json supaya tidak ada tag kembar beda ejaan.
        if (!tag) throw new Error(`${file}: tag "${t}" (soal ${p.title}) belum ada di tags.json`);
        return tag;
      }),
      links: p.links ?? {},
      edition,
    }));
    return edition;
  })
  .sort((a, b) => b.year - a.year || a.roundOrder - b.roundOrder);

export const problems: Problem[] = editions.flatMap((e) => e.problems);

export function editionsOf(seriesSlug: string): Edition[] {
  return editions.filter((e) => e.series.slug === seriesSlug);
}

export function tagCounts(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const p of problems) for (const t of p.tags) counts.set(t.slug, (counts.get(t.slug) ?? 0) + 1);
  return counts;
}

/** Level 1–5 untuk meter kesulitan. Skalanya meniru rating Codeforces. */
export function difficultyLevel(d: number): number {
  if (d < 1200) return 1;
  if (d < 1600) return 2;
  if (d < 1900) return 3;
  if (d < 2200) return 4;
  return 5;
}

export const DIFFICULTY_BANDS = [
  { value: '0-1199', label: 'di bawah 1200' },
  { value: '1200-1599', label: '1200 – 1599' },
  { value: '1600-1899', label: '1600 – 1899' },
  { value: '1900-2199', label: '1900 – 2199' },
  { value: '2200-9999', label: '2200 ke atas' },
];
