import React, { useRef, useEffect, useMemo } from 'react';
import { View, StyleSheet } from 'react-native';
import WebView from 'react-native-webview';

interface OsmPickerMapProps {
  centerLat: number;
  centerLng: number;
  zoom?: number;
  onRegionChange: (lat: number, lng: number) => void;
}

export default function OsmPickerMap({
  centerLat,
  centerLng,
  zoom = 17,
  onRegionChange,
}: OsmPickerMapProps) {
  const webRef = useRef<any>(null);
  const initialLatRef = useRef(centerLat);
  const initialLngRef = useRef(centerLng);
  const initialZoomRef = useRef(zoom);
  const isInternalMove = useRef(false);

  const html = useMemo(() => {
    const lat = initialLatRef.current;
    const lng = initialLngRef.current;
    const z = initialZoomRef.current;
    return `<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; background: #eef2f6; }
    .leaflet-control-attribution { display: none !important; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', {
      center: [${lat}, ${lng}],
      zoom: ${z},
      zoomControl: false
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(map);

    window.ReactNativeWebView && window.ReactNativeWebView.postMessage(
      JSON.stringify({ type: 'mapReady' })
    );

    var moveTimer = null;
    var suppressNextMove = false;
    map.on('moveend', function() {
      if (suppressNextMove) {
        suppressNextMove = false;
        return;
      }
      if (moveTimer) clearTimeout(moveTimer);
      moveTimer = setTimeout(function() {
        var c = map.getCenter();
        window.ReactNativeWebView && window.ReactNativeWebView.postMessage(
          JSON.stringify({ type: 'regionChange', lat: c.lat, lng: c.lng })
        );
      }, 220);
    });

    map.on('click', function(e) {
      map.panTo(e.latlng, { animate: true });
    });

    window.setMapCamera = function(lat, lng, z) {
      suppressNextMove = true;
      if (typeof z === 'number') {
        map.setView([lat, lng], z, { animate: false });
      } else {
        map.panTo([lat, lng], { animate: false });
      }
    };

    window.setMapZoom = function(z) {
      map.setZoom(z, { animate: true });
    };
  </script>
</body>
</html>`;
  }, []);

  useEffect(() => {
    if (isInternalMove.current) {
      isInternalMove.current = false;
      return;
    }
    webRef.current?.injectJavaScript(
      `window.setMapCamera && window.setMapCamera(${centerLat}, ${centerLng}, ${zoom}); true;`,
    );
  }, [centerLat, centerLng, zoom]);

  return (
    <View style={styles.wrap}>
      <WebView
        ref={webRef}
        source={{ html }}
        style={styles.map}
        originWhitelist={['*']}
        javaScriptEnabled
        domStorageEnabled
        onMessage={(event: any) => {
          try {
            const msg = JSON.parse(event.nativeEvent.data);
            if (msg?.type === 'mapReady') {
              webRef.current?.injectJavaScript(
                `window.setMapCamera && window.setMapCamera(${centerLat}, ${centerLng}, ${zoom}); true;`,
              );
              return;
            }
            if (msg?.type === 'regionChange' && typeof msg.lat === 'number' && typeof msg.lng === 'number') {
              isInternalMove.current = true;
              onRegionChange(msg.lat, msg.lng);
            }
          } catch {}
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  map: { flex: 1, backgroundColor: '#EEF2F6' },
});
