import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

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
  flyToPoint = null,
}) {
  const mapRef = useRef(null);
  const containerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);
  const pickMarkerRef = useRef(null);
  const onPickRef = useRef(onPickLocation);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedRisks, setSelectedRisks] = useState([]);
  const [showZones, setShowZones] = useState(true);
  const [showIncidents, setShowIncidents] = useState(true);
  const zonesLayerRef = useRef(null);
  const [zones, setZones] = useState([]);
  const [riskColors, setRiskColors] = useState({});
  const [incidentIcons, setIncidentIcons] = useState({});
  const [loading, setLoading] = useState(true);
  onPickRef.current = onPickLocation;

  // Fetch configuration data from backend
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const [zonesRes, colorsRes, iconsRes] = await Promise.all([
          fetch('http://localhost:8000/config/zones'),
          fetch('http://localhost:8000/config/risk-colors'),
          fetch('http://localhost:8000/config/incident-icons')
        ]);

        const zonesData = await zonesRes.json();
        const colorsData = await colorsRes.json();
        const iconsData = await iconsRes.json();

        setZones(zonesData);
        setRiskColors(colorsData);
        setIncidentIcons(iconsData);
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch configuration:', error);
        setLoading(false);
      }
    };

    fetchConfig();
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch((err) => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
      setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize();
        }
      }, 100);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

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

    // Add zones layer
    zonesLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current);
    updateZonesLayer();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const updateZonesLayer = () => {
    if (!zonesLayerRef.current || !mapInstanceRef.current || zones.length === 0) return;

    zonesLayerRef.current.clearLayers();

    if (showZones) {
      zones.forEach((zone) => {
        const color = riskColors[zone.risk] || '#666';
        L.circle([zone.lat, zone.lng], {
          color,
          fillColor: color,
          fillOpacity: 0.15,
          weight: 2,
          radius: 1500,
        })
          .addTo(zonesLayerRef.current)
          .bindPopup(
            `<div style="font-family:sans-serif;padding:4px">
              <b style="font-size:14px">${zone.name}</b><br/>
              <span style="color:${color};font-weight:bold;text-transform:uppercase;font-size:11px">${zone.risk} risk</span><br/>
              <span style="font-size:12px;color:#666">${zone.incidents} active incidents</span>
            </div>`
          );
      });
    }
  };

  useEffect(() => {
    updateZonesLayer();
  }, [showZones]);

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

  // Fly to a point when an alert is clicked in the AlertFeed
  useEffect(() => {
    if (!flyToPoint?.lat || !flyToPoint?.lng) return;
    const map = mapInstanceRef.current;
    if (!map) return;
    map.flyTo([flyToPoint.lat, flyToPoint.lng], flyToPoint.zoom ?? 14, {
      animate: true,
      duration: 1.2,
    });
  }, [flyToPoint?.lat, flyToPoint?.lng]);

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
        html: `<div style="font-size:22px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.3))">${incidentIcons[incident.type] || '⚠️'}</div>`,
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
  }, [incidents, searchQuery, selectedTypes, selectedRisks, showIncidents]);

  const incidentTypes = [...new Set(incidents.map(i => i.type).filter(Boolean))];
  const riskLevels = [...new Set(zones.map(z => z.risk).filter(Boolean))];

  const handleTypeToggle = (type) => {
    setSelectedTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    );
  };

  const handleRiskToggle = (risk) => {
    setSelectedRisks(prev =>
      prev.includes(risk) ? prev.filter(r => r !== risk) : [...prev, risk]
    );
  };

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden rounded-2xl border border-surface-200 shadow-sm bg-white">
      <div ref={mapRef} className="h-full w-full z-0" />
      <button
        onClick={toggleFullscreen}
        className="absolute top-3 right-3 z-[400] flex items-center justify-center p-2 bg-white rounded shadow-sm border border-black/10 hover:bg-gray-50 transition-colors text-gray-700"
        title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
      >
        {isFullscreen ? (
          <svg className="w-5 h-5 bg-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M5 16h3v3h2v-5H5v2zm3-8H5v2h5V5H8v3zm6 11h2v-3h3v-2h-5v5zm2-11V5h-2v5h5V8h-3z" />
          </svg>
        ) : (
          <svg className="w-5 h-5 bg-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7 14H5v5h5v-2H7v-3zm-2-4h2V7h3V5H5v5zm12 7h-3v2h5v-5h-2v3zM14 5v2h3v3h2V5h-5z" />
          </svg>
        )}
      </button>

      {isFullscreen && (
        <>
          {/* Search Bar */}
          <div className="absolute top-3 left-3 z-[400] bg-white rounded-lg shadow-lg border border-gray-200 p-3 min-w-[300px]">
            <div className="flex items-center space-x-2">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search incidents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 px-2 py-1 text-sm border-none outline-none"
              />
            </div>
          </div>

          {/* Filters Panel */}
          <div className="absolute top-3 left-[340px] z-[400] bg-white rounded-lg shadow-lg border border-gray-200 p-4 min-w-[250px]">
            <h3 className="text-sm font-semibold text-gray-800 mb-3">Filters</h3>

            {/* Layer Toggles */}
            <div className="space-y-2 mb-4">
              <label className="flex items-center space-x-2 text-sm">
                <input
                  type="checkbox"
                  checked={showIncidents}
                  onChange={(e) => setShowIncidents(e.target.checked)}
                  className="rounded"
                />
                <span>Show Incidents</span>
              </label>
              <label className="flex items-center space-x-2 text-sm">
                <input
                  type="checkbox"
                  checked={showZones}
                  onChange={(e) => setShowZones(e.target.checked)}
                  className="rounded"
                />
                <span>Show Risk Zones</span>
              </label>
            </div>

            {/* Incident Types */}
            {incidentTypes.length > 0 && (
              <div className="mb-4">
                <h4 className="text-xs font-medium text-gray-600 mb-2">Incident Types</h4>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {incidentTypes.map(type => (
                    <label key={type} className="flex items-center space-x-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedTypes.includes(type)}
                        onChange={() => handleTypeToggle(type)}
                        className="rounded"
                      />
                      <span className="capitalize">{type.replace('_', ' ')}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Risk Levels */}
            {riskLevels.length > 0 && (
              <div>
                <h4 className="text-xs font-medium text-gray-600 mb-2">Risk Levels</h4>
                <div className="space-y-1">
                  {riskLevels.map(risk => (
                    <label key={risk} className="flex items-center space-x-2 text-sm">
                      <input
                        type="checkbox"
                        checked={selectedRisks.includes(risk)}
                        onChange={() => handleRiskToggle(risk)}
                        className="rounded"
                      />
                      <span className="capitalize">{risk}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="absolute bottom-3 left-3 z-[400] bg-white rounded-lg shadow-lg border border-gray-200 p-3">
            <h4 className="text-sm font-semibold text-gray-800 mb-2">Risk Legend</h4>
            <div className="space-y-1">
              {riskLevels.map(risk => (
                <div key={risk} className="flex items-center space-x-2 text-sm">
                  <div
                    className="w-4 h-4 rounded-full border-2"
                    style={{ backgroundColor: riskColors[risk] || '#666', borderColor: riskColors[risk] || '#666' }}
                  ></div>
                  <span className="capitalize">{risk}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="absolute bottom-3 right-3 z-[400] bg-white rounded-lg shadow-lg border border-gray-200 p-3">
            <h4 className="text-sm font-semibold text-gray-800 mb-2">Quick Actions</h4>
            <div className="space-y-2">
              <button className="w-full text-left px-3 py-2 text-sm bg-blue-50 hover:bg-blue-100 rounded transition-colors">
                Report New Incident
              </button>
              <button className="w-full text-left px-3 py-2 text-sm bg-green-50 hover:bg-green-100 rounded transition-colors">
                View Alerts
              </button>
              <button className="w-full text-left px-3 py-2 text-sm bg-orange-50 hover:bg-orange-100 rounded transition-colors">
                Emergency Contacts
              </button>
            </div>
          </div>

          {/* Incident Count */}
          <div className="absolute top-3 right-16 z-[400] bg-white rounded-lg shadow-lg border border-gray-200 px-3 py-2">
            <div className="text-sm text-gray-600">
              <span className="font-semibold text-gray-800">{markersRef.current.length}</span> incidents shown
            </div>
          </div>
        </>
      )}
    </div>
  );
}
