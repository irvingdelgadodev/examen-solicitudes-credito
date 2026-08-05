import { TestBed } from '@angular/core/testing';
import { BackendSeleccionadoService } from './backend-seleccionado.service';

describe('BackendSeleccionadoService', () => {
  let servicio: BackendSeleccionadoService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [BackendSeleccionadoService] });
    servicio = TestBed.inject(BackendSeleccionadoService);
  });

  it('debe iniciar con Java seleccionado por defecto', () => {
    expect(servicio.backendSeleccionado()).toBe('JAVA');
    expect(servicio.urlBase()).toBe('http://localhost:8080/api');
  });

  it('debe cambiar la url base al seleccionar .NET', () => {
    servicio.seleccionar('DOTNET');

    expect(servicio.backendSeleccionado()).toBe('DOTNET');
    expect(servicio.urlBase()).toBe('http://localhost:5000/api');
  });

  it('debe volver a Java si se selecciona de nuevo', () => {
    servicio.seleccionar('DOTNET');
    servicio.seleccionar('JAVA');

    expect(servicio.urlBase()).toBe('http://localhost:8080/api');
  });
});
