import { useEffect, useMemo, useRef, useState } from 'react';
import {
  nutritionProfileService,
  type NutritionProfile,
} from '../../../services/nutritionProfileService';
import {
  RecipeGenerationError,
  createRecipeGenerationIdempotencyKey,
  recipeGenerationService,
  type RecipeDraft,
  type RecipeGenerationMode,
  type RecipePreview,
} from '../../../services/recipeGenerationService';
import type { RecipeCategory } from '../../../services/recipeService';
import {
  INITIAL_RECIPE_GENERATION_FORM,
  toRecipeGenerationRequest,
  validateRecipeGenerationForm,
  type RecipeGenerationFormErrors,
  type RecipeGenerationFormState,
} from './recipeGenerationFormModel';

export type RecipeGenerationPhase =
  'idle' | 'generating' | 'preview' | 'confirming' | 'confirmed' | 'error' | 'expired';

export function useRecipeGeneration() {
  const [form, setForm] = useState<RecipeGenerationFormState>(INITIAL_RECIPE_GENERATION_FORM);
  const [profile, setProfile] = useState<NutritionProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [errors, setErrors] = useState<RecipeGenerationFormErrors>({});
  const [phase, setPhase] = useState<RecipeGenerationPhase>('idle');
  const [preview, setPreview] = useState<RecipePreview | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [requestError, setRequestError] = useState<RecipeGenerationError | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [savedImages, setSavedImages] = useState<Array<RecipeDraft['image']>>([]);
  const abortRef = useRef<AbortController | null>(null);
  const sequence = useRef(0);
  const confirmKeyRef = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    nutritionProfileService
      .getProfile()
      .then(value => {
        if (active) setProfile(value);
      })
      .catch(() => {
        if (active) setProfileError('No pudimos cargar tu perfil.');
      })
      .finally(() => {
        if (active) setProfileLoading(false);
      });
    return () => {
      active = false;
      abortRef.current?.abort();
    };
  }, []);

  const expired = Boolean(
    preview?.expiresAt && new Date(preview.expiresAt).getTime() <= Date.now(),
  );
  const update = <K extends keyof RecipeGenerationFormState>(
    key: K,
    value: RecipeGenerationFormState[K],
  ) => {
    setForm(current => ({ ...current, [key]: value }));
    setErrors(current => ({ ...current, [key]: undefined }));
  };

  const changeMode = (mode: RecipeGenerationMode) => {
    update('mode', mode);
    setPreview(null);
    setPhase('idle');
  };

  const toggleCategory = (value: RecipeCategory) =>
    setForm(current => ({
      ...current,
      categories: current.categories.includes(value)
        ? current.categories.filter(item => item !== value)
        : [...current.categories, value],
    }));
  const cancel = () => {
    sequence.current += 1;
    abortRef.current?.abort();
    abortRef.current = null;
    setPhase('idle');
    setRequestError(null);
  };
  const generate = async () => {
    if (phase === 'generating' || phase === 'confirming') return;
    const nextErrors = validateRecipeGenerationForm(form, profile);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      const first = Object.keys(nextErrors).find(key => key !== 'profile');
      document.getElementById(first ? 'recipe-' + first : 'recipe-generation-heading')?.focus();
      return;
    }
    sequence.current += 1;
    const id = sequence.current;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase('generating');
    setRequestError(null);
    setPreview(null);
    setSelectedIds([]);
    setSaved([]);
    setSavedImages([]);
    confirmKeyRef.current = null;
    try {
      const result = await recipeGenerationService.preview(
        toRecipeGenerationRequest(form),
        controller.signal,
      );
      if (id !== sequence.current || controller.signal.aborted) return;
      setPreview(result);
      setPhase('preview');
    } catch (caught) {
      if (id !== sequence.current || controller.signal.aborted) return;
      const next =
        caught instanceof RecipeGenerationError
          ? caught
          : new RecipeGenerationError('No pudimos generar la propuesta.', undefined);
      setRequestError(next);
      setPhase(next.isExpired ? 'expired' : 'error');
    } finally {
      if (id === sequence.current) abortRef.current = null;
    }
  };

  const toggleDraft = (draftId: string) => {
    if (phase !== 'preview' || expired) return;
    setSelectedIds(current =>
      current.includes(draftId) ? current.filter(id => id !== draftId) : [...current, draftId],
    );
    confirmKeyRef.current = null;
  };
  const confirm = async () => {
    if (!preview || phase === 'confirming' || !selectedIds.length || expired) {
      if (expired) setPhase('expired');
      return;
    }
    const ids = selectedIds.filter(id => preview.drafts.some(draft => draft.draftId === id));
    if (!ids.length) return;
    sequence.current += 1;
    const id = sequence.current;
    const controller = new AbortController();
    abortRef.current = controller;
    setPhase('confirming');
    setRequestError(null);
    const confirmationKey = confirmKeyRef.current ?? createRecipeGenerationIdempotencyKey();
    confirmKeyRef.current = confirmationKey;
    try {
      const result = await recipeGenerationService.confirm(
        preview.generationRunId,
        ids,
        controller.signal,
        confirmationKey,
      );
      if (id !== sequence.current || controller.signal.aborted) return;
      setSaved(result.items.map(item => item.id));
      setSavedImages(result.items.map(item => item.image));
      setPhase('confirmed');
    } catch (caught) {
      if (id !== sequence.current || controller.signal.aborted) return;
      const next =
        caught instanceof RecipeGenerationError
          ? caught
          : new RecipeGenerationError('No pudimos guardar las recetas.', undefined);
      setRequestError(next);
      setPhase(next.isExpired ? 'expired' : 'preview');
    } finally {
      if (id === sequence.current) abortRef.current = null;
    }
  };
  const selectedDrafts = useMemo(
    () => preview?.drafts.filter(draft => selectedIds.includes(draft.draftId)) ?? [],
    [preview, selectedIds],
  );

  const resetAfterConfirmation = () => {
    setPhase('idle');
    setPreview(null);
    setSelectedIds([]);
    setSaved([]);
    setSavedImages([]);
    confirmKeyRef.current = null;
  };

  return {
    form,
    profile,
    profileLoading,
    profileError,
    errors,
    phase,
    preview,
    selectedIds,
    requestError,
    savedCount: saved.length,
    savedImages,
    selectedDrafts,
    expired,
    update,
    changeMode,
    toggleCategory,
    cancel,
    generate,
    toggleDraft,
    confirm,
    resetAfterConfirmation,
  };
}
