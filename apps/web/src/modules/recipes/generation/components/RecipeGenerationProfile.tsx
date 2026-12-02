import type { NutritionProfile } from '../../../../services/nutritionProfileService';

const DIETS: Record<string, string> = {
  VEGAN: 'Vegana',
  VEGETARIAN: 'Vegetariana',
  PALEO: 'Paleo',
  KETO: 'Keto',
  PESCATARIAN: 'Pescetariana',
  ALL: 'Sin dieta específica',
};
const RESTRICTIONS: Record<string, string> = {
  NUTS: 'Frutos secos',
  GLUTEN: 'Gluten',
  DAIRY: 'Lácteos',
  SHELLFISH: 'Mariscos',
  SOY: 'Soja',
};
const GOALS: Record<string, string> = {
  LOSE_WEIGHT: 'Bajar de peso',
  GAIN_MUSCLE: 'Ganar músculo',
  MAINTAIN: 'Mantenerme',
};
const TIMES: Record<string, string> = {
  QUICK: 'Rápido',
  STANDARD: 'Estándar',
  GOURMET: 'Sin apuro',
};

export function RecipeGenerationProfile({ profile }: { profile: NutritionProfile | null }) {
  if (!profile) return null;
  const exclusions = profile.excludedIngredients ?? [];
  return (
    <aside
      className="rounded-2xl border border-outline-variant/30 bg-surface-container-low p-4"
      aria-label="Contexto de tu perfil"
    >
      <div className="flex items-start gap-3">
        <span className="material-symbols-outlined text-brand-green" aria-hidden="true">
          verified_user
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-on-surface">Se aplicará tu perfil</h2>
          <p className="mt-1 text-xs leading-relaxed text-on-surface-variant">
            Se usa como contexto y no se puede relajar desde este pedido.
          </p>
          <dl className="mt-3 grid grid-cols-2 gap-2 text-xs">
            <div>
              <dt className="text-on-surface-variant">Objetivo</dt>
              <dd className="font-semibold">{GOALS[profile.goal] ?? profile.goal}</dd>
            </div>
            <div>
              <dt className="text-on-surface-variant">Dieta</dt>
              <dd className="font-semibold">{DIETS[profile.diet] ?? profile.diet}</dd>
            </div>
            <div>
              <dt className="text-on-surface-variant">Tiempo</dt>
              <dd className="font-semibold">
                {TIMES[profile.cookTimePreference] ?? profile.cookTimePreference}
              </dd>
            </div>
            <div>
              <dt className="text-on-surface-variant">Exclusiones</dt>
              <dd className="font-semibold">
                {exclusions.length
                  ? exclusions.map(item => RESTRICTIONS[item] ?? item).join(', ')
                  : 'Ninguna'}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </aside>
  );
}
