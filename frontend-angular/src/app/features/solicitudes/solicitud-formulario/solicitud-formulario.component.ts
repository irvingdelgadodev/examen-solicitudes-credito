import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import Swal from 'sweetalert2';
import { SolicitudService } from '../services/solicitud.service';
import { ESTADOS_SOLICITUD, Solicitante, Solicitud, TipoSolicitud } from '../models/solicitud.model';
import { crearSolicitanteVacio, SolicitanteFormulario } from './solicitante.model';
import { extraerMensajeError } from '../../../core/utils/error-http.util';

/**
 * Pantalla unica que cubre las dos funcionalidades pedidas para
 * "Gestionar Solicitudes de Credito":
 *
 * 1. **Crear solicitud**: formulario vacio, tipo INDIVIDUAL/GRUPAL,
 *    datos de credito y tarjetas de solicitantes; boton "Crear solicitud".
 * 2. **Consultar/gestionar**: captura de un ID + boton "Cargar", que
 *    rellena este mismo formulario con los datos existentes y habilita
 *    "Actualizar solicitud", "Borrar solicitud" y las acciones
 *    individuales de cada solicitante (agregar/editar/borrar).
 *
 * Todo el estado de la pantalla vive en `signal()` (patron zoneless: no
 * hay Zone.js, asi que la vista solo se refresca cuando cambia un
 * signal leido en la plantilla). Las llamadas HTTP se hacen a traves de
 * {@link SolicitudService}, que resuelve la URL segun el backend
 * elegido en la barra superior ({@link BackendSeleccionadoService}).
 */
@Component({
  selector: 'app-solicitud-formulario',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatDividerModule
  ],
  templateUrl: './solicitud-formulario.component.html',
  styleUrl: './solicitud-formulario.component.css'
})
export class SolicitudFormularioComponent {
  private readonly solicitudService = inject(SolicitudService);
  private readonly destroyRef = inject(DestroyRef);

  /** Toast reutilizable de SweetAlert2 para notificaciones breves. */
  private readonly toast = Swal.mixin({
    toast: true,
    position: 'top-end',
    showConfirmButton: false,
    timer: 3200,
    timerProgressBar: true
  });

  /** Lista de estados que se pueden elegir al actualizar una solicitud. */
  readonly estadosDisponibles = ESTADOS_SOLICITUD;

  // ---- Identificacion / modo de la pantalla ----------------------------

  /** Texto capturado en el campo "ID de solicitud" para buscar/cargar. */
  readonly idBusqueda = signal('');

  /** ID de la solicitud actualmente cargada, o `null` en modo "crear". */
  readonly idSolicitudActual = signal<string | null>(null);

  /** `true` mientras hay una peticion HTTP en curso (crear/cargar/guardar/borrar). */
  readonly cargando = signal(false);

  /** `true` si hay una solicitud cargada (edicion); `false` en alta nueva. */
  readonly modoEdicion = computed(() => this.idSolicitudActual() !== null);

  /** Fechas de auditoria de la solicitud cargada (solo lectura). */
  readonly creadoEn = signal<string | null>(null);
  readonly actualizadoEn = signal<string | null>(null);

  // ---- Datos de la solicitud --------------------------------------------

  readonly tipoSolicitud = signal<TipoSolicitud>('INDIVIDUAL');
  readonly estado = signal<string>('NUEVA');
  readonly destino = signal('');
  readonly moneda = signal('MXN');
  readonly monto = signal<number | null>(null);
  readonly plazoMeses = signal<number | null>(null);
  readonly tasaAnual = signal<number | null>(null);

  /** Tarjetas de solicitantes capturadas actualmente en el formulario. */
  readonly solicitantes = signal<SolicitanteFormulario[]>([crearSolicitanteVacio()]);

  /** Maximo de solicitantes permitido segun el tipo de solicitud (1 o 3). */
  readonly limiteSolicitantes = computed(() => (this.tipoSolicitud() === 'INDIVIDUAL' ? 1 : 3));

  /** `true` si todavia se pueden agregar mas tarjetas de solicitante. */
  readonly puedeAgregarSolicitante = computed(() => this.solicitantes().length < this.limiteSolicitantes());

  // ---- Acciones de la barra de busqueda ---------------------------------

  /**
   * Busca una solicitud por ID y, si existe, rellena todo el formulario
   * con sus datos (modo edicion). Si no existe (404), lo muestra de
   * forma clara en vez de un error generico.
   */
  cargar(): void {
    const id = this.idBusqueda().trim();
    if (!id) {
      this.toast.fire({ icon: 'warning', title: 'Captura un ID de solicitud para cargar.' });
      return;
    }

    this.cargando.set(true);
    this.solicitudService
      .obtenerPorId(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (solicitud) => {
          this.cargando.set(false);
          this.cargarEnFormulario(solicitud);
          this.toast.fire({ icon: 'success', title: 'Solicitud cargada.' });
        },
        error: (error) => {
          this.cargando.set(false);
          if (error?.status === 404) {
            Swal.fire({
              icon: 'info',
              title: 'No encontrada',
              text: `No existe ninguna solicitud con el ID "${id}".`
            });
            return;
          }
          this.mostrarError(error);
        }
      });
  }

  /** Limpia el formulario y vuelve al modo "crear solicitud" en blanco. */
  nuevaSolicitud(): void {
    this.idSolicitudActual.set(null);
    this.idBusqueda.set('');
    this.creadoEn.set(null);
    this.actualizadoEn.set(null);
    this.tipoSolicitud.set('INDIVIDUAL');
    this.estado.set('NUEVA');
    this.destino.set('');
    this.moneda.set('MXN');
    this.monto.set(null);
    this.plazoMeses.set(null);
    this.tasaAnual.set(null);
    this.solicitantes.set([crearSolicitanteVacio()]);
  }

  // ---- Tipo de solicitud / tarjetas de solicitantes ---------------------

  /**
   * Cambia el tipo de solicitud. Si se pasa a INDIVIDUAL y hay mas de
   * un solicitante capturado, recorta la lista al primero (avisando al
   * usuario), ya que INDIVIDUAL solo admite exactamente 1.
   */
  cambiarTipoSolicitud(tipo: TipoSolicitud): void {
    this.tipoSolicitud.set(tipo);
    if (tipo === 'INDIVIDUAL' && this.solicitantes().length > 1) {
      this.solicitantes.update((lista) => lista.slice(0, 1));
      this.toast.fire({
        icon: 'info',
        title: 'INDIVIDUAL solo admite 1 solicitante: se conservo el primero.'
      });
    }
  }

  /** Funcion trackBy para el *ngFor de tarjetas de solicitante (por indice). */
  trackByIndice(indice: number): number {
    return indice;
  }

  /** Agrega una tarjeta de solicitante vacia, si no se alcanzo el limite. */
  agregarSolicitante(): void {
    if (!this.puedeAgregarSolicitante()) {
      return;
    }
    this.solicitantes.update((lista) => [...lista, crearSolicitanteVacio()]);
  }

  /**
   * Actualiza un campo de texto/numero de una tarjeta de solicitante en
   * memoria (todavia no llama al backend).
   *
   * @param indice Posicion de la tarjeta en la lista.
   * @param campo Nombre del campo a modificar.
   * @param valor Nuevo valor capturado.
   */
  actualizarCampoSolicitante(indice: number, campo: keyof SolicitanteFormulario, valor: string): void {
    this.solicitantes.update((lista) =>
      lista.map((solicitante, i) => {
        if (i !== indice) {
          return solicitante;
        }
        if (campo === 'ingresoMensual') {
          return { ...solicitante, ingresoMensual: valor === '' ? null : Number(valor) };
        }
        return { ...solicitante, [campo]: valor };
      })
    );
  }

  /**
   * Guarda (crea o actualiza) una tarjeta de solicitante contra el
   * backend. Solo aplica en modo edicion (solicitud ya creada): en modo
   * alta, los solicitantes viajan junto con el resto de la solicitud al
   * presionar "Crear solicitud".
   *
   * @param indice Posicion de la tarjeta en la lista.
   */
  guardarSolicitante(indice: number): void {
    const solicitante = this.solicitantes()[indice];
    const errores = this.validarSolicitante(solicitante, indice);
    if (errores.length > 0) {
      this.mostrarErroresValidacion(errores);
      return;
    }

    const idSolicitud = this.idSolicitudActual();
    if (!idSolicitud) {
      this.toast.fire({
        icon: 'info',
        title: 'Los solicitantes se guardan al presionar "Crear solicitud".'
      });
      return;
    }

    const payload: Solicitante = {
      idSolicitante: solicitante.idSolicitante,
      nombreCompleto: solicitante.nombreCompleto,
      rfc: solicitante.rfc,
      curp: solicitante.curp,
      ingresoMensual: solicitante.ingresoMensual!,
      domicilio: solicitante.domicilio
    };

    this.cargando.set(true);
    const peticion: Observable<unknown> = solicitante.persistido
      ? this.solicitudService.actualizarSolicitante(idSolicitud, solicitante.idSolicitante, payload)
      : this.solicitudService.agregarSolicitante(idSolicitud, payload);

    peticion.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.toast.fire({ icon: 'success', title: 'Solicitante guardado.' });
        this.recargarSolicitudActual();
      },
      error: (error) => {
        this.cargando.set(false);
        this.mostrarError(error);
      }
    });
  }

  /**
   * Borra una tarjeta de solicitante. Si aun no existe en el backend
   * (agregada localmente y no guardada), solo la quita de la lista. Si
   * ya existe, pide confirmacion y llama al backend; si era el ultimo
   * solicitante, el backend borra la solicitud completa, lo cual se
   * detecta y se muestra claramente (no como error).
   *
   * @param indice Posicion de la tarjeta en la lista.
   */
  borrarSolicitante(indice: number): void {
    const solicitante = this.solicitantes()[indice];
    const idSolicitud = this.idSolicitudActual();

    if (!idSolicitud || !solicitante.persistido) {
      this.solicitantes.update((lista) => lista.filter((_, i) => i !== indice));
      return;
    }

    Swal.fire({
      title: 'Borrar solicitante',
      text: `¿Seguro que deseas borrar a ${solicitante.nombreCompleto || solicitante.idSolicitante}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Borrar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#d33'
    }).then((resultado) => {
      if (!resultado.isConfirmed) {
        return;
      }

      this.cargando.set(true);
      this.solicitudService
        .borrarSolicitante(idSolicitud, solicitante.idSolicitante)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.toast.fire({ icon: 'success', title: 'Solicitante borrado.' });
            this.recargarTrasBorrarSolicitante();
          },
          error: (error) => {
            this.cargando.set(false);
            this.mostrarError(error);
          }
        });
    });
  }

  // ---- Acciones principales: crear / actualizar / borrar solicitud ------

  /** Valida y crea una nueva solicitud (con todos sus solicitantes). */
  crearSolicitud(): void {
    const errores = this.validarSolicitudCompleta();
    if (errores.length > 0) {
      this.mostrarErroresValidacion(errores);
      return;
    }

    const payload: Solicitud = {
      tipoSolicitud: this.tipoSolicitud(),
      estado: this.estado(),
      datosCredito: this.leerDatosCredito(),
      solicitantes: this.solicitantes().map((s) => this.aSolicitante(s))
    };

    this.cargando.set(true);
    this.solicitudService
      .crear(payload)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (respuesta) => {
          this.toast.fire({ icon: 'success', title: `Solicitud creada (ID: ${respuesta.id}).` });
          this.idBusqueda.set(respuesta.id);
          this.idSolicitudActual.set(respuesta.id);
          this.recargarSolicitudActual();
        },
        error: (error) => {
          this.cargando.set(false);
          this.mostrarError(error);
        }
      });
  }

  /** Valida y actualiza los datos de credito/estado de la solicitud cargada. */
  actualizarSolicitud(): void {
    const idSolicitud = this.idSolicitudActual();
    if (!idSolicitud) {
      return;
    }

    const errores = this.validarDatosCredito();
    if (errores.length > 0) {
      this.mostrarErroresValidacion(errores);
      return;
    }

    this.cargando.set(true);
    this.solicitudService
      .actualizar(idSolicitud, { datosCredito: this.leerDatosCredito(), estado: this.estado() })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.toast.fire({ icon: 'success', title: 'Solicitud actualizada.' });
          this.recargarSolicitudActual();
        },
        error: (error) => {
          this.cargando.set(false);
          this.mostrarError(error);
        }
      });
  }

  /** Pide confirmacion y borra la solicitud completa cargada actualmente. */
  borrarSolicitud(): void {
    const idSolicitud = this.idSolicitudActual();
    if (!idSolicitud) {
      return;
    }

    Swal.fire({
      title: 'Borrar solicitud',
      text: `¿Seguro que deseas borrar la solicitud "${idSolicitud}" por completo? Esto incluye a todos sus solicitantes.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Borrar solicitud',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#d33'
    }).then((resultado) => {
      if (!resultado.isConfirmed) {
        return;
      }

      this.cargando.set(true);
      this.solicitudService
        .borrar(idSolicitud)
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: () => {
            this.cargando.set(false);
            this.toast.fire({ icon: 'success', title: 'Solicitud borrada.' });
            this.nuevaSolicitud();
          },
          error: (error) => {
            this.cargando.set(false);
            this.mostrarError(error);
          }
        });
    });
  }

  // ---- Utilidades privadas ------------------------------------------------

  /** Rellena todos los signals del formulario con una solicitud ya existente. */
  private cargarEnFormulario(solicitud: Solicitud): void {
    this.idSolicitudActual.set(solicitud.id ?? null);
    this.idBusqueda.set(solicitud.id ?? '');
    this.tipoSolicitud.set(solicitud.tipoSolicitud);
    this.estado.set(solicitud.estado);
    this.destino.set(solicitud.datosCredito.destino);
    this.moneda.set(solicitud.datosCredito.moneda);
    this.monto.set(solicitud.datosCredito.monto);
    this.plazoMeses.set(solicitud.datosCredito.plazoMeses);
    this.tasaAnual.set(solicitud.datosCredito.tasaAnual);
    this.creadoEn.set(solicitud.auditoria?.creadoEn ?? null);
    this.actualizadoEn.set(solicitud.auditoria?.actualizadoEn ?? null);
    this.solicitantes.set(
      solicitud.solicitantes.map((s) => ({
        idSolicitante: s.idSolicitante,
        nombreCompleto: s.nombreCompleto,
        rfc: s.rfc,
        curp: s.curp,
        ingresoMensual: s.ingresoMensual,
        domicilio: s.domicilio,
        persistido: true
      }))
    );
  }

  /** Vuelve a pedir la solicitud actual al backend y refresca el formulario. */
  private recargarSolicitudActual(): void {
    const idSolicitud = this.idSolicitudActual();
    if (!idSolicitud) {
      this.cargando.set(false);
      return;
    }
    this.solicitudService
      .obtenerPorId(idSolicitud)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (solicitud) => {
          this.cargando.set(false);
          this.cargarEnFormulario(solicitud);
        },
        error: (error) => {
          this.cargando.set(false);
          this.mostrarError(error);
        }
      });
  }

  /**
   * Vuelve a pedir la solicitud actual despues de borrar un solicitante.
   * Si el backend responde 404, significa que era el ultimo solicitante
   * y borro la solicitud completa: se informa con claridad y se limpia
   * el formulario, en vez de mostrarlo como un error.
   */
  private recargarTrasBorrarSolicitante(): void {
    const idSolicitud = this.idSolicitudActual();
    if (!idSolicitud) {
      this.cargando.set(false);
      return;
    }
    this.solicitudService
      .obtenerPorId(idSolicitud)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (solicitud) => {
          this.cargando.set(false);
          this.cargarEnFormulario(solicitud);
        },
        error: (error) => {
          this.cargando.set(false);
          if (error?.status === 404) {
            Swal.fire({
              icon: 'info',
              title: 'Solicitud eliminada',
              text: 'Era el ultimo solicitante: la solicitud completa fue eliminada automaticamente por el backend.'
            });
            this.nuevaSolicitud();
            return;
          }
          this.mostrarError(error);
        }
      });
  }

  private leerDatosCredito() {
    return {
      monto: this.monto() ?? 0,
      plazoMeses: this.plazoMeses() ?? 0,
      tasaAnual: this.tasaAnual() ?? 0,
      destino: this.destino().trim(),
      moneda: this.moneda().trim()
    };
  }

  private aSolicitante(s: SolicitanteFormulario): Solicitante {
    return {
      idSolicitante: s.idSolicitante.trim(),
      nombreCompleto: s.nombreCompleto.trim(),
      rfc: s.rfc.trim(),
      curp: s.curp.trim(),
      ingresoMensual: s.ingresoMensual ?? 0,
      domicilio: s.domicilio.trim()
    };
  }

  /** Valida solo los datos de credito (monto/plazo/tasa/destino/moneda). */
  private validarDatosCredito(): string[] {
    const errores: string[] = [];
    const monto = this.monto();
    const plazo = this.plazoMeses();
    const tasa = this.tasaAnual();

    if (monto === null || !(monto > 0)) {
      errores.push('El monto debe ser mayor a 0.');
    }
    if (plazo === null || plazo < 6 || plazo > 360) {
      errores.push('El plazo (meses) debe estar entre 6 y 360.');
    }
    if (tasa === null || tasa < 0 || tasa > 200) {
      errores.push('La tasa anual debe estar entre 0 y 200%.');
    }
    if (!this.destino().trim()) {
      errores.push('El destino es obligatorio.');
    }
    if (!this.moneda().trim()) {
      errores.push('La moneda es obligatoria.');
    }
    return errores;
  }

  /** Valida los campos de una tarjeta de solicitante individual. */
  private validarSolicitante(s: SolicitanteFormulario, indice: number): string[] {
    const errores: string[] = [];
    const numero = indice + 1;
    if (!s.nombreCompleto.trim()) {
      errores.push(`Solicitante ${numero}: el nombre completo es obligatorio.`);
    }
    if (!s.rfc.trim()) {
      errores.push(`Solicitante ${numero}: el RFC es obligatorio.`);
    }
    if (!s.curp.trim()) {
      errores.push(`Solicitante ${numero}: el CURP es obligatorio.`);
    }
    if (s.ingresoMensual === null || !(s.ingresoMensual > 0)) {
      errores.push(`Solicitante ${numero}: el ingreso mensual debe ser mayor a 0.`);
    }
    if (!s.domicilio.trim()) {
      errores.push(`Solicitante ${numero}: el domicilio es obligatorio.`);
    }
    return errores;
  }

  /** Valida la solicitud completa (datos de credito + reglas de solicitantes). */
  private validarSolicitudCompleta(): string[] {
    const errores = this.validarDatosCredito();
    const lista = this.solicitantes();

    if (this.tipoSolicitud() === 'INDIVIDUAL' && lista.length !== 1) {
      errores.push('Una solicitud INDIVIDUAL debe tener exactamente 1 solicitante.');
    }
    if (this.tipoSolicitud() === 'GRUPAL' && (lista.length < 1 || lista.length > 3)) {
      errores.push('Una solicitud GRUPAL debe tener entre 1 y 3 solicitantes.');
    }

    lista.forEach((s, i) => errores.push(...this.validarSolicitante(s, i)));
    return errores;
  }

  /** Muestra una lista de errores de validacion en una sola alerta. */
  private mostrarErroresValidacion(errores: string[]): void {
    Swal.fire({
      icon: 'warning',
      title: 'Revisa los siguientes datos',
      html: `<ul style="text-align:left; margin:0; padding-left:1.2em;">${errores
        .map((e) => `<li>${e}</li>`)
        .join('')}</ul>`
    });
  }

  /** Muestra un error de backend (400/404/etc.) de forma legible. */
  private mostrarError(error: unknown): void {
    this.toast.fire({ icon: 'error', title: extraerMensajeError(error) });
  }
}
