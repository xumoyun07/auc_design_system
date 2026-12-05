import { useState } from 'react';
import { Camera } from 'lucide-react';

interface EditorialPhotoProps {
  src?: string;
  alt: string;
  caption: string;
  placeholderBrief?: string;
  ratio?: 'hero' | 'band' | '16:9' | '4:3' | '3:2' | '1:1';
  priority?: boolean;
  className?: string;
  captionHidden?: boolean;
}

const RATIO_CLASSES: Record<NonNullable<EditorialPhotoProps['ratio']>, string> = {
  // Desktop 21:9 or 16:9 -> Mobile 4:5 hero crop / 16:9 band per Photo Prompt §7
  hero: 'aspect-[4/5] sm:aspect-[16/10] lg:aspect-[21/9]',
  band: 'aspect-[16/9] lg:aspect-[21/9]',
  '16:9': 'aspect-[16/10] md:aspect-[16/9]',
  '4:3': 'aspect-[4/3]',
  '3:2': 'aspect-[3/2]',
  '1:1': 'aspect-[4/5] sm:aspect-square',
};

const RATIO_LABEL: Record<NonNullable<EditorialPhotoProps['ratio']>, string> = {
  hero: '21:9 / Mobile 4:5',
  band: '21:9 / Mobile 16:9',
  '16:9': '16:9 / Mobile 16:10',
  '4:3': '4:3',
  '3:2': '3:2',
  '1:1': '1:1 / Mobile 4:5',
};

export function EditorialPhoto({
  src,
  alt,
  caption,
  placeholderBrief,
  ratio = '16:9',
  priority = false,
  className = '',
  captionHidden = false,
}: EditorialPhotoProps) {
  const [failed, setFailed] = useState(false);
  const ratioClass = RATIO_CLASSES[ratio];

  if (!src || failed) {
    // Section 6 of Photo Prompt: Never an empty grey box — always a labelled documentary slot
    return (
      <figure className={`w-full ${className}`}>
        <div
          className={`relative w-full ${ratioClass} overflow-hidden border border-[#D8D3CA] bg-[#F2F0EC] flex flex-col justify-between p-5 sm:p-6`}
          role="img"
          aria-label={alt}
        >
          <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#5C5852]">
            <span>[PHOTO — {RATIO_LABEL[ratio]}]</span>
            <Camera className="w-4 h-4 text-[#9E1B32]" aria-hidden="true" />
          </div>
          <div className="max-w-xl">
            <p className="text-sm sm:text-base font-medium text-[#141312] leading-snug">
              {placeholderBrief || caption}
            </p>
            <p className="mt-1.5 text-xs text-[#5C5852]">
              Natural available light · Documentary campus shoot · Release-cleared cohort (18+)
            </p>
          </div>
        </div>
        {!captionHidden && (
          <figcaption className="mt-2 text-xs italic text-[#5C5852] truncate">
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  return (
    <figure className={`w-full ${className}`}>
      <div className={`relative w-full ${ratioClass} overflow-hidden bg-[#EAE6DF]`}>
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center"
        />
      </div>
      {!captionHidden && (
        <figcaption className="mt-2 text-xs italic text-[#5C5852] truncate">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
