ALTER TABLE "comercial_Cotizacion"
    ADD COLUMN IF NOT EXISTS "requiere_aprobacion" BOOLEAN NOT NULL DEFAULT true;
