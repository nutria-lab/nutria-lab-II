import { useState } from 'react';
import type { RecipeDraft } from '../../../../services/recipeGenerationService';

export function RecipeGenerationDraftImage({
  image,
  title,
  showAttribution = true,
}: {
  image: RecipeDraft['image'];
  title: string;
  showAttribution?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const visible = Boolean(image?.imageUrl && image.alt && !failed);
  return (
    <figure className="overflow-hidden rounded-xl bg-surface-container">
      <div className="relative aspect-[4/3]">
        {visible ? (
          <img
            src={image!.imageUrl}
            alt={image!.alt}
            onError={() => setFailed(true)}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <div
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center text-on-surface-variant"
            role="img"
            aria-label={'Imagen no disponible para ' + title}
          >
            <span className="material-symbols-outlined text-3xl" aria-hidden="true">
              restaurant
            </span>
            <span className="text-xs">Imagen ilustrativa no disponible</span>
          </div>
        )}
      </div>
      {visible && image && showAttribution && (
        <figcaption className="px-3 py-2 text-[11px] text-on-surface-variant">
          <span className="font-semibold text-on-surface">Imagen ilustrativa.</span> Foto de{' '}
          <a
            className="underline hover:text-brand-green"
            href={image.photographerUrl}
            target="_blank"
            rel="noreferrer"
          >
            {image.photographer}
          </a>{' '}
          en{' '}
          <a
            className="underline hover:text-brand-green"
            href={image.sourceUrl}
            target="_blank"
            rel="noreferrer"
          >
            Unsplash
          </a>
        </figcaption>
      )}
    </figure>
  );
}
