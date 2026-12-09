import { ExternalLinkIcon, FileTextIcon } from '@radix-ui/react-icons';

import { Difficulty, TagBadge } from '@/components/bits';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import type { ProblemRow } from '@/lib/view';

const HEAD = 'h-9 font-mono text-[11px] font-medium tracking-[0.12em] text-muted-foreground uppercase';

export function ProblemTable({
  rows,
  showContest = false,
  className,
}: {
  rows: ProblemRow[];
  /** Tampilkan asal lomba di bawah judul (untuk daftar lintas lomba). */
  showContest?: boolean;
  className?: string;
}) {
  return (
    <Card className={cn('gap-0 bg-card/80 py-0 backdrop-blur-sm', className)}>
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            <TableHead className={cn(HEAD, 'w-14 pl-4')}>Kode</TableHead>
            <TableHead className={HEAD}>Judul</TableHead>
            <TableHead className={cn(HEAD, 'w-32')}>Kesulitan</TableHead>
            <TableHead className={cn(HEAD, 'pr-4 text-right')}>Tautan</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((p) => (
            <TableRow key={p.slug} className="relative focus-within:bg-muted/50">
              <TableCell className="py-3 pl-4 align-top font-mono font-medium text-primary">
                {p.code || <span className="text-muted-foreground">–</span>}
              </TableCell>
              <TableCell className="min-w-52 py-3 align-top whitespace-normal">
                <a href={p.href} className="text-[15px] font-medium underline-offset-4 after:absolute after:inset-0 hover:text-primary hover:underline focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-ring">
                  {p.title}
                </a>
                {showContest && <div className="mt-0.5 font-mono text-xs text-muted-foreground">{p.context}</div>}
                {p.tags.length > 0 && (
                  <div className="relative z-10 mt-2 hidden w-fit flex-wrap gap-1.5 tags-on:flex">
                    {p.tags.map((t) => (
                      <TagBadge key={t.slug} tag={t} />
                    ))}
                  </div>
                )}
              </TableCell>
              <TableCell className="py-3 align-top">
                <Difficulty value={p.difficulty} level={p.level} className="mt-0.5" />
              </TableCell>
              <TableCell className="py-2.5 pr-3 align-top">
                <div className="relative z-10 ml-auto flex w-fit justify-end gap-0.5">
                  {p.pdf && (
                    <Button asChild variant="ghost" size="xs" className="font-mono">
                      <a href={p.pdf} target="_blank" rel="noopener">
                        <FileTextIcon />
                        PDF
                      </a>
                    </Button>
                  )}
                  {p.tlx && (
                    <Button asChild variant="ghost" size="xs" className="font-mono">
                      <a href={p.tlx} target="_blank" rel="noopener">
                        <ExternalLinkIcon />
                        TLX
                      </a>
                    </Button>
                  )}
                  {p.codeforces && (
                    <Button asChild variant="ghost" size="xs" className="font-mono">
                      <a href={p.codeforces} target="_blank" rel="noopener">
                        <ExternalLinkIcon />
                        CF
                      </a>
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}
