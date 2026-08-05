import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { BackendSeleccionadoService, BackendId } from './core/services/backend-seleccionado.service';
import { SolicitudFormularioComponent } from './features/solicitudes/solicitud-formulario/solicitud-formulario.component';

/**
 * Componente raiz de la aplicacion.
 *
 * Muestra la barra superior (`mat-toolbar`) con el titulo y el
 * conmutador de backend (.NET / Java), y debajo, la pantalla de
 * "Gestionar Solicitudes de Credito" ({@link SolicitudFormularioComponent}).
 *
 * El conmutador escribe en {@link BackendSeleccionadoService}, un
 * servicio compartido (singleton) que resuelve la URL base que usa
 * `SolicitudService` para todas las peticiones HTTP subsecuentes.
 */
@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule, MatToolbarModule, MatSelectModule, MatIconModule, SolicitudFormularioComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly backendSeleccionado = inject(BackendSeleccionadoService);

  cambiarBackend(backend: BackendId): void {
    this.backendSeleccionado.seleccionar(backend);
  }
}
