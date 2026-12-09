import * as React from 'react';
import { ChevronDownIcon, ChevronLeftIcon, ChevronRightIcon, MagnifyingGlassIcon, MixerHorizontalIcon, ResetIcon } from '@radix-ui/react-icons';

import { TagToggle } from '@/components/bits';
import { ProblemTable } from '@/components/problem-table';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from '@/components/ui/pagination';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Toggle } from '@/components/ui/toggle';
import type { ProblemRow, TagGroupView } from '@/lib/view';

const ALL = 'all';
const PAGE_SIZE = 20;

interface Props {
  rows: ProblemRow[];
  series: { slug: string; name: string }[];
  bands: { value: string; label: string }[];
  tagGroups: TagGroupView[];
}

export function ProblemBrowser({ rows, series, bands, tagGroups }: Props) {
  const [query, setQuery] = React.useState('');
  const [lomba, setLomba] = React.useState(ALL);
  const [band, setBand] = React.useState(ALL);
  const [tags, setTags] = React.useState<string[]>([]);
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [ready, setReady] = React.useState(false);
  const [page, setPage] = React.useState(1);

  // Keadaan filter dibaca dari URL supaya hasil pencarian bisa dibagikan sebagai tautan.
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialTags = (params.get('tag') ?? '').split(',').filter(Boolean);
    setQuery(params.get('q') ?? '');
    setLomba(params.get('lomba') ?? ALL);
    setBand(params.get('kesulitan') ?? ALL);
    setTags(initialTags);
    setPickerOpen(initialTags.length > 0);
    const initialPage = Number(params.get('page'));
    setPage(Number.isSafeInteger(initialPage) && initialPage > 0 ? initialPage : 1);
    setReady(true);
  }, []);

  const visible = React.useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    const [lo, hi] = band === ALL ? [0, Infinity] : band.split('-').map(Number);
    return rows.filter((p) => {
      const text = `${p.title} ${p.context} ${p.code}`.toLowerCase();
      return (
        words.every((w) => text.includes(w)) &&
        (lomba === ALL || p.series === lomba) &&
        (band === ALL || (p.difficulty !== undefined && p.difficulty >= lo && p.difficulty <= hi)) &&
        tags.every((t) => p.tags.some((pt) => pt.slug === t))
      );
    });
  }, [rows, query, lomba, band, tags]);

  const pageCount = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const pageRows = visible.slice(start, start + PAGE_SIZE);
  const pageNumbers = Array.from({ length: pageCount }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === pageCount || Math.abs(n - currentPage) <= 1,
  );

  React.useEffect(() => {
    if (!ready) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (lomba !== ALL) params.set('lomba', lomba);
    if (band !== ALL) params.set('kesulitan', band);
    if (tags.length) params.set('tag', tags.join(','));
    if (currentPage > 1) params.set('page', String(currentPage));
    const qs = params.toString().replace(/%2C/g, ',');
    window.history.replaceState(null, '', window.location.pathname + (qs ? `?${qs}` : '') + window.location.hash);
  }, [ready, query, lomba, band, tags, currentPage]);

  const tagNames = tagGroups
    .flatMap((g) => g.tags)
    .filter((t) => tags.includes(t.slug))
    .map((t) => t.name);
  const filtered = query.trim() !== '' || lomba !== ALL || band !== ALL || tags.length > 0;

  const toggleTag = (slug: string, on: boolean) => {
    setPage(1);
    setTags((current) => (on ? [...current, slug] : current.filter((t) => t !== slug)));
  };

  const reset = () => {
    setPage(1);
    setQuery('');
    setLomba(ALL);
    setBand(ALL);
    setTags([]);
  };

  return (
    <div>
      <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_11rem_11rem]">
        <div className="relative">
          <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(1); }}
            placeholder="Cari judul soal atau nama lomba"
            aria-label="Cari"
            className="h-9 bg-card/80 pl-9 backdrop-blur-sm"
          />
        </div>
        <Select value={lomba} onValueChange={(value) => { setLomba(value); setPage(1); }}>
          <SelectTrigger className="w-full bg-card/80 backdrop-blur-sm data-[size=default]:h-9" aria-label="Lomba">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Semua lomba</SelectItem>
            {series.map((s) => (
              <SelectItem key={s.slug} value={s.slug}>
                {s.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={band} onValueChange={(value) => { setBand(value); setPage(1); }}>
          <SelectTrigger
            className="w-full bg-card/80 backdrop-blur-sm data-[size=default]:h-9"
            aria-label="Tingkat kesulitan"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Semua kesulitan</SelectItem>
            {bands.map((b) => (
              <SelectItem key={b.value} value={b.value}>
                {b.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Collapsible open={pickerOpen} onOpenChange={setPickerOpen} className="mt-2">
        <Card className="gap-0 bg-card/80 py-0 backdrop-blur-sm">
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="h-10 w-full justify-start gap-2 rounded-none px-3 font-normal">
              <MixerHorizontalIcon />
              <span className="font-medium">Tag</span>
              <span className="truncate text-muted-foreground">
                {tagNames.length ? tagNames.join(', ') : 'belum ada yang dipilih'}
              </span>
              <ChevronDownIcon className="ml-auto transition-transform group-aria-expanded/button:rotate-180" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <div className="divide-y divide-dashed border-t px-3">
              {tagGroups.map((g) => (
                <div key={g.category} className="grid gap-2 py-3 sm:grid-cols-[11rem_minmax(0,1fr)]">
                  <h3 className="pt-1 text-sm font-medium text-muted-foreground">{g.category}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {g.tags.map((t) => (
                      <Toggle
                        key={t.slug}
                        variant="outline"
                        size="sm"
                        pressed={tags.includes(t.slug)}
                        onPressedChange={(on) => toggleTag(t.slug, on)}
                        className="font-mono text-xs font-normal data-[state=on]:border-foreground data-[state=on]:bg-foreground data-[state=on]:text-background"
                      >
                        {t.name}
                        <span className="opacity-60">{t.count}</span>
                      </Toggle>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      <div className="mt-8 mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs text-muted-foreground" aria-live="polite">
          {visible.length === rows.length ? `${rows.length} soal` : `${visible.length} dari ${rows.length} soal`}
        </span>
        <span className="flex gap-2">
          {filtered && (
            <Button variant="ghost" size="sm" onClick={reset}>
              <ResetIcon />
              Reset filter
            </Button>
          )}
          <TagToggle />
        </span>
      </div>

      {visible.length > 0 ? (
        <ProblemTable rows={pageRows} showContest />
      ) : (
        <Card className="bg-card/80 py-12 text-center text-muted-foreground backdrop-blur-sm">
          Tidak ada soal yang cocok dengan filter ini.
        </Card>
      )}

      {visible.length > 0 && (
        <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
          <span className="shrink-0 font-mono text-xs text-muted-foreground" role="status">
            Menampilkan {start + 1}–{start + pageRows.length} dari {visible.length} soal
          </span>
          {pageCount > 1 && (
            <Pagination aria-label="Halaman soal" className="mx-0 w-auto">
              <PaginationContent>
                <PaginationItem>
                  <Button variant="ghost" size="icon" aria-label="Halaman sebelumnya"
                    disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
                    <ChevronLeftIcon />
                  </Button>
                </PaginationItem>
                {pageNumbers.map((n, i) => (
                  <React.Fragment key={n}>
                    {i > 0 && n - pageNumbers[i - 1] > 1 && (
                      <PaginationItem><PaginationEllipsis /></PaginationItem>
                    )}
                    <PaginationItem>
                      <Button variant={n === currentPage ? 'outline' : 'ghost'} size="icon"
                        className="font-mono" aria-label={`Halaman ${n}`}
                        aria-current={n === currentPage ? 'page' : undefined} onClick={() => setPage(n)}>
                        {n}
                      </Button>
                    </PaginationItem>
                  </React.Fragment>
                ))}
                <PaginationItem>
                  <Button variant="ghost" size="icon" aria-label="Halaman berikutnya"
                    disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>
                    <ChevronRightIcon />
                  </Button>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </div>
      )}
    </div>
  );
}
