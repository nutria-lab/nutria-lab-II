import { Banner } from '../../../../common/components/Banner';
import type { RecipeDraft, RecipeGenerationError } from '../../../../services/recipeGenerationService';
import type { RecipeGenerationPhase } from '../useRecipeGeneration';
import { RecipeGenerationDraftImage } from './RecipeGenerationDraftImage';

function errorText(error: RecipeGenerationError) {
  if (error.status === 400) return 'Revisá los datos del pedido y volvé a intentar.';
  if (error.status === 422)
    return 'La propuesta no pudo validarse. Podés ajustar el pedido y generar otra.';
  if (error.status === 429)
    return 'La generación está momentáneamente limitada. Esperá un momento y reintentá.';
  if (error.status === 503)
    return 'El servicio de IA no está disponible ahora. Tu pedido quedó intacto.';
  if (error.status === 409)
    return error.isExpired
      ? 'Esta propuesta expiró. Generá una nueva para continuar.'
      : 'La propuesta cambió. Generá una nueva para continuar.';
  return 'No pudimos completar la operación. Reintentá sin perder tu pedido.';
}
function errorTitle(status: RecipeGenerationError['status']) {
  if (status === 400) return 'Revisá el pedido';
  if (status === 422) return 'La propuesta necesita otro intento';
  if (status === 429) return 'Demasiadas solicitudes';
  if (status === 503) return 'Servicio no disponible';
  return 'No pudimos generar recetas';
}

export function RecipeGenerationLoading() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 md:px-8" aria-busy="true" aria-live="polite">
      <div className="h-8 w-64 animate-pulse rounded bg-surface-container" />
      <div className="mt-6 h-48 animate-pulse rounded-2xl bg-surface-container" />
    </main>
  );
}

type AlertsProps = {
  profileError: string | null;
  requestError: RecipeGenerationError | null;
  phase: RecipeGenerationPhase;
  generate: () => Promise<void>;
};

export function RecipeGenerationAlerts({
  profileError,
  requestError,
  phase,
  generate,
}: AlertsProps) {
  return (
    <>
      {profileError && (
        <div className="mb-5">
          <Banner variant="error" message={profileError} />
        </div>
      )}
      {requestError && phase === 'error' && (
        <section className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4" role="alert">
          <h2 className="font-headline font-bold text-red-900">
            {errorTitle(requestError.status)}
          </h2>
          <p className="mt-1 text-sm text-red-800">{errorText(requestError)}</p>
          <button
            type="button"
            onClick={() => void generate()}
            className="mt-3 min-h-10 rounded-xl bg-red-800 px-4 py-2 text-sm font-bold text-white"
          >
            Reintentar
          </button>
        </section>
      )}
      {phase === 'expired' && (
        <section className="mb-5 rounded-2xl border border-amber-300 bg-amber-50 p-4" role="alert">
          <h2 className="font-headline font-bold text-on-tertiary-container">
            La propuesta expiró
          </h2>
          <p className="mt-1 text-sm text-on-tertiary-container">
            Generá una nueva; no confirmamos en silencio.
          </p>
          <button
            type="button"
            onClick={() => void generate()}
            className="mt-3 min-h-10 rounded-xl bg-brand-green px-4 py-2 text-sm font-bold text-white"
          >
            Volver a generar
          </button>
        </section>
      )}
    </>
  );
}

type SuccessProps = {
  savedCount: number;
  selectedDrafts: RecipeDraft[];
  savedImages: Array<RecipeDraft['image']>;
  onViewCatalog: () => void;
  onGenerateAgain: () => void;
};

export function RecipeGenerationSuccess({
  savedCount,
  selectedDrafts,
  savedImages,
  onViewCatalog,
  onGenerateAgain,
}: SuccessProps) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 md:px-8">
      <section className="rounded-3xl border border-brand-green/20 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-brand-green text-white">
          <span className="material-symbols-outlined text-3xl" aria-hidden="true">
            check
          </span>
        </div>
        <h1 className="mt-5 font-headline text-2xl font-bold">Recetas guardadas</h1>
        <p className="mt-2 text-sm text-on-surface-variant">
          Guardamos {savedCount} {savedCount === 1 ? 'receta' : 'recetas'} en tu catálogo.
        </p>
        <div className="mx-auto mt-5 max-w-lg space-y-2 text-left">
          {selectedDrafts.map((draft, index) => (
            <div
              key={draft.draftId}
              className="flex items-center gap-3 rounded-xl bg-surface-container-low px-3 py-3 text-sm"
            >
              <div className="h-20 w-24 shrink-0">
                <RecipeGenerationDraftImage
                  image={savedImages[index] ?? draft.image}
                  title={draft.recipe.title}
                  showAttribution={false}
                />
              </div>
              <div className="flex min-w-0 flex-1 justify-between gap-3">
                <span className="font-semibold">{draft.recipe.title}</span>
                <span className="shrink-0 text-xs text-on-surface-variant">Guardada</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={onViewCatalog}
            className="min-h-11 rounded-xl bg-brand-green px-6 py-3 text-sm font-bold text-white hover:bg-brand-green-dark"
          >
            Ver catálogo
          </button>
          <button
            type="button"
            onClick={onGenerateAgain}
            className="min-h-11 rounded-xl border border-outline-variant/50 px-6 py-3 text-sm font-bold"
          >
            Generar otra propuesta
          </button>
        </div>
      </section>
    </main>
  );
}
