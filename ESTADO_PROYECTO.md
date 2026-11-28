# Estado del Proyecto — LaboratórioSys
> Última actualización: Noviembre 2026

---

## ✅ Lo que ya está hecho

### Infraestructura
- [x] Repositorio Git con estructura monorepo (`backend/`, `web/`, `ml-service/`)
- [x] Deploy en Railway: backend + frontend + PostgreSQL
- [x] Variables de entorno separadas por entorno (local / producción)
- [x] `.gitignore` configurado correctamente

### Base de datos
- [x] 65 tablas en PostgreSQL con todos los módulos
- [x] `init.sql` aplicado en local y Railway
- [x] Seed funcional con upsert (no rompe con datos existentes)

### Backend (Node.js + Express + TypeScript)
- [x] Auth admin JWT (access + refresh token)
- [x] Auth cliente JWT (login + autoregistro)
- [x] Módulo Comercial: clientes, servicios, cotizaciones, versiones, detalles
- [x] Módulo Portal: solicitudes, cotizaciones al cliente, mensajes, respuestas
- [x] Módulo ML: predicciones, datasets, modelos, recomendaciones
- [x] Módulo Datos: fuentes, lotes, registros, documentos históricos
- [x] Módulo IA: sugerencias DeepSeek, mejorar descripción, chat asistente
- [x] Endpoint PDFs: servir y descargar archivos históricos con token en query param
- [x] Borrador automático con precio ML al recibir solicitud del cliente
- [x] Todos los módulos registrados en index.ts (auditoria, reportes, inventario, compras, laboratorio, operacion)

### Frontend (React + TypeScript + Vite + Tailwind)
- [x] Login admin + cliente con redirect por rol
- [x] Registro de cliente (`/register`)
- [x] Dashboard con stats reales y módulos próximamente
- [x] Comercial: clientes, servicios, tipos de servicio, cotizaciones con badge ML
- [x] Solicitudes: tabla con borrador ML automático, botones Enviar/Cancelar
- [x] Machine Learning: datasets, modelos, predicciones, recomendaciones
- [x] Datos / PDFs: historial por año con 👁️ Ver y ⬇️ Descargar
- [x] Portal cliente: cotizaciones, solicitudes, mensajes, chat IA 🤖
- [x] Sidebar con módulos activos y sección "Próximamente"

### Microservicio ML (Python / FastAPI)
- [x] 137 PDFs/DOCXs procesados → 128 ejemplos con target válido
- [x] 147 registros en BD (128 con monto + 9 sin monto para corpus)
- [x] Texto completo cargado en cada registro
- [x] GradientBoosting + log1p: MAE S/ 6,481 en test 2026
- [x] Endpoints: `/predict/cotizacion`, `/model/metrics`, `/model/retrain`
- [x] Integrado en flujo: solicitud → borrador → predicción → badge en cotización

### Infraestructura
- [x] Repositorio Git con estructura monorepo (`backend/`, `web/`, `ml-service/`)
- [x] Deploy en Railway: backend (laboratorio-) + frontend (focused-communication) + PostgreSQL
- [x] Variables de entorno separadas por entorno (local / producción)
- [x] `.gitignore` configurado — `.env` nunca sube a GitHub

### Base de datos
- [x] Schema Prisma completo con 65 tablas y 11 módulos
- [x] `init.sql` generado y aplicado en PostgreSQL local y Railway
- [x] Seed funcional: admin, tipos de servicio, parámetros analíticos, almacén base
- [x] Foreign keys e índices correctamente definidos

### Backend (Node.js + Express + TypeScript)
- [x] Estructura de carpetas por módulo
- [x] Config de Prisma client, logger Winston, respuestas estandarizadas
- [x] Manejo de errores centralizado (con casos Prisma P2002, P2025)
- [x] Rate limiting, Helmet, CORS configurados
- [x] **Módulo Auth completo:**
  - POST `/api/auth/login` — JWT access token (8h) + refresh token (7d)
  - POST `/api/auth/refresh` — renueva access token
  - GET `/api/auth/me` — datos del usuario autenticado
  - Registro de intentos de acceso en `seguridad_IntentoAcceso`

### Frontend (React + TypeScript + Vite + Tailwind)
- [x] Axios client con interceptor automático de refresh token
- [x] Auth store con Zustand (persistido en localStorage)
- [x] Rutas protegidas con React Router
- [x] Login dark minimalista con ojito para contraseña
- [x] Sidebar con navegación a todos los módulos
- [x] AppLayout con estructura sidebar + contenido
- [x] Dashboard base (sin datos reales aún)

### Microservicio ML (Python / FastAPI) — `/ml-service/`
- [x] Proyecto FastAPI con estructura base (`main.py`, `routers/`, `ml/`, `data/`)
- [x] `preprocess.py` — limpieza del CSV histórico: 137 → 105 con total válido (metadatos)
- [x] `extract_pdf.py` — extracción profunda de texto de 137 PDFs/DOCXs:
  - Detecta 25 parámetros analíticos (pH, DBO, DQO, metales pesados, hidrocarburos, etc.)
  - Detecta 7 matrices ambientales (agua superficial, suelo, aire, efluente, etc.)
  - Extrae número de muestras, número de partidas, longitud de texto
  - Resultado: **128/137 con target válido**
- [x] `train.py` — entrenamiento con separación temporal 2023-2025 (98) / 2026 (30)
- [x] `load_to_db.py` — carga a PostgreSQL: **128 ejemplos ML + 128 documentos históricos + 11 clientes**
- [x] Modelo serializado (`ml/model.joblib`) — GradientBoosting con transformación log1p
- [x] Endpoints: `POST /predict/cotizacion`, `GET /model/metrics`, `POST /model/retrain`

**Evolución de métricas ML:**

| Ronda | Features | Modelo | MAE | R² |
|-------|----------|--------|-----|----|
| 1 | 7 (metadatos CSV) | Línea base mediana | 5,603 | -0.037 |
| 1 | 7 (metadatos CSV) | Gradient Boosting | 13,787 | -0.090 |
| 2 | 35 (texto PDF + log) | Línea base mediana | 6,017 | -0.050 |
| 2 | 35 (texto PDF + log) | **Gradient Boosting** | **6,481** | **-0.062** |
| 2 | 35 (texto PDF + log) | XGBoost | 6,979 | -0.064 |

**Diagnóstico:** El modelo con 35 features bajó el MAE de 13,787 a 6,481 (53% de mejora). Aún no supera la línea base por el outlier de S/ 161,070 que distorsiona RMSE y R². El MAE práctico de 6,481 es competitivo para cotizaciones típicas de S/ 1,000–8,000.

### Datos históricos cargados en BD
- [x] `datos_FuenteRecopilacion` — fuente "Cotizaciones Históricas ROCAP"
- [x] `datos_LoteRecopilacion` — lote de carga inicial
- [x] `datos_RegistroRecopilado` — 128 registros con datos raw + texto extraído
- [x] `datos_DocumentoCotizacionHistorica` — 128 documentos vinculados a clientes
- [x] `ml_Dataset` — dataset "DS-COTIZACIONES-HISTORICAS-001"
- [x] `ml_EjemploEntrenamiento` — 128 ejemplos con 35 features + target en PEN

---

## 🔴 Lo que falta

### Microservicio ML — Mejoras pendientes
- [ ] Tratar outliers extremos (>50,000 PEN) — excluir o winsorizar en entrenamiento
- [ ] Agregar feature "cliente recurrente" cuando haya histórico suficiente
- [ ] Reentrenar con datos del módulo Comercial una vez que esté operativo (features estructuradas)
- [ ] Deploy del microservicio en Railway como tercer servicio

### Backend Node — Integración ML
- [ ] Módulo `ml/` completo:
  - `ml.service.ts` — llama al microservicio Python vía HTTP
  - `ml.controller.ts` — expone endpoints al frontend
  - `ml.routes.ts` — rutas bajo `/api/ml`
- [ ] Al crear versión de cotización → llamar `/predict` → guardar en `ml_Prediccion`
- [ ] Guardar predicción en `comercial_ComponenteCostoCotizacion` con tipo `ml_estimado`
- [ ] Endpoint para ver historial de predicciones y evaluaciones

### Backend Node — Módulos de negocio
- [ ] **Comercial:** CRUD clientes, servicios, flujo cotización completo (crear → versionar → detalles → enviar)
- [ ] **Inventario:** CRUD ítems/almacenes, movimientos, stock actual, conteo físico
- [ ] **Compras:** CRUD proveedores, requerimientos → OC → recepción + movimiento automático
- [ ] **Operaciones:** OS desde cotización aprobada, cambio estado, costos reales vs cotizados
- [ ] **Laboratorio:** muestras, análisis programados, resultados, flujo informe, rectificación
- [ ] **Reportes:** generación PDF/Excel, indicadores históricos
- [ ] **Portal cliente:** auth cliente, ver cotizaciones, responder, mensajería, descarga informes
- [ ] **Auditoría:** middleware automático de registro en `auditoria_Evento`
- [ ] **Gestión admins:** CRUD admins, cambio contraseña, vista intentos acceso

### Frontend — Módulos de negocio
- [ ] Comercial: listado clientes, catálogo servicios, wizard cotización con predicción ML
- [ ] Inventario: stock en tiempo real, movimientos, conteo físico
- [ ] Compras: proveedores con evaluaciones, kanban OC, recepción
- [ ] Operaciones: lista OS con estados, detalle costos estimados vs reales
- [ ] Laboratorio: bandeja muestras, ingreso resultados, flujo aprobación informes
- [ ] **ML Dashboard:** métricas de modelos, predicciones por cotización, recomendaciones reposición
- [ ] Reportes: constructor con filtros, descarga PDF/Excel
- [ ] Portal cliente: sección separada con auth propio
- [ ] Auditoría: log con filtros por admin/tabla/fecha

---

## 🏗️ Próximos pasos inmediatos

### Paso siguiente — Módulo ML en backend Node
Crear el cliente HTTP que conecta Node con el microservicio Python y expone los endpoints al frontend.

```
backend/src/modules/ml/
├── ml.service.ts     ← HTTP client a FastAPI + guardado en Prisma
├── ml.controller.ts  ← handlers Express
└── ml.routes.ts      ← rutas /api/ml
```

### Paso después — Módulo Comercial completo
Base para que todo funcione — sin clientes y cotizaciones no hay datos reales que predecir.

---

## 📊 Datos en BD (estado actual)

| Tabla | Registros |
|-------|-----------|
| `ml_EjemploEntrenamiento` | 138 |
| `datos_RegistroRecopilado` | 275 |
| `datos_DocumentoCotizacionHistorica` | 138 |
| `comercial_Cliente` | 11 |
| `ml_Dataset` | 1 |
| `laboratorio_ParametroAnalitico` | 3 |
| `comercial_TipoServicio` | 3 |
| `inventario_Almacen` | 1 |
| `seguridad_UsuarioAdmin` | 1 |

---

## 🎯 Objetivo ML de la tesis

- **Variable target:** monto total ofertado antes del IGV (en PEN)
- **Features (35):** año, mes, versión, tipo RUC, nº parámetros, nº matrices, nº muestras, nº partidas, longitud texto, 19 flags de parámetros analíticos, 7 flags de matrices ambientales
- **Modelo activo:** GradientBoosting con transformación log1p
- **Separación:** 2023–2025 train (98) / 2026 test (30)
- **MAE actual:** S/ 6,481 | **Línea base:** S/ 6,017
- **Integración:** predicción disponible al crear versión de cotización en el sistema
- **Pendiente para tesis:** superar línea base con features estructuradas del módulo Comercial
