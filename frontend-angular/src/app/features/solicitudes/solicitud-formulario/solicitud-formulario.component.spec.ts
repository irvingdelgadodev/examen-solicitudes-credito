import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { vi } from 'vitest';
import { SolicitudFormularioComponent } from './solicitud-formulario.component';
import { SolicitudService } from '../services/solicitud.service';
import { Solicitud } from '../models/solicitud.model';

/**
 * Pruebas de SolicitudFormularioComponent. SolicitudService se reemplaza
 * por un objeto simulado (como con Mockito del lado de Java) para
 * probar solo el comportamiento del componente: validaciones antes de
 * llamar al backend, el flujo de alta, y el manejo de una solicitud no
 * encontrada al cargar por ID.
 */
// jsdom no implementa window.matchMedia; SweetAlert2 lo usa internamente
// para ajustar el icono de exito al tema del sistema. Se define un stub
// minimo para que Swal.fire() no truene al correr las pruebas.
beforeAll(() => {
  if (!window.matchMedia) {
    window.matchMedia = ((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false
    })) as unknown as typeof window.matchMedia;
  }
});

describe('SolicitudFormularioComponent', () => {
  let fixture: ComponentFixture<SolicitudFormularioComponent>;
  let component: SolicitudFormularioComponent;
  let servicioSimulado: {
    crear: ReturnType<typeof vi.fn>;
    obtenerPorId: ReturnType<typeof vi.fn>;
    actualizar: ReturnType<typeof vi.fn>;
    borrar: ReturnType<typeof vi.fn>;
    agregarSolicitante: ReturnType<typeof vi.fn>;
    actualizarSolicitante: ReturnType<typeof vi.fn>;
    borrarSolicitante: ReturnType<typeof vi.fn>;
  };

  const solicitudGuardada: Solicitud = {
    id: 'abc-123',
    tipoSolicitud: 'INDIVIDUAL',
    estado: 'NUEVA',
    datosCredito: { monto: 100000, plazoMeses: 12, tasaAnual: 15, destino: 'LIBRE', moneda: 'MXN' },
    solicitantes: [
      {
        idSolicitante: 'S1',
        nombreCompleto: 'Nombre Apellido',
        rfc: 'RFC010101ABC',
        curp: 'CURP010101HDFABC01',
        ingresoMensual: 30000,
        domicilio: 'Ciudad, Estado'
      }
    ],
    auditoria: { creadoEn: '2026-08-05T10:00:00Z', actualizadoEn: '2026-08-05T10:00:00Z' }
  };

  beforeEach(async () => {
    servicioSimulado = {
      crear: vi.fn(),
      obtenerPorId: vi.fn(),
      actualizar: vi.fn(),
      borrar: vi.fn(),
      agregarSolicitante: vi.fn(),
      actualizarSolicitante: vi.fn(),
      borrarSolicitante: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [SolicitudFormularioComponent],
      providers: [{ provide: SolicitudService, useValue: servicioSimulado }, provideNoopAnimations()]
    }).compileComponents();

    fixture = TestBed.createComponent(SolicitudFormularioComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crearse con un solicitante en blanco y en modo alta', () => {
    expect(component).toBeTruthy();
    expect(component.solicitantes().length).toBe(1);
    expect(component.modoEdicion()).toBe(false);
    expect(component.tipoSolicitud()).toBe('INDIVIDUAL');
  });

  it('no debe permitir mas de 1 solicitante cuando el tipo es INDIVIDUAL', () => {
    expect(component.limiteSolicitantes()).toBe(1);
    expect(component.puedeAgregarSolicitante()).toBe(false);
  });

  it('debe permitir hasta 3 solicitantes cuando el tipo es GRUPAL', () => {
    component.cambiarTipoSolicitud('GRUPAL');

    expect(component.limiteSolicitantes()).toBe(3);
    expect(component.puedeAgregarSolicitante()).toBe(true);

    component.agregarSolicitante();
    component.agregarSolicitante();
    expect(component.solicitantes().length).toBe(3);
    expect(component.puedeAgregarSolicitante()).toBe(false);
  });

  it('no debe llamar a crear() del servicio si faltan datos obligatorios', () => {
    component.crearSolicitud();

    expect(servicioSimulado.crear).not.toHaveBeenCalled();
  });

  it('debe crear la solicitud y quedar en modo edicion cuando los datos son validos', () => {
    component.destino.set('LIBRE');
    component.moneda.set('MXN');
    component.monto.set(100000);
    component.plazoMeses.set(12);
    component.tasaAnual.set(15);
    component.actualizarCampoSolicitante(0, 'idSolicitante', 'S1');
    component.actualizarCampoSolicitante(0, 'nombreCompleto', 'Nombre Apellido');
    component.actualizarCampoSolicitante(0, 'rfc', 'RFC010101ABC');
    component.actualizarCampoSolicitante(0, 'curp', 'CURP010101HDFABC01');
    component.actualizarCampoSolicitante(0, 'ingresoMensual', '30000');
    component.actualizarCampoSolicitante(0, 'domicilio', 'Ciudad, Estado');

    servicioSimulado.crear.mockReturnValue(of({ id: 'abc-123' }));
    servicioSimulado.obtenerPorId.mockReturnValue(of(solicitudGuardada));

    component.crearSolicitud();

    expect(servicioSimulado.crear).toHaveBeenCalledTimes(1);
    expect(component.idSolicitudActual()).toBe('abc-123');
    expect(component.modoEdicion()).toBe(true);
  });

  it('no debe llamar a obtenerPorId si el ID de busqueda esta vacio', () => {
    component.idBusqueda.set('');

    component.cargar();

    expect(servicioSimulado.obtenerPorId).not.toHaveBeenCalled();
  });

  it('debe rellenar el formulario al cargar una solicitud existente por ID', () => {
    component.idBusqueda.set('abc-123');
    servicioSimulado.obtenerPorId.mockReturnValue(of(solicitudGuardada));

    component.cargar();

    expect(component.modoEdicion()).toBe(true);
    expect(component.destino()).toBe('LIBRE');
    expect(component.solicitantes().length).toBe(1);
    expect(component.solicitantes()[0].persistido).toBe(true);
  });

  it('debe manejar un 404 al cargar como "no encontrada", no como error generico', () => {
    component.idBusqueda.set('no-existe');
    servicioSimulado.obtenerPorId.mockReturnValue(
      throwError(() => new HttpErrorResponse({ status: 404, error: { message: 'No encontrada' } }))
    );

    component.cargar();

    expect(component.modoEdicion()).toBe(false);
    expect(component.cargando()).toBe(false);
  });
});
