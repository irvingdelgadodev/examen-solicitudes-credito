import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { App } from './app';
import { BackendSeleccionadoService } from './core/services/backend-seleccionado.service';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideNoopAnimations()]
    }).compileComponents();
  });

  it('debe crearse correctamente', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('debe mostrar el titulo y el conmutador de backend en la barra superior', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compilado = fixture.nativeElement as HTMLElement;
    expect(compilado.querySelector('.titulo-toolbar')?.textContent).toContain('Gestionar Solicitudes de Credito');
    expect(compilado.querySelector('.selector-backend')).toBeTruthy();
  });

  it('debe iniciar con Java seleccionado como backend por defecto', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();
    expect(app.backendSeleccionado.backendSeleccionado()).toBe('JAVA');
  });

  it('debe cambiar de backend al invocar cambiarBackend', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    fixture.detectChanges();

    app.cambiarBackend('DOTNET');

    expect(TestBed.inject(BackendSeleccionadoService).urlBase()).toBe('http://localhost:5000/api');
  });
});
