import { Routes } from '@angular/router';
import { MapaComponent } from './mapa/mapa.component';
import { VerComponent } from './reportes/ver/ver.component';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', component: MapaComponent, canActivate: [authGuard] },
  { path: 'ver-reportes', component: VerComponent, canActivate: [authGuard] },
  { path: '**', redirectTo: '' }
];
