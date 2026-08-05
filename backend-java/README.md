# Backend Java - Gestión de Solicitudes de Crédito

Backend en Spring Boot 3.2.x (Java 21) equivalente funcional al backend .NET del mismo examen técnico.
Mismo caso de uso, mismos contratos de API (`/api/solicitudes`) y mismas reglas de negocio, para que un
único frontend Angular pueda consumir cualquiera de los dos backends indistintamente.

## Stack

- Java 21
- Spring Boot 3.2.5 (spring-boot-starter-parent)
- Spring Web MVC
- Spring Data MongoDB
- Jakarta Bean Validation
- Maven
- JUnit 5 + Mockito (pruebas unitarias) y `@WebMvcTest` + MockMvc (pruebas de controlador)

> Verificado: `mvn clean compile` y `mvn test` corren correctamente con JDK 21 (5/5 pruebas
> exitosas). La API se probó manualmente contra MongoDB local con peticiones reales
> (crear, consultar, actualizar, borrar solicitud y solicitantes).

## Requisitos previos

- JDK 21
- Maven 3.9+
- MongoDB corriendo en `localhost:27017` (o ajustar la URI en `application.yml`)

## Configuración

Archivo `src/main/resources/application.yml`:

```yaml
spring:
  data:
    mongodb:
      uri: mongodb://localhost:27017/solicitudes_credito_db
server:
  port: 8080
```

CORS habilitado para `http://localhost:4200` (ver `config/CorsConfig.java`).

## Cómo correr

```bash
cd backend-java
mvn spring-boot:run
```

La API quedará disponible en `http://localhost:8080/api/solicitudes`.

## Cómo correr las pruebas

```bash
mvn test
```

## Arquitectura (paquetes)

```
com.examen.solicitudescredito
├── SolicitudesCreditoApplication.java   (clase principal @SpringBootApplication)
├── controlador/       SolicitudController.java
├── servicio/          SolicitudService.java (interfaz)
│   └── impl/          SolicitudServiceImpl.java (lógica de negocio + logging SLF4J)
├── repositorio/        SolicitudRepositorio.java (MongoRepository<Solicitud, String>)
├── modelo/             Solicitud, DatosCredito, Solicitante, Auditoria, TipoSolicitud, Estado
├── dto/                DTOs de entrada (con Bean Validation) y de salida (records)
├── mapeo/              SolicitudMapper.java (entidad <-> DTO, métodos estáticos)
├── excepcion/          ValidacionNegocioException, RecursoNoEncontradoException,
│                       ManejadorGlobalExcepciones (@RestControllerAdvice), ErrorRespuesta, ErrorCampo
└── config/             CorsConfig.java
```

## Modelo de datos (colección `solicitudes_credito`)

- `id` (String)
- `tipoSolicitud`: `INDIVIDUAL` | `GRUPAL`
- `estado`: `NUEVA` | `EN_PROCESO` | `APROBADA` | `RECHAZADA` | `INCOMPLETA` (default `NUEVA`)
- `datosCredito` (embebido): `monto`, `plazoMeses`, `tasaAnual`, `destino`, `moneda`
- `solicitantes` (lista embebida): `idSolicitante`, `nombreCompleto`, `rfc`, `curp`, `ingresoMensual`, `domicilio`
- `auditoria` (embebido): `creadoEn`, `creadoPor`, `actualizadoEn`, `actualizadoPor`

## Reglas de negocio

1. `INDIVIDUAL` exige exactamente 1 solicitante. Si no se cumple → `400`:
   `"INDIVIDUAL requiere exactamente 1 solicitante."`
2. `GRUPAL` exige entre 1 y 3 solicitantes. Si no se cumple → `400`:
   `"GRUPAL requiere entre 1 y 3 solicitantes."`
3. Validaciones de crédito (Bean Validation): `monto > 0`, `plazoMeses` entre 6 y 360,
   `tasaAnual` entre 0 y 200. Error → `400` con detalle por campo.
4. Al eliminar un solicitante, si la solicitud queda con 0 solicitantes, se elimina la
   solicitud completa y se responde `204`.
5. Recursos inexistentes en GET/PUT/PATCH/DELETE → `404`.
6. Auditoría automática: `creadoEn` al crear, `actualizadoEn` en cada actualización.

## Endpoints

| Método | Ruta                                                    | Descripción                                   | Respuestas       |
|--------|----------------------------------------------------------|------------------------------------------------|------------------|
| POST   | `/api/solicitudes`                                       | Crea una solicitud                             | 201, 400         |
| GET    | `/api/solicitudes/{id}`                                   | Obtiene una solicitud por id                   | 200, 404         |
| GET    | `/api/solicitudes`                                        | Lista todas las solicitudes                    | 200              |
| PUT    | `/api/solicitudes/{id}`                                   | Actualiza `datosCredito` y/o `estado`          | 204, 400, 404    |
| PATCH  | `/api/solicitudes/{id}/solicitantes/{idSolicitante}`      | Actualización parcial de un solicitante        | 204, 404         |
| POST   | `/api/solicitudes/{id}/solicitantes`                      | Agrega un solicitante                          | 201, 400, 404    |
| DELETE | `/api/solicitudes/{id}`                                   | Elimina la solicitud completa                  | 204, 404         |
| DELETE | `/api/solicitudes/{id}/solicitantes/{idSolicitante}`      | Elimina un solicitante (si es el último, borra toda la solicitud) | 204, 404 |

### Cuerpo de respuesta de error (uniforme, tipo ProblemDetails)

```json
{
  "status": 400,
  "mensaje": "Error de validación en los datos enviados.",
  "timestamp": "2026-08-05T12:00:00Z",
  "errores": [
    { "campo": "datosCredito.monto", "mensaje": "El monto debe ser mayor que 0." }
  ]
}
```

`errores` es `null` cuando el error no es de validación de campo (por ejemplo, reglas de negocio o 404).

## Decisiones de diseño

- `creadoPor` / `actualizadoPor` se fijan al valor fijo `"sistema"` porque el examen no define un
  mecanismo de autenticación/usuario actual; queda listo para reemplazarse por el usuario autenticado
  si se agrega seguridad más adelante.
- Los DTOs de entrada (`SolicitudCreacionDto`, `DatosCreditoDto`, `SolicitanteDto`,
  `SolicitudActualizacionDto`, `SolicitanteActualizacionDto`) son clases mutables con anotaciones de
  Bean Validation en los campos, para que la deserialización de Jackson y la validación en cascada
  (`@Valid`) sean inequívocas.
- Los DTOs de salida (`SolicitudRespuestaDto` y sus anidados) son `record`, ya que no requieren
  validación ni mutabilidad, solo transporte de datos.
- Las reglas de cantidad de solicitantes por `tipoSolicitud` (reglas 1 y 2) se validan explícitamente
  en `SolicitudServiceImpl` (no con Bean Validation) porque dependen de una combinación de dos campos
  (tipo + tamaño de lista); las reglas de crédito (regla 3) sí usan Bean Validation puro.
- Al agregar un solicitante (`POST /solicitudes/{id}/solicitantes`) a una solicitud `INDIVIDUAL`
  siempre se rechaza con el mismo mensaje de la regla 1, porque una `INDIVIDUAL` ya tiene su único
  solicitante desde la creación y agregar otro violaría la regla.
- `SolicitudMapper` usa métodos estáticos (sin librería externa tipo MapStruct/ModelMapper) para
  mantener el mapeo simple y explícito.
