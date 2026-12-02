# Plan de extracción de RecipeGenerationPage

Generado el 2026-12-02T13:08:09-03:00. Fuente de la decisión y criterios: [design.md](design.md).

## Entrada y dependencias

- [App.tsx](../../apps/web/src/app/App.tsx#L16) importa el símbolo público `RecipeGenerationPage` y lo monta en la ruta `/recipes/generate` en la línea 87. Mantener ese nombre, archivo y ruta.
- Las referencias siguientes son líneas de [RecipeGenerationPage.tsx](../../apps/web/src/modules/recipes/generation/RecipeGenerationPage.tsx) antes de extraer. La copia temporal `tmp/RecipeGenerationPage.pre-refactor.tsx` conserva ese estado para cotejo del implementador y los revisores.
- [nutritionProfileService.ts](../../apps/web/src/services/nutritionProfileService.ts) aporta `NutritionProfile` y `getProfile`. [recipeGenerationService.ts](../../apps/web/src/services/recipeGenerationService.ts) aporta tipos, error, creación de clave idempotente, `preview` y `confirm`. Reutilizar ambos contratos y dejar los servicios fuera de la edición.
- CodeGraph no tiene índice utilizable en esta sesión. Las referencias se localizaron con Git, rg y lectura local. El inventario `bundles/agent-libraries.json` y la guía `bundles/development/AGENTS.md` no están presentes en este checkout.

## Cortes

Todos los archivos de producción agregados o editados quedan directamente en `apps/web/src/modules/recipes/generation/`.

| Archivo / símbolo | Origen previo | Responsabilidad que conserva |
| --- | --- | --- |
| `RecipeGenerationPage.tsx` · `RecipeGenerationPage` | Entrada 389, encabezado y layout 602–623 y 660 | Componer carga, éxito, encabezado, alertas, formulario y revisión. Resolver navegación única al catálogo con `useNavigate` y pasar el callback. Mantener en la página el nombre exportado que importa el router. |
| `useRecipeGeneration.ts` · `useRecipeGeneration` | Estado, referencias y acciones 391–533; reinicio posconfirmación 579–585; cambio de modo 680–684 | Cargar perfil y coordinar edición, petición, selección, cancelación, confirmación y reinicio. Mantener `abortRef`, `sequence` y `confirmKeyRef` privados. Ofrecer callbacks declarativos `changeMode` y `resetAfterConfirmation` en lugar de setters del flujo. |
| `recipeGenerationFormModel.ts` | Tipos `FormState` y `Errors` 54–64, constante inicial 66–75 y funciones `properties`, `validate`, `payload` 77–117 | Declarar el modelo tipado del formulario, los valores iniciales y transformaciones puras que consume el hook. Conservar límites, mensajes, deduplicado de propiedades, valores opcionales y modalidad. Exportar sólo tipos o funciones que otros módulos consuman. |
| `RecipeGenerationForm.tsx` · `RecipeGenerationForm` | Categorías 19–27, panel 661–897 | Renderizar pedido, campos, modos, filtros, validación visible, controles y el contexto de perfil. Recibir valores, errores, estado relevante y callbacks tipados. Mantener el estado en el hook para que cancelar o reintentar conserve el pedido. |
| `RecipeGenerationProfile.tsx` · `RecipeGenerationProfile` | `ProfileContext` 141–186 y mapas de etiquetas 28–52 | Presentar el contexto de perfil vigente. Puede ser una función privada del formulario si deja ese módulo claro. |
| `RecipeGenerationReview.tsx` · `RecipeGenerationReview` | Panel 898–1016, `ReusedCard` 317–343, `Rejected` 345–370 y `Summary` 372–387 | Mostrar progreso, vacío y revisión de resultados, incluyendo contadores, reutilizadas, borradores, rechazos, expiración y acción de guardar. Los callbacks modifican el flujo en el hook. |
| `RecipeGenerationDraftImage.tsx` · `RecipeGenerationDraftImage` y `RecipeGenerationDraftCard.tsx` · `RecipeGenerationDraftCard` | `DraftImage` 188–245 y `DraftCard` 247–315 | Separar el estado visual de la imagen compartida por revisión y guardado. Mover la tarjeta de borrador a su módulo para que la revisión siga siendo legible. |
| `RecipeGenerationFeedback.tsx` · carga, avisos y éxito | Carga 535–541, éxito 542–600, avisos 624–659 y textos 119–139 | Mover los estados fuera de la composición. Las vistas reciben datos ya resueltos y callbacks de reintento, navegación y reinicio. El éxito reutiliza la imagen extraída. |

## Orden y preservación

1. Extraer modelo, imagen y tarjetas por copia de bloques sin editar JSX. Mantener la identidad y claves de las listas, los fallbacks y las atribuciones.
2. Extraer el hook junto con cada ciclo de solicitud completo. Mantener orden de actualizaciones, limpieza al desmontar, guardas de fases, selección filtrada, foco de error y conservación de la clave al reintentar la misma confirmación. El cambio de modalidad y el reinicio tras guardar reproducen exactamente sus transiciones previas.
3. Extraer formulario, revisión y estados, y cablearlos mediante props explícitas. Los callbacks de navegación siguen resolviéndose en la página. Mantener orden DOM, clases, textos, IDs, ARIA, condiciones, callbacks, feedback y deshabilitación.
4. Quitar imports que queden obsoletos. Mantener una sola fuente de verdad por estado. Mover sólo lo que ayude a separar responsabilidades y mantener privados los auxiliares de cada presentación.

## Comprobaciones estáticas

1. Ejecutar `node.exe apps/web/node_modules/typescript/bin/tsc --noEmit -p apps/web/tsconfig.json` desde la raíz con TypeScript instalado. Verificar el diagnóstico de importación y props para las nuevas piezas.
2. Ejecutar `git diff --check` y revisar el diff junto con los archivos nuevos, porque Git no incluye los no rastreados en el diff por defecto. Contrastar contra la copia temporal: botones y textos, orden visual, condiciones de guardas y deshabilitación, cache de idempotencia, cancelación, foco y navegación. Verificar con `git status --short` que el código editado esté dentro de la carpeta solicitada.
3. Una eventual falla preexistente de typecheck se separa de una falla nueva del refactor. Limitar la evidencia a inspección y compilación estática, según el pedido de no correr tests.
