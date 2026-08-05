import { HttpErrorResponse } from '@angular/common/http';

/**
 * Convierte el cuerpo de un error HTTP (400/404/etc.) devuelto por
 * cualquiera de los dos backends (.NET o Java Spring Boot) en un
 * mensaje de texto legible para mostrar en un snackbar o alerta,
 * evitando exponer JSON crudo al usuario.
 *
 * Contempla varios formatos comunes:
 * - `ValidationProblemDetails` de ASP.NET Core: `{ title, errors: { campo: [msg, ...] } }`.
 * - Errores tipicos de Spring Boot: `{ message }` o `{ error }`.
 * - Arreglos de mensajes: `{ errors: ['msg1', 'msg2'] }`.
 * - Texto plano en el cuerpo de la respuesta.
 *
 * @param error Error capturado en el `error` de un `subscribe` a un `Observable` de HttpClient.
 * @returns Mensaje de error listo para mostrar al usuario.
 */
export function extraerMensajeError(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) {
    return 'Ocurrio un error inesperado.';
  }

  if (error.status === 0) {
    return 'No se pudo conectar con el backend seleccionado. Verifica que este corriendo.';
  }

  const cuerpo = error.error;

  // ValidationProblemDetails (ASP.NET Core): { title, errors: { campo: ["msg"] } }
  if (cuerpo && typeof cuerpo === 'object' && cuerpo.errors && typeof cuerpo.errors === 'object' && !Array.isArray(cuerpo.errors)) {
    const mensajes = Object.values(cuerpo.errors as Record<string, string[]>).flat();
    if (mensajes.length > 0) {
      return mensajes.join(' ');
    }
  }

  // { errors: ["msg1", "msg2"] }
  if (cuerpo && typeof cuerpo === 'object' && Array.isArray(cuerpo.errors) && cuerpo.errors.length > 0) {
    return cuerpo.errors.join(' ');
  }

  // { title: "..." } o { detail: "..." } (ProblemDetails)
  if (cuerpo && typeof cuerpo === 'object' && typeof cuerpo.detail === 'string' && cuerpo.detail.trim()) {
    return cuerpo.detail;
  }
  if (cuerpo && typeof cuerpo === 'object' && typeof cuerpo.title === 'string' && cuerpo.title.trim()) {
    return cuerpo.title;
  }

  // Spring Boot: { message: "..." } o { error: "..." }
  if (cuerpo && typeof cuerpo === 'object' && typeof cuerpo.message === 'string' && cuerpo.message.trim()) {
    return cuerpo.message;
  }
  if (cuerpo && typeof cuerpo === 'object' && typeof cuerpo.error === 'string' && cuerpo.error.trim()) {
    return cuerpo.error;
  }

  // Cuerpo como texto plano.
  if (typeof cuerpo === 'string' && cuerpo.trim()) {
    return cuerpo;
  }

  if (error.status === 404) {
    return 'No se encontro el recurso solicitado.';
  }
  if (error.status === 400) {
    return 'La solicitud enviada no es valida. Revisa los datos capturados.';
  }

  return `Ocurrio un error (codigo ${error.status}). Intenta de nuevo.`;
}
