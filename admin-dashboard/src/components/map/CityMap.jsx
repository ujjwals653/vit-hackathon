import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { MUMBAI_ZONES, getRiskColor, getIncidentIcon } from '../../lib/geoUtils';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

export default function CityMap({
  incidents = [],
  pickMode = false,
  onPickLocation,
  pickHighlight = null,
}) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const pickMarkerRef = useRef(null);
  const onPickRef = useRef(onPickLocation);
  onPickRef.current = onPickLocation;

  useEffect(() => {
    if (mapInstanceRef.current) return;

    mapInstanceRef.current = L.map(mapRef.current, {
      center: [19.076, 72.8777],
      zoom: 12,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      maxZoom: 19,
    }).addTo(mapInstanceRef.current);

    MUMBAI_ZONES.forEach((zone) => {
      const color = getRiskColor(zone.risk);
      L.circle([zone.lat, zone.lng], {
        color,
        fillColor: color,
        fillOpacity: 0.15,
        weight: 2,
        radius: 1500,
      })
        .addTo(mapInstanceRef.current)
        .bindPopup(
          `<div style="font-family:sans-serif;padding:4px">
            <b style="font-size:14px">${zone.name}</b><br/>
            <span style="color:${color};font-weight:bold;text-transform:uppercase;font-size:11px">${zone.risk} risk</span><br/>
            <span style="font-size:12px;color:#666">${zone.incidents} active incidents</span>
          </div>`
        );
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    function onMapClick(e) {
      if (!pickMode) return;
      onPickRef.current?.(e.latlng.lat, e.latlng.lng);
    }

    map.on('click', onMapClick);
    return () => {
      map.off('click', onMapClick);
    };
  }, [pickMode]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    const el = map.getContainer();
    el.style.cursor = pickMode ? 'crosshair' : '';
  }, [pickMode]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (pickMarkerRef.current) {
      pickMarkerRef.current.remove();
      pickMarkerRef.current = null;
    }

    if (pickHighlight?.lat != null && pickHighlight?.lng != null) {
      const m = L.marker([pickHighlight.lat, pickHighlight.lng], {
        icon: L.divIcon({
          className: '',
          html: '<div style="font-size:26px;line-height:1;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.25))">📍</div>',
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        }),
      }).addTo(map);
      pickMarkerRef.current = m;
    }
  }, [pickHighlight?.lat, pickHighlight?.lng]);

  useEffect(() => {
    if (!mapInstanceRef.current) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (!showIncidents) return;

    const filteredIncidents = incidents.filter((incident) => {
      // Filter by search query
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesDescription = incident.description?.toLowerCase().includes(query);
        const matchesType = incident.type?.toLowerCase().includes(query);
        if (!matchesDescription && !matchesType) return false;
      }

      // Filter by selected types
      if (selectedTypes.length > 0 && !selectedTypes.includes(incident.type)) {
        return false;
      }

      // Filter by selected risks - need to find the zone risk for this incident
      if (selectedRisks.length > 0) {
        const lat = incident.latitude ?? incident.lat ?? incident.location?.coordinates?.[1];
        const lng = incident.longitude ?? incident.lng ?? incident.location?.coordinates?.[0];
        if (lat != null && lng != null) {
          const zone = zones.find(z => {
            const distance = Math.sqrt((z.lat - lat) ** 2 + (z.lng - lng) ** 2);
            return distance < 0.02; // Approximate radius in degrees
          });
          if (zone && !selectedRisks.includes(zone.risk)) {
            return false;
          }
        }
      }

      return true;
    });

    filteredIncidents.forEach((incident) => {
      const lat = incident.latitude ?? incident.lat ?? incident.location?.coordinates?.[1];
      const lng = incident.longitude ?? incident.lng ?? incident.location?.coordinates?.[0];
      if (lat == null || lng == null) return;

      const icon = L.divIcon({
        className: '',
        html: `<div style="font-size:22px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3))">${getIncidentIcon(incident.type)}</div>`,
        iconSize: [32, 32],
        iconAnchor: [16, 16],
      });

      const marker = L.marker([lat, lng], { icon })
        .addTo(mapInstanceRef.current)
        .bindPopup(
          `<div style="font-family:sans-serif;padding:4px">
            <b style="font-size:13px;text-transform:capitalize">${incident.type?.replace('_', ' ')}</b><br/>
            <span style="font-size:11px;color:#555">${incident.description}</span><br/>
            <span style="font-size:11px;color:#999;margin-top:2px;display:block">${new Date(incident.created_at).toLocaleTimeString()}</span>
          </div>`
        );

      markersRef.current.push(marker);
    });
  }, [incidents]);

  return (
    <div className="h-full w-full overflow-hidden rounded-2xl border border-surface-200 shadow-sm">
      <div ref={mapRef} className="h-full w-full" />
    </div>
  );
}
