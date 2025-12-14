import { Component, Input, SimpleChanges } from '@angular/core';
import * as L from 'leaflet';

@Component({
  selector: 'app-map-view',
  standalone: true,
  imports: [],
  templateUrl: './map-view.component.html',
  styleUrl: './map-view.component.css',
})
export class MapViewComponent {
  @Input() id_map: string = 'shared-map"';
  @Input() addresses: any[] = [];
  private map?: L.Map;
  private markersGroup = L.featureGroup(); // Grupo único para todos os marcadores

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['addresses']) {
      this.updateMarkers();
    }
  }

  private initMap(): void {
    this.map = L.map(this.id_map, {
      zoom: 13,
      center: [-19.9173, -43.9346], // Coordenadas padrão (Belo Horizonte)
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
    }).addTo(this.map);

    // Adiciona o grupo de marcadores ao mapa
    this.markersGroup.addTo(this.map);

    this.updateMarkers();
  }

  private updateMarkers(): void {
    if (!this.map) return;

    // Limpa marcadores anteriores
    this.markersGroup.clearLayers();

    if (!this.addresses?.length) {
      // Se não há endereços, define uma visualização padrão
      this.map.setView([-19.9173, -43.9346], 13);
      return;
    }

    let hasValidMarkers = false;

    this.addresses.forEach((addr) => {
      try {
        const geo = JSON.parse(addr.geo);
        if (this.isValidCoordinate(geo.lat, geo.lng)) {
          const marker = L.marker([geo.lat, geo.lng], {
            icon: L.icon({
              iconUrl:
                'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
              iconSize: [25, 41],
              iconAnchor: [12, 41],
            }),
          }).bindPopup(
            `<b>${addr.street ?? ''}, ${addr.number ?? ''}</b><br>${
              addr.city ?? ''
            }`
          );
          marker.addTo(this.markersGroup);
          hasValidMarkers = true;
        }
      } catch (error) {
        console.warn('Endereço sem coordenadas válidas:', addr, error);
      }
    });

    // Ajusta a visualização apenas se houver marcadores válidos
    if (hasValidMarkers) {
      // Adiciona um pequeno timeout para garantir que os marcadores foram renderizados
      setTimeout(() => {
        try {
          const bounds = this.markersGroup.getBounds();
          if (bounds.isValid()) {
            this.map?.fitBounds(bounds, {
              padding: [50, 50],
              maxZoom: 15, // Zoom máximo para evitar visualização muito próxima
            });
          } else {
            this.setDefaultView();
          }
        } catch (error) {
          console.error('Erro ao ajustar bounds:', error);
          this.setDefaultView();
        }
      }, 100);
    } else {
      this.setDefaultView();
    }
  }

  // Valida se as coordenadas são válidas
  private isValidCoordinate(lat: number, lng: number): boolean {
    return (
      lat != null &&
      lng != null &&
      !isNaN(lat) &&
      !isNaN(lng) &&
      lat >= -90 &&
      lat <= 90 &&
      lng >= -180 &&
      lng <= 180
    );
  }

  // Define visualização padrão
  private setDefaultView(): void {
    this.map?.setView([-19.9173, -43.9346], 13);
  }

  // Destruir mapa para evitar vazamento de memória
  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = undefined;
    }
  }
}
