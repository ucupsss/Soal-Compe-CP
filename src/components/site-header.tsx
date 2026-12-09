import { MoonIcon, SunIcon } from '@radix-ui/react-icons';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface NavItem {
  label: string;
  href: string;
  active: boolean;
}

export function SiteHeader({ homeHref, nav }: { homeHref: string; nav: NavItem[] }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-2 px-4 sm:gap-6 sm:px-6">
        <a href={homeHref} className="font-heading text-xl font-extrabold tracking-tight">
          Arsip<span className="text-primary">CP</span>
        </a>
        <nav className="flex flex-1 items-center gap-1" aria-label="Navigasi utama">
          {nav.map((item) => (
            <Button
              key={item.href}
              asChild
              variant="ghost"
              size="sm"
              className={cn('text-muted-foreground', item.active && 'bg-muted text-foreground')}
            >
              <a href={item.href} aria-current={item.active ? 'page' : undefined}>
                {item.label}
              </a>
            </Button>
          ))}
        </nav>
        {/* Kliknya ditangani skrip di layout (data-toggle-theme). */}
        <Button type="button" variant="outline" size="icon" data-toggle-theme aria-label="Ganti tema terang/gelap">
          <MoonIcon className="dark:hidden" />
          <SunIcon className="hidden dark:block" />
        </Button>
      </div>
    </header>
  );
}
