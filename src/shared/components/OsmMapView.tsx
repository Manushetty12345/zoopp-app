import React, { useMemo } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';

export type MapStop = {
  id: string;
  code: string; // e.g. "A1", "A2", "DEP", "DEST"
  title: string;
  lat: number;
  lng: number;
  type?: 'origin' | 'stop' | 'destination';
};

export type OsmMapViewProps = {
  truckLat?: number | null;
  truckLng?: number | null;
  truckHeadingDeg?: number | null;
  truckLabel?: string;
  temperature?: number | null;
  origin?: { lat: number; lng: number; title: string };
  destination?: { lat: number; lng: number; title: string };
  stops?: MapStop[];
  routeCoordinates?: [number, number][]; // [lat, lng] array
  height?: number;
};

export default function OsmMapView({
  truckLat,
  truckLng,
  truckHeadingDeg = 0,
  truckLabel = 'Zoopp Reefer',
  temperature = null,
  origin = { lat: 19.2812, lng: 73.0483, title: 'Origin' },
  destination = { lat: 12.8452, lng: 77.6602, title: 'Destination' },
  stops = [],
  routeCoordinates,
  height = 380,
}: OsmMapViewProps) {
  const effectiveTruckLat = truckLat ?? origin.lat;
  const effectiveTruckLng = truckLng ?? origin.lng;

  // Build route polyline dynamically from origin -> stops -> destination
  const coords: [number, number][] = useMemo(() => {
    if (routeCoordinates && routeCoordinates.length >= 2) return routeCoordinates;
    const pts: [number, number][] = [[origin.lat, origin.lng]];
    for (const s of stops) {
      if (Number.isFinite(s.lat) && Number.isFinite(s.lng)) {
        pts.push([s.lat, s.lng]);
      }
    }
    pts.push([destination.lat, destination.lng]);
    return pts;
  }, [routeCoordinates, origin, destination, stops]);

  const htmlContent = useMemo(() => {
    const stopsJson = JSON.stringify(stops);
    const coordsJson = JSON.stringify(coords);

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #F8FAFC; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .truck-marker {
      background: #6F03A6;
      border: 3px solid #FFD400;
      color: #FFFFFF;
      font-weight: 800;
      font-size: 11px;
      padding: 6px 10px;
      border-radius: 20px;
      white-space: nowrap;
      box-shadow: 0 4px 14px rgba(111,3,166,0.5);
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .stop-marker {
      background: #FFFFFF;
      border: 2px solid #6F03A6;
      color: #6F03A6;
      font-weight: 800;
      font-size: 11px;
      width: 26px;
      height: 26px;
      border-radius: 13px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 6px rgba(0,0,0,0.18);
    }
    .origin-marker {
      background: #059669;
      border: 2px solid #FFFFFF;
      color: #FFFFFF;
      font-weight: 800;
      font-size: 11px;
      padding: 4px 8px;
      border-radius: 12px;
      box-shadow: 0 2px 6px rgba(5,150,105,0.4);
    }
    .dest-marker {
      background: #DC2626;
      border: 2px solid #FFFFFF;
      color: #FFFFFF;
      font-weight: 800;
      font-size: 11px;
      padding: 4px 8px;
      border-radius: 12px;
      box-shadow: 0 2px 6px rgba(220,38,38,0.4);
    }
    .pulse-ring {
      position: absolute;
      width: 44px;
      height: 44px;
      border-radius: 22px;
      border: 3px solid #FFD400;
      animation: pulse 1.8s infinite;
      top: -8px;
      left: -8px;
      pointer-events: none;
    }
    @keyframes pulse {
      0% { transform: scale(0.6); opacity: 1; }
      100% { transform: scale(1.6); opacity: 0; }
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', {
      zoomControl: true,
      attributionControl: false
    });

    // Free OpenStreetMap Tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(map);

    var routeCoords = ${coordsJson};

    // Draw initial route (halo + RedBus-style crisp blue line)
    var haloLine = L.polyline(routeCoords, {
      color: '#93C5FD',
      weight: 9,
      opacity: 0.45,
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(map);

    var polyline = L.polyline(routeCoords, {
      color: '#2563EB',
      weight: 5,
      opacity: 0.95,
      lineCap: 'round',
      lineJoin: 'round'
    }).addTo(map);

    var arrowLayer = L.layerGroup().addTo(map);
    function drawDirectionArrows(pts) {
      arrowLayer.clearLayers();
      if (!pts || pts.length < 2) return;
      var step = Math.max(1, Math.floor(pts.length / 8));
      for (var i = step; i < pts.length - 1; i += step) {
        var p1 = pts[i - 1];
        var p2 = pts[i];
        var angle = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * 180 / Math.PI;
        var arrowIcon = L.divIcon({
          className: '',
          html: '<div style="transform:rotate(' + (90 - angle) + 'deg);color:#1E3A8A;font-size:12px;font-weight:900;text-shadow:0 0 3px #fff;">▲</div>',
          iconSize: [14, 14],
          iconAnchor: [7, 7]
        });
        L.marker(p2, { icon: arrowIcon, interactive: false }).addTo(arrowLayer);
      }
    }

    // Fetch real road-following route from OSRM (RedBus/Porter style)
    if (routeCoords.length >= 2) {
      var osrmWaypoints = routeCoords.map(function(c) { return c[1] + ',' + c[0]; }).join(';');
      fetch('https://router.project-osrm.org/route/v1/driving/' + osrmWaypoints + '?overview=full&geometries=geojson')
        .then(function(r) { return r.json(); })
        .then(function(data) {
          if (data && data.routes && data.routes[0] && data.routes[0].geometry && data.routes[0].geometry.coordinates) {
            var roadPts = data.routes[0].geometry.coordinates.map(function(pt) { return [pt[1], pt[0]]; });
            haloLine.setLatLngs(roadPts);
            polyline.setLatLngs(roadPts);
            drawDirectionArrows(roadPts);
            map.fitBounds(polyline.getBounds(), { padding: [45, 45] });
          }
        })
        .catch(function() {
          drawDirectionArrows(routeCoords);
        });
    }

    // Origin Marker
    var originTitle = ${JSON.stringify((origin.title || 'Origin').slice(0, 18))};
    var originIcon = L.divIcon({
      className: '',
      html: '<div class="origin-marker">📍 ' + originTitle + '</div>',
      iconSize: [130, 30],
      iconAnchor: [65, 15]
    });
    L.marker([${origin.lat}, ${origin.lng}], { icon: originIcon, zIndexOffset: 100 }).addTo(map);

    // Destination Marker
    var destTitle = ${JSON.stringify((destination.title || 'Destination').slice(0, 18))};
    var destIcon = L.divIcon({
      className: '',
      html: '<div class="dest-marker">🏁 ' + destTitle + '</div>',
      iconSize: [130, 30],
      iconAnchor: [65, 15]
    });
    L.marker([${destination.lat}, ${destination.lng}], { icon: destIcon, zIndexOffset: 100 }).addTo(map);

    // RedBus style Waypoint Stops (A1, A2, etc.)
    var stops = ${stopsJson};
    stops.forEach(function(s) {
      var icon = L.divIcon({
        className: '',
        html: '<div class="stop-marker">' + s.code + '</div>',
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });
      L.marker([s.lat, s.lng], { icon: icon, zIndexOffset: 200 }).bindPopup('<b>' + s.code + '</b>: ' + s.title).addTo(map);
    });

    // Live Moving Porter-Style Top-Down Truck Vehicle Marker (always on top with zIndexOffset: 2000)
    var tempText = ${temperature != null && Number.isFinite(temperature) ? `' · ' + (${temperature}).toFixed(1) + '°C'` : "''"};
    var truckLabelText = ${JSON.stringify((truckLabel || 'Reefer').slice(0, 14))};
    var headingDeg = ${Number(truckHeadingDeg || 0)};
    var topDownTruckSvg =
      '<svg width="42" height="42" style="display:block;filter:drop-shadow(0 4px 8px rgba(15,23,42,0.45));transform:rotate(' + headingDeg + 'deg);" viewBox="0 0 64 64" fill="none">' +
        '<rect x="16" y="4" width="32" height="36" rx="6" fill="#FFFFFF" stroke="#6F03A6" stroke-width="3"/>' +
        '<rect x="20" y="9" width="24" height="24" rx="3" fill="#E0F2FE"/>' +
        '<path d="M32 14v14M25 21h14M27 16l10 10M37 16L27 26" stroke="#0284C7" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M18 40h28v13a7 7 0 0 1-7 7H25a7 7 0 0 1-7-7V40z" fill="#6F03A6" stroke="#FFD400" stroke-width="2.5"/>' +
        '<path d="M22 45h20l-2 7H24l-2-7z" fill="#1E293B"/>' +
        '<rect x="21" y="56" width="6" height="3" rx="1.5" fill="#FFD400"/>' +
        '<rect x="37" y="56" width="6" height="3" rx="1.5" fill="#FFD400"/>' +
        '<rect x="12" y="12" width="4" height="10" rx="2" fill="#0F172A"/>' +
        '<rect x="48" y="12" width="4" height="10" rx="2" fill="#0F172A"/>' +
        '<rect x="12" y="44" width="4" height="10" rx="2" fill="#0F172A"/>' +
        '<rect x="48" y="44" width="4" height="10" rx="2" fill="#0F172A"/>' +
      '</svg>';
    var truckIcon = L.divIcon({
      className: '',
      html:
        '<div style="position:relative;display:flex;flex-direction:column;align-items:center;">' +
          '<div style="position:relative;width:48px;height:48px;display:flex;align-items:center;justify-content:center;">' +
            '<div class="pulse-ring" style="left:2px;top:2px;"></div>' +
            topDownTruckSvg +
          '</div>' +
          '<div style="margin-top:2px;background:#0F172A;color:#FFFFFF;border:1.5px solid #FFD400;border-radius:10px;padding:2px 7px;font-size:10px;font-weight:800;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.35);">' +
            truckLabelText + tempText +
          '</div>' +
        '</div>',
      iconSize: [140, 72],
      iconAnchor: [70, 24]
    });
    var truckMarker = L.marker([${effectiveTruckLat}, ${effectiveTruckLng}], { icon: truckIcon, zIndexOffset: 2000 }).addTo(map);

    // Auto-fit bounds
    map.fitBounds(polyline.getBounds(), { padding: [45, 45] });
  </script>
</body>
</html>
    `;
  }, [coords, origin, destination, stops, effectiveTruckLat, effectiveTruckLng, truckHeadingDeg, truckLabel, temperature]);

  return (
    <View style={[styles.container, { height }]}>
      <WebView
        originWhitelist={['*']}
        source={{ html: htmlContent }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        nestedScrollEnabled
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator size="small" color="#6F03A6" />
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  webview: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
