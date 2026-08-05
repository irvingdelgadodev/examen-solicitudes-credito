# Frontend Angular — Gestionar Solicitudes de Credito

Frontend en Angular 22 (standalone, zoneless, signals) para el caso de uso
"Gestionar Solicitudes de Credito". Puede consumir cualquiera de dos
backends equivalentes (.NET o Java Spring Boot) que exponen el mismo
contrato REST bajo `/api/solicitudes`; el backend activo se elige con un
conmutador en la barra superior.

## Requisitos

- Node.js 18+ (probado con Node 22).
- Angular CLI (`npm install -g @angular/cli`, o usar el `ng` local via `npx`).

## Como correr

```bash
cd frontend-angular
npm install
ng serve
```

La app queda disponible en `http://localhost:4200/`.

Para generar el build de produccion:

```bash
ng build
```

Para correr las pruebas unitarias (Vitest, integrado con `ng test`):

```bash
ng test
```

## Como cambiar las URLs de los backends

Por defecto:

- **.NET**: `http://localhost:5000/api`
- **Java (Spring Boot)**: `http://localhost:8080/api`

Estas URLs se definen en un solo lugar:
`src/app/core/services/backend-seleccionado.service.ts`, en el arreglo
`backendsDisponibles`. Modifica el campo `urlBase` de cada entrada si tus
backends corren en otro host/puerto (por ejemplo, si el backend .NET usa
HTTPS en `https://localhost:5001/api`).

El conmutador "Backend: .NET / Java" en la barra superior cambia, en
tiempo real, cual de las dos URLs usa `SolicitudService` para todas las
peticiones siguientes (no hace falta recargar la pagina).

## Arquitectura

```
src/app/
├── app.ts / app.html / app.css        Componente raiz: barra superior + conmutador de backend
├── app.config.ts                      Configuracion standalone (HttpClient, animaciones)
├── core/
│   ├── services/
│   │   └── backend-seleccionado.service.ts   Signal compartido con el backend activo y sus URLs
│   └── utils/
│       └── error-http.util.ts                Convierte errores 400/404 del backend en texto legible
└── features/
    └── solicitudes/
        ├── models/
        │   └── solicitud.model.ts             Interfaces: Solicitud, DatosCredito, Solicitante, Auditoria
        ├── services/
        │   └── solicitud.service.ts           Llamadas HTTP a /api/solicitudes (usa el backend activo)
        └── solicitud-formulario/
            ├── solicitud-formulario.component.ts/.html/.css
            └── solicitante.model.ts           Estado local de cada tarjeta de solicitante
```

`SolicitudFormularioComponent` cubre las dos pantallas pedidas en un solo
componente reutilizado: alta de una solicitud nueva (modo "crear") y
consulta/gestion de una existente (capturando su ID y presionando
"Cargar", lo que rellena el mismo formulario y habilita "Actualizar
solicitud", "Borrar solicitud" y las acciones individuales de cada
solicitante).

## Decisiones de diseno

- **Tema oscuro**: se genero con Angular Material M3 (`mat.theme()`,
  `theme-type: dark`, paleta `cyan`) en `src/material-theme.scss`, en vez
  de los temas prebuilt (M2) que solo vienen en claro, para acercarse al
  mockup adjunto.
- **Campo "Estado"**: el mockup no lo muestra explicitamente, pero el
  enunciado pide poder actualizar `estado` junto con `datosCredito` via
  PUT. Se agrego un `mat-select` con los valores reales del backend
  (`NUEVA, EN_PROCESO, APROBADA, RECHAZADA, INCOMPLETA`), visible
  solo en modo edicion (una solicitud nueva siempre inicia en `NUEVA`
  por default en el backend).
- **`idSolicitante`**: NO es capturable por el usuario — ambos backends
  lo generan automaticamente al crear (patron `S1`, `S2`, `S3`), ya que
  el contrato de creacion (seccion 9.1 del enunciado) no incluye ese
  campo en el payload de entrada. El campo se muestra en modo "solo
  lectura" (`disabled`) en el formulario, con un placeholder mientras el
  solicitante no se ha guardado.
- **Botón "Actualizar" por tarjeta de solicitante**: hace `POST` (si el
  solicitante todavia no existe en el backend) o `PATCH` (si ya existe),
  segun una bandera `persistido` que se mantiene en el estado local de
  cada tarjeta. En modo "crear" (solicitud todavia no guardada), este
  boton no llama al backend: los solicitantes viajan junto con el resto
  de los datos al presionar "Crear solicitud".
- **Borrar el ultimo solicitante**: tras un DELETE exitoso, el
  componente vuelve a pedir la solicitud (`GET`). Si el backend responde
  404, se interpreta como que era el ultimo solicitante y el backend
  borro la solicitud completa: se muestra un mensaje claro ("la
  solicitud fue eliminada automaticamente") en vez de tratarlo como error.
- **Errores del backend**: `core/utils/error-http.util.ts` interpreta
  varios formatos comunes de error (400/404) de ambos stacks
  (`ValidationProblemDetails` de ASP.NET Core, `{ message }`/`{ error }`
  de Spring Boot, `{ errors: [...] }`) y los muestra como texto legible
  en un toast de SweetAlert2, evitando exponer JSON crudo.
- **SweetAlert2** se usa para confirmaciones (borrar solicitud/solicitante)
  y alertas (validaciones, errores, "no encontrada"), siguiendo el mismo
  patron de un proyecto de practica previo de este usuario.
