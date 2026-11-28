CREATE TABLE IF NOT EXISTS "comercial_CargoAdicionalCotizacion" (
    "id_cargo_adicional" TEXT NOT NULL,
    "id_version"         TEXT NOT NULL,
    "nombre"             TEXT NOT NULL,
    "descripcion"        TEXT,
    "cantidad"           INTEGER NOT NULL DEFAULT 1,
    "precio_unit"        DECIMAL(12,2) NOT NULL,
    "creado_en"          TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "comercial_CargoAdicionalCotizacion_pkey" PRIMARY KEY ("id_cargo_adicional"),
    CONSTRAINT "comercial_CargoAdicionalCotizacion_id_version_fkey"
        FOREIGN KEY ("id_version") REFERENCES "comercial_CotizacionVersion"("id_version")
);
