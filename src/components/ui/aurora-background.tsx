import { cn } from "@/lib/utils"

/**
 * Aurora Background (Aceternity UI), disesuaikan untuk proyek ini:
 * - dipakai sebagai lapisan latar tetap di belakang seluruh halaman, bukan pembungkus setinggi layar;
 * - sintaks Tailwind v4 (keyframes `aurora` dan warna `--aurora-*` ada di src/styles/global.css);
 * - warna dasar mengikuti token `--background`, tema gelap mengikuti kelas `.dark`.
 */
export function AuroraBackground({
  className,
  showRadialGradient = true,
}: {
  className?: string
  showRadialGradient?: boolean
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background",
        className
      )}
    >
      <div
        className={cn(
          "absolute -inset-[10px] opacity-50 blur-[10px] invert will-change-transform dark:invert-0",
          "[--white-gradient:repeating-linear-gradient(100deg,#fff_0%,#fff_7%,transparent_10%,transparent_12%,#fff_16%)]",
          "[--dark-gradient:repeating-linear-gradient(100deg,#000_0%,#000_7%,transparent_10%,transparent_12%,#000_16%)]",
          "[--aurora:repeating-linear-gradient(100deg,var(--aurora-1)_10%,var(--aurora-2)_15%,var(--aurora-3)_20%,var(--aurora-4)_25%,var(--aurora-5)_30%)]",
          "[background-image:var(--white-gradient),var(--aurora)] dark:[background-image:var(--dark-gradient),var(--aurora)]",
          "[background-size:300%,200%] [background-position:50%_50%,50%_50%]",
          "after:absolute after:inset-0 after:content-['']",
          "after:[background-image:var(--white-gradient),var(--aurora)] dark:after:[background-image:var(--dark-gradient),var(--aurora)]",
          "after:[background-size:200%,100%] after:[background-attachment:fixed] after:mix-blend-difference",
          "after:animate-aurora motion-reduce:after:animate-none",
          showRadialGradient &&
            "[mask-image:radial-gradient(ellipse_at_100%_0%,black_10%,transparent_70%)]"
        )}
      />
    </div>
  )
}
