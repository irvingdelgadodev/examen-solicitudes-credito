import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BackendSeleccionadoService } from '../../../core/services/backend-seleccionado.service';
import {
  ActualizarSolicitudPeticion,
  CrearSolicitudRespuesta,
  Solicitante,
  Solicitud
} from '../models/solicitud.model';

/**
 * Servicio encargado de comunicar el frontend con el API REST de
 * "Solicitudes de Credito", indistintamente del backend elegido
 * (.NET o Java Spring Boot): ambos exponen el mismo contrato bajo
 * `/api/solicitudes`.
 *
 * La URL base se resuelve en cada llamada consultando
 * {@link BackendSeleccionadoService.urlBase}, por lo que cambiar el
 * conmutador de la barra superior afecta de inmediato a las siguientes
 * peticiones, sin necesidad de recrear el servicio ni recargar la app.
 *
 * No contiene logica de negocio ni de presentacion: solo arma las
 * peticiones HTTP y regresa el `Observable` correspondiente.
 */
@Injectable({
  providedIn: 'root'
})
export class SolicitudService {
  private readonly http = inject(HttpClient);
  private readonly backendSeleccionado = inject(BackendSeleccionadoService);

  /** URL base del recurso `/solicitudes`, segun el backend seleccionado en este momento. */
  private get urlBase(): string {
    return `${this.backendSeleccionado.urlBase()}/solicitudes`;
  }

  /** Lista todas las solicitudes registradas. */
  listar(): Observable<Solicitud[]> {
    return this.http.get<Solicitud[]>(this.urlBase);
  }

  /**
   * Obtiene una solicitud especifica por su identificador.
   *
   * @param id Identificador de la solicitud.
   */
  obtenerPorId(id: string): Observable<Solicitud> {
    return this.http.get<Solicitud>(`${this.urlBase}/${id}`);
  }

  /**
   * Crea una nueva solicitud (con sus solicitantes incluidos).
   *
   * @param solicitud Datos completos de la solicitud a crear.
   * @returns Observable que emite `{ id }` de la solicitud creada (201).
   */
  crear(solicitud: Solicitud): Observable<CrearSolicitudRespuesta> {
    return this.http.post<CrearSolicitudRespuesta>(this.urlBase, solicitud);
  }

  /**
   * Actualiza los datos de credito y/o el estado de una solicitud existente.
   *
   * @param id Identificador de la solicitud.
   * @param datos Nuevos `datosCredito` y `estado`.
   */
  actualizar(id: string, datos: ActualizarSolicitudPeticion): Observable<void> {
    return this.http.put<void>(`${this.urlBase}/${id}`, datos);
  }

  /**
   * Borra una solicitud completa (incluyendo todos sus solicitantes).
   *
   * @param id Identificador de la solicitud a borrar.
   */
  borrar(id: string): Observable<void> {
    return this.http.delete<void>(`${this.urlBase}/${id}`);
  }

  /**
   * Agrega un nuevo solicitante a una solicitud ya existente.
   *
   * @param id Identificador de la solicitud.
   * @param solicitante Datos del nuevo solicitante.
   */
  agregarSolicitante(id: string, solicitante: Solicitante): Observable<Solicitante> {
    return this.http.post<Solicitante>(`${this.urlBase}/${id}/solicitantes`, solicitante);
  }

  /**
   * Actualiza los datos de un solicitante ya existente dentro de una solicitud.
   *
   * @param id Identificador de la solicitud.
   * @param idSolicitante Identificador del solicitante a actualizar.
   * @param solicitante Nuevos valores del solicitante.
   */
  actualizarSolicitante(id: string, idSolicitante: string, solicitante: Solicitante): Observable<void> {
    return this.http.patch<void>(`${this.urlBase}/${id}/solicitantes/${idSolicitante}`, solicitante);
  }

  /**
   * Borra un solicitante especifico de una solicitud. Si era el ultimo
   * solicitante, el backend borra automaticamente toda la solicitud: el
   * componente que llama a este metodo debe manejar ese caso (por
   * ejemplo, intentando recargar la solicitud despues y detectando el 404).
   *
   * @param id Identificador de la solicitud.
   * @param idSolicitante Identificador del solicitante a borrar.
   */
  borrarSolicitante(id: string, idSolicitante: string): Observable<void> {
    return this.http.delete<void>(`${this.urlBase}/${id}/solicitantes/${idSolicitante}`);
  }
}
