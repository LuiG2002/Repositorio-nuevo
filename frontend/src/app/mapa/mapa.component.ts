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
  private marker: L.Marker | null = null;

  coordenadas = '';
  coordenadasGuardadas: { lat: number; lng: number }[] = [];

  constructor(public auth: AuthService, private zone: NgZone) {}

  ngAfterViewInit(): void {
    // 1) Cargar coords previas (si existen)
    const guardadas = localStorage.getItem('coordenadas');
    if (guardadas) this.coordenadasGuardadas = JSON.parse(guardadas);

    // 2) Inicializar mapa siempre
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

    // 3) Si había una última coordenada, restaurar marcador y texto
    if (this.coordenadasGuardadas.length > 0) {
      const ultima = this.coordenadasGuardadas[this.coordenadasGuardadas.length - 1];
      this.marker = L.marker([ultima.lat, ultima.lng]).addTo(this.map);
      this.coordenadas = `Lat: ${ultima.lat.toFixed(6)}, Lng: ${ultima.lng.toFixed(6)}`;
      this.map.setView([ultima.lat, ultima.lng], 15);
    }

    // 4) Click en mapa -> actualizar UI + almacenamiento
    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.zone.run(() => {
        const { lat, lng } = e.latlng;

        if (this.marker) this.map.removeLayer(this.marker);
        this.marker = L.marker([lat, lng]).addTo(this.map);

        this.coordenadas = `Lat: ${lat.toFixed(6)}, Lng: ${lng.toFixed(6)}`;
        this.coordenadasGuardadas = [{ lat, lng }];
        localStorage.setItem('coordenadas', JSON.stringify(this.coordenadasGuardadas));
      });
    });

    // 5) Asegurar render correcto
    requestAnimationFrame(() => this.map.invalidateSize());
    window.addEventListener('resize', () => this.map?.invalidateSize());
  }

  centrarEnMiUbicacion(): void {
    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition((pos) => {
      // Ejecutar dentro de Angular para refrescar template
      this.zone.run(() => {
        const { latitude: lat, longitude: lng } = pos.coords;

        this.map.setView([lat, lng], 15);

        if (this.marker) this.map.removeLayer(this.marker);
        this.marker = L.marker([lat, lng]).addTo(this.map);

        this.coordenadas = `Lat: ${lat.toFixed(6)}, Lng: ${lng.toFixed(6)}`;
        this.coordenadasGuardadas = [{ lat, lng }];
        localStorage.setItem('coordenadas', JSON.stringify(this.coordenadasGuardadas));
      });
    });
  }

  logout() {
    this.auth.logout({ logoutParams: { returnTo: window.location.origin } });
  }
}
