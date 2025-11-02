import { Routes } from '@angular/router';
import { authGuard } from './auth.guard';
import { MapaComponent } from './mapa/mapa.component';

export const routes: Routes = [
  { path: '', canActivate: [authGuard], component: MapaComponent },
  { path: '**', redirectTo: '' }
];
