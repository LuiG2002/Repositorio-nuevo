import { bootstrapApplication } from '@angular/platform-browser';
import { MapaComponent } from './app/mapa/mapa.component';
import { importProvidersFrom } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { AuthModule } from '@auth0/auth0-angular';
import { environment } from './environments/environment';

bootstrapApplication(MapaComponent, {
  providers: [
    importProvidersFrom(
      HttpClientModule,
      AuthModule.forRoot({
        domain: environment.NG_APP_AUTH0_DOMAIN,
        clientId: environment.NG_APP_AUTH0_CLIENT_ID,
        authorizationParams: {
          audience: environment.NG_APP_AUTH0_AUDIENCE,
          redirect_uri: window.location.origin
        }
      })
    )
  ]
}).catch(err => console.error(err));
