/**
 * Modelos del caso de uso "Gestionar Solicitudes de Credito". El
 * contrato es identico en ambos backends (.NET y Java Spring Boot);
 * solo cambia la URL base que se usa para llamarlos
 * (ver {@link BackendSeleccionadoService}).
 */

/** Tipo de solicitud: una sola persona o un grupo de hasta 3. */
export type TipoSolicitud = 'INDIVIDUAL' | 'GRUPAL';

/**
 * Estados posibles de una solicitud. El backend es quien valida las
 * transiciones; el frontend solo ofrece estas opciones al actualizar.
 */
export const ESTADOS_SOLICITUD = ['NUEVA', 'EN_PROCESO', 'APROBADA', 'RECHAZADA', 'INCOMPLETA'] as const;
export type EstadoSolicitud = (typeof ESTADOS_SOLICITUD)[number];

/** Datos financieros del credito solicitado. */
export interface DatosCredito {
  monto: number;
  plazoMeses: number;
  tasaAnual: number;
  destino: string;
  moneda: string;
}

/** Una persona incluida en la solicitud (unica en INDIVIDUAL, hasta 3 en GRUPAL). */
export interface Solicitante {
  /** Identificador de negocio del solicitante dentro de la solicitud (ej. "S1"). */
  idSolicitante: string;
  nombreCompleto: string;
  rfc: string;
  curp: string;
  ingresoMensual: number;
  domicilio: string;
}

/** Metadatos de auditoria que regresa el backend (solo lectura). */
export interface Auditoria {
  creadoEn: string;
  actualizadoEn: string;
}

/** Solicitud de credito completa, tal como la maneja el backend. */
export interface Solicitud {
  id?: string;
  tipoSolicitud: TipoSolicitud;
  estado: string;
  datosCredito: DatosCredito;
  solicitantes: Solicitante[];
  auditoria?: Auditoria;
}

/** Cuerpo de respuesta de `POST /api/solicitudes` (201). */
export interface CrearSolicitudRespuesta {
  id: string;
}

/** Cuerpo enviado a `PUT /api/solicitudes/{id}` (actualiza datosCredito/estado). */
export interface ActualizarSolicitudPeticion {
  datosCredito: DatosCredito;
  estado: string;
}
