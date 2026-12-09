import * as React from 'react';
import { ChevronDownIcon, EyeNoneIcon } from '@radix-ui/react-icons';

import { TagBadge } from '@/components/bits';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import type { TagView } from '@/lib/view';

export function TagSpoiler({ tags, note }: { tags: TagView[]; note?: string }) {
  const [open, setOpen] = React.useState(false);

  // Kalau pengguna sudah memilih "Tampilkan tag" di daftar soal, spoiler ini ikut terbuka.
  React.useEffect(() => {
    if (document.documentElement.dataset.tags === 'on') setOpen(true);
  }, []);

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <Button variant="ghost" size="sm" className="-ml-2.5 text-muted-foreground">
          <EyeNoneIcon />
          {open ? `${tags.length} tag` : `${tags.length} tag — spoiler, klik untuk melihat`}
          <ChevronDownIcon className="transition-transform group-aria-expanded/button:rotate-180" />
        </Button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="flex flex-wrap gap-1.5 pt-2">
          {tags.map((t) => (
            <TagBadge key={t.slug} tag={t} className="h-6 px-2.5" />
          ))}
        </div>
        {note && <p className="pt-2 text-xs text-muted-foreground">{note}</p>}
      </CollapsibleContent>
    </Collapsible>
  );
}
