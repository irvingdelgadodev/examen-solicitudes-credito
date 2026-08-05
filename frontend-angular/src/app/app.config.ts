import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

/**
 * Configuracion raiz de la aplicacion (standalone, sin NgModules).
 *
 * - `provideHttpClient()`: habilita HttpClient para SolicitudService.
 * - `provideAnimationsAsync()`: animaciones de Angular Material
 *   (dialogos, selects, etc.) cargadas de forma perezosa.
 */
export const appConfig: ApplicationConfig = {
  providers: [provideBrowserGlobalErrorListeners(), provideHttpClient(), provideAnimationsAsync()]
};
