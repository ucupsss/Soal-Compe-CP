import type * as React from 'react';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BarChartIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FileTextIcon,
  PaperPlaneIcon,
  StackIcon,
  TimerIcon,
} from '@radix-ui/react-icons';

import { Difficulty } from '@/components/bits';
import { Button } from '@/components/ui/button';
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface PagerLink {
  code: string;
  title: string;
  href: string;
}

export function ProblemPager({ prev, next }: { prev?: PagerLink; next?: PagerLink }) {
  return (
    <nav className="flex gap-1.5" aria-label="Soal lain di edisi ini">
      {prev ? (
        <Button asChild variant="outline" size="sm" className="bg-card/70 font-mono">
          <a href={prev.href} title={prev.title} aria-label={`Soal sebelumnya: ${prev.title}`}>
            <ArrowLeftIcon />
            {prev.code}
          </a>
        </Button>
      ) : (
        <Button variant="outline" size="sm" className="bg-card/70" disabled aria-label="Tidak ada soal sebelumnya">
          <ArrowLeftIcon />
        </Button>
      )}
      {next ? (
        <Button asChild variant="outline" size="sm" className="bg-card/70 font-mono">
          <a href={next.href} title={next.title} aria-label={`Soal berikutnya: ${next.title}`}>
            {next.code}
            <ArrowRightIcon />
          </a>
        </Button>
      ) : (
        <Button variant="outline" size="sm" className="bg-card/70" disabled aria-label="Tidak ada soal berikutnya">
          <ArrowRightIcon />
        </Button>
      )}
    </nav>
  );
}

function Fact({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="px-4 py-3">
      <dt className="flex items-center gap-1.5 font-mono text-[11px] tracking-[0.12em] text-muted-foreground uppercase [&>svg]:size-3.5">
        {icon}
        {label}
      </dt>
      <dd className="mt-1.5 text-[15px]">{children}</dd>
    </div>
  );
}

export function ProblemFacts({
  timeLimit,
  memoryLimit,
  difficulty,
  level,
  tlx,
  codeforces,
}: {
  timeLimit?: string;
  memoryLimit?: string;
  difficulty?: number;
  level?: number;
  tlx?: string;
  codeforces?: string;
}) {
  return (
    <Card className="gap-0 bg-card/80 py-0 backdrop-blur-sm">
      <dl className="grid grid-cols-2 divide-x divide-y sm:grid-cols-4 sm:divide-y-0 [&>div:nth-child(2n+1)]:max-sm:border-l-0">
        <Fact icon={<TimerIcon />} label="Batas waktu">
          {timeLimit ?? '—'}
        </Fact>
        <Fact icon={<StackIcon />} label="Batas memori">
          {memoryLimit ?? '—'}
        </Fact>
        <Fact icon={<BarChartIcon />} label="Kesulitan">
          <Difficulty value={difficulty} level={level} className="text-[15px]" />
        </Fact>
        <Fact icon={<PaperPlaneIcon />} label="Submit di">
          {!tlx && !codeforces && <span className="text-sm text-muted-foreground">belum ada tautan</span>}
          <span className="flex gap-1.5">
            {tlx && (
              <Button asChild variant="outline" size="xs">
                <a href={tlx} target="_blank" rel="noopener">
                  TLX
                  <ExternalLinkIcon />
                </a>
              </Button>
            )}
            {codeforces && (
              <Button asChild variant="outline" size="xs">
                <a href={codeforces} target="_blank" rel="noopener">
                  Codeforces
                  <ExternalLinkIcon />
                </a>
              </Button>
            )}
          </span>
        </Fact>
      </dl>
    </Card>
  );
}

/** Untuk soal yang teksnya tidak diarsipkan di sini karena sudah terbit di TLX. */
export function ProblemOnTlx({ href }: { href: string }) {
  return (
    <Card className="items-center gap-3 bg-card/80 px-6 py-12 text-center backdrop-blur-sm">
      <FileTextIcon className="size-6 text-muted-foreground" />
      <div>
        <p className="text-base font-semibold">Soal ini terbit di TLX</p>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          Teks soalnya tidak disalin ke arsip ini. Baca soal dan kirim solusinya langsung di TLX.
        </p>
      </div>
      <Button asChild size="lg">
        <a href={href} target="_blank" rel="noopener">
          Buka di TLX
          <ExternalLinkIcon />
        </a>
      </Button>
    </Card>
  );
}

export function ProblemPdf({ src, title, downloadName }: { src: string; title: string; downloadName: string }) {
  return (
    <Card className="gap-0 bg-card/80 py-0 backdrop-blur-sm">
      <CardHeader className="items-center border-b py-2.5 [--card-spacing:--spacing(3)]">
        <CardTitle className="flex items-center gap-2 font-sans text-sm">
          <FileTextIcon className="text-muted-foreground" />
          Soal
          <span className="font-normal text-muted-foreground max-sm:hidden">· PDF asli dari panitia</span>
        </CardTitle>
        <CardAction className="row-span-1 flex gap-1.5 self-center">
          <Button asChild variant="outline" size="sm">
            <a href={src} target="_blank" rel="noopener">
              <ExternalLinkIcon />
              Buka di tab baru
            </a>
          </Button>
          <Button asChild size="sm">
            <a href={src} download={downloadName}>
              <DownloadIcon />
              Unduh
            </a>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="px-0">
        <object
          data={`${src}#view=FitH`}
          type="application/pdf"
          aria-label={`PDF soal ${title}`}
          className="block h-[78vh] w-full sm:h-[min(1180px,88vh)]"
        >
          <p className="p-10 text-center text-muted-foreground">
            Browser ini tidak bisa menampilkan PDF langsung di halaman.{' '}
            <a href={src} className="text-primary underline underline-offset-4">
              Buka PDF soal
            </a>
            .
          </p>
        </object>
      </CardContent>
    </Card>
  );
}
