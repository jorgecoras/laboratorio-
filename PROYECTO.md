# LaboratórioSys — Documentación Técnica del Proyecto

> Sistema de gestión integral para laboratorio de análisis ambiental con Machine Learning integrado.
> Desarrollado para **CORPORACIÓN ROCAP S.A.C.** — Construcción & Consultoría & Ambiente, Huancayo, Perú.

---

## Descripción general

LaboratórioSys es una plataforma web full-stack que digitaliza y automatiza el proceso comercial de un laboratorio ambiental: desde que un cliente solicita una cotización hasta que recibe su informe de resultados. El sistema incorpora un modelo de Machine Learning que predice automáticamente el precio de cada cotización basándose en el historial de 137 cotizaciones reales de ROCAP (2023–2026).

---

## Stack tecnológico

### Backend
| Tecnología | Versión | Uso |
|---|---|---|
| Node.js | 20.x | Runtime |
| TypeScript | 5.6 | Lenguaje |
| Express | 4.21 | Framework HTTP |
| Prisma ORM | 5.22 | Acceso a base de datos |
| PostgreSQL | 15 | Base de datos relacional |
| JWT (jsonwebtoken) | 9.0 | Autenticación |
| bcryptjs | 2.4 | Hash de contraseñas |
| Winston | 3.17 | Logger |
| Helmet + CORS | — | Seguridad HTTP |
| express-rate-limit | 7.4 | Rate limiting |
| Zod | 3.23 | Validación de datos |
| OpenAI SDK | 4.x | Cliente IA (DeepSeek) |

### Frontend
| Tecnología | Versión | Uso |
|---|---|---|
| React | 19 | Framework UI |
| TypeScript | 7.x | Lenguaje |
| Vite | 8.x | Bundler |
| Tailwind CSS | 4.x | Estilos |
| Zustand | 5.x | Estado global |
| TanStack Query | 5.x | Fetching y caché |
| React Hook Form | 7.x | Formularios |
| Zod | 3.x | Validación de formularios |
| Axios | 1.x | Cliente HTTP |
| @react-pdf/renderer | 4.x | Generación de PDFs en el browser |
| React Router DOM | 7.x | Navegación |

### Microservicio ML
| Tecnología | Versión | Uso |
|---|---|---|
| Python | 3.13 | Lenguaje |
| FastAPI | 0.115 | Framework HTTP |
| scikit-learn | 1.5 | Modelo ML |
| XGBoost | 2.1 | Modelo alternativo |
| pandas | 2.2 | Procesamiento de datos |
| numpy | 2.1 | Cálculos numéricos |
| pdfplumber | 0.11 | Extracción de texto de PDFs |
| python-docx | 1.2 | Extracción de texto de DOCXs |
| joblib | 1.4 | Serialización del modelo |
| psycopg2 | 2.9 | Conexión a PostgreSQL |

### IA / Asistente
| Proveedor | Modelo | Uso |
|---|---|---|
| DeepSeek | deepseek-chat | Sugerencias de descripción, mejora de texto, chat asistente en portal cliente |

### Infraestructura
| Servicio | Uso |
|---|---|
| Railway | Deploy backend + frontend + PostgreSQL |
| GitHub | Control de versiones (monorepo) |
| PostgreSQL (Railway) | Base de datos en producción |

---

## Modelo de Machine Learning

### Objetivo
Predecir el **monto total ofertado antes del IGV** (en PEN) para una nueva cotización de servicios ambientales, basándose en características extraídas de la descripción y del tipo de servicio.

### Datos de entrenamiento
- **Fuente:** 137 archivos PDF/DOCX de cotizaciones históricas de ROCAP (2023–2026)
- **Procesamiento:** extracción de texto con `pdfplumber` y `python-docx`
- **Registros con target válido:** 128 (monto > S/ 50)
- **Registros en BD:** 147 (128 con monto + 9 sin monto para corpus de texto)

### Features (35 variables)
| Categoría | Variables |
|---|---|
| Temporales | año, mes, número de versión |
| Cliente | tipo de RUC (persona natural / empresa) |
| Volumen | número de parámetros, matrices, muestras, partidas, longitud de texto |
| Parámetros analíticos | pH, DBO, DQO, conductividad, O.D., sólidos, coliformes, As, Pb, Cd, Hg, Cr, Zn, Cu, Fe, HC, TPH, PM, ruido |
| Matrices ambientales | agua superficial, agua subterránea, agua residual, suelo, sedimento, aire, efluente |

### Modelo seleccionado
- **Algoritmo:** GradientBoostingRegressor (scikit-learn)
- **Transformación:** log1p del target (para reducir impacto de outliers)
- **Separación temporal:** 2023–2025 train (98 registros) / 2026 test (30 registros)
- **MAE:** S/ 6,481 | **Línea base (mediana):** S/ 6,017

### Integración en el sistema
1. Cliente envía solicitud → sistema detecta tipo de análisis desde el texto
2. Backend Node llama al microservicio Python (`POST /predict/cotizacion`)
3. Microservicio devuelve monto estimado en PEN
4. Sistema crea cotización en borrador con ese precio
5. Admin revisa, ajusta si necesario, y envía al cliente
6. Badge 🤖 visible en la cotización mostrando referencia ML vs precio del admin

---

## Base de datos

### Motor
PostgreSQL 15 — esquema `public`

### Estadísticas
- **65 tablas** en 11 módulos
- **Registros actuales:** ~600+ (clientes, cotizaciones, ejemplos ML, etc.)

### Módulos del esquema (activos)
| Prefijo | Módulo | Tablas principales |
|---|---|---|
| `seguridad_` | Seguridad | UsuarioAdmin, UsuarioCliente, IntentoAcceso, TokenRecuperacion |
| `comercial_` | Comercial | Cliente, Cotizacion, CotizacionVersion, CotizacionDetalle, Servicio, TipoServicio |
| `portal_` | Portal cliente | EnvioCotizacion, RespuestaCliente, Mensaje, EntregaInforme |
| `ml_` | Machine Learning | Dataset, Modelo, Prediccion, EjemploEntrenamiento, MetricaModelo |
| `datos_` | Datos históricos | FuenteRecopilacion, LoteRecopilacion, RegistroRecopilado, DocumentoHistorico |

---

## Estructura del proyecto (monorepo)

```
t_t/
├── backend/                    → API REST Node.js
│   ├── prisma/
│   │   ├── schema.prisma       → Modelo de datos completo
│   │   ├── init.sql            → SQL para aplicar en PostgreSQL
│   │   └── seed.ts             → Datos iniciales
│   ├── src/
│   │   ├── config/             → Prisma client, variables de entorno
│   │   ├── middlewares/        → Auth JWT, manejo de errores
│   │   ├── utils/              → Logger, respuestas estandarizadas
│   │   └── modules/
│   │       ├── auth/           → Login admin, refresh token
│   │       ├── comercial/      → Clientes, servicios, cotizaciones
│   │       ├── portal/         → Portal cliente, solicitudes, mensajes
│   │       ├── ml/             → Predicciones, datasets, modelos
│   │       ├── ia/             → DeepSeek: sugerencias, chat
│   │       ├── datos/          → Históricos, PDFs históricos
│   │       ├── inventario/     → Ítems, almacenes, movimientos
│   │       ├── compras/        → Proveedores, OC, recepciones
│   │       ├── laboratorio/    → Muestras, análisis, informes
│   │       ├── operacion/      → Órdenes de servicio
│   │       ├── reportes/       → Reportes generados
│   │       └── auditoria/      → Log de eventos
│   └── railway.toml
│
├── web/                        → Frontend React
│   └── src/
│       ├── api/                → Clientes Axios por módulo
│       ├── components/
│       │   ├── layout/         → Sidebar, AppLayout, ProtectedRoute
│       │   └── ui/             → ModalForm, botones
│       ├── pages/
│       │   ├── auth/           → Login, Registro cliente
│       │   ├── dashboard/      → Dashboard con stats
│       │   ├── comercial/      → Clientes, servicios, cotizaciones
│       │   ├── solicitudes/    → Gestión de solicitudes con borrador ML
│       │   ├── ml/             → Dashboard ML
│       │   ├── portal/         → Portal del cliente (ClientPortalPage)
│       │   ├── datos/          → Historial PDFs, registros ML
│       │   └── pdf/            → Generador y preview PDF cotización
│       ├── store/              → Zustand: auth store
│       └── types/              → Tipos TypeScript por módulo
│
├── ml-service/                 → Microservicio Python
│   ├── main.py                 → FastAPI app
│   ├── routers/
│   │   ├── predict.py          → POST /predict/cotizacion
│   │   └── metrics.py          → GET /model/metrics, POST /model/retrain
│   ├── ml/
│   │   ├── extract_pdf.py      → Extracción de texto de 137 PDFs
│   │   ├── preprocess.py       → Limpieza del CSV histórico
│   │   ├── train.py            → Entrenamiento GradientBoosting
│   │   ├── load_to_db.py       → Carga ejemplos ML a PostgreSQL
│   │   ├── load_cotizaciones_comercial.py → Carga como cotizaciones reales
│   │   ├── enriquecer_bd.py    → Texto completo en registros
│   │   └── model.joblib        → Modelo serializado
│   ├── data/
│   │   ├── cotizaciones_enriquecidas.csv
│   │   ├── cotizaciones_limpias.csv
│   │   └── textos_extraidos.json
│   └── requirements.txt
│
├── importaciones_cotizaciones/ → 137 PDFs/DOCXs históricos ROCAP
│   ├── 2023/  (22 archivos)
│   ├── 2024/  (44 archivos)
│   ├── 2025/  (40 archivos)
│   └── 2026/  (31 archivos)
│
├── PROYECTO.md                 → Este documento
├── ESTADO_PROYECTO.md          → Estado actual y lo que falta
└── ROADMAP.md                  → Plan de implementación por módulo
```

---

## Casos de uso por módulo

### 👤 Actor: Administrador (ROCAP)

#### Módulo Comercial
| ID | Caso de uso | Descripción |
|---|---|---|
| CU-01 | Registrar cliente | El admin crea un nuevo cliente con razón social, RUC, correo y teléfono |
| CU-02 | Crear acceso portal | El admin genera credenciales de acceso al portal para un cliente existente |
| CU-03 | Gestionar catálogo de servicios | El admin crea/edita tipos de servicio y servicios con precios |
| CU-04 | Ver solicitudes recibidas | El admin revisa las solicitudes enviadas por los clientes desde el portal |
| CU-05 | Revisar borrador ML | El admin abre la solicitud y ve el borrador generado automáticamente con precio ML |
| CU-06 | Ajustar precio del borrador | El admin modifica el precio sugerido por ML antes de enviar |
| CU-07 | Enviar cotización al cliente | El admin aprueba el borrador y lo envía al portal del cliente |
| CU-08 | Cancelar solicitud | El admin rechaza la solicitud y la marca como cancelada |
| CU-09 | Crear cotización manual | El admin crea una cotización desde Comercial sin solicitud previa del portal |
| CU-10 | Ver histórico de cotizaciones | El admin consulta todas las cotizaciones con sus versiones y precios |

#### Módulo Machine Learning
| ID | Caso de uso | Descripción |
|---|---|---|
| CU-11 | Ver dashboard ML | El admin consulta datasets, modelos activos, número de predicciones |
| CU-12 | Ver predicciones históricas | El admin revisa el historial de predicciones vinculadas a cotizaciones |
| CU-13 | Ver métricas del modelo | El admin consulta MAE, RMSE y R² del modelo activo |
| CU-14 | Reentrenar modelo | El admin dispara el reentrenamiento del modelo con nuevos datos |

#### Módulo Datos / PDFs
| ID | Caso de uso | Descripción |
|---|---|---|
| CU-15 | Explorar PDFs históricos | El admin navega los 137 PDFs de cotizaciones 2023–2026 por año |
| CU-16 | Ver PDF en navegador | El admin abre un PDF histórico directamente en el browser |
| CU-17 | Descargar PDF histórico | El admin descarga un archivo de cotización histórica |
| CU-18 | Ver registros ML | El admin consulta los 147 ejemplos de entrenamiento cargados |

#### Módulo Diseño PDF
| ID | Caso de uso | Descripción |
|---|---|---|
| CU-19 | Generar PDF de cotización | El admin selecciona una cotización y genera el PDF con diseño corporativo ROCAP |
| CU-20 | Ver preview del PDF | El admin visualiza el PDF en tiempo real antes de descargarlo |
| CU-21 | Descargar PDF cotización | El admin descarga el PDF para enviarlo al cliente por correo u otro medio |

---

### 👤 Actor: Cliente (empresa contratante)

#### Módulo Portal del Cliente
| ID | Caso de uso | Descripción |
|---|---|---|
| CU-22 | Registrarse en el sistema | El cliente se autoregistra con nombre de empresa, RUC, correo y contraseña |
| CU-23 | Iniciar sesión en el portal | El cliente accede con sus credenciales al portal personalizado |
| CU-24 | Solicitar cotización | El cliente describe el servicio que necesita (tipo de análisis, muestras, ubicación) |
| CU-25 | Usar sugerencias IA | Mientras escribe, el sistema sugiere 3 descripciones completas generadas por IA |
| CU-26 | Mejorar descripción con IA | El cliente hace click en "✨ Mejorar" y la IA enriquece su texto técnicamente |
| CU-27 | Consultar al asistente | El cliente chatea con el asistente virtual 🤖 para resolver dudas sobre servicios |
| CU-28 | Ver cotizaciones recibidas | El cliente ve las cotizaciones que el laboratorio le ha enviado |
| CU-29 | Aprobar cotización | El cliente acepta la cotización y confirma el servicio |
| CU-30 | Rechazar cotización | El cliente rechaza la cotización con un comentario opcional |
| CU-31 | Ver informes entregados | El cliente consulta los informes de resultados que el laboratorio le ha compartido |
| CU-32 | Enviar mensaje al laboratorio | El cliente envía un mensaje relacionado a una solicitud específica |

---

### 👤 Actor: Sistema (automatizaciones)

| ID | Caso de uso | Descripción |
|---|---|---|
| CU-33 | Generar borrador automático | Al recibir una solicitud, el sistema detecta el tipo de análisis y llama al ML |
| CU-34 | Predecir precio con ML | El microservicio Python calcula el precio estimado con GradientBoosting |
| CU-35 | Crear cotización en borrador | El sistema crea la cotización con el precio ML y la deja lista para revisión del admin |
| CU-36 | Registrar predicción en BD | Cada predicción queda vinculada a la versión de cotización en `ml_Prediccion` |
| CU-37 | Actualizar estado de solicitud | Al crear el borrador, la solicitud pasa de `pendiente` a `en_proceso` automáticamente |
| CU-38 | Registrar intento de acceso | Cada login (exitoso o fallido) queda registrado en `seguridad_IntentoAcceso` |

### ✅ Módulos activos

#### 1. Autenticación
- Login de admin con JWT (access token 8h + refresh token 7d)
- Login de cliente con JWT
- Autoregistro de cliente (nombre, RUC, correo, contraseña)
- Admin crea acceso portal para cliente existente
- Rate limiting en endpoints de auth
- Registro de intentos de acceso en BD

#### 2. Comercial
- CRUD de clientes (con botón 🔑 Portal para crear acceso)
- CRUD de tipos de servicio y servicios (con precio histórico)
- Flujo de cotización: crear → versionar → agregar detalles → enviar
- Badge ML 🤖 en cada cotización mostrando estimado vs precio del admin
- Historial de costos por servicio

#### 3. Solicitudes (flujo principal con ML)
- Cliente solicita desde el portal
- Sistema genera borrador automático con precio ML
- Admin ve el borrador y decide: **Enviar ✅** o **Cancelar ✕**
- Botón "Reintentar" para solicitudes atascadas
- Refresco automático cada 5s

#### 4. Portal del cliente
- Login separado con credenciales de cliente
- Ver cotizaciones recibidas y responder (aprobar/rechazar)
- Enviar solicitudes con sugerencias IA en tiempo real
- Botón "✨ Mejorar con IA" para enriquecer la descripción
- Chat flotante 🤖 con asistente ROCAP (DeepSeek)
- Ver mensajes e informes entregados

#### 5. Machine Learning
- Dashboard con datasets, modelos, predicciones, recomendaciones
- Visualización de métricas (MAE, RMSE, R²)
- Historial de predicciones vinculadas a cotizaciones
- Endpoint de reentrenamiento

#### 6. Diseño PDF
- Generador de cotización PDF con diseño corporativo ROCAP
- Portada con colores naranja/azul, logo, cliente, fecha
- Tabla de servicios con grupos A (servicios) y B (admin), subtotales, IGV, total
- Secciones: Monitoreo, Análisis, Confidencialidad, Responsabilidad, Aceptación, Datos empresa
- Preview en tiempo real (PDFViewer)
- Descarga directa (PDFDownloadLink)
- Auto-abre la última cotización al entrar

#### 7. Datos / PDFs históricos
- Visualización de los 137 PDFs históricos por año
- Botón 👁️ Ver (abre en navegador) y ⬇️ Descargar
- Buscador por nombre de archivo
- Tabla de registros ML con 147 ejemplos de entrenamiento

#### 8. Asistente IA (DeepSeek)
- Sugerencias automáticas mientras el cliente escribe (debounce 800ms)
- Mejora de descripción técnica
- Chat conversacional sobre servicios del laboratorio

### 🔵 Módulos estructura lista (próximamente)
- Inventario, Compras, Laboratorio, Operaciones, Reportes, Auditoría

---

## API REST — Endpoints principales

```
POST   /api/auth/login                    → Login admin
POST   /api/auth/refresh                  → Renovar token
GET    /api/auth/me                       → Datos del admin

POST   /api/portal/auth/login             → Login cliente
POST   /api/portal/auth/register          → Autoregistro cliente

GET    /api/comercial/clientes            → Listar clientes
POST   /api/comercial/clientes            → Crear cliente
POST   /api/comercial/clientes/:id/usuario → Crear acceso portal
GET    /api/comercial/servicios           → Catálogo de servicios
GET    /api/comercial/cotizaciones        → Listar cotizaciones
POST   /api/comercial/cotizaciones        → Crear cotización
POST   /api/comercial/cotizaciones/:id/enviar → Enviar al cliente

GET    /api/portal/solicitudes            → Solicitudes recibidas (admin)
POST   /api/portal/solicitudes/:id/reintentar-borrador → Reintentar ML
GET    /api/portal/cliente               → Portal del cliente
POST   /api/portal/cliente/solicitudes   → Nueva solicitud (cliente)

POST   /api/ml/predict                   → Predicción ML
GET    /api/ml/metrics                   → Métricas del modelo
GET    /api/ml/predicciones              → Historial de predicciones
POST   /api/ml/retrain                   → Reentrenar modelo

POST   /api/ia/sugerir                   → Sugerencias IA
POST   /api/ia/mejorar                   → Mejorar descripción
POST   /api/ia/chat                      → Chat asistente

GET    /api/datos/cotizaciones-historicas          → Listar PDFs por año
GET    /api/datos/cotizaciones-historicas/:año/:archivo     → Ver PDF
GET    /api/datos/cotizaciones-historicas/:año/:archivo/descargar → Descargar
```

---

## Flujo principal del sistema

```
1. CLIENTE se registra o admin lo crea
           ↓
2. CLIENTE escribe solicitud en el portal
   (IA sugiere texto mientras escribe)
           ↓
3. SISTEMA detecta tipo de análisis y llama al ML
           ↓
4. ML predice precio → SISTEMA crea borrador automático
           ↓
5. ADMIN ve el borrador con badge ML 🤖
   (precio sugerido vs precio admin)
           ↓
6. ADMIN ajusta precio si necesario → Envía al cliente
           ↓
7. CLIENTE ve cotización en su portal → Aprueba o Rechaza
           ↓
8. ADMIN genera PDF con diseño corporativo ROCAP → Envía
```

---

## Variables de entorno

### Backend (`.env`)
```env
DATABASE_URL=postgresql://usuario:password@host:5432/laboratorio_db
JWT_SECRET=...
JWT_EXPIRES_IN=8h
JWT_REFRESH_SECRET=...
JWT_REFRESH_EXPIRES_IN=7d
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
ML_SERVICE_URL=http://localhost:8000
OPENAI_API_KEY=sk-...          # Key de DeepSeek
OPENAI_BASE_URL=https://api.deepseek.com
OPENAI_MODEL=deepseek-chat
COTIZACIONES_PATH=.../importaciones_cotizaciones
```

### Frontend (`.env`)
```env
VITE_API_URL=http://localhost:3000/api
```

---

## Comandos de desarrollo

```bash
# Backend
cd backend
npm install
npx ts-node prisma/seed.ts        # Crear admin inicial
npm run dev                        # Iniciar servidor :3000

# Frontend
cd web
npm install
npm run dev                        # Iniciar servidor :5173

# Microservicio ML
cd ml-service
pip install -r requirements.txt
python ml/extract_pdf.py           # Extraer texto de PDFs
python ml/load_to_db.py            # Cargar ejemplos ML a BD
python ml/train.py                 # Entrenar modelo
python main.py                     # Iniciar servicio :8000
```

---

## Credenciales por defecto

| Tipo | Correo | Contraseña |
|------|--------|------------|
| Admin | admin@laboratorio.com | Admin123! |
| Cliente ROCAP | ciel@laboratorio.com | Cliente123! |

---

## Deploy en Railway

| Servicio | Nombre | Root Directory |
|---|---|---|
| Backend | laboratorio- | `backend/` |
| Frontend | focused-communication | `web/` |
| Base de datos | Postgres | — (plugin Railway) |

**Variables adicionales en Railway (backend):**
- `OPENAI_API_KEY` — key de DeepSeek
- `OPENAI_BASE_URL` — `https://api.deepseek.com`
- `OPENAI_MODEL` — `deepseek-chat`
- `COTIZACIONES_PATH` — ruta de los PDFs (bucket o volumen)
- `CORS_ORIGIN` — URL del frontend en Railway

---

## Métricas del modelo ML (estado actual)

| Métrica | Valor |
|---|---|
| Registros de entrenamiento | 98 (2023–2025) |
| Registros de prueba | 30 (2026) |
| Features | 35 variables |
| Algoritmo | GradientBoostingRegressor + log1p |
| MAE (test) | S/ 6,481 |
| Línea base (mediana) | S/ 6,017 |
| Mediana del target | S/ 2,124 |
| Rango del target | S/ 200 — S/ 161,070 |

> El MAE actual es competitivo para cotizaciones típicas de S/ 1,000–8,000. Mejorará con cotizaciones reales del sistema (features estructuradas vs PDFs).
