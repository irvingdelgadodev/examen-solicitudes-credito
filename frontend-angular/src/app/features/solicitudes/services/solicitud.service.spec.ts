import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SolicitudService } from './solicitud.service';
import { BackendSeleccionadoService } from '../../../core/services/backend-seleccionado.service';
import { Solicitud, Solicitante } from '../models/solicitud.model';

/**
 * Pruebas de SolicitudService usando HttpTestingController: se
 * intercepta cada peticion y se simula la respuesta, verificando que el
 * servicio arme la URL (respetando el backend seleccionado), el metodo
 * HTTP y el cuerpo correctos.
 */
describe('SolicitudService', () => {
  const urlJava = 'http://localhost:8080/api/solicitudes';
  const urlDotnet = 'http://localhost:5000/api/solicitudes';

  let servicio: SolicitudService;
  let backendSeleccionado: BackendSeleccionadoService;
  let httpControlador: HttpTestingController;

  const solicitudEjemplo: Solicitud = {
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
    ]
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [SolicitudService, BackendSeleccionadoService, provideHttpClient(), provideHttpClientTesting()]
    });

    servicio = TestBed.inject(SolicitudService);
    backendSeleccionado = TestBed.inject(BackendSeleccionadoService);
    httpControlador = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpControlador.verify();
  });

  it('listar debe hacer un GET a la url base del backend Java por defecto', () => {
    servicio.listar().subscribe((solicitudes) => {
      expect(solicitudes).toEqual([solicitudEjemplo]);
    });

    const peticion = httpControlador.expectOne(urlJava);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([solicitudEjemplo]);
  });

  it('debe usar la url del backend .NET despues de cambiar el conmutador', () => {
    backendSeleccionado.seleccionar('DOTNET');

    servicio.listar().subscribe();

    const peticion = httpControlador.expectOne(urlDotnet);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([]);
  });

  it('crear debe hacer un POST con la solicitud en el cuerpo', () => {
    const respuestaEsperada = { id: 'abc-123' };

    servicio.crear(solicitudEjemplo).subscribe((respuesta) => {
      expect(respuesta).toEqual(respuestaEsperada);
    });

    const peticion = httpControlador.expectOne(urlJava);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(solicitudEjemplo);
    peticion.flush(respuestaEsperada, { status: 201, statusText: 'Created' });
  });

  it('obtenerPorId debe hacer un GET a la url de la solicitud indicada', () => {
    servicio.obtenerPorId('abc-123').subscribe((solicitud) => {
      expect(solicitud).toEqual({ ...solicitudEjemplo, id: 'abc-123' });
    });

    const peticion = httpControlador.expectOne(`${urlJava}/abc-123`);
    expect(peticion.request.method).toBe('GET');
    peticion.flush({ ...solicitudEjemplo, id: 'abc-123' });
  });

  it('actualizar debe hacer un PUT con datosCredito y estado', () => {
    const payload = { datosCredito: solicitudEjemplo.datosCredito, estado: 'APROBADA' };

    servicio.actualizar('abc-123', payload).subscribe();

    const peticion = httpControlador.expectOne(`${urlJava}/abc-123`);
    expect(peticion.request.method).toBe('PUT');
    expect(peticion.request.body).toEqual(payload);
    peticion.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('borrar debe hacer un DELETE a la url de la solicitud indicada', () => {
    servicio.borrar('abc-123').subscribe();

    const peticion = httpControlador.expectOne(`${urlJava}/abc-123`);
    expect(peticion.request.method).toBe('DELETE');
    peticion.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('agregarSolicitante debe hacer un POST anidado con el solicitante en el cuerpo', () => {
    const nuevoSolicitante: Solicitante = {
      idSolicitante: 'S2',
      nombreCompleto: 'Otra Persona',
      rfc: 'RFC020202XYZ',
      curp: 'CURP020202MDFXYZ02',
      ingresoMensual: 20000,
      domicilio: 'Otra Ciudad'
    };

    servicio.agregarSolicitante('abc-123', nuevoSolicitante).subscribe();

    const peticion = httpControlador.expectOne(`${urlJava}/abc-123/solicitantes`);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(nuevoSolicitante);
    peticion.flush(nuevoSolicitante, { status: 201, statusText: 'Created' });
  });

  it('actualizarSolicitante debe hacer un PATCH anidado con la url del solicitante indicado', () => {
    const solicitanteActualizado = solicitudEjemplo.solicitantes[0];

    servicio.actualizarSolicitante('abc-123', 'S1', solicitanteActualizado).subscribe();

    const peticion = httpControlador.expectOne(`${urlJava}/abc-123/solicitantes/S1`);
    expect(peticion.request.method).toBe('PATCH');
    expect(peticion.request.body).toEqual(solicitanteActualizado);
    peticion.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('borrarSolicitante debe hacer un DELETE anidado a la url del solicitante indicado', () => {
    servicio.borrarSolicitante('abc-123', 'S1').subscribe();

    const peticion = httpControlador.expectOne(`${urlJava}/abc-123/solicitantes/S1`);
    expect(peticion.request.method).toBe('DELETE');
    peticion.flush(null, { status: 204, statusText: 'No Content' });
  });
});
