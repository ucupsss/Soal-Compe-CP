import { ArrowRightIcon } from '@radix-ui/react-icons';

import { TagBadge } from '@/components/bits';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { TagGroupView } from '@/lib/view';

export interface LinkRow {
  href: string;
  title: string;
  subtitle?: string;
  badges: string[];
  /** Judul besar bergaya serif (untuk nama lomba). */
  prominent?: boolean;
}

export function LinkList({ rows, empty }: { rows: LinkRow[]; empty?: string }) {
  if (rows.length === 0) {
    return <Card className="bg-card/80 py-10 text-center text-muted-foreground backdrop-blur-sm">{empty}</Card>;
  }
  return (
    <Card className="gap-0 divide-y bg-card/80 py-0 backdrop-blur-sm">
      {rows.map((row) => (
        <a
          key={row.href}
          href={row.href}
          className="group/row flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-muted/60"
        >
          <span className="min-w-0 flex-1">
            <span
              className={
                row.prominent
                  ? 'block font-heading text-lg font-bold tracking-tight group-hover/row:text-primary'
                  : 'block text-[15px] font-medium group-hover/row:text-primary'
              }
            >
              {row.title}
            </span>
            {row.subtitle && <span className="block text-sm text-muted-foreground">{row.subtitle}</span>}
          </span>
          <span className="hidden gap-1.5 sm:flex">
            {row.badges.map((b) => (
              <Badge key={b} variant="outline" className="rounded-md font-mono font-normal">
                {b}
              </Badge>
            ))}
          </span>
          <ArrowRightIcon className="size-4 text-muted-foreground transition-transform group-hover/row:translate-x-0.5 group-hover/row:text-primary" />
        </a>
      ))}
    </Card>
  );
}

export function TagIndex({ groups }: { groups: TagGroupView[] }) {
  return (
    <Card className="gap-0 divide-y bg-card/80 py-0 backdrop-blur-sm">
      {groups.map((g) => (
        <div key={g.category} className="grid gap-2 px-4 py-4 sm:grid-cols-[13rem_minmax(0,1fr)]">
          <h3 className="font-heading text-[15px] font-bold">{g.category}</h3>
          <div className="flex flex-wrap gap-1.5">
            {g.tags.map((t) => (
              <TagBadge key={t.slug} tag={t} className="h-6 px-2.5" />
            ))}
          </div>
        </div>
      ))}
    </Card>
  );
}
