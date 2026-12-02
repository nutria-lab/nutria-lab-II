import type {
  RecipeDraft,
  RecipePreview,
  ReusedRecipe,
} from '../../../../services/recipeGenerationService';
import type { RecipeGenerationPhase } from '../useRecipeGeneration';
import { RecipeGenerationDraftImage } from './RecipeGenerationDraftImage';
import { RECIPE_GENERATION_CATEGORIES } from '../recipeGenerationFormModel';

function DraftCard({
  draft,
  selected,
  onToggle,
}: {
  draft: RecipeDraft;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <article
      role="checkbox"
      tabIndex={0}
      aria-checked={selected}
      aria-label={draft.recipe.title + ', ' + (selected ? 'seleccionada' : 'no seleccionada')}
      onClick={onToggle}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          onToggle();
        }
      }}
      className={
        'cursor-pointer overflow-hidden rounded-2xl border bg-white shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-brand-green ' +
        (selected ? 'border-brand-green ring-2 ring-brand-green/20' : 'border-outline-variant/30')
      }
    >
      <RecipeGenerationDraftImage image={draft.image} title={draft.recipe.title} />
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-headline text-base font-bold">{draft.recipe.title}</h3>
            <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
              {draft.recipe.description}
            </p>
          </div>
          <span
            className={
              'flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ' +
              (selected
                ? 'border-brand-green bg-brand-green text-white'
                : 'border-outline-variant text-transparent')
            }
            aria-hidden="true"
          >
            ✓
          </span>
        </div>
        <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-on-surface-variant">
          <span className="rounded-full bg-surface-container px-2.5 py-1">
            {draft.recipe.prepMinutes + draft.recipe.cookMinutes} min
          </span>
          {draft.recipe.categories?.slice(0, 2).map(category => (
            <span key={category} className="rounded-full bg-surface-container px-2.5 py-1">
              {RECIPE_GENERATION_CATEGORIES.find(item => item.value === category)?.label ?? category}
            </span>
          ))}
        </div>
        {draft.warnings.length > 0 && (
          <div
            className="rounded-xl bg-tertiary-container/20 px-3 py-2 text-xs text-on-tertiary-container"
            role="note"
          >
            <strong>Advertencia:</strong> {draft.warnings.map(item => item.message).join(' ')}
          </div>
        )}
      </div>
    </article>
  );
}

function ReusedCard({ item }: { item: ReusedRecipe }) {
  const reasons =
    item.matchReasons
      ?.map(reason => reason.replace(/^(category|property|topic|prep-minutes):/, ''))
      .filter(Boolean) ?? [];
  return (
    <article className="rounded-2xl border border-outline-variant/30 bg-surface-container-low p-4">
      <div className="flex gap-3">
        <span className="material-symbols-outlined text-brand-green" aria-hidden="true">
          history
        </span>
        <div>
          <h3 className="font-headline text-base font-bold">
            {item.recipe?.title ?? 'Receta existente'}
          </h3>
          <p className="mt-1 text-xs text-on-surface-variant">
            Reutilizada porque coincide con tu pedido y perfil.
          </p>
          {reasons.length > 0 && (
            <p className="mt-2 text-xs text-on-surface-variant">
              Coincidencias: {reasons.join(', ')}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
function Rejected({ items }: { items: RecipePreview['rejected'] }) {
  if (!items.length) return null;
  return (
    <section
      className="rounded-2xl border border-red-200 bg-red-50 p-4"
      aria-labelledby="rejected-title"
    >
      <h3 id="rejected-title" className="font-headline text-sm font-bold text-red-900">
        No se pudieron incluir algunas propuestas
      </h3>
      {items.map((item, index) => (
        <p
          key={(item.candidateIndex ?? 'general') + '-' + index}
          className="mt-2 text-xs text-red-800"
        >
          <strong>
            {item.candidateIndex == null
              ? 'Resultado general'
              : 'Propuesta ' + (item.candidateIndex + 1)}
            :
          </strong>{' '}
          {item.errors?.map(error => error.message).join(' ') || 'No pasó la revisión.'}
        </p>
      ))}
    </section>
  );
}
function Summary({ preview }: { preview: RecipePreview }) {
  return (
    <div className="grid grid-cols-3 gap-2" aria-live="polite" aria-label="Resumen de la propuesta">
      {[
        ['Solicitadas', preview.summary.requested],
        ['Reutilizadas', preview.summary.reused],
        ['Nuevas', preview.summary.generated],
      ].map(([label, value]) => (
        <div key={String(label)} className="rounded-xl bg-surface-container-low p-3 text-center">
          <p className="text-xl font-bold">{value}</p>
          <p className="text-[11px] text-on-surface-variant">{label}</p>
        </div>
      ))}
    </div>
  );
}

type Props = {
  phase: RecipeGenerationPhase;
  preview: RecipePreview | null;
  selectedIds: string[];
  expired: boolean;
  hasRequestError: boolean;
  toggleDraft: (draftId: string) => void;
  confirm: () => Promise<void>;
};

export function RecipeGenerationReview({
  phase,
  preview,
  selectedIds,
  expired,
  hasRequestError,
  toggleDraft,
  confirm,
}: Props) {
  return (
    <section className="space-y-4" aria-labelledby="preview-title">
      <div>
        <h2 id="preview-title" className="font-headline text-xl font-bold">
          Tu propuesta
        </h2>
        <p className="mt-1 text-xs text-on-surface-variant">
          Nada se guarda hasta que lo confirmes.
        </p>
      </div>
      {phase === 'generating' && (
        <div className="space-y-3" aria-busy="true" aria-live="polite">
          <div className="h-24 animate-pulse rounded-2xl bg-surface-container" />
          <div className="h-56 animate-pulse rounded-2xl bg-surface-container" />
          <p className="text-center text-xs text-on-surface-variant">
            Generando y revisando resultados…
          </p>
        </div>
      )}
      {phase !== 'generating' && !preview && !hasRequestError && phase !== 'expired' && (
        <div className="rounded-2xl border border-dashed border-outline-variant/60 bg-surface-container-low p-8 text-center">
          <span className="material-symbols-outlined text-4xl text-brand-green" aria-hidden="true">
            auto_awesome
          </span>
          <p className="mt-3 font-headline font-bold">Todavía no hay una propuesta</p>
          <p className="mt-1 text-sm text-on-surface-variant">
            Completá el pedido y revisá las recetas antes de guardarlas.
          </p>
        </div>
      )}
      {preview && (phase === 'preview' || phase === 'expired' || phase === 'confirming') && (
        <>
          <Summary preview={preview} />
          {expired && (
            <div
              className="rounded-xl bg-amber-50 p-3 text-xs font-semibold text-on-tertiary-container"
              role="alert"
            >
              Esta propuesta expiró y ya no puede confirmarse.
            </div>
          )}
          {preview.reused.length > 0 && (
            <section className="space-y-2" aria-labelledby="reused-title">
              <h3
                id="reused-title"
                className="text-xs font-bold uppercase tracking-wider text-on-surface-variant"
              >
                Recetas existentes reutilizadas
              </h3>
              {preview.reused.map((item, index) => (
                <ReusedCard key={(item.recipe.id ?? 'reused') + '-' + index} item={item} />
              ))}
            </section>
          )}
          {preview.drafts.length > 0 && (
            <section className="space-y-2" aria-labelledby="drafts-title">
              <div className="flex justify-between">
                <h3
                  id="drafts-title"
                  className="text-xs font-bold uppercase tracking-wider text-on-surface-variant"
                >
                  Nuevas recetas para revisar
                </h3>
                <span className="text-xs text-on-surface-variant">
                  {selectedIds.length} seleccionadas
                </span>
              </div>
              <div className="space-y-3">
                {preview.drafts.map(draft => (
                  <DraftCard
                    key={draft.draftId}
                    draft={draft}
                    selected={selectedIds.includes(draft.draftId)}
                    onToggle={() => toggleDraft(draft.draftId)}
                  />
                ))}
              </div>
            </section>
          )}
          {preview.drafts.length === 0 && (
            <div className="rounded-2xl border border-outline-variant/30 bg-surface-container-low p-5 text-center">
              <p className="font-headline font-bold">No hay borradores nuevos</p>
              <p className="mt-1 text-sm text-on-surface-variant">No se guardará nada nuevo.</p>
            </div>
          )}
          <Rejected items={preview.rejected} />
          <div className="sticky bottom-2 rounded-2xl border border-outline-variant/30 bg-white/95 p-3 shadow-lg">
            <button
              type="button"
              onClick={() => void confirm()}
              disabled={!selectedIds.length || expired || phase !== 'preview'}
              className="min-h-11 w-full rounded-xl bg-brand-green px-4 py-3 text-sm font-bold text-white disabled:opacity-50"
            >
              {phase === 'confirming'
                ? 'Guardando…'
                : 'Confirmar y guardar ' +
                  (selectedIds.length ? '(' + selectedIds.length + ')' : '')}
            </button>
            <p className="mt-2 text-center text-[11px] text-on-surface-variant">
              Seleccioná al menos un borrador nuevo para confirmar.
            </p>
          </div>
        </>
      )}
    </section>
  );
}
