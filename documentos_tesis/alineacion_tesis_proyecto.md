# Alineación de la tesis ROCAP con el proyecto LaboratórioSys

## 1. Objetivo general de la tesis

La tesis propone desarrollar un sistema híbrido basado en reglas de costeo y Machine Learning para estimar montos de cotización de servicios ambientales en CORPORACIÓN ROCAP S.A.C. La intención es convertir la información comercial histórica, dispersa y heterogénea, en un conjunto de registros estructurados y verificables que permitan estimar un importe antes del IGV con mayor consistencia y trazabilidad.

En términos del proyecto actual, esto se alinea directamente con el módulo comercial y el módulo ML que ya están contemplados en la base del sistema.

---

## 2. Qué se desea lograr

Lo que se busca es una solución funcional que permita:

- registrar clientes, servicios y tipos de servicio,
- llevar un historial de costos por servicio,
- crear solicitudes y cotizaciones con versiones,
- desglosar componentes de costo por servicio,
- usar reglas explícitas para calcular el costo referencial,
- estimar un monto comercial usando IA/modelos predictivos,
- conservar trazabilidad de cada cotización y cada versión,
- comparar el monto estimado con el monto histórico y comercialmente revisado,
- preparar la base para la siguiente evolución del negocio: órdenes de servicio, laboratorio, compras e inventario.

En otras palabras, la tesis no es un documento aislado: es la lógica de negocio que el sistema debe materializar como producto digital.

---

## 3. Cómo está alineado el proyecto hoy

El proyecto ya muestra una base técnica y de negocio muy consistente con esa visión.

### 3.1. Estructura de datos ya preparada

En el schema de Prisma ya existen modelos clave para el flujo de cotización y estimación:

- `comercial_Cliente`
- `comercial_TipoServicio`
- `comercial_Servicio`
- `comercial_HistorialCostoServicio`
- `comercial_SolicitudCotizacion`
- `comercial_Cotizacion`
- `comercial_CotizacionVersion`
- `comercial_CotizacionDetalle`
- `comercial_ComponenteCostoCotizacion`
- `comercial_ParametroOfertado`
- `comercial_EntregableOfertado`
- `comercial_CondicionVersionCotizacion`

Esto refleja que el proyecto ya contempla la parte central del dominio de la tesis: clientes, servicios, cotizaciones, versiones, componentes y condiciones de oferta.

### 3.2. El flujo comercial ya tiene una primera implementación

El módulo Comercial ya permite en código:

- gestionar clientes y servicios,
- registrar solicitudes con matriz, tipo de muestra y ubicación básica,
- crear cotizaciones en borrador con una primera versión y partidas de servicio,
- enviar una cotización con precios unitarios,
- crear una nueva versión copiando las partidas de la anterior,
- mostrar el subtotal antes del IGV.

Backend y frontend pasan sus compilaciones TypeScript/build. Esto verifica consistencia de compilación, pero todavía no sustituye pruebas de integración contra PostgreSQL. El precio unitario actual lo ingresa una persona; aún no es resultado de reglas de costeo ni de Machine Learning.

Como primer diagnóstico de la carga histórica, los archivos CSV existentes registran 137 documentos. La previsualización marca 127 documentos con alguna observación, 113 sin fecha detectada y 2 con hash duplicado. Son señales para revisión; no determinan por sí solas qué documentos son cotizaciones únicas y elegibles.

### 3.3. El módulo ML ya está pensado para la misma lógica

La estructura de base de datos y la roadmap contemplan:

- predicción de costo de cotización,
- recomendación de reposición,
- dataset y ejemplos de entrenamiento,
- modelos, métricas, predicciones y evaluaciones,
- integración con la base de datos y con la lógica de negocio.

Esto encaja con el planteamiento de la tesis, donde se propone combinar:

- reglas verificables del costo,
- variables técnicas y logísticas,
- un modelo predictivo para estimar el importe comercial.

Sin embargo, la predicción de cotizaciones todavía no está implementada ni evaluada. Para alinearse con la tesis, el objetivo del modelo debe ser el importe ofertado por ROCAP antes del IGV; el costo real de ejecución es una magnitud diferente y no debe usarse como sustituto.

### 3.4. El proyecto ya está preparado para la trazabilidad que la tesis exige

La tesis destaca que la estimación debe ser trazable, con origen de los datos y revisión humana. En la base de datos del proyecto ya existen modelos que soportan esa trazabilidad, especialmente:

- `ml_Modelo`
- `ml_MetricaModelo`
- `ml_Prediccion`
- `ml_EvaluacionPrediccion`
- `comercial_CotizacionVersion`
- `datos_DocumentoCotizacionHistorica`

Esto es importante porque la tesis no busca una “predicción mágica” sin contexto, sino un sistema en el que cada estimación pueda rastrearse a una versión de cotización, a una fuente histórica y a una revisión humana.

---

## 4. Relación directa entre la tesis y el proyecto

| Aspecto de la tesis | Correspondencia en el proyecto |
| --- | --- |
| Depuración de cotizaciones históricas | Módulo `datos_...` y `comercial_...` |
| Estructura de servicios, parámetros y condiciones | `comercial_Servicio`, `comercial_CotizacionDetalle`, `comercial_CondicionVersionCotizacion` |
| Identificación de variables técnicas y logísticas | `comercial_SolicitudDetalleAmbiental`, `comercial_UbicacionMuestreoSolicitada`, `comercial_ParametroOfertado` |
| Complejidad de estimación por componentes | `comercial_ComponenteCostoCotizacion` y `comercial_HistorialCostoServicio` |
| Versionado de cotizaciones | `comercial_CotizacionVersion` |
| Predicción del importe comercial | `ml_Prediccion`, `ml_Modelo`, `ml_MetricaModelo` |
| Evaluación del error predictivo | `ml_EvaluacionPrediccion` |
| Base para ampliar a operaciones y laboratorio | módulos `operacion_...`, `laboratorio_...`, `compras_...`, `inventario_...` |

---

## 5. Qué ya está bien alineado

Se puede afirmar que el proyecto está alineado parcialmente con la tesis en estos puntos:

1. El dominio del problema es el mismo: cotizaciones de servicios ambientales.
2. La estructura funcional ya refleja la necesidad de gestionar clientes, servicios, versiones y costos.
3. La base de datos contempla entidades para predicciones y trazabilidad, aunque esas capacidades todavía no están probadas como flujo completo.
4. El flujo comercial inicial está implementado en código y compila; falta validarlo en ejecución con la base de datos.
5. La tesis aporta el enfoque metodológico y conceptual del problema; el proyecto aporta la infraestructura para implementarlo.

---

## 6. Qué falta para cerrar la alineación completa

Para que la tesis pase de una alineación de diseño a cumplimiento funcional y metodológico, falta:

- validar solicitudes, cotizaciones, envío y versionado contra PostgreSQL,
- completar las variables técnicas y logísticas requeridas por la tesis,
- implementar reglas auditables para calcular componentes verificables,
- definir y ejecutar la depuración de cotizaciones históricas elegibles de ROCAP,
- revisar y resolver las 127 observaciones de extracción, priorizando fecha, identidad del emisor y duplicados,
- crear el pipeline de entrenamiento con separación temporal y controles de fuga,
- comparar el modelo con una línea base y reportar MAE/RMSE en datos no vistos,
- presentar la estimación y su versión junto al precio revisado por una persona,
- conservar evidencia de pruebas funcionales y resultados experimentales.

Por tanto, el sistema todavía no cumple la tesis: cuenta con alineación de esquema y un primer flujo comercial, pero aún no produce ni demuestra una estimación predictiva válida.

---

## 7. Conclusión

El documento de tesis y el proyecto están relacionados, pero no son todavía equivalentes: la tesis define el problema y la metodología; el repositorio tiene una base de datos alineada y un flujo comercial inicial, mientras que las reglas, el pipeline histórico y la validación predictiva siguen pendientes.

La alineación más clara es esta:

- la tesis propone una solución híbrida para estimar montos de cotización,
- el proyecto ya tiene el flujo comercial inicial y las entidades previstas para ML,
- todavía falta construir y evaluar el motor de reglas y predicción con cotizaciones elegibles.

En conclusión, el proyecto está parcialmente alineado y aún no cumple todos los objetivos de la tesis. La compilación del código no demuestra validez predictiva; esta solo podrá afirmarse después de ejecutar el protocolo metodológico y documentar los resultados.
