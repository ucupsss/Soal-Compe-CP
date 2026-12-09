// Baris daftar lomba & edisi untuk komponen LinkList.
import { editions, editionsOf, seriesList } from './data';
import { href } from './url';
import type { LinkRow } from '../components/lists';

export function seriesRows(): LinkRow[] {
  return [...seriesList]
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((s) => {
      const eds = editionsOf(s.slug);
      const years = [...new Set(eds.map((e) => e.year))].sort((a, b) => a - b);
      const span =
        years.length === 0 ? null : years.length === 1 ? `${years[0]}` : `${years[0]}–${years[years.length - 1]}`;
      const total = eds.reduce((n, e) => n + e.problems.length, 0);
      return {
        href: href(`/lomba/${s.slug}/`),
        title: s.name,
        subtitle: [s.fullName, s.organizer].filter(Boolean).join(' · '),
        badges: [span, `${eds.length} edisi`, `${total} soal`].filter((b): b is string => Boolean(b)),
        prominent: true,
      };
    });
}

export function recentEditionRows(limit = 6): LinkRow[] {
  return editions.slice(0, limit).map((e) => ({
    href: href(`/lomba/${e.series.slug}/#${e.slug}`),
    title: e.name ?? `${e.series.name} ${e.year}`,
    subtitle: e.round,
    badges: [`${e.problems.length} soal`],
  }));
}
