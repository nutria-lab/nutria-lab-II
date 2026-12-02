import type { NutritionProfile } from '../../../../services/nutritionProfileService';
import type { RecipeCategory } from '../../../../services/recipeService';
import type { RecipeGenerationMode } from '../../../../services/recipeGenerationService';
import {
  RECIPE_GENERATION_CATEGORIES,
  type RecipeGenerationFormErrors,
  type RecipeGenerationFormState,
} from '../recipeGenerationFormModel';
import type { RecipeGenerationPhase } from '../useRecipeGeneration';
import { RecipeGenerationProfile } from './RecipeGenerationProfile';

type Props = {
  form: RecipeGenerationFormState;
  errors: RecipeGenerationFormErrors;
  profile: NutritionProfile | null;
  phase: RecipeGenerationPhase;
  update: <K extends keyof RecipeGenerationFormState>(
    key: K,
    value: RecipeGenerationFormState[K],
  ) => void;
  changeMode: (mode: RecipeGenerationMode) => void;
  toggleCategory: (category: RecipeCategory) => void;
  cancel: () => void;
  generate: () => Promise<void>;
  onBack: () => void;
};

export function RecipeGenerationForm({
  form,
  errors,
  profile,
  phase,
  update,
  changeMode,
  toggleCategory,
  cancel,
  generate,
  onBack,
}: Props) {
  return (
    <section className="space-y-5" aria-labelledby="request-title">
      <div className="rounded-2xl border border-outline-variant/30 bg-white p-5 shadow-sm md:p-6">
        <h2 id="request-title" className="font-headline text-lg font-bold">
          ¿Qué querés cocinar?
        </h2>
        <p className="mt-1 text-xs text-on-surface-variant">
          La IA propone; vos decidís qué se guarda.
        </p>
        <div
          className="mt-5 grid grid-cols-2 rounded-xl bg-surface-container p-1"
          role="tablist"
          aria-label="Tipo de pedido"
        >
          {(['SINGLE', 'BATCH'] as const).map(mode => (
            <button
              key={mode}
              type="button"
              role="tab"
              aria-selected={form.mode === mode}
              onClick={() => changeMode(mode)}
              className={
                'min-h-11 rounded-lg text-sm font-bold ' +
                (form.mode === mode
                  ? 'bg-white text-brand-green shadow-sm'
                  : 'text-on-surface-variant')
              }
            >
              {mode === 'SINGLE' ? 'Una receta' : 'Varias recetas'}
            </button>
          ))}
        </div>
        <div className="mt-5 space-y-4">
          {form.mode === 'SINGLE' ? (
            <div>
              <label htmlFor="recipe-description" className="text-sm font-bold">
                Describí la receta
              </label>
              <textarea
                id="recipe-description"
                value={form.description}
                onChange={event => update('description', event.target.value)}
                aria-describedby="recipe-description-help recipe-description-error"
                aria-invalid={Boolean(errors.description)}
                rows={6}
                maxLength={1000}
                placeholder="Ej. Una cena rápida con pollo, verduras y arroz integral..."
                className="mt-2 w-full resize-y rounded-xl border border-outline-variant/50 bg-brand-cream px-4 py-3 text-sm outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/20"
              />
              <div
                id="recipe-description-help"
                className="mt-1 flex justify-between text-xs text-on-surface-variant"
              >
                <span>Entre 10 y 1000 caracteres.</span>
                <span>{form.description.length}/1000</span>
              </div>
              {errors.description && (
                <p
                  id="recipe-description-error"
                  className="mt-1 text-xs font-semibold text-error"
                  role="alert"
                >
                  {errors.description}
                </p>
              )}
            </div>
          ) : (
            <>
              <div>
                <label htmlFor="recipe-topic" className="text-sm font-bold">
                  Tópico
                </label>
                <input
                  id="recipe-topic"
                  value={form.topic}
                  onChange={event => update('topic', event.target.value)}
                  aria-describedby="recipe-topic-help recipe-topic-error"
                  aria-invalid={Boolean(errors.topic)}
                  maxLength={200}
                  placeholder="Ej. cenas vegetarianas rápidas"
                  className="mt-2 w-full rounded-xl border border-outline-variant/50 bg-brand-cream px-4 py-3 text-sm"
                />
                <p id="recipe-topic-help" className="mt-1 text-xs text-on-surface-variant">
                  Entre 3 y 200 caracteres.
                </p>
                {errors.topic && (
                  <p
                    id="recipe-topic-error"
                    className="mt-1 text-xs font-semibold text-error"
                    role="alert"
                  >
                    {errors.topic}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="recipe-count" className="text-sm font-bold">
                  Cantidad
                </label>
                <input
                  id="recipe-count"
                  type="number"
                  min={1}
                  max={10}
                  value={form.count}
                  onChange={event => update('count', Number(event.target.value))}
                  aria-describedby="recipe-count-help recipe-count-error"
                  aria-invalid={Boolean(errors.count)}
                  className="mt-2 w-full rounded-xl border border-outline-variant/50 bg-brand-cream px-4 py-3 text-sm"
                />
                <p id="recipe-count-help" className="mt-1 text-xs text-on-surface-variant">
                  Elegí entre 1 y 10.
                </p>
                {errors.count && (
                  <p
                    id="recipe-count-error"
                    className="mt-1 text-xs font-semibold text-error"
                    role="alert"
                  >
                    {errors.count}
                  </p>
                )}
              </div>
              <fieldset>
                <legend className="text-sm font-bold">¿Cómo contar la cantidad?</legend>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <label className="rounded-xl border border-outline-variant/40 p-3 text-sm">
                    <input
                      type="radio"
                      name="count-mode"
                      checked={form.countMode === 'TOTAL_DESIRED'}
                      onChange={() => update('countMode', 'TOTAL_DESIRED')}
                      className="mr-2 accent-brand-green"
                    />
                    Quiero {form.count} en total
                  </label>
                  <label className="rounded-xl border border-outline-variant/40 p-3 text-sm">
                    <input
                      type="radio"
                      name="count-mode"
                      checked={form.countMode === 'NEW_ONLY'}
                      onChange={() => update('countMode', 'NEW_ONLY')}
                      className="mr-2 accent-brand-green"
                    />
                    Quiero {form.count} nuevas
                  </label>
                </div>
              </fieldset>
            </>
          )}
          <fieldset>
            <legend className="text-sm font-bold">Filtros opcionales</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {RECIPE_GENERATION_CATEGORIES.map(category => (
                <button
                  key={category.value}
                  type="button"
                  aria-pressed={form.categories.includes(category.value)}
                  onClick={() => toggleCategory(category.value)}
                  className={
                    'rounded-full border px-3 py-2 text-xs font-semibold ' +
                    (form.categories.includes(category.value)
                      ? 'border-brand-green bg-brand-green text-white'
                      : 'border-outline-variant/50 bg-white text-on-surface-variant')
                  }
                >
                  {category.label}
                </button>
              ))}
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="recipe-properties"
                  className="text-xs font-semibold text-on-surface-variant"
                >
                  Propiedades, separadas por coma
                </label>
                <input
                  id="recipe-properties"
                  value={form.properties}
                  onChange={event => update('properties', event.target.value)}
                  placeholder="Alto en fibra, rápido"
                  className="mt-1 w-full rounded-xl border border-outline-variant/50 bg-brand-cream px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="recipe-max-time"
                  className="text-xs font-semibold text-on-surface-variant"
                >
                  Tiempo máximo (minutos)
                </label>
                <input
                  id="recipe-max-time"
                  inputMode="numeric"
                  value={form.maxPrepMinutes}
                  onChange={event => update('maxPrepMinutes', event.target.value)}
                  placeholder="Opcional"
                  className="mt-1 w-full rounded-xl border border-outline-variant/50 bg-brand-cream px-3 py-2.5 text-sm"
                />
              </div>
            </div>
          </fieldset>
          {errors.profile && (
            <p className="text-sm font-semibold text-error" role="alert">
              {errors.profile}
            </p>
          )}
          <div className="flex flex-col-reverse gap-3 border-t border-outline-variant/20 pt-5 sm:flex-row sm:justify-end">
            {phase === 'generating' ? (
              <button
                type="button"
                onClick={cancel}
                className="min-h-11 rounded-xl border border-outline-variant/50 px-5 py-3 text-sm font-bold"
              >
                Cancelar generación
              </button>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="min-h-11 rounded-xl border border-outline-variant/50 px-5 py-3 text-sm font-bold"
              >
                Volver
              </button>
            )}
            <button
              type="button"
              onClick={() => void generate()}
              disabled={phase === 'generating' || phase === 'confirming'}
              className="min-h-11 rounded-xl bg-brand-green px-6 py-3 text-sm font-bold text-white disabled:opacity-50"
            >
              {phase === 'generating' ? 'Generando propuesta…' : 'Generar propuesta'}
            </button>
          </div>
          {phase === 'generating' && (
            <p className="text-xs text-on-surface-variant" role="status" aria-live="polite">
              La IA está preparando una propuesta. Podés cancelar sin perder el pedido.
            </p>
          )}
        </div>
      </div>
      <RecipeGenerationProfile profile={profile} />
    </section>
  );
}
