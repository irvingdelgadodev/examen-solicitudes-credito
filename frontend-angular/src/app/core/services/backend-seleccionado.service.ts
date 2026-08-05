import { Injectable, computed, signal } from '@angular/core';

/**
 * Identificador de cada backend equivalente que puede consumir el
 * frontend. Ambos exponen el mismo contrato REST para
 * "Gestionar Solicitudes de Credito"; solo cambia la URL base.
 */
export type BackendId = 'DOTNET' | 'JAVA';

/** Metadatos de cada backend disponible, para mostrarlos en el selector. */
export interface BackendDisponible {
  id: BackendId;
  etiqueta: string;
  urlBase: string;
}

/**
 * Servicio compartido (singleton, `providedIn: 'root'`) que guarda cual
 * de los dos backends equivalentes (.NET o Java Spring Boot) esta
 * seleccionado en el conmutador de la barra superior.
 *
 * Todas las peticiones HTTP de la app (via {@link SolicitudService})
 * consultan `urlBase()` en el momento de armar cada peticion, por lo que
 * cambiar el backend seleccionado afecta de inmediato a las siguientes
 * llamadas, sin necesidad de recargar la pagina.
 *
 * Las URLs por defecto se pueden ajustar aqui mismo si los backends
 * corren en otro host/puerto.
 */
@Injectable({
  providedIn: 'root'
})
export class BackendSeleccionadoService {
  /** Backends disponibles y su URL base de la API REST. */
  readonly backendsDisponibles: BackendDisponible[] = [
    { id: 'DOTNET', etiqueta: '.NET', urlBase: 'http://localhost:5000/api' },
    { id: 'JAVA', etiqueta: 'Java', urlBase: 'http://localhost:8080/api' }
  ];

  /** Backend actualmente seleccionado en el conmutador. Por defecto, Java. */
  readonly backendSeleccionado = signal<BackendId>('JAVA');

  /** URL base (sin `/solicitudes`) del backend actualmente seleccionado. */
  readonly urlBase = computed(
    () => this.backendsDisponibles.find((b) => b.id === this.backendSeleccionado())!.urlBase
  );

  /**
   * Cambia el backend activo. A partir de este momento, toda peticion
   * nueva se dirige al backend indicado.
   *
   * @param backend Identificador del backend a usar (`'DOTNET'` o `'JAVA'`).
   */
  seleccionar(backend: BackendId): void {
    this.backendSeleccionado.set(backend);
  }
}
