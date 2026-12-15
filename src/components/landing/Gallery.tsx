import Image from 'next/image';
import { Camera } from 'lucide-react';
import { GALLERY } from '@/lib/site-content';
import { Reveal, SectionHeading } from './Reveal';

/** Espacios reservados mientras no haya fotos reales cargadas en site-content.ts */
const PLACEHOLDER_SLOTS = 3;

function PhotoSlot({ label }: { label: 'Antes' | 'Después' }) {
  return (
    <div className="relative flex aspect-[4/3] flex-col items-center justify-center gap-2 overflow-hidden rounded-ui border border-dashed border-line-strong bg-surface-sunken text-ink-subtle">
      <Camera className="h-7 w-7" aria-hidden="true" />
      <span className="text-sm font-medium">Foto próximamente</span>
      <span className="absolute left-3 top-3 rounded-full bg-background/80 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-ink">
        {label}
      </span>
    </div>
  );
}

function Photo({ src, alt, label }: { src: string; alt: string; label: 'Antes' | 'Después' }) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-ui">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(min-width: 1024px) 18rem, (min-width: 640px) 45vw, 50vw"
        className="object-cover"
        loading="lazy"
      />
      <span className="absolute left-3 top-3 rounded-full bg-background/80 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-ink">
        {label}
      </span>
    </div>
  );
}

export function Gallery() {
  const hasPhotos = GALLERY.length > 0;

  return (
    <section id="galeria" aria-labelledby="galeria-title" className="section defer-render">
      <div className="container-site space-y-10 sm:space-y-12">
        <SectionHeading
          id="galeria-title"
          eyebrow="Antes y después"
          title="El resultado habla por sí solo"
        />

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {hasPhotos
            ? GALLERY.map((item, i) => (
                <Reveal as="li" key={item.caption} delay={(i % 3) * 80}>
                  <figure className="card space-y-3 p-3">
                    <div className="grid grid-cols-2 gap-2">
                      <Photo src={item.beforeSrc} alt={item.beforeAlt} label="Antes" />
                      <Photo src={item.afterSrc} alt={item.afterAlt} label="Después" />
                    </div>
                    <figcaption className="px-1 pb-1 text-sm font-medium text-ink-muted">{item.caption}</figcaption>
                  </figure>
                </Reveal>
              ))
            : Array.from({ length: PLACEHOLDER_SLOTS }).map((_, i) => (
                <Reveal
                  as="li"
                  key={i}
                  delay={i * 80}
                  className={i === 0 ? '' : i === 1 ? 'hidden sm:block' : 'hidden lg:block'}
                >
                  <div className="card grid grid-cols-2 gap-2 p-3">
                    <PhotoSlot label="Antes" />
                    <PhotoSlot label="Después" />
                  </div>
                </Reveal>
              ))}
        </ul>
      </div>
    </section>
  );
}
