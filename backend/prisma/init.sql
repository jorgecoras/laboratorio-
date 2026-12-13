-- ============================================================
-- LaboratórioSys - Schema inicial
-- ============================================================

-- SEGURIDAD
CREATE TABLE "seguridad_Persona" (
    "id_persona" TEXT NOT NULL,
    "creado_en"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "seguridad_Persona_pkey" PRIMARY KEY ("id_persona")
);

CREATE TABLE "seguridad_UsuarioAdmin" (
    "id_admin"        TEXT NOT NULL,
    "id_persona"      TEXT NOT NULL,
    "correo"          TEXT NOT NULL,
    "contrasena_hash" TEXT NOT NULL,
    "activo"          BOOLEAN NOT NULL DEFAULT TRUE,
    "creado_en"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "seguridad_UsuarioAdmin_pkey" PRIMARY KEY ("id_admin")
);
CREATE UNIQUE INDEX "seguridad_UsuarioAdmin_correo_key" ON "seguridad_UsuarioAdmin"("correo");

CREATE TABLE "seguridad_UsuarioCliente" (
    "id_usuario_cliente" TEXT NOT NULL,
    "id_cliente"         TEXT NOT NULL,
    "correo"             TEXT NOT NULL,
    "contrasena_hash"    TEXT NOT NULL,
    "activo"             BOOLEAN NOT NULL DEFAULT TRUE,
    "creado_en"          TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "seguridad_UsuarioCliente_pkey" PRIMARY KEY ("id_usuario_cliente")
);
CREATE UNIQUE INDEX "seguridad_UsuarioCliente_correo_key" ON "seguridad_UsuarioCliente"("correo");

CREATE TABLE "seguridad_TokenRecuperacionCliente" (
    "id_token"           TEXT NOT NULL,
    "id_usuario_cliente" TEXT NOT NULL,
    "token"              TEXT NOT NULL,
    "expira_en"          TIMESTAMP(3) NOT NULL,
    "usado"              BOOLEAN NOT NULL DEFAULT FALSE,
    "creado_en"          TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "seguridad_TokenRecuperacionCliente_pkey" PRIMARY KEY ("id_token")
);
CREATE UNIQUE INDEX "seguridad_TokenRecuperacionCliente_token_key" ON "seguridad_TokenRecuperacionCliente"("token");

CREATE TABLE "seguridad_IntentoAcceso" (
    "id_intento" TEXT NOT NULL,
    "id_admin"   TEXT,
    "correo"     TEXT NOT NULL,
    "exitoso"    BOOLEAN NOT NULL,
    "ip"         TEXT,
    "creado_en"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "seguridad_IntentoAcceso_pkey" PRIMARY KEY ("id_intento")
);

-- COMERCIAL
CREATE TABLE "comercial_Cliente" (
    "id_cliente"   TEXT NOT NULL,
    "razon_social" TEXT NOT NULL,
    "correo"       TEXT NOT NULL,
    "telefono"     TEXT,
    "direccion"    TEXT,
    "ruc"          TEXT,
    "activo"       BOOLEAN NOT NULL DEFAULT TRUE,
    "creado_en"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comercial_Cliente_pkey" PRIMARY KEY ("id_cliente")
);
CREATE UNIQUE INDEX "comercial_Cliente_correo_key" ON "comercial_Cliente"("correo");
CREATE UNIQUE INDEX "comercial_Cliente_ruc_key" ON "comercial_Cliente"("ruc");

CREATE TABLE "comercial_TipoServicio" (
    "id_tipo_servicio" TEXT NOT NULL,
    "nombre"           TEXT NOT NULL,
    "descripcion"      TEXT,
    "activo"           BOOLEAN NOT NULL DEFAULT TRUE,
    "creado_en"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comercial_TipoServicio_pkey" PRIMARY KEY ("id_tipo_servicio")
);
CREATE UNIQUE INDEX "comercial_TipoServicio_nombre_key" ON "comercial_TipoServicio"("nombre");

CREATE TABLE "comercial_Servicio" (
    "id_servicio"      TEXT NOT NULL,
    "id_tipo_servicio" TEXT NOT NULL,
    "codigo"           TEXT NOT NULL,
    "nombre"           TEXT NOT NULL,
    "descripcion"      TEXT,
    "activo"           BOOLEAN NOT NULL DEFAULT TRUE,
    "creado_en"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comercial_Servicio_pkey" PRIMARY KEY ("id_servicio")
);
CREATE UNIQUE INDEX "comercial_Servicio_codigo_key" ON "comercial_Servicio"("codigo");

CREATE TABLE "comercial_HistorialCostoServicio" (
    "id_costo"     TEXT NOT NULL,
    "id_servicio"  TEXT NOT NULL,
    "costo"        DECIMAL(12,2) NOT NULL,
    "vigente_desde" TIMESTAMP(3) NOT NULL,
    "vigente_hasta" TIMESTAMP(3),
    "creado_en"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comercial_HistorialCostoServicio_pkey" PRIMARY KEY ("id_costo")
);

CREATE TABLE "comercial_SolicitudCotizacion" (
    "id_solicitud"   TEXT NOT NULL,
    "id_cliente"     TEXT NOT NULL,
    "estado"         TEXT NOT NULL DEFAULT 'pendiente',
    "descripcion"    TEXT,
    "creado_en"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comercial_SolicitudCotizacion_pkey" PRIMARY KEY ("id_solicitud")
);

CREATE TABLE "comercial_ConsultaCliente" (
    "id_consulta"  TEXT NOT NULL,
    "id_cliente"   TEXT NOT NULL,
    "id_solicitud" TEXT,
    "estado"       TEXT NOT NULL DEFAULT 'abierta',
    "asunto"       TEXT,
    "mensaje"      TEXT,
    "creado_en"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comercial_ConsultaCliente_pkey" PRIMARY KEY ("id_consulta")
);

CREATE TABLE "comercial_Cotizacion" (
    "id_cotizacion"    TEXT NOT NULL,
    "codigo"           TEXT NOT NULL,
    "id_cliente"       TEXT NOT NULL,
    "id_solicitud"     TEXT,
    "estado"           TEXT NOT NULL DEFAULT 'borrador',
    "requiere_aprobacion" BOOLEAN NOT NULL DEFAULT true,
    "id_admin_creador" TEXT NOT NULL,
    "creado_en"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comercial_Cotizacion_pkey" PRIMARY KEY ("id_cotizacion")
);
CREATE UNIQUE INDEX "comercial_Cotizacion_codigo_key" ON "comercial_Cotizacion"("codigo");

CREATE TABLE "comercial_CotizacionVersion" (
    "id_version"      TEXT NOT NULL,
    "id_cotizacion"   TEXT NOT NULL,
    "numero_version"  INTEGER NOT NULL DEFAULT 1,
    "id_admin_editor" TEXT NOT NULL,
    "notas"           TEXT,
    "creado_en"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comercial_CotizacionVersion_pkey" PRIMARY KEY ("id_version")
);

CREATE TABLE "comercial_CotizacionDetalle" (
    "id_detalle"  TEXT NOT NULL,
    "id_version"  TEXT NOT NULL,
    "id_servicio" TEXT NOT NULL,
    "cantidad"    INTEGER NOT NULL DEFAULT 1,
    "precio_unit" DECIMAL(12,2),
    "creado_en"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comercial_CotizacionDetalle_pkey" PRIMARY KEY ("id_detalle")
);

CREATE TABLE "comercial_CargoAdicionalCotizacion" (
    "id_cargo_adicional" TEXT NOT NULL,
    "id_version"         TEXT NOT NULL,
    "nombre"             TEXT NOT NULL,
    "descripcion"        TEXT,
    "cantidad"           INTEGER NOT NULL DEFAULT 1,
    "precio_unit"        DECIMAL(12,2) NOT NULL,
    "creado_en"          TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comercial_CargoAdicionalCotizacion_pkey" PRIMARY KEY ("id_cargo_adicional")
);

CREATE TABLE "comercial_RecetaServicio" (
    "id_servicio" TEXT NOT NULL,
    "id_item"     TEXT NOT NULL,
    "cantidad"    DECIMAL(10,4) NOT NULL,
    "unidad"      TEXT,
    CONSTRAINT "comercial_RecetaServicio_pkey" PRIMARY KEY ("id_servicio","id_item")
);

CREATE TABLE "comercial_ComponenteCostoCotizacion" (
    "id_componente" TEXT NOT NULL,
    "id_detalle"    TEXT NOT NULL,
    "id_prediccion" TEXT,
    "nombre"        TEXT NOT NULL,
    "tipo"          TEXT NOT NULL,
    "valor"         DECIMAL(12,2) NOT NULL,
    "creado_en"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comercial_ComponenteCostoCotizacion_pkey" PRIMARY KEY ("id_componente")
);

CREATE TABLE "comercial_SolicitudDetalleAmbiental" (
    "id_solicitud_detalle" TEXT NOT NULL,
    "id_solicitud"         TEXT NOT NULL,
    "tipo_muestra"         TEXT,
    "matriz_ambiental"     TEXT,
    "descripcion"          TEXT,
    CONSTRAINT "comercial_SolicitudDetalleAmbiental_pkey" PRIMARY KEY ("id_solicitud_detalle")
);

CREATE TABLE "comercial_UbicacionMuestreoSolicitada" (
    "id_ubicacion" TEXT NOT NULL,
    "id_solicitud" TEXT NOT NULL,
    "nombre"       TEXT,
    "coordenadas"  TEXT,
    "descripcion"  TEXT,
    CONSTRAINT "comercial_UbicacionMuestreoSolicitada_pkey" PRIMARY KEY ("id_ubicacion")
);

CREATE TABLE "comercial_CondicionVersionCotizacion" (
    "id_condicion" TEXT NOT NULL,
    "id_version"   TEXT NOT NULL,
    "descripcion"  TEXT NOT NULL,
    "tipo"         TEXT,
    CONSTRAINT "comercial_CondicionVersionCotizacion_pkey" PRIMARY KEY ("id_condicion")
);

CREATE TABLE "comercial_ParametroOfertado" (
    "id_parametro_ofertado" TEXT NOT NULL,
    "id_detalle"            TEXT NOT NULL,
    "id_parametro"          TEXT NOT NULL,
    CONSTRAINT "comercial_ParametroOfertado_pkey" PRIMARY KEY ("id_parametro_ofertado")
);

CREATE TABLE "comercial_EntregableOfertado" (
    "id_entregable" TEXT NOT NULL,
    "id_version"    TEXT NOT NULL,
    "descripcion"   TEXT NOT NULL,
    "plazo_dias"    INTEGER,
    CONSTRAINT "comercial_EntregableOfertado_pkey" PRIMARY KEY ("id_entregable")
);

-- INVENTARIO
CREATE TABLE "inventario_Almacen" (
    "id_almacen" TEXT NOT NULL,
    "nombre"     TEXT NOT NULL,
    "ubicacion"  TEXT,
    "activo"     BOOLEAN NOT NULL DEFAULT TRUE,
    "creado_en"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "inventario_Almacen_pkey" PRIMARY KEY ("id_almacen")
);

CREATE TABLE "inventario_Item" (
    "id_item"     TEXT NOT NULL,
    "codigo"      TEXT NOT NULL,
    "nombre"      TEXT NOT NULL,
    "descripcion" TEXT,
    "unidad"      TEXT,
    "stock_minimo" DECIMAL(10,4),
    "activo"      BOOLEAN NOT NULL DEFAULT TRUE,
    "creado_en"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "inventario_Item_pkey" PRIMARY KEY ("id_item")
);
CREATE UNIQUE INDEX "inventario_Item_codigo_key" ON "inventario_Item"("codigo");

CREATE TABLE "inventario_Lote" (
    "id_lote"     TEXT NOT NULL,
    "id_item"     TEXT NOT NULL,
    "codigo_lote" TEXT,
    "fecha_venc"  TIMESTAMP(3),
    "cantidad"    DECIMAL(10,4) NOT NULL DEFAULT 0,
    "creado_en"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "inventario_Lote_pkey" PRIMARY KEY ("id_lote")
);

CREATE TABLE "inventario_Movimiento" (
    "id_movimiento"           TEXT NOT NULL,
    "id_almacen"              TEXT NOT NULL,
    "id_lote"                 TEXT NOT NULL,
    "id_recepcion_detalle"    TEXT,
    "id_orden_servicio"       TEXT,
    "id_movimiento_revertido" TEXT,
    "id_admin"                TEXT NOT NULL,
    "tipo"                    TEXT NOT NULL,
    "cantidad"                DECIMAL(10,4) NOT NULL,
    "referencia"              TEXT,
    "creado_en"               TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "inventario_Movimiento_pkey" PRIMARY KEY ("id_movimiento")
);

CREATE TABLE "inventario_ConteoFisico" (
    "id_conteo"             TEXT NOT NULL,
    "id_almacen"            TEXT NOT NULL,
    "estado"                TEXT NOT NULL DEFAULT 'en_proceso',
    "id_admin_responsable"  TEXT NOT NULL,
    "fecha_conteo"          TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observaciones"         TEXT,
    CONSTRAINT "inventario_ConteoFisico_pkey" PRIMARY KEY ("id_conteo")
);

CREATE TABLE "inventario_ConteoFisicoDetalle" (
    "id_conteo_detalle"    TEXT NOT NULL,
    "id_conteo"            TEXT NOT NULL,
    "id_lote"              TEXT NOT NULL,
    "id_movimiento_ajuste" TEXT,
    "cantidad_sistema"     DECIMAL(10,4) NOT NULL,
    "cantidad_fisica"      DECIMAL(10,4) NOT NULL,
    "diferencia"           DECIMAL(10,4) NOT NULL DEFAULT 0,
    CONSTRAINT "inventario_ConteoFisicoDetalle_pkey" PRIMARY KEY ("id_conteo_detalle")
);

-- COMPRAS
CREATE TABLE "compras_Proveedor" (
    "id_proveedor" TEXT NOT NULL,
    "razon_social" TEXT NOT NULL,
    "correo"       TEXT,
    "telefono"     TEXT,
    "ruc"          TEXT,
    "activo"       BOOLEAN NOT NULL DEFAULT TRUE,
    "creado_en"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "compras_Proveedor_pkey" PRIMARY KEY ("id_proveedor")
);
CREATE UNIQUE INDEX "compras_Proveedor_correo_key" ON "compras_Proveedor"("correo");
CREATE UNIQUE INDEX "compras_Proveedor_ruc_key" ON "compras_Proveedor"("ruc");

CREATE TABLE "compras_Requerimiento" (
    "id_requerimiento"     TEXT NOT NULL,
    "codigo"               TEXT NOT NULL,
    "estado"               TEXT NOT NULL DEFAULT 'pendiente',
    "id_admin_solicitante" TEXT NOT NULL,
    "descripcion"          TEXT,
    "creado_en"            TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "compras_Requerimiento_pkey" PRIMARY KEY ("id_requerimiento")
);
CREATE UNIQUE INDEX "compras_Requerimiento_codigo_key" ON "compras_Requerimiento"("codigo");

CREATE TABLE "compras_RequerimientoDetalle" (
    "id_requerimiento_detalle" TEXT NOT NULL,
    "id_requerimiento"         TEXT NOT NULL,
    "id_item"                  TEXT NOT NULL,
    "cantidad_solicitada"      DECIMAL(10,4) NOT NULL,
    "unidad"                   TEXT,
    CONSTRAINT "compras_RequerimientoDetalle_pkey" PRIMARY KEY ("id_requerimiento_detalle")
);

CREATE TABLE "compras_OrdenCompra" (
    "id_orden_compra"    TEXT NOT NULL,
    "codigo"             TEXT NOT NULL,
    "id_proveedor"       TEXT NOT NULL,
    "id_requerimiento"   TEXT,
    "estado"             TEXT NOT NULL DEFAULT 'pendiente',
    "fecha_entrega_est"  TIMESTAMP(3),
    "creado_en"          TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "compras_OrdenCompra_pkey" PRIMARY KEY ("id_orden_compra")
);
CREATE UNIQUE INDEX "compras_OrdenCompra_codigo_key" ON "compras_OrdenCompra"("codigo");

CREATE TABLE "compras_OrdenCompraDetalle" (
    "id_orden_compra_detalle" TEXT NOT NULL,
    "id_orden_compra"         TEXT NOT NULL,
    "id_item"                 TEXT NOT NULL,
    "cantidad"                DECIMAL(10,4) NOT NULL,
    "precio_unit"             DECIMAL(12,2),
    CONSTRAINT "compras_OrdenCompraDetalle_pkey" PRIMARY KEY ("id_orden_compra_detalle")
);

CREATE TABLE "compras_Recepcion" (
    "id_recepcion"    TEXT NOT NULL,
    "id_orden_compra" TEXT NOT NULL,
    "fecha_recepcion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "observaciones"   TEXT,
    CONSTRAINT "compras_Recepcion_pkey" PRIMARY KEY ("id_recepcion")
);

CREATE TABLE "compras_RecepcionDetalle" (
    "id_recepcion_detalle"    TEXT NOT NULL,
    "id_recepcion"            TEXT NOT NULL,
    "id_orden_compra_detalle" TEXT NOT NULL,
    "id_lote"                 TEXT NOT NULL,
    "cantidad_recibida"       DECIMAL(10,4) NOT NULL,
    CONSTRAINT "compras_RecepcionDetalle_pkey" PRIMARY KEY ("id_recepcion_detalle")
);

CREATE TABLE "compras_EvaluacionProveedor" (
    "id_evaluacion"   TEXT NOT NULL,
    "id_proveedor"    TEXT NOT NULL,
    "id_orden_compra" TEXT NOT NULL,
    "puntaje"         DECIMAL(4,2) NOT NULL,
    "comentarios"     TEXT,
    "creado_en"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "compras_EvaluacionProveedor_pkey" PRIMARY KEY ("id_evaluacion")
);

CREATE TABLE "compras_RequerimientoOrdenServicio" (
    "id_requerimiento"  TEXT NOT NULL,
    "id_orden_servicio" TEXT NOT NULL,
    CONSTRAINT "compras_RequerimientoOrdenServicio_pkey" PRIMARY KEY ("id_requerimiento","id_orden_servicio")
);

-- OPERACION
CREATE TABLE "operacion_OrdenServicio" (
    "id_orden_servicio"     TEXT NOT NULL,
    "codigo"                TEXT NOT NULL,
    "id_version_cotizacion" TEXT NOT NULL,
    "estado"                TEXT NOT NULL DEFAULT 'programada',
    "fecha_inicio"          TIMESTAMP(3),
    "fecha_fin_estimada"    TIMESTAMP(3),
    "fecha_fin_real"        TIMESTAMP(3),
    "creado_en"             TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "operacion_OrdenServicio_pkey" PRIMARY KEY ("id_orden_servicio")
);
CREATE UNIQUE INDEX "operacion_OrdenServicio_codigo_key" ON "operacion_OrdenServicio"("codigo");

CREATE TABLE "operacion_CostoRealOrden" (
    "id_costo_real"     TEXT NOT NULL,
    "id_orden_servicio" TEXT NOT NULL,
    "concepto"          TEXT NOT NULL,
    "monto"             DECIMAL(12,2) NOT NULL,
    "fecha"             TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "operacion_CostoRealOrden_pkey" PRIMARY KEY ("id_costo_real")
);

-- LABORATORIO
CREATE TABLE "laboratorio_ParametroAnalitico" (
    "id_parametro" TEXT NOT NULL,
    "codigo"       TEXT NOT NULL,
    "nombre"       TEXT NOT NULL,
    "unidad"       TEXT,
    "metodo"       TEXT,
    "activo"       BOOLEAN NOT NULL DEFAULT TRUE,
    "creado_en"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "laboratorio_ParametroAnalitico_pkey" PRIMARY KEY ("id_parametro")
);
CREATE UNIQUE INDEX "laboratorio_ParametroAnalitico_codigo_key" ON "laboratorio_ParametroAnalitico"("codigo");

CREATE TABLE "laboratorio_Muestra" (
    "id_muestra"        TEXT NOT NULL,
    "codigo"            TEXT NOT NULL,
    "id_orden_servicio" TEXT NOT NULL,
    "descripcion"       TEXT,
    "fecha_recepcion"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "estado"            TEXT NOT NULL DEFAULT 'recibida',
    CONSTRAINT "laboratorio_Muestra_pkey" PRIMARY KEY ("id_muestra")
);
CREATE UNIQUE INDEX "laboratorio_Muestra_codigo_key" ON "laboratorio_Muestra"("codigo");

CREATE TABLE "laboratorio_AnalisisProgramado" (
    "id_analisis"           TEXT NOT NULL,
    "id_orden_servicio"     TEXT NOT NULL,
    "id_muestra"            TEXT NOT NULL,
    "id_parametro"          TEXT NOT NULL,
    "id_detalle_cotizacion" TEXT,
    "estado"                TEXT NOT NULL DEFAULT 'pendiente',
    "fecha_programada"      TIMESTAMP(3),
    CONSTRAINT "laboratorio_AnalisisProgramado_pkey" PRIMARY KEY ("id_analisis")
);

CREATE TABLE "laboratorio_Informe" (
    "id_informe"        TEXT NOT NULL,
    "codigo"            TEXT NOT NULL,
    "id_orden_servicio" TEXT NOT NULL,
    "estado"            TEXT NOT NULL DEFAULT 'borrador',
    "id_admin_editor"   TEXT NOT NULL,
    "creado_en"         TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizado_en"    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "laboratorio_Informe_pkey" PRIMARY KEY ("id_informe")
);
CREATE UNIQUE INDEX "laboratorio_Informe_codigo_key" ON "laboratorio_Informe"("codigo");

CREATE TABLE "laboratorio_ResultadoInforme" (
    "id_resultado"           TEXT NOT NULL,
    "id_informe"             TEXT NOT NULL,
    "id_muestra"             TEXT NOT NULL,
    "id_analisis_programado" TEXT NOT NULL,
    "valor_resultado"        TEXT,
    "conforme"               BOOLEAN,
    "observaciones"          TEXT,
    "creado_en"              TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "laboratorio_ResultadoInforme_pkey" PRIMARY KEY ("id_resultado")
);

CREATE TABLE "laboratorio_RectificacionInforme" (
    "id_rectificacion"    TEXT NOT NULL,
    "id_informe_original" TEXT NOT NULL,
    "id_informe_nuevo"    TEXT NOT NULL,
    "id_admin"            TEXT NOT NULL,
    "motivo"              TEXT,
    "creado_en"           TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "laboratorio_RectificacionInforme_pkey" PRIMARY KEY ("id_rectificacion")
);

-- ML
CREATE TABLE "ml_Dataset" (
    "id_dataset"  TEXT NOT NULL,
    "codigo"      TEXT NOT NULL,
    "nombre"      TEXT NOT NULL,
    "descripcion" TEXT,
    "creado_en"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ml_Dataset_pkey" PRIMARY KEY ("id_dataset")
);
CREATE UNIQUE INDEX "ml_Dataset_codigo_key" ON "ml_Dataset"("codigo");

CREATE TABLE "ml_EjemploEntrenamiento" (
    "id_ejemplo"        TEXT NOT NULL,
    "id_dataset"        TEXT NOT NULL,
    "id_orden_servicio" TEXT,
    "id_item"           TEXT,
    "features"          JSONB NOT NULL,
    "target"            DECIMAL(12,4),
    "creado_en"         TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ml_EjemploEntrenamiento_pkey" PRIMARY KEY ("id_ejemplo")
);

CREATE TABLE "ml_Modelo" (
    "id_modelo"  TEXT NOT NULL,
    "id_dataset" TEXT NOT NULL,
    "nombre"     TEXT NOT NULL,
    "tipo"       TEXT NOT NULL,
    "estado"     TEXT NOT NULL DEFAULT 'entrenando',
    "version"    TEXT,
    "creado_en"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ml_Modelo_pkey" PRIMARY KEY ("id_modelo")
);

CREATE TABLE "ml_MetricaModelo" (
    "id_metrica" TEXT NOT NULL,
    "id_modelo"  TEXT NOT NULL,
    "nombre"     TEXT NOT NULL,
    "valor"      DECIMAL(10,6) NOT NULL,
    "creado_en"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ml_MetricaModelo_pkey" PRIMARY KEY ("id_metrica")
);

CREATE TABLE "ml_Prediccion" (
    "id_prediccion"         TEXT NOT NULL,
    "id_modelo"             TEXT NOT NULL,
    "id_version_cotizacion" TEXT,
    "id_item"               TEXT,
    "valor_predicho"        DECIMAL(12,4) NOT NULL,
    "confianza"             DECIMAL(5,4),
    "features_usadas"       JSONB,
    "creado_en"             TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ml_Prediccion_pkey" PRIMARY KEY ("id_prediccion")
);

CREATE TABLE "ml_EvaluacionPrediccion" (
    "id_prediccion" TEXT NOT NULL,
    "error_real"    DECIMAL(12,4),
    "valor_real"    DECIMAL(12,4),
    "evaluado_en"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ml_EvaluacionPrediccion_pkey" PRIMARY KEY ("id_prediccion")
);

CREATE TABLE "ml_RecomendacionReposicion" (
    "id_recomendacion"  TEXT NOT NULL,
    "id_prediccion"     TEXT NOT NULL,
    "id_item"           TEXT NOT NULL,
    "id_almacen"        TEXT NOT NULL,
    "cantidad_sugerida" DECIMAL(10,4) NOT NULL,
    "estado"            TEXT NOT NULL DEFAULT 'pendiente',
    "id_admin_revisor"  TEXT,
    "id_requerimiento"  TEXT,
    "creado_en"         TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ml_RecomendacionReposicion_pkey" PRIMARY KEY ("id_recomendacion")
);

-- REPORTES
CREATE TABLE "reportes_ReporteGenerado" (
    "id_reporte"  TEXT NOT NULL,
    "id_admin"    TEXT NOT NULL,
    "tipo"        TEXT NOT NULL,
    "parametros"  JSONB,
    "url_archivo" TEXT,
    "creado_en"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "reportes_ReporteGenerado_pkey" PRIMARY KEY ("id_reporte")
);

CREATE TABLE "reportes_IndicadorHistorico" (
    "id_indicador" TEXT NOT NULL,
    "nombre"       TEXT NOT NULL,
    "valor"        DECIMAL(12,4) NOT NULL,
    "periodo"      TEXT NOT NULL,
    "fecha"        TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "reportes_IndicadorHistorico_pkey" PRIMARY KEY ("id_indicador")
);

CREATE TABLE "reportes_ConsultaGuardada" (
    "id_consulta_guardada" TEXT NOT NULL,
    "id_admin"             TEXT NOT NULL,
    "nombre"               TEXT NOT NULL,
    "query_json"           JSONB NOT NULL,
    "creado_en"            TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "reportes_ConsultaGuardada_pkey" PRIMARY KEY ("id_consulta_guardada")
);

-- PORTAL
CREATE TABLE "portal_EnvioCotizacion" (
    "id_envio"    TEXT NOT NULL,
    "id_version"  TEXT NOT NULL,
    "id_cliente"  TEXT NOT NULL,
    "id_admin"    TEXT NOT NULL,
    "estado"      TEXT NOT NULL DEFAULT 'enviada',
    "enviado_en"  TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "portal_EnvioCotizacion_pkey" PRIMARY KEY ("id_envio")
);

CREATE TABLE "portal_RespuestaClienteCotizacion" (
    "id_respuesta"       TEXT NOT NULL,
    "id_envio"           TEXT NOT NULL,
    "id_usuario_cliente" TEXT NOT NULL,
    "decision"           TEXT NOT NULL,
    "comentario"         TEXT,
    "respondido_en"      TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "portal_RespuestaClienteCotizacion_pkey" PRIMARY KEY ("id_respuesta")
);

CREATE TABLE "portal_Mensaje" (
    "id_mensaje"         TEXT NOT NULL,
    "id_solicitud"       TEXT,
    "id_admin"           TEXT,
    "id_usuario_cliente" TEXT,
    "contenido"          TEXT NOT NULL,
    "creado_en"          TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "portal_Mensaje_pkey" PRIMARY KEY ("id_mensaje")
);

CREATE TABLE "portal_EntregaInforme" (
    "id_entrega"   TEXT NOT NULL,
    "id_informe"   TEXT NOT NULL,
    "id_cliente"   TEXT NOT NULL,
    "id_admin"     TEXT NOT NULL,
    "entregado_en" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "portal_EntregaInforme_pkey" PRIMARY KEY ("id_entrega")
);

CREATE TABLE "portal_EventoPortal" (
    "id_evento"          TEXT NOT NULL,
    "id_usuario_cliente" TEXT,
    "id_cliente"         TEXT,
    "tipo_evento"        TEXT NOT NULL,
    "id_registro"        TEXT,
    "metadatos"          JSONB,
    "creado_en"          TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "portal_EventoPortal_pkey" PRIMARY KEY ("id_evento")
);

-- DATOS
CREATE TABLE "datos_FuenteRecopilacion" (
    "id_fuente"   TEXT NOT NULL,
    "nombre"      TEXT NOT NULL,
    "tipo"        TEXT,
    "descripcion" TEXT,
    "creado_en"   TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "datos_FuenteRecopilacion_pkey" PRIMARY KEY ("id_fuente")
);
CREATE UNIQUE INDEX "datos_FuenteRecopilacion_nombre_key" ON "datos_FuenteRecopilacion"("nombre");

CREATE TABLE "datos_LoteRecopilacion" (
    "id_lote_captura" TEXT NOT NULL,
    "id_fuente"       TEXT NOT NULL,
    "estado"          TEXT NOT NULL DEFAULT 'en_proceso',
    "id_admin"        TEXT NOT NULL,
    "creado_en"       TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "datos_LoteRecopilacion_pkey" PRIMARY KEY ("id_lote_captura")
);

CREATE TABLE "datos_RegistroRecopilado" (
    "id_registro_captura" TEXT NOT NULL,
    "id_lote_captura"     TEXT NOT NULL,
    "id_origen"           TEXT,
    "datos_raw"           JSONB,
    "procesado"           BOOLEAN NOT NULL DEFAULT FALSE,
    "creado_en"           TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "datos_RegistroRecopilado_pkey" PRIMARY KEY ("id_registro_captura")
);

CREATE TABLE "datos_DocumentoCotizacionHistorica" (
    "id_documento"  TEXT NOT NULL,
    "id_cotizacion" TEXT,
    "id_version"    TEXT,
    "id_proveedor"  TEXT,
    "id_cliente"    TEXT,
    "revisado_por"  TEXT,
    "url_archivo"   TEXT,
    "descripcion"   TEXT,
    "creado_en"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "datos_DocumentoCotizacionHistorica_pkey" PRIMARY KEY ("id_documento")
);

-- AUDITORIA
CREATE TABLE "auditoria_Evento" (
    "id_evento"     TEXT NOT NULL,
    "id_registro"   TEXT,
    "id_admin"      TEXT,
    "tabla"         TEXT,
    "accion"        TEXT NOT NULL,
    "datos_antes"   JSONB,
    "datos_despues" JSONB,
    "ip"            TEXT,
    "creado_en"     TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "auditoria_Evento_pkey" PRIMARY KEY ("id_evento")
);

-- ============================================================
-- FOREIGN KEYS
-- ============================================================
ALTER TABLE "seguridad_UsuarioAdmin" ADD CONSTRAINT "seguridad_UsuarioAdmin_id_persona_fkey" FOREIGN KEY ("id_persona") REFERENCES "seguridad_Persona"("id_persona");
ALTER TABLE "seguridad_UsuarioCliente" ADD CONSTRAINT "seguridad_UsuarioCliente_id_cliente_fkey" FOREIGN KEY ("id_cliente") REFERENCES "comercial_Cliente"("id_cliente");
ALTER TABLE "seguridad_TokenRecuperacionCliente" ADD CONSTRAINT "seguridad_TokenRecuperacionCliente_id_usuario_cliente_fkey" FOREIGN KEY ("id_usuario_cliente") REFERENCES "seguridad_UsuarioCliente"("id_usuario_cliente");
ALTER TABLE "seguridad_IntentoAcceso" ADD CONSTRAINT "seguridad_IntentoAcceso_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "seguridad_UsuarioAdmin"("id_admin");

ALTER TABLE "comercial_Servicio" ADD CONSTRAINT "comercial_Servicio_id_tipo_servicio_fkey" FOREIGN KEY ("id_tipo_servicio") REFERENCES "comercial_TipoServicio"("id_tipo_servicio");
ALTER TABLE "comercial_HistorialCostoServicio" ADD CONSTRAINT "comercial_HistorialCostoServicio_id_servicio_fkey" FOREIGN KEY ("id_servicio") REFERENCES "comercial_Servicio"("id_servicio");
ALTER TABLE "comercial_SolicitudCotizacion" ADD CONSTRAINT "comercial_SolicitudCotizacion_id_cliente_fkey" FOREIGN KEY ("id_cliente") REFERENCES "comercial_Cliente"("id_cliente");
ALTER TABLE "comercial_ConsultaCliente" ADD CONSTRAINT "comercial_ConsultaCliente_id_cliente_fkey" FOREIGN KEY ("id_cliente") REFERENCES "comercial_Cliente"("id_cliente");
ALTER TABLE "comercial_ConsultaCliente" ADD CONSTRAINT "comercial_ConsultaCliente_id_solicitud_fkey" FOREIGN KEY ("id_solicitud") REFERENCES "comercial_SolicitudCotizacion"("id_solicitud");
ALTER TABLE "comercial_Cotizacion" ADD CONSTRAINT "comercial_Cotizacion_id_cliente_fkey" FOREIGN KEY ("id_cliente") REFERENCES "comercial_Cliente"("id_cliente");
ALTER TABLE "comercial_Cotizacion" ADD CONSTRAINT "comercial_Cotizacion_id_solicitud_fkey" FOREIGN KEY ("id_solicitud") REFERENCES "comercial_SolicitudCotizacion"("id_solicitud");
ALTER TABLE "comercial_Cotizacion" ADD CONSTRAINT "comercial_Cotizacion_id_admin_creador_fkey" FOREIGN KEY ("id_admin_creador") REFERENCES "seguridad_UsuarioAdmin"("id_admin");
ALTER TABLE "comercial_CotizacionVersion" ADD CONSTRAINT "comercial_CotizacionVersion_id_cotizacion_fkey" FOREIGN KEY ("id_cotizacion") REFERENCES "comercial_Cotizacion"("id_cotizacion");
ALTER TABLE "comercial_CotizacionVersion" ADD CONSTRAINT "comercial_CotizacionVersion_id_admin_editor_fkey" FOREIGN KEY ("id_admin_editor") REFERENCES "seguridad_UsuarioAdmin"("id_admin");
ALTER TABLE "comercial_CotizacionDetalle" ADD CONSTRAINT "comercial_CotizacionDetalle_id_version_fkey" FOREIGN KEY ("id_version") REFERENCES "comercial_CotizacionVersion"("id_version");
ALTER TABLE "comercial_CotizacionDetalle" ADD CONSTRAINT "comercial_CotizacionDetalle_id_servicio_fkey" FOREIGN KEY ("id_servicio") REFERENCES "comercial_Servicio"("id_servicio");
ALTER TABLE "comercial_CargoAdicionalCotizacion" ADD CONSTRAINT "comercial_CargoAdicionalCotizacion_id_version_fkey" FOREIGN KEY ("id_version") REFERENCES "comercial_CotizacionVersion"("id_version");
ALTER TABLE "comercial_RecetaServicio" ADD CONSTRAINT "comercial_RecetaServicio_id_servicio_fkey" FOREIGN KEY ("id_servicio") REFERENCES "comercial_Servicio"("id_servicio");
ALTER TABLE "comercial_RecetaServicio" ADD CONSTRAINT "comercial_RecetaServicio_id_item_fkey" FOREIGN KEY ("id_item") REFERENCES "inventario_Item"("id_item");
ALTER TABLE "comercial_ComponenteCostoCotizacion" ADD CONSTRAINT "comercial_ComponenteCostoCotizacion_id_detalle_fkey" FOREIGN KEY ("id_detalle") REFERENCES "comercial_CotizacionDetalle"("id_detalle");
ALTER TABLE "comercial_ComponenteCostoCotizacion" ADD CONSTRAINT "comercial_ComponenteCostoCotizacion_id_prediccion_fkey" FOREIGN KEY ("id_prediccion") REFERENCES "ml_Prediccion"("id_prediccion");
ALTER TABLE "comercial_SolicitudDetalleAmbiental" ADD CONSTRAINT "comercial_SolicitudDetalleAmbiental_id_solicitud_fkey" FOREIGN KEY ("id_solicitud") REFERENCES "comercial_SolicitudCotizacion"("id_solicitud");
ALTER TABLE "comercial_UbicacionMuestreoSolicitada" ADD CONSTRAINT "comercial_UbicacionMuestreoSolicitada_id_solicitud_fkey" FOREIGN KEY ("id_solicitud") REFERENCES "comercial_SolicitudCotizacion"("id_solicitud");
ALTER TABLE "comercial_CondicionVersionCotizacion" ADD CONSTRAINT "comercial_CondicionVersionCotizacion_id_version_fkey" FOREIGN KEY ("id_version") REFERENCES "comercial_CotizacionVersion"("id_version");
ALTER TABLE "comercial_ParametroOfertado" ADD CONSTRAINT "comercial_ParametroOfertado_id_detalle_fkey" FOREIGN KEY ("id_detalle") REFERENCES "comercial_CotizacionDetalle"("id_detalle");
ALTER TABLE "comercial_ParametroOfertado" ADD CONSTRAINT "comercial_ParametroOfertado_id_parametro_fkey" FOREIGN KEY ("id_parametro") REFERENCES "laboratorio_ParametroAnalitico"("id_parametro");
ALTER TABLE "comercial_EntregableOfertado" ADD CONSTRAINT "comercial_EntregableOfertado_id_version_fkey" FOREIGN KEY ("id_version") REFERENCES "comercial_CotizacionVersion"("id_version");

ALTER TABLE "inventario_Lote" ADD CONSTRAINT "inventario_Lote_id_item_fkey" FOREIGN KEY ("id_item") REFERENCES "inventario_Item"("id_item");
ALTER TABLE "inventario_Movimiento" ADD CONSTRAINT "inventario_Movimiento_id_almacen_fkey" FOREIGN KEY ("id_almacen") REFERENCES "inventario_Almacen"("id_almacen");
ALTER TABLE "inventario_Movimiento" ADD CONSTRAINT "inventario_Movimiento_id_lote_fkey" FOREIGN KEY ("id_lote") REFERENCES "inventario_Lote"("id_lote");
ALTER TABLE "inventario_Movimiento" ADD CONSTRAINT "inventario_Movimiento_id_recepcion_detalle_fkey" FOREIGN KEY ("id_recepcion_detalle") REFERENCES "compras_RecepcionDetalle"("id_recepcion_detalle");
ALTER TABLE "inventario_Movimiento" ADD CONSTRAINT "inventario_Movimiento_id_orden_servicio_fkey" FOREIGN KEY ("id_orden_servicio") REFERENCES "operacion_OrdenServicio"("id_orden_servicio");
ALTER TABLE "inventario_Movimiento" ADD CONSTRAINT "inventario_Movimiento_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "seguridad_UsuarioAdmin"("id_admin");
ALTER TABLE "inventario_Movimiento" ADD CONSTRAINT "inventario_Movimiento_id_movimiento_revertido_fkey" FOREIGN KEY ("id_movimiento_revertido") REFERENCES "inventario_Movimiento"("id_movimiento");
ALTER TABLE "inventario_ConteoFisico" ADD CONSTRAINT "inventario_ConteoFisico_id_almacen_fkey" FOREIGN KEY ("id_almacen") REFERENCES "inventario_Almacen"("id_almacen");
ALTER TABLE "inventario_ConteoFisico" ADD CONSTRAINT "inventario_ConteoFisico_id_admin_responsable_fkey" FOREIGN KEY ("id_admin_responsable") REFERENCES "seguridad_UsuarioAdmin"("id_admin");
ALTER TABLE "inventario_ConteoFisicoDetalle" ADD CONSTRAINT "inventario_ConteoFisicoDetalle_id_conteo_fkey" FOREIGN KEY ("id_conteo") REFERENCES "inventario_ConteoFisico"("id_conteo");
ALTER TABLE "inventario_ConteoFisicoDetalle" ADD CONSTRAINT "inventario_ConteoFisicoDetalle_id_lote_fkey" FOREIGN KEY ("id_lote") REFERENCES "inventario_Lote"("id_lote");
ALTER TABLE "inventario_ConteoFisicoDetalle" ADD CONSTRAINT "inventario_ConteoFisicoDetalle_id_movimiento_ajuste_fkey" FOREIGN KEY ("id_movimiento_ajuste") REFERENCES "inventario_Movimiento"("id_movimiento");

ALTER TABLE "compras_Requerimiento" ADD CONSTRAINT "compras_Requerimiento_id_admin_solicitante_fkey" FOREIGN KEY ("id_admin_solicitante") REFERENCES "seguridad_UsuarioAdmin"("id_admin");
ALTER TABLE "compras_RequerimientoDetalle" ADD CONSTRAINT "compras_RequerimientoDetalle_id_requerimiento_fkey" FOREIGN KEY ("id_requerimiento") REFERENCES "compras_Requerimiento"("id_requerimiento");
ALTER TABLE "compras_RequerimientoDetalle" ADD CONSTRAINT "compras_RequerimientoDetalle_id_item_fkey" FOREIGN KEY ("id_item") REFERENCES "inventario_Item"("id_item");
ALTER TABLE "compras_OrdenCompra" ADD CONSTRAINT "compras_OrdenCompra_id_proveedor_fkey" FOREIGN KEY ("id_proveedor") REFERENCES "compras_Proveedor"("id_proveedor");
ALTER TABLE "compras_OrdenCompra" ADD CONSTRAINT "compras_OrdenCompra_id_requerimiento_fkey" FOREIGN KEY ("id_requerimiento") REFERENCES "compras_Requerimiento"("id_requerimiento");
ALTER TABLE "compras_OrdenCompraDetalle" ADD CONSTRAINT "compras_OrdenCompraDetalle_id_orden_compra_fkey" FOREIGN KEY ("id_orden_compra") REFERENCES "compras_OrdenCompra"("id_orden_compra");
ALTER TABLE "compras_OrdenCompraDetalle" ADD CONSTRAINT "compras_OrdenCompraDetalle_id_item_fkey" FOREIGN KEY ("id_item") REFERENCES "inventario_Item"("id_item");
ALTER TABLE "compras_Recepcion" ADD CONSTRAINT "compras_Recepcion_id_orden_compra_fkey" FOREIGN KEY ("id_orden_compra") REFERENCES "compras_OrdenCompra"("id_orden_compra");
ALTER TABLE "compras_RecepcionDetalle" ADD CONSTRAINT "compras_RecepcionDetalle_id_recepcion_fkey" FOREIGN KEY ("id_recepcion") REFERENCES "compras_Recepcion"("id_recepcion");
ALTER TABLE "compras_RecepcionDetalle" ADD CONSTRAINT "compras_RecepcionDetalle_id_orden_compra_detalle_fkey" FOREIGN KEY ("id_orden_compra_detalle") REFERENCES "compras_OrdenCompraDetalle"("id_orden_compra_detalle");
ALTER TABLE "compras_RecepcionDetalle" ADD CONSTRAINT "compras_RecepcionDetalle_id_lote_fkey" FOREIGN KEY ("id_lote") REFERENCES "inventario_Lote"("id_lote");
ALTER TABLE "compras_EvaluacionProveedor" ADD CONSTRAINT "compras_EvaluacionProveedor_id_proveedor_fkey" FOREIGN KEY ("id_proveedor") REFERENCES "compras_Proveedor"("id_proveedor");
ALTER TABLE "compras_EvaluacionProveedor" ADD CONSTRAINT "compras_EvaluacionProveedor_id_orden_compra_fkey" FOREIGN KEY ("id_orden_compra") REFERENCES "compras_OrdenCompra"("id_orden_compra");
ALTER TABLE "compras_RequerimientoOrdenServicio" ADD CONSTRAINT "compras_RequerimientoOrdenServicio_id_requerimiento_fkey" FOREIGN KEY ("id_requerimiento") REFERENCES "compras_Requerimiento"("id_requerimiento");
ALTER TABLE "compras_RequerimientoOrdenServicio" ADD CONSTRAINT "compras_RequerimientoOrdenServicio_id_orden_servicio_fkey" FOREIGN KEY ("id_orden_servicio") REFERENCES "operacion_OrdenServicio"("id_orden_servicio");

ALTER TABLE "operacion_OrdenServicio" ADD CONSTRAINT "operacion_OrdenServicio_id_version_cotizacion_fkey" FOREIGN KEY ("id_version_cotizacion") REFERENCES "comercial_CotizacionVersion"("id_version");
ALTER TABLE "operacion_CostoRealOrden" ADD CONSTRAINT "operacion_CostoRealOrden_id_orden_servicio_fkey" FOREIGN KEY ("id_orden_servicio") REFERENCES "operacion_OrdenServicio"("id_orden_servicio");

ALTER TABLE "laboratorio_Muestra" ADD CONSTRAINT "laboratorio_Muestra_id_orden_servicio_fkey" FOREIGN KEY ("id_orden_servicio") REFERENCES "operacion_OrdenServicio"("id_orden_servicio");
ALTER TABLE "laboratorio_AnalisisProgramado" ADD CONSTRAINT "laboratorio_AnalisisProgramado_id_orden_servicio_fkey" FOREIGN KEY ("id_orden_servicio") REFERENCES "operacion_OrdenServicio"("id_orden_servicio");
ALTER TABLE "laboratorio_AnalisisProgramado" ADD CONSTRAINT "laboratorio_AnalisisProgramado_id_muestra_fkey" FOREIGN KEY ("id_muestra") REFERENCES "laboratorio_Muestra"("id_muestra");
ALTER TABLE "laboratorio_AnalisisProgramado" ADD CONSTRAINT "laboratorio_AnalisisProgramado_id_parametro_fkey" FOREIGN KEY ("id_parametro") REFERENCES "laboratorio_ParametroAnalitico"("id_parametro");
ALTER TABLE "laboratorio_AnalisisProgramado" ADD CONSTRAINT "laboratorio_AnalisisProgramado_id_detalle_cotizacion_fkey" FOREIGN KEY ("id_detalle_cotizacion") REFERENCES "comercial_CotizacionDetalle"("id_detalle");
ALTER TABLE "laboratorio_Informe" ADD CONSTRAINT "laboratorio_Informe_id_orden_servicio_fkey" FOREIGN KEY ("id_orden_servicio") REFERENCES "operacion_OrdenServicio"("id_orden_servicio");
ALTER TABLE "laboratorio_Informe" ADD CONSTRAINT "laboratorio_Informe_id_admin_editor_fkey" FOREIGN KEY ("id_admin_editor") REFERENCES "seguridad_UsuarioAdmin"("id_admin");
ALTER TABLE "laboratorio_ResultadoInforme" ADD CONSTRAINT "laboratorio_ResultadoInforme_id_informe_fkey" FOREIGN KEY ("id_informe") REFERENCES "laboratorio_Informe"("id_informe");
ALTER TABLE "laboratorio_ResultadoInforme" ADD CONSTRAINT "laboratorio_ResultadoInforme_id_muestra_fkey" FOREIGN KEY ("id_muestra") REFERENCES "laboratorio_Muestra"("id_muestra");
ALTER TABLE "laboratorio_ResultadoInforme" ADD CONSTRAINT "laboratorio_ResultadoInforme_id_analisis_programado_fkey" FOREIGN KEY ("id_analisis_programado") REFERENCES "laboratorio_AnalisisProgramado"("id_analisis");
ALTER TABLE "laboratorio_RectificacionInforme" ADD CONSTRAINT "laboratorio_RectificacionInforme_id_informe_original_fkey" FOREIGN KEY ("id_informe_original") REFERENCES "laboratorio_Informe"("id_informe");
ALTER TABLE "laboratorio_RectificacionInforme" ADD CONSTRAINT "laboratorio_RectificacionInforme_id_informe_nuevo_fkey" FOREIGN KEY ("id_informe_nuevo") REFERENCES "laboratorio_Informe"("id_informe");
ALTER TABLE "laboratorio_RectificacionInforme" ADD CONSTRAINT "laboratorio_RectificacionInforme_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "seguridad_UsuarioAdmin"("id_admin");

ALTER TABLE "ml_EjemploEntrenamiento" ADD CONSTRAINT "ml_EjemploEntrenamiento_id_dataset_fkey" FOREIGN KEY ("id_dataset") REFERENCES "ml_Dataset"("id_dataset");
ALTER TABLE "ml_EjemploEntrenamiento" ADD CONSTRAINT "ml_EjemploEntrenamiento_id_orden_servicio_fkey" FOREIGN KEY ("id_orden_servicio") REFERENCES "operacion_OrdenServicio"("id_orden_servicio");
ALTER TABLE "ml_EjemploEntrenamiento" ADD CONSTRAINT "ml_EjemploEntrenamiento_id_item_fkey" FOREIGN KEY ("id_item") REFERENCES "inventario_Item"("id_item");
ALTER TABLE "ml_Modelo" ADD CONSTRAINT "ml_Modelo_id_dataset_fkey" FOREIGN KEY ("id_dataset") REFERENCES "ml_Dataset"("id_dataset");
ALTER TABLE "ml_MetricaModelo" ADD CONSTRAINT "ml_MetricaModelo_id_modelo_fkey" FOREIGN KEY ("id_modelo") REFERENCES "ml_Modelo"("id_modelo");
ALTER TABLE "ml_Prediccion" ADD CONSTRAINT "ml_Prediccion_id_modelo_fkey" FOREIGN KEY ("id_modelo") REFERENCES "ml_Modelo"("id_modelo");
ALTER TABLE "ml_Prediccion" ADD CONSTRAINT "ml_Prediccion_id_version_cotizacion_fkey" FOREIGN KEY ("id_version_cotizacion") REFERENCES "comercial_CotizacionVersion"("id_version");
ALTER TABLE "ml_Prediccion" ADD CONSTRAINT "ml_Prediccion_id_item_fkey" FOREIGN KEY ("id_item") REFERENCES "inventario_Item"("id_item");
ALTER TABLE "ml_EvaluacionPrediccion" ADD CONSTRAINT "ml_EvaluacionPrediccion_id_prediccion_fkey" FOREIGN KEY ("id_prediccion") REFERENCES "ml_Prediccion"("id_prediccion");
ALTER TABLE "ml_RecomendacionReposicion" ADD CONSTRAINT "ml_RecomendacionReposicion_id_prediccion_fkey" FOREIGN KEY ("id_prediccion") REFERENCES "ml_Prediccion"("id_prediccion");
ALTER TABLE "ml_RecomendacionReposicion" ADD CONSTRAINT "ml_RecomendacionReposicion_id_item_fkey" FOREIGN KEY ("id_item") REFERENCES "inventario_Item"("id_item");
ALTER TABLE "ml_RecomendacionReposicion" ADD CONSTRAINT "ml_RecomendacionReposicion_id_almacen_fkey" FOREIGN KEY ("id_almacen") REFERENCES "inventario_Almacen"("id_almacen");
ALTER TABLE "ml_RecomendacionReposicion" ADD CONSTRAINT "ml_RecomendacionReposicion_id_admin_revisor_fkey" FOREIGN KEY ("id_admin_revisor") REFERENCES "seguridad_UsuarioAdmin"("id_admin");
ALTER TABLE "ml_RecomendacionReposicion" ADD CONSTRAINT "ml_RecomendacionReposicion_id_requerimiento_fkey" FOREIGN KEY ("id_requerimiento") REFERENCES "compras_Requerimiento"("id_requerimiento");

ALTER TABLE "reportes_ReporteGenerado" ADD CONSTRAINT "reportes_ReporteGenerado_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "seguridad_UsuarioAdmin"("id_admin");
ALTER TABLE "reportes_ConsultaGuardada" ADD CONSTRAINT "reportes_ConsultaGuardada_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "seguridad_UsuarioAdmin"("id_admin");

ALTER TABLE "portal_EnvioCotizacion" ADD CONSTRAINT "portal_EnvioCotizacion_id_version_fkey" FOREIGN KEY ("id_version") REFERENCES "comercial_CotizacionVersion"("id_version");
ALTER TABLE "portal_EnvioCotizacion" ADD CONSTRAINT "portal_EnvioCotizacion_id_cliente_fkey" FOREIGN KEY ("id_cliente") REFERENCES "comercial_Cliente"("id_cliente");
ALTER TABLE "portal_EnvioCotizacion" ADD CONSTRAINT "portal_EnvioCotizacion_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "seguridad_UsuarioAdmin"("id_admin");
ALTER TABLE "portal_RespuestaClienteCotizacion" ADD CONSTRAINT "portal_RespuestaClienteCotizacion_id_envio_fkey" FOREIGN KEY ("id_envio") REFERENCES "portal_EnvioCotizacion"("id_envio");
ALTER TABLE "portal_RespuestaClienteCotizacion" ADD CONSTRAINT "portal_RespuestaClienteCotizacion_id_usuario_cliente_fkey" FOREIGN KEY ("id_usuario_cliente") REFERENCES "seguridad_UsuarioCliente"("id_usuario_cliente");
ALTER TABLE "portal_Mensaje" ADD CONSTRAINT "portal_Mensaje_id_solicitud_fkey" FOREIGN KEY ("id_solicitud") REFERENCES "comercial_SolicitudCotizacion"("id_solicitud");
ALTER TABLE "portal_Mensaje" ADD CONSTRAINT "portal_Mensaje_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "seguridad_UsuarioAdmin"("id_admin");
ALTER TABLE "portal_Mensaje" ADD CONSTRAINT "portal_Mensaje_id_usuario_cliente_fkey" FOREIGN KEY ("id_usuario_cliente") REFERENCES "seguridad_UsuarioCliente"("id_usuario_cliente");
ALTER TABLE "portal_EntregaInforme" ADD CONSTRAINT "portal_EntregaInforme_id_informe_fkey" FOREIGN KEY ("id_informe") REFERENCES "laboratorio_Informe"("id_informe");
ALTER TABLE "portal_EntregaInforme" ADD CONSTRAINT "portal_EntregaInforme_id_cliente_fkey" FOREIGN KEY ("id_cliente") REFERENCES "comercial_Cliente"("id_cliente");
ALTER TABLE "portal_EntregaInforme" ADD CONSTRAINT "portal_EntregaInforme_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "seguridad_UsuarioAdmin"("id_admin");
ALTER TABLE "portal_EventoPortal" ADD CONSTRAINT "portal_EventoPortal_id_usuario_cliente_fkey" FOREIGN KEY ("id_usuario_cliente") REFERENCES "seguridad_UsuarioCliente"("id_usuario_cliente");
ALTER TABLE "portal_EventoPortal" ADD CONSTRAINT "portal_EventoPortal_id_cliente_fkey" FOREIGN KEY ("id_cliente") REFERENCES "comercial_Cliente"("id_cliente");

ALTER TABLE "datos_LoteRecopilacion" ADD CONSTRAINT "datos_LoteRecopilacion_id_fuente_fkey" FOREIGN KEY ("id_fuente") REFERENCES "datos_FuenteRecopilacion"("id_fuente");
ALTER TABLE "datos_LoteRecopilacion" ADD CONSTRAINT "datos_LoteRecopilacion_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "seguridad_UsuarioAdmin"("id_admin");
ALTER TABLE "datos_RegistroRecopilado" ADD CONSTRAINT "datos_RegistroRecopilado_id_lote_captura_fkey" FOREIGN KEY ("id_lote_captura") REFERENCES "datos_LoteRecopilacion"("id_lote_captura");
ALTER TABLE "datos_DocumentoCotizacionHistorica" ADD CONSTRAINT "datos_DocumentoCotizacionHistorica_id_cotizacion_fkey" FOREIGN KEY ("id_cotizacion") REFERENCES "comercial_Cotizacion"("id_cotizacion");
ALTER TABLE "datos_DocumentoCotizacionHistorica" ADD CONSTRAINT "datos_DocumentoCotizacionHistorica_id_version_fkey" FOREIGN KEY ("id_version") REFERENCES "comercial_CotizacionVersion"("id_version");
ALTER TABLE "datos_DocumentoCotizacionHistorica" ADD CONSTRAINT "datos_DocumentoCotizacionHistorica_id_proveedor_fkey" FOREIGN KEY ("id_proveedor") REFERENCES "compras_Proveedor"("id_proveedor");
ALTER TABLE "datos_DocumentoCotizacionHistorica" ADD CONSTRAINT "datos_DocumentoCotizacionHistorica_id_cliente_fkey" FOREIGN KEY ("id_cliente") REFERENCES "comercial_Cliente"("id_cliente");
ALTER TABLE "datos_DocumentoCotizacionHistorica" ADD CONSTRAINT "datos_DocumentoCotizacionHistorica_revisado_por_fkey" FOREIGN KEY ("revisado_por") REFERENCES "seguridad_UsuarioAdmin"("id_admin");

ALTER TABLE "auditoria_Evento" ADD CONSTRAINT "auditoria_Evento_id_admin_fkey" FOREIGN KEY ("id_admin") REFERENCES "seguridad_UsuarioAdmin"("id_admin");

-- Tabla de migraciones para Prisma
CREATE TABLE IF NOT EXISTS "_prisma_migrations" (
    "id"                    VARCHAR(36) NOT NULL,
    "checksum"              VARCHAR(64) NOT NULL,
    "finished_at"           TIMESTAMPTZ,
    "migration_name"        VARCHAR(255) NOT NULL,
    "logs"                  TEXT,
    "rolled_back_at"        TIMESTAMPTZ,
    "started_at"            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    "applied_steps_count"   INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "_prisma_migrations_pkey" PRIMARY KEY ("id")
);
