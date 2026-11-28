FACULTAD DE INGENIERÍA

CARRERA DE INGENIERÍA DE SISTEMAS E INFORMÁTICA

TESIS

DESARROLLO DE UN SISTEMA BASADO EN MACHINE LEARNING PARA LA ESTIMACIÓN DE MONTOS DE COTIZACIÓN DE SERVICIOS AMBIENTALES EN CORPORACIÓN ROCAP S.A.C., 2026.

Autor:

Jorge Américo Coras Quispe

Avance académico hasta el capítulo 4: Metodología de la investigación

HUANCAYO – PERÚ

NOVIEMBRE, 2026

Resumen

La investigación propone desarrollar un sistema híbrido basado en reglas de costeo y técnicas de Machine Learning para estimar montos de cotización de servicios ambientales en CORPORACIÓN ROCAP S.A.C. durante 2026. El problema se relaciona con la dispersión de antecedentes comerciales, la heterogeneidad de los documentos y la dificultad de reutilizar información técnica y logística comparable. La revisión documental preliminar comprende 137 archivos distribuidos entre 2023 y 2026; esta cantidad corresponde a documentos localizados y no representa todavía una muestra definitiva de cotizaciones únicas y elegibles. Se propone estructurar las características de monitoreo, número de puntos y muestras, parámetros analíticos, condiciones de traslado, personal y responsabilidades logísticas. Las reglas explícitas permitirán calcular componentes verificables, mientras que los modelos de regresión podrán estimar un monto comercial de referencia antes del IGV. Metodológicamente, el estudio tendrá enfoque cuantitativo, carácter aplicado y evaluación predictiva retrospectiva, con separación temporal de conjuntos, prevención de fuga de datos y comparación contra una referencia histórica. Se utilizarán como indicadores el error absoluto medio y la raíz del error cuadrático medio, siempre sobre casos no utilizados para entrenar. El prototipo conservará trazabilidad de entradas, versión del modelo y revisión humana. A la fecha, no se han ejecutado experimentos predictivos ni pruebas funcionales definitivas; por ello, no se presentan resultados empíricos ni conclusiones de eficacia.

Palabras clave: cotizaciones de servicios ambientales; estimación de montos; Machine Learning; reglas de costeo; regresión supervisada; validación temporal.

Abstract

This study proposes the development of a hybrid system combining explicit cost rules and Machine Learning to estimate environmental service quotation amounts at CORPORACIÓN ROCAP S.A.C. in 2026. The research problem involves fragmented commercial records, heterogeneous document formats, and limited reuse of comparable technical and logistical information. A preliminary documentary inventory comprises 137 files from 2023 to 2026; this figure does not establish the final number of unique, eligible quotations. The proposed data structure records monitoring categories, sampling points, analytical parameters, staffing, transport conditions and cost responsibilities. Auditable formulas would calculate components supported by verified inputs, while supervised regression would produce a reference commercial quotation amount before value-added tax. The proposed applied, quantitative methodology uses retrospective predictive evaluation, time-aware separation of development and test data, controls against data leakage and a comparison with a historical baseline. Mean absolute error and root mean squared error will be reported using observations excluded from model training. The prototype will retain input and model-version traceability and require human approval of commercial offers. No predictive training or definitive functional tests have yet been completed; therefore, no empirical performance results are claimed.

Keywords: environmental service quotations; quotation amount estimation; machine learning; cost rules; supervised regression; temporal validation.

Índice

1. Introducción1

2. Estado del arte7

3. Marco teórico13

4. Metodología de la investigación20

Bibliografía29

1. Introducción

La cotización de servicios de monitoreo, muestreo y análisis ambiental es una decisión comercial sustentada en un alcance técnico específico. En CORPORACIÓN ROCAP S.A.C. intervienen la matriz ambiental, los parámetros requeridos, los puntos y muestras, los ensayos de laboratorio, el personal y la logística de campo. Por ello, el importe ofertado no es una cantidad uniforme: cambia con las condiciones de la solicitud y con los recursos previstos para atenderla.

Desde la perspectiva del sistema propuesto deben distinguirse tres magnitudes: (i) costo referencial, entendido como la suma de componentes técnicos y logísticos calculables mediante reglas verificables; (ii) importe comercial ofertado, que puede incorporar gastos indirectos, políticas de precio, contingencias y descuentos documentados; y (iii) costo real ejecutado, que requiere comprobantes de gastos incurridos. La variable objetivo de esta tesis es únicamente el importe comercial histórico antes del IGV. Las otras magnitudes no podrán inferirse como equivalentes sin datos adicionales.

En la literatura sobre cotizaciones, la información de configuración técnica y la trazabilidad del presupuesto constituyen condiciones relevantes para realizar comparaciones entre solicitudes. Hvam, Pape y Nielsen (2006) explican que los sistemas de configuración apoyan la elaboración consistente de ofertas complejas; sin embargo, una configuración correcta no garantiza por sí sola un importe predictivo apropiado. En el contexto de ROCAP, la configuración del servicio se entiende como el conjunto de características técnicas y logísticas conocidas antes de establecer el monto comercial, y constituye la base que permitirá observar diferencias entre cotizaciones comparables.

La complejidad se explica por la heterogeneidad de las solicitudes: una oferta de monitoreo de aire con dos filtros no representa el mismo trabajo que una evaluación de múltiples puntos de suelo. Por ello, la descripción del servicio debe modelarse mediante categorías de matriz ambiental, parámetros específicos, cantidades y responsabilidades logísticas, evitando la comparación simple de subtotales de servicios distintos.

En la información empresarial que sustenta este trabajo, la revisión preliminar del conjunto entregado para 2023–2026 identificó 137 archivos ubicados en carpetas por año (22, 44, 40 y 31, respectivamente); esa cifra corresponde a documentos, no a cotizaciones únicas ni al tamaño definitivo de la muestra. Se reconocieron estructuras heterogéneas, archivos posiblemente duplicados, versiones, discrepancias entre nombres y fechas, y documentos de proveedores. La información requiere depuración y conciliación antes de convertirse en registros aptos para modelado predictivo (CORPORACIÓN ROCAP S.A.C., documentación comercial interna, 2023–2026).

En términos de soporte documental, el inventario preliminar comprende 124 PDF y 13 Word. En ocho archivos Word la recuperación automática de texto fue insuficiente, por lo que su contenido debe verificarse en la fuente original antes de decidir elegibilidad. El año asignado a la carpeta, por sí solo, no confirma la fecha de emisión ni el número de solicitudes independientes.

Según la información operativa proporcionada al investigador, existe una regla operativa de S/ 120 para el encargado y S/ 60 para el ayudante (S/ 180 para el equipo). La unidad temporal —jornada, servicio u otra— y la vigencia deben confirmarse. En 27 partidas de 2026, los importes unitarios comerciales recuperados para pago a monitoristas se ubican entre S/ 150 y S/ 300; no representan salarios individuales verificados. Ejemplos: COT-15-2026-RO (S/ 220), COT-20-2026-RO (S/ 150), COT-36-2026-RO (S/ 300 por unidad) y COT-5-2026-RO (S/ 250).

La cotización externa R-LAB N.° 2311020-V2 (9 de noviembre de 2023, p. 3) registra S/ 100 por el ensayo de dos filtros PM2.5, S/ 189.75 de gastos operativos y administrativos y S/ 80 de servicio rápido: S/ 369.75 antes del IGV. Es una oferta de proveedor a ROCAP y NO una venta de ROCAP; se utilizará para el catálogo de tarifas, nunca como una cotización objetivo del entrenamiento.

En la extracción textual previa se halló la palabra «combustible» en 18 documentos y «camioneta» en 38; estas menciones no acreditan litros, rendimiento o kilometraje real. Se registraron alquileres de camioneta por día con tarifas diferentes, por ejemplo S/ 250, S/ 400 y S/ 600 en propuestas de 2026. Los importes no son comparables sin verificar servicio, ruta, vehículo y qué incluye el alquiler.

COT-36-2026-RO (p. 2) consigna un subtotal técnico de S/ 22,080 y uno administrativo de S/ 1,850. Su suma es S/ 23,930, aunque la línea de subtotal general registra S/ 23,630 (diferencia S/ 300). El IGV S/ 4,307.40 y total S/ 28,237.40 corresponden a S/ 23,930. El sistema deberá señalar la inconsistencia y requerir conciliación; no corregirá el valor original sin autorización.

Otras incidencias documentales refuerzan el control de identidad de registros: COT-32-2026-RO presenta numeración discordante entre portada y una página interna; COT-60-2026-RO-V2 remite a gastos compartidos con COT-57-2026-RO; y existen versiones con coincidencias textuales en el historial. Estas situaciones requieren un identificador de solicitud/proyecto, un grupo de versiones y una fuente/página por cada campo extraído.

En conjunto, el problema verificable es la falta de un registro estructurado, consistente y trazable de antecedentes comerciales capaz de soportar estimaciones para solicitudes nuevas. Aunque las cotizaciones contienen importes, no documentan necesariamente el gasto ejecutado, el rendimiento de una camioneta ni el consumo individual de reactivos. De ahí que el estudio deba evaluar la capacidad de reproducir montos ofertados históricos y no prometer optimización de costos reales o márgenes empresariales.

La heterogeneidad descrita también impide aplicar de forma inmediata un algoritmo de aprendizaje supervisado sobre el inventario completo. Para construir ejemplos de entrenamiento debe identificarse primero qué documentos corresponden a ofertas emitidas por ROCAP, cuáles son presupuestos de proveedores, qué archivos representan revisiones del mismo proyecto y qué campos están disponibles antes de decidir el precio. En particular, la inclusión indiscriminada de un subtotal final como predictor produciría una estimación artificialmente favorable, al contener directa o indirectamente el resultado que se desea predecir.

La problemática que se abordará es, por consiguiente, técnica y empíricamente delimitada: desarrollar un procedimiento reproducible para convertir antecedentes comerciales en registros elegibles, combinar reglas de costo verificables con un modelo de regresión y evaluar si la estimación resultante ofrece menor error frente a una línea base histórica. La existencia de 137 archivos es únicamente el punto de partida documental; su número de casos utilizables se establecerá después de la auditoría de calidad.

Problema general: ¿Cómo desarrollar un sistema híbrido basado en reglas de costeo y Machine Learning para estimar montos de cotización de servicios ambientales en CORPORACIÓN ROCAP S.A.C., 2026?

Problemas específicos:

PE1: ¿Cómo depurar y estructurar las cotizaciones históricas verificables?

PE2: ¿Cómo representar los componentes técnicos y logísticos conocidos antes de fijar el importe?

PE3: ¿Cómo implementar el mecanismo de reglas y la estimación predictiva?

PE4: ¿Qué error presenta la estimación del sistema frente a una referencia histórica sobre cotizaciones no vistas?

La evaluación se restringirá al importe ofertado antes del IGV, medido en soles, para propuestas ambientales con alcance comparable. Si se pretende estimar por separado combustible o reactivos mediante Machine Learning, esas tareas se considerarán submodelos opcionales sujetos a disponer de datos reales independientes, no como resultados ya logrados.

Objetivo general: Desarrollar un sistema híbrido basado en reglas de costeo y Machine Learning para la estimación de montos de cotización de servicios ambientales en CORPORACIÓN ROCAP S.A.C., 2026.

Objetivos específicos:

OE1: Estructurar y verificar cotizaciones históricas del periodo 2023–2026.

OE2: Formalizar variables técnicas, tarifarias y logísticas disponibles antes de la cotización.

OE3: Diseñar e implementar un prototipo de consulta con reglas explícitas y un predictor de regresión.

OE4: Evaluar el error predictivo frente a una referencia histórica y comprobar funcionalmente el prototipo.

La correspondencia operativa es directa: el objetivo 1 producirá un conjunto elegible y trazable; el 2, un diccionario y reglas auditables; el 3, un prototipo versionado; y el 4, una evaluación con registros no vistos y lista de cotejo funcional. Estos productos son previstos y aún no constituyen resultados obtenidos.

Hipótesis general de evaluación: el modelo seleccionado podría presentar un MAE inferior al de la referencia histórica calculada sobre las mismas cotizaciones de prueba. La hipótesis será contrastada solo después de depurar los registros y ejecutar el protocolo de evaluación; no se presenta como un resultado alcanzado.

Práctica: la centralización y trazabilidad de los antecedentes facilitarían la elaboración de referencias económicas sujetas a revisión comercial. Tecnológica: una arquitectura híbrida permite calcular de forma reproducible los componentes conocidos y reservar Machine Learning para las variaciones que no se explican por una regla fija. Metodológica: separar versiones de solicitudes, controlar faltantes y evaluar periodos posteriores reduce el riesgo de sobreestimar la capacidad predictiva. Académica: el estudio examina una aplicación específica de regresión supervisada en servicios ambientales con información documental heterogénea (Breiman, 2001; Chen & Guestrin, 2016; Grinsztajn et al., 2022).

Fundamento científico aplicado: Nguyen et al. (2023) estudian un sistema digital de estimación de costos con datos históricos y reglas de dominio en la industria aeroespacial; Boresta et al. (2024) combinan asignación de costos de servicios y modelos de regresión; y Hajj Chehade et al. (2024) abordan la estimación de tiempo para la fijación de ofertas industriales. Su convergencia respalda la pertinencia de un sistema de apoyo a cotizaciones, aunque ninguno demuestra que el modelo de ROCAP alcanzará determinada precisión.

La contribución esperada no reside en crear una fórmula universal de precios. Reside en una arquitectura auditable y replicable, ajustada a la información empresarial, que distinga: (a) datos de entrada comprobables; (b) reglas explícitas de cálculo; (c) estimación estadística; y (d) revisión comercial. Las mejoras de desempeño serán una hipótesis técnica a contrastar, no una consecuencia que se dé por demostrada al instalar el sistema.

Justificación de medición: el valor de incorporar Machine Learning no debe suponerse por introducir un algoritmo. Debe verificarse si reduce el error respecto de una referencia sencilla definida con el historial de entrenamiento; la comparación podrá informar tanto resultados favorables como no favorables. Los beneficios de rapidez comercial o rentabilidad requieren mediciones adicionales y no se incorporan a los objetivos principales de este avance.

La unidad de análisis será una cotización emitida por ROCAP, asociada a una solicitud y alcance identificables, con monto antes del IGV verificable. La selección se limitará a propuestas de monitoreo y análisis ambiental comparables; servicios mixtos sin desglose verificable, propuestas recibidas de proveedores y documentos duplicados se clasificarán como pendientes o excluidos según criterios explícitos. No se pretende evaluar inventarios, compras ni desempeño de proveedores, ni afirmar reducciones de tiempo, rentabilidad o costos reales sin mediciones adicionales.

El periodo inicial corresponde a documentos emitidos entre 2023 y la fecha de corte verificable de 2026. La fecha de modificación del archivo y la carpeta de almacenamiento no sustituirán la fecha documentada de emisión. Un paquete que incluya EVAP, charlas o recolección de residuos solo será elegible si el monto completo corresponde al alcance definido, o si existe desglose autorizado y comprobable; no se distribuirán arbitrariamente gastos compartidos.

El sistema será un prototipo de apoyo a decisión: ingreso de especificaciones, validación, cálculo de componentes con reglas, estimación comercial antes del IGV, indicación de advertencias, revisión humana y persistencia de entradas y versiones. Quedan expresamente fuera del estudio la gestión integral de inventarios, requisiciones, compras, órdenes de trabajo y facturación.

La variable objetivo Y será el monto comercial histórico de la cotización emitida por ROCAP antes del IGV (S/). Las variables predictoras X, siempre disponibles antes de fijar el precio, podrán incluir matriz ambiental, parámetros, número de puntos y muestras, ensayos solicitados, destino del monitoreo, personal y jornadas previstas, equipo/vehículo requeridos y responsabilidades de logística. Toda variable estará acompañada de su origen, fecha y tratamiento de datos faltantes.

Reglas propuestas de costeo: C_personal = Σ(número de trabajadores por rol × días efectivos × tarifa por rol y unidad confirmada); C_combustible = (kilómetros totales previstos ÷ rendimiento observado del vehículo en km/L) × precio vigente por litro; C_laboratorio = Σ(cantidad de ensayos × tarifa vigente verificada) + servicios adicionales documentados. El total referencial por componentes es distinto de Y; el costo de reactivos solo se incorpora si existe evidencia de consumo interno y no está ya incluido en la tarifa de ensayo.

En una primera versión, Random Forest y XGBoost pueden considerarse algoritmos candidatos para el predictor del importe comercial, siempre que el número de observaciones elegibles sea suficiente. La selección se efectuará con registros de desarrollo y se comparará contra una mediana histórica segmentada por tipo de servicio. Si no existe evidencia suficiente para un componente predictivo, el sistema mantendrá reglas verificables y no generará una predicción ficticia.

2. Estado del arte

Para situar los antecedentes se utilizó el compendio bibliográfico aportado, que reúne 25 tesis nacionales y 10 artículos científicos internacionales. Se priorizaron las fuentes que analizan cotización, presupuestación, estimación de costos por servicio, representación de variables económicas o aprendizaje supervisado aplicado a ofertas. Se distinguen fuentes centrales, complementarias y de alcance distinto. Los trabajos de inventario y reposición no se utilizan para justificar módulos ajenos al objetivo. La clasificación detallada de las 35 fuentes figura en el Anexo A como inventario crítico de pertinencia, no como declaración de revisión sistemática tipo PRISMA.

En este trabajo, el corpus de ROCAP constituye evidencia empresarial primaria y se diferencia de la literatura científica externa. El primero permite caracterizar la estructura real de las cotizaciones, mientras que la segunda fundamenta las decisiones metodológicas. Los datos comerciales no son indicadores de exactitud predictiva y no se presentarán como resultados de experimentación.

Hvam et al. (2006) estudiaron un sistema de configuración de productos para apoyar la elaboración de presupuestos de equipos industriales complejos. Su contribución destaca que las reglas y catálogos estandarizados mejoran la consistencia de las propuestas. La transferencia al caso ROCAP es conceptual: un catálogo de servicios ambientales, parámetros y condiciones de ejecución puede estructurar el ingreso de datos, aunque ese antecedente no demuestra la exactitud de un predictor monetario en monitoreo ambiental.

En Perú, Rios Rojas y Sanchez Alvitez (2022) desarrollaron una plataforma web orientada a cotizaciones de exámenes de salud ocupacional, vinculando información de clientes y perfiles de atención. Espinoza Reina (2024) trabajó con un sistema web de cotizaciones en una imprenta de Huancayo y examinó indicadores del proceso. Estos estudios respaldan la organización de registros y la automatización del flujo de cotización, pero sus indicadores de tiempo y aceptación no equivalen al error de predicción del monto comercial.

Herna Hurtado y Mateo Camavilca (2022), incluidos en el compendio aportado, abordan una aplicación web de cotización de suministros. En conjunto, los casos nacionales muestran que digitalizar una solicitud puede reducir dispersión documental y formalizar el flujo de atención; sin embargo, no basta para fundamentar una mejora de predicción monetaria, porque sus evidencias se relacionan principalmente con proceso, usabilidad o manejo de solicitudes.

Para ROCAP, esta línea se traduce en cuatro requisitos: catálogo normalizado de matriz y parámetros; identificación de la solicitud y sus versiones; registro diferenciado de qué conceptos asume cliente o empresa; y trazabilidad desde cada campo utilizado hasta la página original. Sin estos elementos, una interfaz más rápida podría reproducir inconsistencias del histórico sin resolver la estimación del monto.

Nguyen et al. (2023) proponen digitalizar la estimación de costos en una empresa aeroespacial mediante la integración de datos documentales, conocimiento del negocio, modelos basados en datos y herramientas de optimización. El estudio valida la viabilidad de coordinar reglas y modelos para apoyar cotizaciones, pero su objetivo original es el costo industrial del producto, mientras que ROCAP utilizará como Y el monto comercial ofertado en documentos de servicios ambientales.

Boresta et al. (2024) presentan un marco que combina investigación de operaciones y Machine Learning para predecir la asignación de costos de servicios logísticos que comparten recursos. Emplean modelos de regresión y atributos relacionados con distancias y condiciones de servicio. Su principal transferencia es metodológica: atender gastos compartidos y rutas al formular un presupuesto. La distancia no equivale por sí sola a combustible consumido, y una distribución optimizada de costos operativos no es idéntica al importe de una oferta comercial.

Hajj Chehade et al. (2024) estudian la estimación de tiempos de fabricación para fijar ofertas personalizadas en metalurgia. La combinación de conocimiento experto y variables documentales respalda representar el trabajo técnico antes de presupuestarlo. En ROCAP, el equivalente sería codificar parámetros, puntos, muestras y jornadas previstas; no es válido trasladar resultados de producción metalúrgica a la precisión esperada de los servicios ambientales.

La lectura crítica conjunta de estas tres publicaciones sugiere que la automatización de cotizaciones funciona mejor como sistema de apoyo que combina información estructurada, reglas verificables, predicción y revisión humana. No demuestra, por sí sola, que una compañía con un historial documental pequeño logre estimaciones suficientemente estables.

El interés de estos estudios no reside en trasladar literalmente sus modelos a un laboratorio ambiental. Por ejemplo, el costo logístico asignado a clientes en Boresta et al. (2024) y el tiempo industrial pronosticado por Hajj Chehade et al. (2024) corresponden a objetivos de aprendizaje diferentes del monto comercial antes del IGV. Lo transferible es el procedimiento de definir adecuadamente la variable objetivo, estructurar predictores anteriores a la decisión y comparar con métodos convencionales.

Los componentes de personal y laboratorio de ROCAP presentan una diferencia fundamental entre tarifa y costo. El valor S/ 180 informado por el investigador es una regla interna a confirmar y no reemplaza las partidas comerciales históricas. Del mismo modo, R-LAB ofrece una tarifa externa con ensayo, administración y urgencia; no permite recuperar el costo unitario de cada reactivo. Un sistema científico debe conservar separadas estas fuentes y su vigencia.

Mirasçı y Aksoy (2025), en el compendio internacional proporcionado, estudian modelos de predicción de precios de materiales metálicos para decisiones de compra. Su contribución es ilustrar que los precios de insumos pueden variar con el tiempo y ser objeto de análisis predictivo. Dado que se trata de adquisición de materiales y no de servicios ambientales, constituye un antecedente complementario, no evidencia de que ROCAP disponga de datos suficientes para predecir reactivos.

Respecto del combustible, la regla física basada en kilómetros, rendimiento y precio por litro es el punto de partida y no requiere aprendizaje automático. Un modelo predictivo para litros consumidos exigiría datos de viajes completos, tipo de vía, vehículo y carga; al no aparecer sistemáticamente en las cotizaciones revisadas, ese submodelo debe quedar como posible extensión condicionada. La empresa puede utilizar la distancia y las condiciones logísticas como predictores del monto ofertado, evitando incluir subtotales comerciales que revelen directamente Y.

Las partidas compartidas, como la referencia de COT-60-2026-RO-V2 a otro presupuesto de la misma ubicación, refuerzan la necesidad de un campo «proyecto/grupo de costos» y reglas que impidan sumar dos veces un gasto común. La conciliación debe ser documental y aprobada, sin inventar cómo se repartió el costo entre propuestas.

En servicios ambientales, el número de muestras, los ensayos y la logística se modifican entre contratos. La variación observada en pagos de monitoristas y en alquiler de camionetas en las ofertas no permite identificar, sin fuentes adicionales, un costo unitario fijo por kilómetro o por trabajador. Un proceso de aprendizaje solo puede capturar regularidades reales cuando esos atributos se registran en forma consistente y existen suficientes ejemplos distintos.

Las cotizaciones históricas de un laboratorio externo se consideran documentos auxiliares para sustentar tarifas y categorías analíticas. No son observaciones de la variable de salida porque el emisor, alcance y política comercial son diferentes. El sistema debe conservar ese origen para evitar que los precios de compra y los importes de venta se conviertan en una misma columna de entrenamiento.

Breiman (2001) fundamentó Random Forest, un conjunto de árboles que permite representar relaciones no lineales y combinaciones de predictores. Chen y Guestrin (2016) desarrollaron XGBoost, basado en potenciación de árboles y optimización computacional. Ambos métodos son candidatos razonables para datos tabulares con variables mixtas —por ejemplo, tipo de matriz, cantidad de muestras y responsabilidades logísticas—, pero su conveniencia para ROCAP debe decidirse a partir del tamaño efectivo, la calidad de los registros y una validación empírica futura.

Grinsztajn et al. (2022) analizaron el rendimiento de modelos de árboles frente a alternativas de aprendizaje profundo en conjuntos tabulares y encontraron ventajas frecuentes para los primeros en escenarios estudiados. Esto justifica considerar modelos basados en árboles como línea de trabajo, sin trasladar sus métricas al conjunto de ROCAP. Tampoco sería correcto afirmar que Random Forest o XGBoost superarán una mediana histórica sin pruebas sobre casos no utilizados en el ajuste.

El compendio incluye investigaciones sobre XGBoost, redes neuronales y predicción de inventarios, como Burgos Osorio y Lozano Malca (2024), Flores Taquiri y Montalvo Celis (2024) y Manrique Rodriguez (2025). Estas fuentes pueden orientar preparación de datos y comparación de modelos, pero tienen variable objetivo, escala y dinámica diferentes. Por ello, ninguna justifica copiar porcentajes de exactitud a ROCAP ni decidir el algoritmo por una métrica aislada.

La selección de algoritmos deberá priorizar el tamaño final de la base elegible, categorías disponibles, faltantes, estabilidad temporal y explicabilidad. Un modelo complejizado sin suficientes registros puede sobreajustarse; la mediana histórica por clase de servicio seguirá siendo una referencia obligatoria. Si las variantes de una misma solicitud se distribuyen en conjuntos distintos, las métricas resultantes tendrían sesgo optimista.

2.6. Calidad de los datos, fuga de información y validación

El historial de ROCAP presenta, en la revisión documental preliminar, heterogeneidad de formatos, posibles duplicados, versiones y partidas no homogéneas. Una unidad repetida no debe aparecer simultáneamente en entrenamiento y prueba. Asimismo, los precios unitarios, subtotales e impuestos de la cotización objetivo no pueden utilizarse como predictores del mismo monto si revelan directamente la respuesta, porque producirían fuga de información.

Hyndman y Athanasopoulos (2021) explican la necesidad de separar información de ajuste y de evaluación para estimar el desempeño frente a observaciones nuevas. En ROCAP se plantea, sujeto a elegibilidad suficiente, desarrollar con registros verificables de 2023–2025 y reservar 2026 como prueba final, sin utilizar esta última etapa para escoger variables ni ajustar hiperparámetros. El error absoluto medio (MAE) y la raíz del error cuadrático medio (RMSE), ambos expresados en soles, permitirán contrastar el predictor con una referencia histórica calculada solo sobre el conjunto de desarrollo.

La regla de partición se establecerá antes del ajuste. El historial de 2026 solo funcionará como prueba final si hay suficientes observaciones y no comparte solicitudes, versiones o proyectos con los periodos de entrenamiento. En caso contrario, se redefinirá y justificará un esquema temporal sin observar resultados del conjunto final. Los faltantes se codificarán explícitamente como «no consta», sin confundirlo con «no requiere» o con cero.

La métrica principal será MAE = (Σ |Yᵢ − Ŷᵢ|) / n; como apoyo se reportará RMSE = √[(Σ (Yᵢ − Ŷᵢ)²) / n]. Ambos representan soles de error sobre montos antes del IGV, no porcentajes de precisión. Para evitar conclusiones engañosas, el sistema se contrastará contra una mediana histórica de servicios equivalentes, con respaldo global documentado cuando falte un grupo comparable. Ningún valor de MAE, RMSE o mejora ha sido medido todavía.

La separación temporal permite simular una situación de uso real: un sistema entrenado con información anterior debe realizar estimaciones para solicitudes posteriores. El orden temporal no basta si una versión del mismo proyecto aparece a ambos lados de la partición. Para ese caso se emplearán agrupaciones por solicitud y un criterio documentado de exclusión o asignación completa al mismo periodo.

En cuanto a datos faltantes, “no consta” no es sinónimo de un gasto igual a cero. Una oferta puede omitir información de movilidad porque la asume el cliente, porque la asumió ROCAP o simplemente porque no fue consignada. El procedimiento de codificación y tratamiento de faltantes se realizará sin consultar los ejemplos reservados para prueba final.

Los antecedentes disponibles aportan soluciones de organización de cotizaciones y métodos generales de predicción, pero no resuelven directamente la estimación de montos comerciales de propuestas de monitoreo ambiental elaboradas a partir de archivos heterogéneos. El vacío abordable en esta investigación es operativo y metodológico: depuración trazable del historial, representación explícita de condiciones del servicio, combinación de cálculos auditables con regresión y comparación sobre cotizaciones futuras no vistas.

La contribución propuesta será un prototipo que genere una estimación referencial antes del IGV, conserve la versión del modelo y las características de la solicitud, identifique datos faltantes o fuera de alcance y solicite revisión comercial. Su utilidad predictiva se determinará únicamente al realizar las pruebas; hasta entonces, la revisión del estado del arte sustenta la pertinencia del enfoque, no su superioridad empírica.

El vacío no se formula como ausencia universal de soluciones inteligentes para cotizaciones. Se delimita a una combinación específica, documentada en ROCAP, de histórico no normalizado, reglas de personal y logística por confirmar, tarifas externas de laboratorio y necesidad de estimar montos comerciales antes del IGV. La novedad que podrá defenderse dependerá de la calidad de la integración, de la trazabilidad de las reglas y del desempeño medido en el contexto estudiado.

2.9. Síntesis del estado del arte

La revisión muestra asimismo una diferencia entre la estimación de costos internos y la predicción de precios comerciales. Los estudios de costos industriales y logísticos se apoyan en actividades efectivamente ejecutadas, tiempos o consumos registrados; las cotizaciones de ROCAP son ofertas que pueden incluir decisiones comerciales que no se desprenden linealmente de los componentes observados. La propuesta metodológica evita afirmar que una tarifa ofertada sea equivalente al gasto incurrido. Este criterio resulta esencial para definir la variable de salida y para interpretar de manera correcta cualquier métrica futura.

La literatura consultada tampoco justifica por sí sola seleccionar Random Forest o XGBoost como modelo definitivo. Ambos se considerarán alternativas técnicas susceptibles de evaluación, pero la magnitud del conjunto disponible, la dispersión de montos por categoría y la estabilidad temporal pueden favorecer un método más simple. El aporte científico esperado será la comparación documentada entre la referencia histórica y una regresión reproducible, no la adopción nominal de un algoritmo de moda.

3. Marco teórico

Una cotización es una propuesta comercial emitida a partir de un alcance de servicio identificado. Para ROCAP, ese alcance puede incluir matrices ambientales (agua, aire, suelo y otras expresamente identificadas), parámetros de análisis, puntos de monitoreo, muestras, jornadas, personal y condiciones logísticas. Una cotización puede contener varios renglones o servicios; sin embargo, para la evaluación principal del estudio la unidad de análisis será la cotización completa emitida y verificable, no cada renglón por separado. Esta decisión evita tratar como observaciones independientes importes que comparten cliente, ruta, logística y condiciones comerciales.

La literatura sobre sistemas de configuración de ofertas plantea que la estructuración de características del servicio facilita la consistencia y trazabilidad del proceso de cotización (Hvam et al., 2006). Los antecedentes nacionales sobre aplicaciones web de cotización justifican organizar catálogos, solicitudes y versiones, pero no prueban por sí mismos que un algoritmo pronostique montos correctamente (Rios Rojas & Sanchez Alvitez, 2022; Espinoza Reina, 2024).

Una cotización describe una propuesta económica asociada a un conjunto de actividades y condiciones. Para convertirla en una observación analítica es necesario definir una relación uno a uno entre la solicitud comercial y el registro de entrenamiento: una fila del detalle de parámetros no puede tratarse como una solicitud independiente, porque comparte con las demás el mismo monto total y las mismas condiciones de alcance.

La definición de una unidad principal evita inflar artificialmente el tamaño de la muestra. Los detalles técnicos podrán almacenarse en una estructura subordinada y agregarse mediante variables como número de parámetros, cantidad de ensayos o recuentos por matriz ambiental, siempre que sean conocidos antes de emitir la oferta.

El costo operativo corresponde a los recursos efectivamente utilizados en una actividad; la tarifa de proveedor es el importe ofrecido por un tercero para un servicio; el monto de cotización es el valor comercial presentado por ROCAP, que puede incorporar gastos, cargos indirectos, ajustes y decisiones de negociación. Los documentos de cotización no acreditan automáticamente pagos ejecutados, costos contables reales ni rentabilidad. Por consiguiente, la variable objetivo de Machine Learning será exclusivamente el monto histórico ofertado antes del IGV, previamente verificado.

Como antecedente documental, la cotización externa de R-LAB N.° 2311020-V2 presenta importes diferenciados para ensayo, gastos operativos y servicio rápido. Esto respalda la necesidad de conservar partidas y procedencia de las tarifas; no demuestra el costo unitario interno de cada reactivo ni autoriza desagregar importes que el proveedor presentó de forma conjunta.

La suma de los costos verificables puede expresarse como C_base = C_personal + C_laboratorio + C_movilidad + C_otros, siempre que no se duplique una partida ni se asuman valores ausentes. Esta expresión define un auxiliar de cálculo y no se identifica necesariamente con el monto comercial M_oferta. La relación entre ambos puede verse afectada por costos indirectos, riesgo operativo, descuentos y decisiones autorizadas no registrados explícitamente.

Cuando alguna partida es financiada directamente por el cliente, la regla no debe restar una cantidad arbitraria: debe registrar el responsable y calcular únicamente el componente atribuible a ROCAP, si existe evidencia suficiente para hacerlo. Las diferencias entre valores calculados y cotizados servirán para auditoría documental, no para etiquetar automáticamente el precio como correcto o incorrecto.

Según la información comunicada por el investigador, existe una referencia operativa de S/ 120 para el encargado y S/ 60 para el ayudante, equivalente a S/ 180 por la participación de ambos. Antes de automatizarla, ROCAP deberá confirmar a qué unidad corresponde (por jornada, actividad, comisión u otra), su vigencia y si comprende cargas o viáticos. Si se confirma una tarifa por jornada, la regla propuesta sería CP = D × (120 × NE + 60 × NA), donde D representa jornadas, NE el número de encargados y NA el número de ayudantes; de otro modo se reformulará según la unidad empresarial validada.

La observación de partidas históricas denominadas «pago a monitoristas» con valores distintos no contradice necesariamente la regla comunicada: podrían referirse a otra cantidad, alcance, unidad o componente comercial. Por ello se preservará el importe original y se registrará la unidad documentada, evitando multiplicar por dos una fila que ya remunera a dos personas.

El registro operativo facilitado por el investigador señala S/ 120 para el encargado y S/ 60 para el ayudante; su agregación produce S/ 180 por equipo en la unidad de servicio correspondiente. Antes de utilizar este dato como tarifa estándar debe establecerse si corresponde a jornada, servicio u otra unidad, y desde qué fecha se encuentra vigente. Para varias jornadas, la fórmula sería C_personal = Σ_j (n_enc,j × tarifa_enc,j + n_ayu,j × tarifa_ayu,j) × jornadas_j, condicionada a que las unidades de pago sean efectivamente homogéneas.

La tarifa que figura en la propuesta comercial no demuestra por sí misma el desembolso salarial. Por esa razón se registrarán por separado el pago interno autorizado, la partida de personal incluida en la oferta y el número de trabajadores o jornadas; una relación de ambos solo podrá establecerse con documentos empresariales adicionales.

Los ensayos de laboratorio se diferencian por parámetro, matriz, metodología, número de muestras, plazo de entrega, proveedor y condiciones de contratación. Cuando exista una tarifa válida conocida antes de cotizar, podrá calcularse CL = Σ(qi × ti) + A, donde qi es el número de ensayos del tipo i, ti su tarifa verificada y A representa cargos adicionales documentados. En caso de paquetes integrados, deberá registrarse el precio del paquete sin distribuirlo artificialmente entre reactivos, personal del laboratorio y administración.

Si ROCAP cuenta en el futuro con consumos reales de reactivos, precios de adquisición y rendimientos, estos datos podrán alimentar un módulo de costeo interno diferenciado. Los archivos de cotizaciones comerciales entregados no permiten asegurar que esa desagregación existe para todos los casos; por eso el uso de reactivos como variable predictora queda sujeto a evidencia y disponibilidad previa a la emisión del precio.

Para cada ensayo analítico, la estructura mínima deberá identificar parámetro, matriz, unidad, cantidad, proveedor o área de laboratorio, tarifa vigente y cargos complementarios comprobables. El costo de los reactivos solo podrá añadirse como componente independiente si no está ya incorporado en el precio del análisis y si existen consumos o precios documentados. Esta regla evita duplicar el reactivo cuando el laboratorio factura un precio integral por ensayo.

Las ofertas externas pueden introducir cargos administrativos, de urgencia o transporte de muestras. El ejemplo R-LAB refleja precisamente esa composición, sin que ello implique que las mismas proporciones sean aplicables a otras propuestas o periodos. La interfaz deberá conservar un catálogo de servicios y sus versiones para que una estimación pueda reconstruirse posteriormente.

El gasto previsto de combustible puede obtenerse mediante una relación física verificable: CF = (K / R) × P, donde K corresponde a los kilómetros totales del recorrido, R al rendimiento esperado del vehículo en km/L y P al precio del combustible en soles por litro. La distancia debe comprender ida, retorno y desplazamientos internos documentados cuando existan. El rendimiento puede variar por vehículo, carga, pendiente, estado de carretera y condiciones de conducción. Peajes, conductor, alquiler, hospedaje y otras partidas deben conservarse por separado.

Un modelo predictivo de consumo de combustible solo será justificable si se dispone de registros observados de kilómetros, litros consumidos, vehículo y otras condiciones de viaje. Sin esas etiquetas verificables, Machine Learning no puede demostrar mejoras en consumo. Mientras tanto, conviene utilizar el cálculo determinístico y registrar errores posteriores cuando ROCAP proporcione datos reales. Cuando la movilidad o alimentación sea asumida por el cliente, el sistema deberá conservar esa condición y evitar asignar automáticamente un gasto a ROCAP.

Para combustible se considerará C_comb = (D_total / R_vehículo) × P_litro, donde D_total es el recorrido total en kilómetros, R_vehículo el rendimiento esperado en kilómetros por litro y P_litro el precio unitario del combustible. D_total debe contemplar el traslado requerido para el trabajo de campo según el plan de ruta; no se asumirá que la distancia lineal entre dos puntos equivale al trayecto real.

Esta relación es una operación determinista. Un predictor adicional del consumo —por ejemplo, mediante características de carretera, pendiente, carga y desempeño histórico de la camioneta— se evaluaría únicamente si se dispone de bitácoras con kilómetros y litros reales. Sin esos registros no corresponde afirmar que el prototipo predice combustible con Machine Learning.

El aprendizaje supervisado de regresión busca aprender una función f(X) que aproxime una variable cuantitativa Y a partir de predictores X. En este estudio, Y será el monto histórico antes del IGV. Como X podrán emplearse el tipo y combinación de servicios, matrices, parámetros solicitados, número de puntos y muestras, jornadas, condiciones logísticas y otros atributos disponibles antes de decidir el precio. No serán predictores elegibles los precios unitarios de la oferta final, el IGV, subtotales ni campos que revelen directa o indirectamente Y.

Los trabajos sobre estimación de costos de servicios mediante técnicas analíticas y aprendizaje automático justifican explorar modelos para ofertas de alta variabilidad, pero su eficacia no se transfiere automáticamente a ROCAP: deben considerarse sector, definición de costos, tamaño de muestra y validación externa (Boresta et al., 2024; Nguyen et al., 2023; Hajj Chehade et al., 2024).

El aprendizaje supervisado busca construir una función f(X) ≈ Y a partir de ejemplos con atributos X y una variable observada Y. En la investigación, Y representa el monto de la cotización antes del IGV y X reúne características técnicas y logísticas observables en el momento de elaborar la oferta. Su utilidad se establecerá en documentos separados cronológicamente y no mediante el ajuste sobre los mismos registros de entrenamiento.

La estimación no reemplazará la decisión comercial: el resultado de f(X) será una referencia en soles y deberá acompañarse de información sobre versión de modelo, fecha, condiciones introducidas y advertencias para solicitudes fuera del dominio de los antecedentes.

Random Forest combina predicciones de múltiples árboles para representar asociaciones no lineales y reducir la inestabilidad de un árbol individual (Breiman, 2001). XGBoost construye árboles de manera secuencial para corregir errores del conjunto previo, con técnicas de regularización y optimización (Chen & Guestrin, 2016). La literatura sobre datos tabulares destaca la competitividad de modelos basados en árboles, aunque no garantiza su superioridad en conjuntos pequeños o con numerosas categorías escasas (Grinsztajn et al., 2022).

Se consideran Random Forest y XGBoost como alternativas candidatas, no como algoritmos ya entrenados ni ganadores. La selección dependerá de la cantidad de cotizaciones elegibles, la estabilidad temporal, el número de predictores y el desempeño en validación. Si la información disponible es insuficiente, se mantendrá una línea base interpretable y se reportará explícitamente la imposibilidad de justificar un modelo complejo.

Random Forest y XGBoost se consideran candidatos porque pueden modelar relaciones no lineales e interacciones entre variables tabulares, aunque no se afirma que sean óptimos para la cantidad actual de documentos. La selección y el ajuste se llevarán a cabo únicamente sobre el conjunto de desarrollo; si los registros son escasos, se favorecerá una referencia simple o una regresión más parsimoniosa.

La interpretabilidad es un requisito práctico: el usuario deberá distinguir los componentes calculados por reglas, la estimación comercial y las advertencias asociadas. La importancia estadística de una característica no debe presentarse como prueba de causalidad sobre los precios de la empresa.

El enfoque híbrido separa dos funciones: (a) cálculos verificables de partidas conocidas mediante reglas de negocio y (b) estimación del monto comercial mediante un modelo de regresión. No debe sumarse el monto predicho directamente sobre una suma de costos si ambos representan magnitudes completas, porque produciría doble conteo. Como diseños alternativos, el modelo puede estimar directamente Y utilizando como predictor un costo base disponible antes de cotizar, o puede estimar un ajuste residual Y - Cbase cuando Cbase se encuentre definido y documentado para todos los casos.

La elección entre estas dos arquitecturas predictivas se realizará solo dentro del conjunto de desarrollo. El prototipo mostrará por separado las partidas calculadas, la estimación comercial referencial y las advertencias sobre datos ausentes, sin presentar una predicción como precio obligatorio ni sustituir la aprobación de la empresa.

Una alternativa metodológica para evitar sumar dos veces los mismos componentes es predecir directamente Y utilizando el costo base calculado como una característica entre otras. Otra alternativa, si se define antes de la evaluación, es entrenar un modelo para el residuo Y − C_base y obtener Y_est = C_base + residuo_estimado. Estas especificaciones son mutuamente excluyentes dentro de una misma ejecución y no deberán seleccionarse comparando sus resultados con el conjunto de prueba reservado.

Las reglas tendrán valor operativo incluso si la evaluación concluyera que el aprendizaje supervisado no mejora la referencia histórica. En ese escenario, el sistema seguiría siendo un prototipo para registrar datos y proporcionar cálculos transparentes, pero el investigador tendría que informar que no se demostró una ventaja predictiva del algoritmo.

La calidad del conjunto depende de identificar solicitudes, versiones, fechas, emisor, monto de referencia y atributos técnicos con trazabilidad al documento. Deben registrarse explícitamente los valores ausentes y las discrepancias. El mismo proyecto no podrá aparecer simultáneamente en entrenamiento y prueba, aun cuando tenga varias versiones. Los preprocesamientos, vocabularios de categorías, imputaciones y parámetros de modelo se aprenderán exclusivamente dentro del conjunto de entrenamiento y validación.

La partición temporal permite examinar la capacidad para aproximar ofertas posteriores sin utilizar información del futuro. Sin embargo, también debe considerar que variaciones de mercado, tipos de servicios no vistos y modificaciones de tarifas reducen la comparabilidad. El protocolo deberá establecer reglas de respaldo y reportar tanto cotizaciones cubiertas como solicitudes para las que no es posible emitir estimación confiable.

La calidad de datos se abordará por trazabilidad de origen: código del archivo, versión, fecha sustentada, página de extracción, normalización, valor original y corrección aprobada. Cada discrepancia deberá conservar su evidencia, de manera que el investigador y los responsables empresariales puedan reconstruir las decisiones de limpieza sin modificar silenciosamente el documento inicial.

El error absoluto medio (MAE) equivale al promedio de |Y - Ŷ| y se expresará en soles; la raíz del error cuadrático medio (RMSE) se obtiene de la raíz del promedio de (Y - Ŷ)² y también se expresará en soles. El indicador principal será MAE, contrastado sobre las mismas solicitudes con una línea base de referencia. La tasa de pruebas funcionales satisfactorias se medirá aparte, sin confundirse con exactitud predictiva.

Un valor de MAE menor expresa mayor proximidad a los montos históricos observados, no necesariamente una mejor tarifa comercial, menor costo real o mayor rentabilidad. Si se informa R² como métrica exploratoria, no se interpretará como porcentaje de exactitud. La utilidad empresarial requerirá una revisión específica de márgenes, supuestos y restricciones por responsables autorizados.

MAE representa el promedio de las diferencias absolutas entre importe histórico y estimación; RMSE penaliza especialmente errores monetarios grandes. Como apoyo, se puede presentar la mediana del error absoluto y un análisis por tipo de monitoreo, siempre con el número de casos correspondiente. La comparación primaria será MAE del modelo frente a MAE de la referencia bajo exactamente el mismo conjunto de prueba.

En términos conceptuales, el modelo híbrido no debe tratar una misma cifra como predictor y resultado simultáneamente. Si se dispone del subtotal comercial ya cerrado, introducirlo como variable de entrada convertiría la tarea en una reproducción aritmética y no en predicción. En cambio, un costo referencial computado con tarifas independientes, documentadas y disponibles con antelación puede constituir una variable candidata. Cualquier decisión de este tipo se establecerá durante el desarrollo y se mantendrá constante para la prueba final.

4. Metodología de la investigación

La presente investigación se plantea con un enfoque cuantitativo y finalidad aplicada, puesto que busca transformar documentos comerciales en registros numéricos verificables y diseñar un prototipo para estimar montos de cotización. La evaluación principal será predictiva y retrospectiva: contrastará valores estimados con importes históricos reservados para prueba. El procedimiento todavía no se ha aplicado por completo, de modo que este capítulo establece el protocolo de ejecución y no describe resultados ya obtenidos.

La elección metodológica responde al objeto de estudio. No se evaluará, como indicador principal, un cambio de percepción antes y después de usar una aplicación. Tampoco se supondrá una reducción del tiempo comercial sin medición específica. Se verificará, en cambio, si las predicciones sobre registros futuros no vistos presentan un error monetario inferior al de una regla histórica simple. Las pruebas funcionales del prototipo permitirán comprobar la integridad de los cálculos y de la persistencia de los datos, aunque no sustituyen a la evaluación predictiva.

Hipótesis predictiva propuesta, sujeta a la pertinencia del tamaño muestral: H1: el modelo seleccionado alcanza un MAE inferior al método histórico de referencia sobre las mismas cotizaciones de prueba. H0: su MAE es mayor o igual al del método de referencia. Esta hipótesis no afirma que el sistema reduzca automáticamente tiempos, costos o pérdidas. Si el conjunto de prueba no permite una comparación estadística estable, se presentarán resultados descriptivos y sus limitaciones sin forzar inferencia.

El criterio de utilidad comercial requerirá adicionalmente una tolerancia monetaria contextual definida por ROCAP antes de examinar la prueba final. Un resultado estadísticamente inferior al método de referencia no necesariamente será suficiente para emitir automáticamente ofertas comerciales.

La unidad principal será una cotización emitida por ROCAP que corresponda a una solicitud y alcance únicos. La población accesible estará constituida por las propuestas históricas proporcionadas por la empresa para 2023-2026, hasta una fecha de corte previamente establecida. El inventario preliminar comprende 137 archivos ubicados en carpetas anuales; ese número no equivale a 137 cotizaciones únicas ni representa automáticamente la población total de la empresa.

Se intentará incluir todos los registros elegibles disponibles (censo documental del conjunto accesible), después de identificar versiones, solicitudes repetidas, ofertas de proveedores, documentos mixtos y problemas de legibilidad. El número definitivo de observaciones quedará pendiente hasta la conciliación individual de los archivos y su validación documental. No se propone seleccionar una muestra de personas para reemplazar las observaciones de cotización.

La población documental debe diferenciarse de la población de personas usuarias del prototipo. Una persona puede revisar múltiples propuestas, pero ello no multiplica las observaciones de regresión. No se fija una cantidad de participantes ni se extrapolan los 15 usuarios de la tesis metodológica tomada como ejemplo, pues su objeto de estudio es distinto.

La muestra analítica se documentará mediante una tabla de flujo: documentos localizados; documentos legibles; propuestas emitidas por ROCAP; duplicados y versiones conciliadas; registros con Y verificable; y cotizaciones finales elegibles. Esta secuencia permite establecer con transparencia la cantidad real de ejemplos disponibles.

Se incluirán cotizaciones comerciales emitidas por ROCAP que presenten un servicio ambiental dentro del alcance, una solicitud identificable, fecha verificable, monto antes del IGV recuperable y predictores esenciales disponibles antes de la fijación del precio. Las versiones de una misma solicitud se agruparán mediante un identificador interno y se aplicará una regla única para escoger la observación de referencia.

Se excluirán del análisis principal las ofertas emitidas por laboratorios proveedores, duplicados confirmados, documentos sin monto objetivo verificable y propuestas con paquetes ajenos al monitoreo cuya parte económica relevante no pueda separarse sin supuestos. Los casos con discrepancias pendientes pasarán a la categoría «pendiente» y no serán corregidos silenciosamente. Se publicará un diagrama o tabla de flujo con cantidad de archivos revisados, candidatos, duplicados, pendientes y elegibles cuando el proceso termine.

Cuando una propuesta presente varios servicios ambientales o cargos globales, se conservará completa si el resultado es comparable con las demás observaciones del alcance. Si se pretende extraer solo una parte, será necesario un desglose aprobado; no se crearán etiquetas de regresión mediante prorrateos inventados. Las condiciones de “cliente asume” se codificarán según evidencia explícita y no como simple ausencia de gasto.

La técnica principal será el análisis documental de propuestas comerciales y, cuando la empresa autorice, la revisión de soportes de tarifas, rutas, consumo y pagos internos. Los instrumentos propuestos son: I-01 ficha de extracción y diccionario de datos; I-02 lista de elegibilidad y calidad; I-03 ficha de conciliación del monto antes del IGV; I-04 registro de evaluación predictiva; I-05 lista de cotejo de pruebas funcionales. Los formularios preliminares ya figuran en el borrador de investigación y deberán ajustarse, revisarse y aplicarse antes de reportar datos definitivos.

La ficha I-01 recogerá tanto categorías técnicas como cantidades y responsabilidades logísticas con fuente y página. La I-02 establecerá elegibilidad sin compensar fallas esenciales con otros ítems favorables. La I-03 controlará las operaciones del monto declarado, mientras que I-04 y I-05 se reservarán para la evaluación futura del predictor y la interfaz. Estos instrumentos deberán revisarse con personal competente antes de su aplicación definitiva.

Las variables explicativas se agruparán por dimensiones técnicas, logísticas, temporales y costos base disponibles previamente. La variable objetivo será el monto comercial histórico antes del IGV. Los indicadores MAE y RMSE medirán desempeño, pero no serán predictores ni se presentarán como variables causales.

La matriz de operacionalización se definirá antes de la extracción definitiva y servirá como contrato de datos entre la revisión documental, la base relacional y los procesos predictivos. Un campo se aceptará como predictor únicamente si el responsable de la cotización puede conocerlo antes de fijar el precio. Se registrará su definición, unidad, lista de categorías, fuente documental, reglas para valores ausentes y transformación prevista.

Tabla 1. Variables e indicadores principales propuestos

Elemento

Definición operacional

Escala / medición

Características técnicas

Matriz, servicio, parámetros, puntos y muestras

Categoría / conteos

Logística

Lugar, distancia, jornadas, responsables de gastos

Categoría / km / días

Monto objetivo

Importe ofertado por ROCAP antes del IGV

Soles (S/)

Desempeño

Error sobre casos históricos no usados en el ajuste

MAE y RMSE (S/)

Nota. La elegibilidad, las categorías y la cobertura de campos se confirmarán antes del entrenamiento.

El diccionario de datos distinguirá los roles de cada columna: identificador interno, variable de entrada, variable objetivo o información excluida por riesgo de fuga. Los campos con fecha de cotización se contrastarán con el documento, evitando utilizar automáticamente la fecha del sistema de archivos. La disponibilidad previa a la decisión comercial será un requisito de inclusión para cada predictor.

Primero se elaborará un inventario de fuentes con identificador, ubicación, extensión, emisor, fecha explícita y código de cotización. Segundo se cotejarán los originales, se agruparán duplicados y versiones y se documentarán discrepancias de sumas, impuestos y descuentos. Tercero se codificarán parámetros, matrices y condiciones logísticas en un diccionario controlado; se registrará «no consta» sin confundirlo con cero y se preservarán los valores originales. Finalmente se aplicarán los criterios de inclusión y se asignarán identificadores anonimizados a clientes y proyectos.

La conciliación monetaria verificará la coherencia entre partidas, descuentos, base imponible, impuesto y total. Por ejemplo, en COT-36-2026-RO se detectó preliminarmente una diferencia aritmética entre dos subtotales y una suma intermedia; esto amerita revisión del original y no justifica sustituir automáticamente un dato por una cifra recalculada. Se conservará el importe declarado y, cuando proceda, uno conciliado con evidencia y aprobación.

Las transformaciones del conjunto de desarrollo incluirán estandarización de categorías, detección de cantidades imposibles, codificación de variables nominales y tratamiento documentado de faltantes. Se registrará la proporción de valores ausentes por característica. Los parámetros de imputación se aprenderán solo en desarrollo y se aplicarán sin cambios al conjunto de prueba, para evitar contaminación de información.

Si el análisis de distribución identifica propuestas de escalas monetarias muy diferentes, se informará su heterogeneidad por matriz ambiental y rango de servicio. Los casos atípicos no se eliminarán únicamente porque aumenten el error; primero se examinará si son errores de extracción, paquetes fuera de alcance o solicitudes genuinas de gran escala.

El motor de reglas se configurará por versiones de tarifa, unidades y vigencias. Para personal utilizará las categorías encargado y ayudante, sin fijar definitivamente la unidad de S/ 120 y S/ 60 hasta obtener confirmación. Para laboratorio requerirá tipo de ensayo, cantidad, tarifa vigente, proveedor y cargos adicionales verificados. Para combustible solicitará kilómetros totales, rendimiento del vehículo y precio del combustible, además de identificar quién asume la movilidad. Todas las estimaciones conservarán fuente, fecha, fórmula y variables de entrada.

Si faltan datos confiables de rendimiento real, litros consumidos o precios de reactivos, el sistema no simulará esos atributos ni afirmará predicción de costos internos. Para el componente ML se utilizarán únicamente campos que estén disponibles de manera equivalente en los antecedentes y en una solicitud nueva.

En el costeo de personal se versionarán las tarifas por rol y unidad temporal; en el laboratorio se registrará el precio por ensayo y cargos específicos; y en combustible se exigirá ruta total, rendimiento y precio aplicable. Los valores no documentados se etiquetarán como pendientes y la interfaz deberá bloquear el cálculo de un componente obligatorio si no existe una regla fiable para completarlo.

La función de Machine Learning no será estimar nuevamente una operación conocida como 120 + 60, sino explicar, con datos verificables, variaciones entre solicitudes y montos ofertados que no estén determinadas por esa suma. La necesidad de datos adicionales para kilometraje, consumo y reactivos se consignará como limitación de los posibles submodelos.

La estrategia inicialmente prevista es utilizar cotizaciones verificadas de 2023-2025 como conjunto de desarrollo y reservar 2026 como prueba temporal final, siempre que exista cantidad suficiente y cobertura de tipos de servicio. Dentro del desarrollo se reservará una validación posterior o se usará un procedimiento temporal compatible con el número de casos. Ninguna versión de un mismo proyecto se dividirá entre entrenamiento y prueba, y la preparación de características se ajustará exclusivamente con datos del desarrollo.

Como referencia mínima se calculará la mediana de montos históricos de entrenamiento para grupos de servicio definidos previamente, con respaldo a la mediana global cuando no existan comparables. Se evaluarán candidatos de Random Forest y XGBoost si la densidad del conjunto justifica su ajuste; de no ser así se optará por una solución más simple y transparente. Las métricas de ambos métodos se calcularán exactamente sobre las mismas solicitudes; se informará n, MAE, RMSE, cobertura, faltantes, errores por tipo y casos fuera de alcance. La selección del modelo y los hiperparámetros se fijarán antes de examinar la prueba final.

El procedimiento de entrenamiento incluirá un inventario explícito de versiones del conjunto, partición por fecha, transformación dentro del entrenamiento, selección de hiperparámetros por validación, comparación con la línea base y cierre de la configuración antes de la prueba final. Se conservarán la versión del código, los predictores aceptados y la semilla cuando el método sea aleatorio.

Además del MAE global se informará el RMSE, la distribución de errores absolutos, los intervalos de montos y la cobertura de predicciones. Las solicitudes sin predicción, por campos esenciales faltantes o por categorías no conocidas, aparecerán en el informe con su número y motivo, evitando una evaluación artificialmente favorable que descarte casos difíciles.

Si se decide combinar costos base y regresión, se comparará únicamente una de estas especificaciones, predefinida en desarrollo: Y estimado directamente con costo base como predictor, o ajuste residual estimado sobre ese costo base. No se sumarán dos estimaciones del total. Las decisiones comerciales posteriores podrán modificar la oferta, pero no se usarán para ajustar el error de forma retrospectiva.

Se prevé una arquitectura de tres capas: presentación, servicios/reglas/predicción y persistencia de datos. La interfaz permitirá seleccionar servicios, matrices, parámetros, puntos, logística y condiciones del cliente; la capa de servicios validará tipos, ejecutará reglas, consultará la versión autorizada del modelo y generará advertencias; la persistencia almacenará catálogo técnico, tarifas versionadas, cotizaciones históricas depuradas, entradas, salidas, versión del modelo y auditoría de revisiones.

Figura 1. Arquitectura de tres capas del sistema de estimación de cotizaciones de ROCAP (propuesta)

MÓDULOS

Solicitudes y servicios

Personal y jornadas

Laboratorio y parámetros

Rutas y combustible

Historial y aprobación

CAPA DE PRESENTACIÓN

Usuario  →  Formulario de servicio  →  Estimación referencial antes del IGV  →  Revisión comercial

↓  Consulta validada y datos técnicos

CAPA DE APLICACIÓN: REGLAS Y MACHINE LEARNING

Validación  |  Personal (S/ 120 + S/ 60)*  |  Laboratorio  |  Combustible por distancia  |  Predicción RF / XGBoost  |  Alertas de errores

↓  Lee cotizaciones y tarifas / registra estimaciones

CAPA DE DATOS

Base de datos: cotizaciones 2023–2026  |  servicios y muestras  |  condiciones logísticas  |  tarifas verificadas  |  versiones y trazabilidad

Nota. Arquitectura de diseño, no sistema implementado. *Las tarifas S/ 120 y S/ 60 constituyen una regla operativa informada, cuya unidad temporal y vigencia deben confirmarse. Todos los bloques son editables en Word.

Figura 2. Flujo propuesto de preparación de datos y estimación predictiva

Cotizaciones históricas

→

Depuración y versiones

→

Variables previas al precio

→

Entrenamiento y validación

→

Prueba MAE / RMSE y revisión

Nota. El flujo describe etapas futuras del estudio. La evaluación final solo utilizará cotizaciones elegibles no vistas durante el entrenamiento. Todos los pasos del gráfico pueden modificarse como celdas de Word.

La implementación podrá organizarse en iteraciones cortas inspiradas en Scrum: análisis y modelo de datos; extracción y limpieza; motor de reglas; entrenamiento; interfaz; pruebas y documentación. La organización por etapas es una propuesta de trabajo, no constituye evidencia de sprints terminados. El lenguaje, gestor de base de datos y framework se especificarán en el diseño técnico definitivo conforme a recursos institucionales, seguridad de acceso y facilidad de mantenimiento.

La arquitectura debe preservar la separación de responsabilidades. La capa de presentación recogerá la solicitud y mostrará que la cifra es referencial; la capa de aplicación aplicará reglas, controlará datos de entrada y ejecutará inferencia; la capa de persistencia mantendrá las cotizaciones normalizadas, el catálogo de tarifas y el historial de solicitudes. Esta división permite sustituir una versión del modelo sin alterar los documentos originales.

Se prevé utilizar roles de acceso para resguardar información comercial y registrar quién modifica tarifas, corrige datos o aprueba la propuesta. La elección definitiva de framework o gestor relacional dependerá de la evaluación tecnológica, sin convertir herramientas particulares en variables de la hipótesis predictiva.

Las fichas I-01, I-02 e I-03 se revisarán con personas conocedoras de las cotizaciones de ROCAP y de metodología/datos. Se propondrá una revisión piloto de documentos de distintos años y formatos con contraste independiente de un subconjunto para resolver ambigüedades de cantidades, unidades y tarifas. Para las fichas de extracción o métricas de error no corresponde aplicar automáticamente alfa de Cronbach, dado que no son cuestionarios de escala latente. Tampoco se declarará validación de expertos hasta contar con actas y resultados.

El estudio deberá contar con autorización para utilizar cotizaciones y proteger la información empresarial y de clientes mediante anonimización, control de accesos y almacenamiento seguro. Se evitará divulgar montos, contactos o nombres innecesarios. El sistema no tomará decisiones comerciales autónomas; todas las predicciones serán referenciales y quedarán sujetas a autorización responsable.

La validación de los instrumentos de extracción no debe confundirse con la validación predictiva. La primera verifica la claridad y consistencia de la recolección; la segunda se mide mediante errores de estimación sobre cotizaciones no vistas. Del mismo modo, el alfa de Cronbach solo tendría sentido para una escala de respuestas múltiples diseñada para medir un constructo, no para una ficha de datos, una fórmula monetaria o una lista de pruebas funcionales.

La verificación funcional prevista incluirá controles de obligatoriedad, formatos numéricos, moneda, «no consta», servicios fuera de alcance, valores negativos, persistencia de las consultas, reproducibilidad de la inferencia y advertencias para valores no finitos o no autorizados. El indicador de funcionamiento será el porcentaje de casos aprobados sobre casos aplicables; los fallos críticos se registrarán separadamente. Aprobación funcional no equivaldrá a precisión predictiva.

Los resultados finales solo se redactarán después de la aplicación de los instrumentos y del entrenamiento. La comparación cuantitativa permitirá concluir sobre proximidad a precios históricos bajo el periodo y los casos evaluados, no sobre rentabilidad, ahorro, satisfacción de usuarios, ni reducción del tiempo de cotización sin mediciones específicas.

Las pruebas funcionales se diseñarán antes de ejecutar el prototipo y comprenderán, como mínimo, identificación de campos obligatorios, rechazo de valores negativos, manejo de “no consta”, trazabilidad de la versión, persistencia, control de sumas, detección de valores no finitos y advertencias fuera del alcance. La aprobación de esos casos confirmará comportamiento técnico, pero no sustituirá la prueba predictiva.

Al cierre de esta versión, el aporte metodológico consiste en el protocolo de evaluación, la propuesta de operacionalización y los instrumentos preliminares. Todavía no se ha calculado un tamaño muestral elegible definitivo, ni se dispone de valores medidos de MAE, RMSE, mejoras funcionales o ahorro. La incorporación de resultados dependerá de la evidencia obtenida en las siguientes etapas.

La redacción del capítulo 4 constituye un protocolo para una investigación aún no ejecutada en su totalidad. Por ello se emplea lenguaje prospectivo y se separan los productos esperados de los hallazgos empíricos. Antes de cerrar la metodología se deberán aprobar la fecha de corte, la unidad de personal, la política de tarifas, los criterios de elegibilidad y la tolerancia comercial contra la que se juzgará el resultado.

El procedimiento de construcción de un conjunto elegible seguirá una secuencia auditable. Primero se identificará cada archivo y su origen, posteriormente se cotejará el emisor y el alcance comercial, luego se agruparán versiones y posibles duplicados, y finalmente se validará el importe objetivo contra subtotales e impuestos documentados. Toda corrección conservará el dato original, el motivo del ajuste, la evidencia y la autorización correspondiente. Las exclusiones se reportarán de manera cuantitativa por causal, sin confundir archivos descartados con observaciones de entrenamiento.

La base de datos del prototipo preservará la relación uno-a-muchos entre cotización y detalle técnico. La unidad de aprendizaje será la cotización seleccionada, mientras que sus puntos, ensayos y parámetros se consolidarán como atributos sin multiplicar artificialmente el número de observaciones. La identificación de una solicitud repetida se realizará a través de código, proyecto, cliente anonimizado, versiones y evidencias disponibles. El procesamiento de texto podrá apoyar la extracción, pero la condición de elegible requerirá cotejo humano en campos esenciales.

Para reducir el riesgo de sobreajuste, se limitará la complejidad de cada algoritmo conforme al volumen de datos verificados y se realizará la selección de hiperparámetros exclusivamente en el periodo de desarrollo. Se registrarán las semillas aleatorias, versiones de bibliotecas, transformaciones y definiciones de variables. Si la muestra final resulta pequeña o no contiene categorías suficientemente representadas, el estudio deberá reconsiderar la pertinencia de un modelo flexible e incluso aceptar que una línea base histórica constituye la alternativa más defendible para ese conjunto de información.

El análisis del error distinguirá tres cuestiones: desempeño medio, distribución de casos difíciles y cobertura de predicción. El MAE expresado en soles facilitará cuantificar la desviación típica en magnitud absoluta, mientras que el RMSE permitirá evidenciar la influencia de errores grandes. Se informará el número de observaciones por grupo, los importes históricos evaluados y la frecuencia con que se utiliza la regla de respaldo. No se compararán modelos sobre subconjuntos diferentes ni se describirá el R² como porcentaje de exactitud monetaria.

La revisión de contenido de las fichas de extracción y verificación será independiente de las métricas de aprendizaje automático. Una revisión por especialistas podrá identificar ambigüedades de campos y categorías, mientras que la evaluación del predictor requerirá cotizaciones separadas del entrenamiento. No se utilizará el alfa de Cronbach para fichas de valores monetarios o criterios documentales, ya que no representan una escala psicométrica homogénea. Si en una investigación posterior se evalúa satisfacción de usuarios, esta exigirá instrumentos y un diseño de medición propios.

El alcance ético comprende la autorización de ROCAP para tratar los documentos, la anonimización de datos de clientes, el control de acceso a montos y la prohibición de publicar condiciones comerciales sensibles sin permiso. La investigación mantendrá diferencias explícitas entre propuestas internas y ofertas de proveedores, evitará extrapolaciones sobre rentabilidad no demostrada y describirá con transparencia el apoyo de herramientas de inteligencia artificial en la búsqueda, organización o redacción, conforme a la normativa académica aplicable.

Bibliografía

Boresta, M., Pinto, D. M., & Stecca, G. (2024). Bridging operations research and machine learning for service cost prediction in logistics and service industries. Annals of Operations Research, 342, 113–139. https://doi.org/10.1007/s10479-024-05962-1

Breiman, L. (2001). Random forests. Machine Learning, 45, 5–32. https://doi.org/10.1023/A:1010933404324

Burgos Osorio, B. A., & Lozano Malca, L. A. (2024). Plataforma en línea basada en Machine Learning, para gestión del inventario en una empresa del rubro de fabricación de productos basados en madera [Tesis de licenciatura, Universidad César Vallejo]. https://hdl.handle.net/20.500.12692/164524

Chen, T., & Guestrin, C. (2016). XGBoost: A scalable tree boosting system. Proceedings of the 22nd ACM SIGKDD International Conference on Knowledge Discovery and Data Mining (pp. 785–794). https://doi.org/10.1145/2939672.2939785

CORPORACIÓN ROCAP S.A.C. (2023–2026). Cotizaciones de monitoreo y análisis ambiental [Documentos empresariales internos en formatos PDF y Word, facilitados para fines de investigación]. Material no publicado.

Espinoza Reina, S. R. (2024). Implementación de un sistema web para el proceso de cotizaciones en la imprenta Publiprint - Huancayo [Tesis de licenciatura, Universidad Nacional del Centro del Perú]. https://hdl.handle.net/20.500.12894/11008

Flores Taquiri, G. A., & Montalvo Celis, J. S. (2024). Machine learning para la predicción en la gestión de inventario dirigida a PYMES de venta de productos tecnológicos [Tesis de licenciatura, Universidad César Vallejo]. https://hdl.handle.net/20.500.12692/151376

Grinsztajn, L., Oyallon, E., & Varoquaux, G. (2022). Why do tree-based models still outperform deep learning on tabular data? Advances in Neural Information Processing Systems, 35. https://papers.nips.cc/paper_files/paper/2022/hash/0378c7692da36807bdec87ab043cdadc-Abstract.html

Hajj Chehade, M., Sylla, A., Diallo, A. R., & Doremus, Y. (2024). Manufacturing time estimation for offer pricing: A machine learning application in a French metallurgy industry. Engineering Applications of Artificial Intelligence, 137, 109089. https://doi.org/10.1016/j.engappai.2024.109089

Herna Hurtado, J. R., & Mateo Camavilca, E. J. (2022). Aplicación web para mejorar el proceso de cotización de la Empresa JCL Suministros EIRL [Tesis de licenciatura, Universidad César Vallejo]. https://hdl.handle.net/20.500.12692/104337

Hvam, L., Pape, S., & Nielsen, M. K. (2006). Improving the quotation process with product configuration. Computers in Industry, 57(7), 607–621. https://doi.org/10.1016/j.compind.2005.10.001

Hyndman, R. J., & Athanasopoulos, G. (2021). Forecasting: Principles and practice (3rd ed.). OTexts. https://otexts.com/fpp3/

Manrique Rodriguez, D. S. (2025). Machine learning para la gestión de inventarios de medicamentos en el Hospital José Agurto Tello de Chosica [Tesis de licenciatura, Universidad Tecnológica del Perú]. https://hdl.handle.net/20.500.12867/11476

Mirasçı, S., & Aksoy, A. (2025). Data-driven purchasing strategies: Price prediction models and strategy development. Expert Systems with Applications, 266, 125986. https://doi.org/10.1016/j.eswa.2024.125986

Nguyen, T. H. V., Huang, P.-M., Chien, C.-F., & Chang, C.-K. (2023). Digital transformation for cost estimation system via meta-learning and an empirical study in aerospace industry. Computers & Industrial Engineering, 184, 109558. https://doi.org/10.1016/j.cie.2023.109558

R-LAB S.A.C. (2023, 9 de noviembre). Cotización N.° 2311020-V2 para ROCAP [Oferta externa de laboratorio; documento interno proporcionado por el investigador].

Rios Rojas, E. A., & Sanchez Alvitez, C. G. (2022). Desarrollo de un sistema web para optimizar el proceso de cotizaciones en Respira S.A.C., Lima – 2022 [Tesis de licenciatura, Universidad Tecnológica del Perú]. https://hdl.handle.net/20.500.12867/7066

Esta bibliografía corresponde a la selección de fuentes citadas en el avance. Antes de la versión final deberán cotejarse datos de autoría, páginas y enlaces con los originales y aplicarse los criterios formales de la escuela profesional.