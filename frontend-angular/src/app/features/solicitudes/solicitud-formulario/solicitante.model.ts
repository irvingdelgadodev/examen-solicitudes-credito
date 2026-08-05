/**
 * Estado local (en el formulario) de un solicitante dentro de la
 * solicitud en edicion. Ademas de los campos del modelo de negocio,
 * guarda si ya existe en el backend (`persistido`), para decidir si el
 * boton "Actualizar" de su tarjeta debe hacer POST (agregar) o PATCH
 * (actualizar), y si "Borrar" debe llamar al backend o solo quitar la
 * tarjeta de la lista local.
 */
export interface SolicitanteFormulario {
  idSolicitante: string;
  nombreCompleto: string;
  rfc: string;
  curp: string;
  ingresoMensual: number | null;
  domicilio: string;
  /** `true` si este solicitante ya fue guardado en el backend. */
  persistido: boolean;
}

/** Crea una tarjeta de solicitante vacia, lista para capturarse. */
export function crearSolicitanteVacio(): SolicitanteFormulario {
  return {
    idSolicitante: '',
    nombreCompleto: '',
    rfc: '',
    curp: '',
    ingresoMensual: null,
    domicilio: '',
    persistido: false
  };
}
