import { useState } from 'react';

interface EditorialPhotoProps {
  src?: string;
  alt: string;
  caption?: string;
  placeholderBrief?: string;
  ratio?: 'hero' | 'band' | '16:9' | '4:3' | '3:2' | 'portrait' | '3:4';
  priority?: boolean;
  /**
   * Set to false ONLY for architectural / campus / interior scenes with no people/faces.
   * Defaults to true so CSS brightness filters are never applied to portraits or faces.
   */
  containsPeople?: boolean;
  /** Optional concise overlay label placed over the bottom edge using --scrim-photo */
  overlayLabel?: string;
  className?: string;
}

const RATIO_CLASS: Record<NonNullable<EditorialPhotoProps['ratio']>, string> = {
  hero: 'aspect-[4/5] sm:aspect-[16/10] lg:aspect-[21/9]',
  band: 'aspect-[16/9] lg:aspect-[21/9]',
  '16:9': 'aspect-video',
  '4:3': 'aspect-[4/3]',
  '3:2': 'aspect-[3/2]',
  '3:4': 'aspect-[3/4]',
  portrait: 'aspect-[3/4]',
};

export function EditorialPhoto({
  src,
  alt,
  caption,
  placeholderBrief,
  ratio = '4:3',
  priority = false,
  containsPeople = true,
  overlayLabel,
  className = '',
}: EditorialPhotoProps) {
  const [failed, setFailed] = useState(false);

  const showPlaceholder = !src || failed;
  const aspectClass = RATIO_CLASS[ratio];

  return (
    <figure className={`w-full ${className}`}>
      <div
        className={`relative w-full overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface-alt)] ${aspectClass}`}
      >
        {!showPlaceholder ? (
          <>
            <img
              src={src}
              alt={alt}
              referrerPolicy="no-referrer"
              loading={priority ? 'eager' : 'lazy'}
              decoding={priority ? 'sync' : 'async'}
              onError={() => setFailed(true)}
              className={`h-full w-full object-cover ${
                ratio === 'portrait' || ratio === '3:4' ? 'object-top' : 'object-center'
              } ${containsPeople ? '' : 'photo-ambient-media'}`}
            />
            {/* Subtle theme-aware scrim veil; never alters faces/skin tones */}
            <div
              aria-hidden="true"
              className="photo-scrim-veil pointer-events-none absolute inset-0"
            />
            {overlayLabel && (
              <div className="photo-scrim-overlay pointer-events-none absolute inset-x-0 bottom-0 flex items-end px-4 pb-3 pt-10">
                <span className="photo-scrim-badge border border-white/15 px-2.5 py-1 text-xs font-medium text-white">
                  {overlayLabel}
                </span>
              </div>
            )}
          </>
        ) : (
          <div className="flex h-full w-full flex-col justify-between p-5 sm:p-7 bg-[var(--bg-surface-alt)] border border-dashed border-[var(--border-strong)]">
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
              <span className="font-mono uppercase tracking-wider text-[var(--accent)]">
                Photograph slot · {ratio.toUpperCase()}
              </span>
              <span className="font-mono">Awaiting verified shoot</span>
            </div>
            <div className="max-w-xl">
              <p className="font-serif text-base sm:text-lg text-[var(--text-primary)] leading-snug">
                {placeholderBrief || alt}
              </p>
              <p className="mt-2 text-xs text-[var(--text-secondary)]">
                To be supplied from ALFA University College USJ 1 documentary photography brief — no stock or invented faces substituted.
              </p>
            </div>
            <div className="text-[11px] font-mono text-[var(--text-secondary)]">
              ALFA Photo Spec · Release-cleared editorial media only
            </div>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
