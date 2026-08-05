# Examen Desarrollo Full Stack — Gestionar Solicitudes de Crédito

Caso de uso: registrar, consultar, actualizar y borrar solicitudes de crédito
individuales (1 solicitante) o grupales (hasta 3 solicitantes), con dos
backends equivalentes y un único frontend Angular que puede consumir
cualquiera de los dos mediante un conmutador.

## Contenido del repositorio

| Carpeta | Descripción |
|---|---|
| [`Respuestas_Teoria_Examen.docx`](./Respuestas_Teoria_Examen.docx) | Parte teórica: 10 preguntas .NET + 10 preguntas Java 21 / Spring Boot |
| [`backend-dotnet/`](./backend-dotnet) | API REST en ASP.NET Core (C#) + MongoDB |
| [`backend-java/`](./backend-java) | API REST en Spring Boot 3 (Java 21) + MongoDB — mismo caso, mismos contratos |
| [`frontend-angular/`](./frontend-angular) | Frontend Angular único, con conmutador de backend (.NET / Java) |

Cada carpeta tiene su propio `README.md` con instrucciones detalladas de
instalación, ejecución y arquitectura.

## Reglas de negocio (implementadas igual en ambos backends)

1. `INDIVIDUAL` exige exactamente 1 solicitante; `GRUPAL` acepta entre 1 y 3.
2. `monto > 0`, `plazoMeses` entre 6 y 360, `tasaAnual` entre 0 y 200.
3. Al borrar un solicitante que deja la solicitud en 0 solicitantes, se borra
   la solicitud completa.
4. Recursos inexistentes responden 404 en GET/PUT/PATCH/DELETE.
5. Auditoría automática (`creadoEn`, `actualizadoEn`) en ambos backends.
6. `idSolicitante` (`S1`, `S2`, `S3`...) se genera automáticamente al crear;
   no es un campo capturable por el usuario.

## Cómo correr todo junto

```bash
# Terminal 1 — backend .NET (puerto 5000)
cd backend-dotnet/Api
dotnet run

# Terminal 2 — backend Java (puerto 8080)
cd backend-java
mvn spring-boot:run

# Terminal 3 — frontend (puerto 4200)
cd frontend-angular
npm install
ng serve
```

Requiere una instancia de MongoDB corriendo en `localhost:27017`. Cada backend
usa su propia base de datos (`SolicitudesCreditoDb` en .NET,
`solicitudes_credito_db` en Java), así que los datos no se comparten entre
ambos: es normal ver listas distintas al cambiar el conmutador del front.

## Estado de verificación

- **.NET**: `dotnet build` y `dotnet test` correctos (5/5 pruebas). Probado
  end-to-end desde el frontend.
- **Java**: `mvn clean compile` y `mvn test` correctos (5/5 pruebas). Probado
  end-to-end desde el frontend.
- **Angular**: `ng build` y `ng test` correctos (24/24 pruebas).
