import type { NutritionProfile } from '../../../services/nutritionProfileService';
import type {
  RecipeGenerationMode,
  RecipeGenerationCountMode,
  RecipeGenerationRequest,
} from '../../../services/recipeGenerationService';
import type { RecipeCategory } from '../../../services/recipeService';

export const RECIPE_GENERATION_CATEGORIES: ReadonlyArray<{
  value: RecipeCategory;
  label: string;
}> = [
  { value: 'VEGAN', label: 'Vegana' },
  { value: 'VEGETARIAN', label: 'Vegetariana' },
  { value: 'HIGH_PROTEIN', label: 'Alta en proteína' },
  { value: 'GLUTEN_FREE', label: 'Sin gluten' },
  { value: 'DAIRY_FREE', label: 'Sin lácteos' },
  { value: 'LOW_CARB', label: 'Baja en carbohidratos' },
  { value: 'OTHER', label: 'Otra' },
];

export type RecipeGenerationFormState = {
  mode: RecipeGenerationMode;
  countMode: RecipeGenerationCountMode;
  count: number;
  description: string;
  topic: string;
  categories: RecipeCategory[];
  properties: string;
  maxPrepMinutes: string;
};
export type RecipeGenerationFormErrors = Partial<
  Record<'description' | 'topic' | 'count' | 'profile', string>
>;
export const INITIAL_RECIPE_GENERATION_FORM: RecipeGenerationFormState = {
  mode: 'BATCH',
  countMode: 'TOTAL_DESIRED',
  count: 3,
  description: '',
  topic: '',
  categories: [],
  properties: '',
  maxPrepMinutes: '',
};

function properties(value: string) {
  return Array.from(
    new Set(
      value
        .split(',')
        .map(item => item.trim())
        .filter(Boolean),
    ),
  );
}
export function validateRecipeGenerationForm(
  form: RecipeGenerationFormState,
  profile: NutritionProfile | null,
): RecipeGenerationFormErrors {
  const errors: RecipeGenerationFormErrors = {};
  if (!profile) errors.profile = 'Necesitamos cargar tu perfil antes de generar recetas.';
  if (form.mode === 'SINGLE') {
    const length = form.description.trim().length;
    if (length < 10 || length > 1000)
      errors.description = 'Describí la receta con entre 10 y 1000 caracteres.';
  } else {
    const length = form.topic.trim().length;
    if (length < 3 || length > 200) errors.topic = 'Escribí un tópico de entre 3 y 200 caracteres.';
    if (!Number.isInteger(form.count) || form.count < 1 || form.count > 10)
      errors.count = 'Elegí una cantidad entre 1 y 10.';
  }
  const minutes = Number(form.maxPrepMinutes);
  if (form.maxPrepMinutes && (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440))
    errors.count = 'El tiempo máximo debe estar entre 1 y 1440 minutos.';
  return errors;
}
export function toRecipeGenerationRequest(
  form: RecipeGenerationFormState,
): RecipeGenerationRequest {
  const tags = properties(form.properties);
  return {
    mode: form.mode,
    countMode: form.mode === 'SINGLE' ? 'NEW_ONLY' : form.countMode,
    count: form.mode === 'SINGLE' ? 1 : form.count,
    ...(form.mode === 'SINGLE'
      ? { description: form.description.trim() }
      : { topic: form.topic.trim() }),
    ...(form.categories.length ? { categories: form.categories } : {}),
    ...(tags.length ? { properties: tags } : {}),
    ...(form.maxPrepMinutes ? { maxPrepMinutes: Number(form.maxPrepMinutes) } : {}),
  };
}
