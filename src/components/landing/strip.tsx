"use client";

import Image from "next/image";

const tags = ["BRAND DEALS", "MASTER → CHILD CODES", "/r/[code] TRACKING", "KPI PROOF", "AI CONTENT STUDIO", "COMMISSION WATERFALL"];

const photos = [
  { src: "/images/landing/creator-card-1.webp", w: 1328, h: 1760, alt: "Black perfume boxes tied with a magenta ribbon" },
  { src: "/images/landing/brand-campaign.webp", w: 2336, h: 1752, alt: "Unlabelled glass bottles on dark slate" },
  { src: "/images/landing/creator-card-2.webp", w: 1328, h: 1760, alt: "A creator filming on a phone tripod in a concrete loft" },
];

export function EditorialStrip() {
  const items = [
    ...photos.map((photo) => (
      <Image
        key={photo.src}
        src={photo.src}
        alt={photo.alt}
        width={photo.w}
        height={photo.h}
        className="h-52 w-auto rounded-xl border border-line object-cover sm:h-64"
        style={{ aspectRatio: `${photo.w} / ${photo.h}`, width: "auto", height: "13rem" }}
      />
    )),
    ...tags.map((tag) => (
      <span key={tag} className="num whitespace-nowrap text-sm tracking-[0.14em] text-muted">
        {tag}
      </span>
    )),
  ];

  return (
    <section aria-label="Campaign photography and workflow" className="border-b border-line py-8">
      <div className="relative w-full overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div
          className="flex w-max items-center gap-8 motion-reduce:![animation:none]"
          style={{ animation: "wensity-marquee-x 42s linear infinite" }}
        >
          <div className="flex shrink-0 items-center gap-8">{items}</div>
          <div className="flex shrink-0 items-center gap-8" aria-hidden>
            {items}
          </div>
        </div>
      </div>
    </section>
  );
}
