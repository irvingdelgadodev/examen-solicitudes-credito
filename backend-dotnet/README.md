# Backend – Gestión de Solicitudes de Crédito

API REST en ASP.NET Core 3.1 (C#, estilo `Startup.cs` clásico de VS2019) + MongoDB para gestionar
solicitudes de crédito individuales y grupales.

## Estructura del repositorio

```
backend-dotnet/
├── backend-dotnet.sln
├── Api/                        proyecto principal (Web API)
│   ├── Controladores/           SolicitudesController
│   ├── Servicios/               ISolicitudService / SolicitudService (lógica de negocio)
│   ├── Repositorios/            ISolicitudRepositorio / SolicitudRepositorio (MongoDB.Driver)
│   ├── Modelos/                 entidades Mongo: Solicitud, DatosCredito, Solicitante, Auditoria, enums
│   ├── Dtos/                    DTOs de entrada/salida con Data Annotations
│   ├── Excepciones/              ValidacionNegocioException, RecursoNoEncontradoException
│   ├── Middleware/               ManejadorErroresMiddleware (traduce excepciones a ProblemDetails)
│   ├── Configuracion/            MongoDbSettings (bind con IOptions)
│   ├── Program.cs / Startup.cs
│   └── appsettings.json
└── Pruebas/                     proyecto de pruebas xUnit + Moq
    └── SolicitudServiceTests.cs
```

## Requisitos

- El proyecto se escribió con estilo clásico de .NET Core 3.1 / VS2019 (`Startup.cs`,
  `ConfigureServices`/`Configure`), tal como pedía el enunciado. Como esa versión ya está
  fuera de soporte, el `TargetFramework` está fijado a `net10.0` (la versión disponible al
  compilar y probar este proyecto); se puede volver a bajar a una versión LTS si se prefiere.
- Verificado: `dotnet build` y `dotnet test` corren correctamente (5/5 pruebas exitosas), y la
  API se probó manualmente contra MongoDB local con peticiones reales.
- Una instancia de MongoDB accesible (por defecto `mongodb://localhost:27017`)

## Configuración

Editar `Api/appsettings.json` (o usar variables de entorno / `appsettings.Development.json`):

```json
"MongoDbSettings": {
  "ConnectionString": "mongodb://localhost:27017",
  "DatabaseName": "SolicitudesCreditoDb"
},
"Cors": {
  "OrigenesPermitidos": [ "http://localhost:4200" ]
}
```

La colección utilizada dentro de la base de datos es `solicitudes_credito`.

## Ejecutar

```bash
cd Api
dotnet restore
dotnet run
```

La API queda disponible en la URL que indique Kestrel (por defecto algo como
`https://localhost:5001` / `http://localhost:5000`).

## Pruebas

```bash
cd Pruebas
dotnet test
```

## Endpoints (base `/api/solicitudes`)

| Método | Ruta | Descripción | Respuestas |
|---|---|---|---|
| POST | `/api/solicitudes` | Crea una solicitud (INDIVIDUAL o GRUPAL) | 201 `{ "id": "..." }`, 400 |
| GET | `/api/solicitudes` | Lista todas las solicitudes | 200 |
| GET | `/api/solicitudes/{id}` | Obtiene una solicitud por id | 200, 404 |
| PUT | `/api/solicitudes/{id}` | Actualiza `datosCredito` y/o `estado` | 204, 400, 404 |
| PATCH | `/api/solicitudes/{id}/solicitantes/{idSolicitante}` | Actualiza campos parciales de un solicitante | 204, 404 |
| POST | `/api/solicitudes/{id}/solicitantes` | Agrega un solicitante nuevo | 201, 400, 404 |
| DELETE | `/api/solicitudes/{id}` | Borra la solicitud completa | 204, 404 |
| DELETE | `/api/solicitudes/{id}/solicitantes/{idSolicitante}` | Borra un solicitante (si es el último, borra toda la solicitud) | 204, 404 |

## Reglas de negocio implementadas

1. INDIVIDUAL exige exactamente 1 solicitante → 400 `"INDIVIDUAL requiere exactamente 1 solicitante."`
2. GRUPAL exige entre 1 y 3 solicitantes → 400 `"GRUPAL requiere entre 1 y 3 solicitantes."`
3. `monto > 0`; `plazoMeses` entre 6 y 360; `tasaAnual` entre 0 y 200 (400 con detalle por campo en `errors`).
4. Al borrar el último solicitante de una solicitud, se borra la solicitud completa (204).
5. Recursos inexistentes en GET/PUT/PATCH/DELETE devuelven 404.
6. Auditoría automática: `creadoEn` al crear, `actualizadoEn`/`actualizadoPor` en cada actualización.

Los errores se devuelven en formato `application/problem+json` (`ProblemDetails` /
`ValidationProblemDetails`), generados de forma centralizada por `ManejadorErroresMiddleware`
(no hay manejo de excepciones disperso en los controladores).

## Notas de diseño

- Los nombres de propiedades JSON se generan automáticamente en camelCase mediante
  `JsonNamingPolicy.CamelCase` configurado globalmente en `Startup.ConfigureServices`, por lo que
  no fue necesario decorar cada propiedad con `[JsonPropertyName]`.
- Los enums (`TipoSolicitud`, `EstadoSolicitud`) se serializan con `JsonStringEnumConverter` y
  mantienen exactamente los valores en mayúsculas del contrato (`INDIVIDUAL`, `GRUPAL`, `NUEVA`,
  `EN_PROCESO`, etc.), ya que el conversor de enums no aplica la política de camelCase de las
  propiedades.
- El `idSolicitante` se autogenera con el patrón `S1`, `S2`, `S3`, evitando colisiones con IDs ya
  existentes en la solicitud.
