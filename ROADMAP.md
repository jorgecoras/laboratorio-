# Roadmap — LaboratórioSys

Estado actual y plan de implementación por módulo.

---

## Estado actual ✅

- Base de datos PostgreSQL con 65 tablas y todas las FK
- Prisma schema completo
- Backend Express + TypeScript corriendo en `:3000`
- Auth JWT (access + refresh token) para admin
- Frontend React + Vite + Tailwind en `:5173`
- Login de admin funcional
- Dashboard base (sin datos reales)
- Sidebar con navegación a todos los módulos (rutas vacías)

---

## Lo que falta

---

### 1. Módulo Comercial

**Tablas involucradas:**
`comercial_Cliente`, `comercial_TipoServicio`, `comercial_Servicio`, `comercial_HistorialCostoServicio`, `comercial_SolicitudCotizacion`, `comercial_ConsultaCliente`, `comercial_Cotizacion`, `comercial_CotizacionVersion`, `comercial_CotizacionDetalle`, `comercial_RecetaServicio`, `comercial_SolicitudDetalleAmbiental`, `comercial_UbicacionMuestreoSolicitada`, `comercial_CondicionVersionCotizacion`, `comercial_ParametroOfertado`, `comercial_EntregableOfertado`, `comercial_ComponenteCostoCotizacion`

**Backend a implementar:**
- CRUD de clientes
- CRUD de tipos de servicio y servicios
- CRUD de solicitudes de cotización (con detalles ambientales y ubicaciones)
- Flujo de cotización: crear → versionar → agregar detalles → enviar
- Historial de costos por servicio
- Recetas de servicio (qué ítems consume cada servicio)

**Frontend a implementar:**
- Listado y formulario de clientes
- Catálogo de servicios
- Formulario de solicitud de cotización
- Flujo de cotización con versiones (wizard o tabs)
- Vista de detalle de cotización con componentes de costo

---

### 2. Módulo Inventario

**Tablas involucradas:**
`inventario_Almacen`, `inventario_Item`, `inventario_Lote`, `inventario_Movimiento`, `inventario_ConteoFisico`, `inventario_ConteoFisicoDetalle`

**Backend a implementar:**
- CRUD de almacenes e ítems
- Registro de movimientos (entrada, salida, ajuste, traslado)
- Gestión de lotes con control de vencimiento
- Flujo de conteo físico: crear conteo → registrar cantidades físicas → generar ajuste automático
- Consulta de stock actual por almacén/ítem

**Frontend a implementar:**
- Vista de stock en tiempo real por almacén
- Formulario de movimientos manuales
- Flujo de conteo físico paso a paso
- Alertas de stock mínimo

---

### 3. Módulo Compras

**Tablas involucradas:**
`compras_Proveedor`, `compras_Requerimiento`, `compras_RequerimientoDetalle`, `compras_OrdenCompra`, `compras_OrdenCompraDetalle`, `compras_Recepcion`, `compras_RecepcionDetalle`, `compras_EvaluacionProveedor`, `compras_RequerimientoOrdenServicio`

**Backend a implementar:**
- CRUD de proveedores
- Flujo de requerimiento: crear → aprobar → generar OC
- Flujo de orden de compra: crear → enviar → recepcionar (parcial o total)
- Al recepcionar: crear lote en inventario + movimiento de entrada automático
- Evaluación de proveedor post-recepción
- Vinculación de requerimientos con órdenes de servicio

**Frontend a implementar:**
- Listado de proveedores con evaluaciones
- Formulario de requerimiento con ítems
- Seguimiento de órdenes de compra (kanban o tabla con estado)
- Flujo de recepción con confirmación por ítem

---

### 4. Módulo Operaciones

**Tablas involucradas:**
`operacion_OrdenServicio`, `operacion_CostoRealOrden`

**Backend a implementar:**
- Crear orden de servicio desde una versión de cotización aprobada
- Cambiar estado de la orden (programada → en proceso → completada)
- Registro de costos reales vs cotizados
- Consulta de rentabilidad por orden

**Frontend a implementar:**
- Lista de órdenes de servicio con filtros por estado
- Vista de detalle de orden con costos estimados vs reales
- Panel de cambio de estado

---

### 5. Módulo Laboratorio

**Tablas involucradas:**
`laboratorio_ParametroAnalitico`, `laboratorio_Muestra`, `laboratorio_AnalisisProgramado`, `laboratorio_Informe`, `laboratorio_ResultadoInforme`, `laboratorio_RectificacionInforme`

**Backend a implementar:**
- CRUD de parámetros analíticos
- Registro de muestras por orden de servicio
- Programación de análisis por muestra y parámetro
- Ingreso de resultados de análisis
- Generación de informe con resultados consolidados
- Flujo de informe: borrador → revisión → aprobado → emitido
- Rectificación de informes (genera nuevo informe vinculado)

**Frontend a implementar:**
- Bandeja de muestras por orden
- Formulario de ingreso de resultados (tabla por parámetro)
- Vista de informe con indicadores de conformidad
- Flujo de aprobación con firma visual

---

### 6. Módulo ML

**Tablas involucradas:**
`ml_Dataset`, `ml_EjemploEntrenamiento`, `ml_Modelo`, `ml_MetricaModelo`, `ml_Prediccion`, `ml_EvaluacionPrediccion`, `ml_RecomendacionReposicion`

**Casos de uso:**

#### 6a. Predicción de costo de cotización
- Recolectar datos históricos de órdenes completadas (tipo servicio, parámetros, cantidad muestras, costo real)
- Entrenar modelo de regresión (ej. Random Forest o XGBoost via Python microservicio)
- Al crear una versión de cotización, invocar el modelo y guardar predicción en `ml_Prediccion`
- Mostrar estimado ML vs precio ingresado manualmente en `comercial_ComponenteCostoCotizacion`

#### 6b. Recomendación de reposición de inventario
- Analizar histórico de consumo por ítem/almacén desde `inventario_Movimiento`
- Predecir demanda futura con modelo de series de tiempo (ej. Prophet o LSTM)
- Generar `ml_RecomendacionReposicion` automáticamente cuando el stock proyectado baja del mínimo
- Admin revisa y aprueba → se genera `compras_Requerimiento` automáticamente

**Arquitectura del módulo ML:**
- Microservicio Python (FastAPI) separado en `/ml-service`
- Se comunica con el backend Node vía HTTP interno
- Backend Node guarda las predicciones en la DB via Prisma
- Tablas `ml_Dataset` y `ml_EjemploEntrenamiento` se alimentan de datos reales del sistema

**Backend Node a implementar:**
- Endpoints para consultar predicciones por cotización
- Endpoint para disparar reentrenamiento
- Endpoint para ver métricas de modelos activos
- Revisión y ejecución de recomendaciones de reposición

**Frontend a implementar:**
- Dashboard ML con métricas de modelos (accuracy, MAE, etc.)
- Vista de predicciones por cotización
- Panel de recomendaciones de reposición pendientes
- Historial de predicciones vs valores reales (evaluación)

---

### 7. Portal del Cliente

**Tablas involucradas:**
`seguridad_UsuarioCliente`, `seguridad_TokenRecuperacionCliente`, `portal_EnvioCotizacion`, `portal_RespuestaClienteCotizacion`, `portal_Mensaje`, `portal_EntregaInforme`, `portal_EventoPortal`

**Backend a implementar:**
- Auth separado para usuarios cliente (login, recuperación de contraseña por token)
- Ver cotizaciones enviadas y responder (aprobar/rechazar)
- Mensajería con el laboratorio por solicitud
- Descarga de informes entregados
- Registro de eventos del portal (auditoría de actividad cliente)

**Frontend a implementar:**
- Aplicación separada o sección protegida con rol cliente
- Vista de cotizaciones pendientes de respuesta
- Chat/mensajería por solicitud
- Historial de informes descargables

---

### 8. Módulo Reportes

**Tablas involucradas:**
`reportes_ReporteGenerado`, `reportes_IndicadorHistorico`, `reportes_ConsultaGuardada`

**Backend a implementar:**
- Generación de reportes en PDF/Excel (ej. con `pdfkit` o `exceljs`)
- Cálculo y persistencia de indicadores históricos (batch diario/semanal)
- Guardar y recuperar consultas personalizadas

**Frontend a implementar:**
- Constructor de reportes con filtros dinámicos
- Descarga de reportes generados
- Dashboard de indicadores con gráficas (ej. `recharts`)

---

### 9. Módulo Datos / Recopilación Histórica

**Tablas involucradas:**
`datos_FuenteRecopilacion`, `datos_LoteRecopilacion`, `datos_RegistroRecopilado`, `datos_DocumentoCotizacionHistorica`

**Propósito:**
Importar cotizaciones y datos históricos de sistemas anteriores (Excel, PDFs, otros sistemas) para alimentar el módulo ML desde el inicio sin esperar datos nuevos.

**Backend a implementar:**
- Endpoint de carga de archivos por lote
- Parser de Excel/CSV a `datos_RegistroRecopilado`
- Proceso de transformación: registro crudo → ejemplo de entrenamiento ML

**Frontend a implementar:**
- Formulario de carga de archivos por fuente
- Estado de lotes de recopilación
- Vista de registros procesados vs pendientes

---

### 10. Auditoría

**Tablas involucradas:**
`auditoria_Evento`

**Implementación:**
- Middleware en el backend que registra automáticamente en `auditoria_Evento` cualquier operación de creación, actualización o eliminación sobre tablas críticas
- Captura: tabla, acción, datos antes/después (diff), IP, admin que ejecutó

**Frontend a implementar:**
- Vista de log de auditoría con filtros por admin, tabla, fecha y acción

---

### 11. Gestión de usuarios admin

**Pendiente:**
- CRUD de admins (crear, activar/desactivar, cambiar contraseña)
- Página de perfil con cambio de contraseña propio
- Vista de intentos de acceso (`seguridad_IntentoAcceso`)

---

## Orden de implementación sugerido

| Prioridad | Módulo | Dependencias |
|-----------|--------|--------------|
| 1 | Comercial (clientes + servicios + cotizaciones) | Ninguna |
| 2 | Inventario (ítems + stock + movimientos) | Ninguna |
| 3 | Compras (proveedores + OC + recepciones) | Inventario |
| 4 | Operaciones (órdenes de servicio) | Comercial |
| 5 | Laboratorio (muestras + análisis + informes) | Operaciones |
| 6 | Datos / Recopilación histórica | Comercial, Inventario |
| 7 | ML (predicción de costos + reposición) | Laboratorio, Datos |
| 8 | Portal del cliente | Comercial, Laboratorio |
| 9 | Reportes | Todos los anteriores |
| 10 | Auditoría | Todos los anteriores |
| 11 | Gestión de usuarios admin | Auth |

---

## Microservicio ML (Python)

Se creará en `/ml-service` con la siguiente estructura:

```
ml-service/
├── main.py               → FastAPI app
├── routers/
│   ├── prediccion.py     → POST /predict/costo-cotizacion
│   └── reposicion.py     → POST /predict/reposicion
├── models/
│   ├── costo_model.py    → Entrenamiento y predicción de costos
│   └── reposicion_model.py → Series de tiempo para stock
├── data/
│   └── preprocessing.py  → Transformación de datos crudos
├── requirements.txt
└── .env
```

**Dependencias Python:**
- `fastapi`, `uvicorn`
- `scikit-learn`, `pandas`, `numpy`
- `prophet` o `statsmodels` para series de tiempo
- `joblib` para serializar modelos entrenados
