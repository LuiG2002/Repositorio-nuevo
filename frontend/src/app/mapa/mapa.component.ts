import { Component, AfterViewInit, NgZone } from '@angular/core';
import * as L from 'leaflet';
import { AuthService } from '@auth0/auth0-angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mapa.component.html',
  styleUrls: ['./mapa.component.scss']
})
export class MapaComponent implements AfterViewInit {
  private map!: L.Map;
  private marker!: L.Marker;
  coordenadas: string = '';
  coordenadasGuardadas: { lat: number; lng: number }[] = [];

  constructor(public auth: AuthService, private zone: NgZone) {}

  ngAfterViewInit(): void {
  const guardadas = localStorage.getItem('coordenadas');
  if (guardadas) this.coordenadasGuardadas = JSON.parse(guardadas);

  // inicia el mapa sí o sí (el Auth0 solo lo usas para logout/UI)
  setTimeout(() => this.zone.runOutsideAngular(() => this.initMap()), 0);
}

private initMap(): void {
  const mapElement = document.getElementById('map');
  if (!mapElement) return;

  this.map = L.map(mapElement).setView([13.6929, -89.2182], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors'
  }).addTo(this.map);

  // ... (tus markers y clicks)

  // 👇 clave para que se vea tras pintar el layout
  requestAnimationFrame(() => this.map.invalidateSize());
  window.addEventListener('resize', () => this.map?.invalidateSize());
}

  centrarEnMiUbicacion(): void {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(pos => {
      const { latitude, longitude } = pos.coords;
      this.map.setView([latitude, longitude], 15);
      if (this.marker) this.map.removeLayer(this.marker);
      this.marker = L.marker([latitude, longitude]).addTo(this.map);
      this.coordenadas = `Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(6)}`;
    });
  }

  logout() {
    this.auth.logout({ logoutParams: { returnTo: window.location.origin } });
  }
}
