-- Ver clientes con datos de prueba
SELECT id_cliente, razon_social, correo, ruc, creado_en
FROM "comercial_Cliente"
WHERE razon_social ILIKE '%cliente%' 
   OR razon_social ILIKE '%test%'
   OR razon_social ILIKE '%prueba%'
   OR correo ILIKE '%test%'
   OR correo ILIKE '%prueba%'
ORDER BY creado_en ASC;

-- Ver solicitudes de prueba
SELECT id_solicitud, id_cliente, estado, descripcion, creado_en
FROM "comercial_SolicitudCotizacion"
ORDER BY creado_en ASC
LIMIT 10;

-- Ver usuarios cliente de prueba
SELECT id_usuario_cliente, id_cliente, correo, creado_en
FROM "seguridad_UsuarioCliente"
ORDER BY creado_en ASC;
