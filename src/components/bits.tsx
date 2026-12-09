import * as React from 'react';
import { EyeNoneIcon, EyeOpenIcon, MagnifyingGlassIcon } from '@radix-ui/react-icons';

import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { TagView } from '@/lib/view';

const LEVEL_COLOR = ['', 'bg-emerald-500', 'bg-sky-500', 'bg-yellow-500', 'bg-orange-500', 'bg-red-500'];

export function Difficulty({ value, level, className }: { value?: number; level?: number; className?: string }) {
  if (!value || !level) return <span className="font-mono text-sm text-muted-foreground">—</span>;
  return (
    <span
      className={cn('inline-flex items-center gap-2 font-mono text-[13px] tabular-nums', className)}
      title="Estimasi kesulitan, skalanya meniru rating Codeforces"
    >
      {value}
      <span className="flex gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <i key={i} className={cn('h-3 w-1 rounded-full', i <= level ? LEVEL_COLOR[level] : 'bg-foreground/12')} />
        ))}
      </span>
    </span>
  );
}

export function TagBadge({ tag, className }: { tag: TagView; className?: string }) {
  return (
    <Badge asChild variant="secondary" className={cn('rounded-md font-mono font-normal', className)}>
      <a href={tag.href}>
        {tag.name}
        {tag.count !== undefined && <span className="text-muted-foreground">{tag.count}</span>}
      </a>
    </Badge>
  );
}

/** Tombol global tampil/sembunyi tag. Kliknya ditangani skrip kecil di layout (data-toggle-tags). */
export function TagToggle({ className }: { className?: string }) {
  return (
    <Button type="button" variant="outline" size="sm" data-toggle-tags className={cn('bg-card/70', className)}>
      <EyeOpenIcon className="tags-on:hidden" />
      <EyeNoneIcon className="hidden tags-on:block" />
      <span className="tags-on:hidden">Tampilkan tag</span>
      <span className="hidden tags-on:inline">Sembunyikan tag</span>
    </Button>
  );
}

export interface Crumb {
  label: string;
  href?: string;
}

export function PageBreadcrumb({ items }: { items: Crumb[] }) {
  return (
    <Breadcrumb className="mb-4">
      <BreadcrumbList className="font-mono text-xs">
        {items.map((item, i) => (
          <React.Fragment key={item.label}>
            {i > 0 && <BreadcrumbSeparator />}
            <BreadcrumbItem>
              {item.href ? (
                <BreadcrumbLink href={item.href}>{item.label}</BreadcrumbLink>
              ) : (
                <BreadcrumbPage>{item.label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>
          </React.Fragment>
        ))}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

export function SectionHeading({
  title,
  aside,
  asideHref,
}: {
  title: string;
  aside?: string;
  asideHref?: string;
}) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-4">
      <h2 className="font-mono text-xs font-medium tracking-[0.14em] text-foreground/80 uppercase">{title}</h2>
      {aside &&
        (asideHref ? (
          <Button asChild variant="link" size="xs" className="h-auto px-0 font-mono">
            <a href={asideHref}>{aside}</a>
          </Button>
        ) : (
          <span className="font-mono text-xs text-muted-foreground">{aside}</span>
        ))}
    </div>
  );
}

export function StatCards({ stats }: { stats: { label: string; value: number }[] }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {stats.map((s) => (
        <Card key={s.label} size="sm" className="bg-card/75 backdrop-blur-sm">
          <CardContent>
            <div className="font-mono text-3xl leading-none font-medium tabular-nums">{s.value}</div>
            <div className="mt-2 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
              {s.label}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function SearchForm({ action }: { action: string }) {
  return (
    <form action={action} method="get" role="search" className="flex gap-2">
      <div className="relative flex-1">
        <MagnifyingGlassIcon className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          name="q"
          placeholder="Cari judul soal atau nama lomba"
          aria-label="Cari soal"
          className="h-11 bg-card/80 pl-9 backdrop-blur-sm md:text-base"
        />
      </div>
      <Button type="submit" size="lg" className="h-11 px-5">
        Cari
      </Button>
    </form>
  );
}
