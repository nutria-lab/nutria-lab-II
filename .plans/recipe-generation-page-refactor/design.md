# Refactor local del flujo de generación de recetas

## Decisión

La página compone el flujo, el formulario presenta la entrada, la vista de revisión presenta el resultado y un hook coordina estado y solicitudes. Todas las piezas viven juntas en la carpeta de la funcionalidad. Se conserva la interfaz que usa la persona y la integración con los servicios existentes.

La alternativa de mover todo el cuerpo de la página a otro componente dejaría la misma mezcla de responsabilidades. La alternativa de introducir un store global agregaría estado compartido a un flujo que se inicia y termina dentro de la página. La extracción local deja un punto de entrada que se puede leer de arriba abajo y permite revertir la redistribución con un único cambio de frontend.

## Arquitectura

- La página mantiene la composición de encabezado, contexto, formulario, estados asíncronos y revisión. Mantiene la navegación que sale del flujo.
- El formulario recibe valores y callbacks tipados. Contiene los campos y sus ayudas y errores, conserva el mismo contrato de accesibilidad y puede compartir su validación y la construcción pura de la solicitud con el hook. Una sola fuente de verdad conserva valores, errores y validación al cambiar de fase.
- El hook conserva la carga del perfil y el ciclo de generación y confirmación. Expone acciones declarativas para editar, enviar, cancelar, seleccionar y confirmar. Conserva los controles de solicitud vigentes, incluyendo orden de respuestas, cancelación y clave de confirmación. Los servicios siguen siendo el límite de transporte.
- La revisión presenta la respuesta, incluidos recuentos, recetas reutilizadas, borradores, selección, imágenes, avisos y rechazos. Sus callbacks delegan la mutación al controlador del flujo. El estado estrictamente visual de una imagen puede permanecer en el componente que la presenta.
- Componentes auxiliares de presentación pueden agruparse con la pieza que los utiliza. Una pieza usada en varias etapas puede quedar como componente local si simplifica la composición.

## Historias y flujos

| Historia | Recorrido a preservar |
| --- | --- |
| Como persona que pide recetas, quiero elegir modalidad y criterios antes de enviar. | Carga de perfil, edición de campos y categorías, validación y foco de error, envío con el cuerpo existente. |
| Como persona que revisa una propuesta, quiero entender qué se reutilizó, qué se generó y qué falló. | Progreso o cancelación; salida completa o parcial; avisos y rechazos; imagen o alternativa visual. |
| Como persona que decide qué guardar, quiero confirmar solo mi selección y poder continuar hacia el catálogo. | Selección explícita, confirmación idempotente, expiración, recuperación en error y estado confirmado con la navegación existente. |

## Criterios de aceptación

1. La página comunica el flujo completo sin contener los campos detallados, las tarjetas de revisión ni la implementación de solicitudes.
2. Las piezas extraídas quedan en la carpeta actual de generación y se importan directamente, con tipos explícitos y sin introducir dependencias.
3. Las etiquetas, los mensajes, el orden visual, las clases y los atributos accesibles se conservan, así como los límites y valores iniciales de entrada.
4. Se conserva la secuencia de carga, generación, cancelación, revisión, confirmación y éxito. Las respuestas que lleguen fuera de orden se manejan como hoy.
5. La selección sigue ligada al preview vigente. La confirmación conserva su clave en los reintentos de una misma intención y reinicia esa clave en los puntos actuales.
6. Carga, vacío, fallo, cancelación y expiración conservan las mismas condiciones de renderizado, recuperación, foco y deshabilitación de controles.

## Evidencia y pruebas

Por pedido del usuario, trabajar con inspección estática. Revisar la correspondencia de props, opciones, dependencias y retornos, los atributos y el orden del JSX y las transiciones que usan referencias, efectos y promesas. La revisión del diff debe verificar que solicitudes, claves, limpieza, guardas y callbacks se trasladaron juntos. No crear ni ejecutar suites. Los escenarios de la tabla quedan como criterios de revisión.

## Persistencia y reversión

El refactor es del cliente. Se mantienen las operaciones HTTP, la persistencia de propuestas y recetas y sus contratos existentes. Prisma, la base y las migraciones quedan fuera del alcance. Se puede revertir el refactor restaurando la composición y los componentes locales como una unidad.
