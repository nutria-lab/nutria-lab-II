import { useNavigate } from 'react-router-dom';
import { RecipeGenerationForm } from './components/RecipeGenerationForm';
import { RecipeGenerationReview } from './components/RecipeGenerationReview';
import {
  RecipeGenerationAlerts,
  RecipeGenerationLoading,
  RecipeGenerationSuccess,
} from './components/RecipeGenerationFeedback';
import { useRecipeGeneration } from './useRecipeGeneration';

export function RecipeGenerationPage() {
  const navigate = useNavigate();
  const generation = useRecipeGeneration();
  const viewCatalog = () => navigate('/recipes');

  if (generation.profileLoading) return <RecipeGenerationLoading />;

  if (generation.phase === 'confirmed') {
    return (
      <RecipeGenerationSuccess
        savedCount={generation.savedCount}
        savedImages={generation.savedImages}
        selectedDrafts={generation.selectedDrafts}
        onViewCatalog={viewCatalog}
        onGenerateAgain={generation.resetAfterConfirmation}
      />
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-8">
      <div className="mb-6">
        <button
          type="button"
          onClick={viewCatalog}
          className="mb-4 text-sm font-semibold text-brand-green hover:underline"
        >
          ← Recetario
        </button>
        <h1
          id="recipe-generation-heading"
          tabIndex={-1}
          className="font-headline text-3xl font-bold md:text-4xl"
        >
          Proponeme recetas
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-on-surface-variant">
          Pedí una receta concreta o varias ideas por tópico. Revisá la propuesta y elegí qué
          guardar.
        </p>
      </div>
      <RecipeGenerationAlerts
        profileError={generation.profileError}
        requestError={generation.requestError}
        phase={generation.phase}
        generate={generation.generate}
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,0.65fr)]">
        <RecipeGenerationForm
          form={generation.form}
          errors={generation.errors}
          profile={generation.profile}
          phase={generation.phase}
          update={generation.update}
          changeMode={generation.changeMode}
          toggleCategory={generation.toggleCategory}
          cancel={generation.cancel}
          generate={generation.generate}
          onBack={viewCatalog}
        />
        <RecipeGenerationReview
          phase={generation.phase}
          preview={generation.preview}
          expired={generation.expired}
          selectedIds={generation.selectedIds}
          hasRequestError={Boolean(generation.requestError)}
          toggleDraft={generation.toggleDraft}
          confirm={generation.confirm}
        />
      </div>
    </main>
  );
}
