import React, { useEffect } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { WebView } from 'react-native-webview';
import { useTheme } from '../../theme';
import { useEvents } from '../../hooks/useEvents';

export default function MapScreen() {
  const { colors, isDark } = useTheme();
  const router = useRouter();
  const { events } = useEvents();

  // Listen to message from Leaflet map on Web
  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const handleMessage = (event: MessageEvent) => {
        if (event.data?.type === 'OPEN_EVENT' && event.data?.id) {
          router.push({ pathname: '/event/[id]', params: { id: event.data.id } });
        }
      };
      window.addEventListener('message', handleMessage);
      return () => window.removeEventListener('message', handleMessage);
    }
  }, [router]);

  const tileUrl = isDark
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

  const defaultLat = events.length > 0 && events[0]?.location?.lat ? events[0].location.lat : 24.8607;
  const defaultLng = events.length > 0 && events[0]?.location?.lng ? events[0].location.lng : 67.0011;

  const mapHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    html, body, #map { width: 100%; height: 100vh; overflow: hidden; background-color: ${isDark ? '#0f172a' : '#f8fafc'}; }
    .custom-marker {
      background: #FF5A36;
      border: 2.5px solid #ffffff;
      border-radius: 50%;
      width: 32px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(255, 90, 54, 0.5);
      cursor: pointer;
      transition: transform 0.2s ease;
    }
    .custom-marker:hover {
      transform: scale(1.2);
    }
    .marker-icon {
      font-size: 16px;
    }
    .leaflet-popup-content-wrapper {
      background: ${isDark ? '#1e293b' : '#ffffff'};
      color: ${isDark ? '#f8fafc' : '#0f172a'};
      border-radius: 12px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.3);
      padding: 0px;
      overflow: hidden;
      border: 1px solid ${isDark ? '#334155' : '#e2e8f0'};
    }
    .leaflet-popup-tip {
      background: ${isDark ? '#1e293b' : '#ffffff'};
    }
    .popup-container {
      padding: 12px 14px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      min-width: 180px;
    }
    .popup-category {
      font-size: 10px;
      font-weight: 800;
      color: #FF5A36;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .popup-title {
      font-size: 14px;
      font-weight: 700;
      margin-top: 2px;
      line-height: 1.3;
    }
    .popup-venue {
      font-size: 11px;
      color: ${isDark ? '#94a3b8' : '#64748b'};
      margin-top: 4px;
    }
    .popup-btn {
      display: block;
      margin-top: 10px;
      padding: 7px 12px;
      background: #FF5A36;
      color: #ffffff;
      text-align: center;
      font-size: 12px;
      font-weight: 700;
      border-radius: 8px;
      text-decoration: none;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    const map = L.map('map', { zoomControl: false }).setView([${defaultLat}, ${defaultLng}], 11);
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    L.tileLayer('${tileUrl}', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19
    }).addTo(map);

    const eventsList = ${JSON.stringify(
      events.map((e) => ({
        id: e.id,
        title: e.title,
        category: e.category,
        venue: e.location?.venueName || e.location?.city || 'Location',
        lat: e.location?.lat,
        lng: e.location?.lng,
      }))
    )};

    function notifyOpen(id) {
      var msg = JSON.stringify({ type: 'OPEN_EVENT', id: id });
      if (window.parent) {
        window.parent.postMessage({ type: 'OPEN_EVENT', id: id }, '*');
      }
      if (window.ReactNativeWebView) {
        window.ReactNativeWebView.postMessage(msg);
      }
    }

    eventsList.forEach(e => {
      if (e.lat && e.lng) {
        const marker = L.marker([e.lat, e.lng], {
          icon: L.divIcon({
            className: 'custom-marker',
            html: '<span class="marker-icon">📍</span>',
            iconSize: [32, 32],
            iconAnchor: [16, 32]
          })
        }).addTo(map);

        marker.bindPopup(\`
          <div class="popup-container">
            <div class="popup-category">\${e.category}</div>
            <div class="popup-title">\${e.title}</div>
            <div class="popup-venue">📍 \${e.venue}</div>
            <a class="popup-btn" onclick="notifyOpen('\${e.id}')" href="#">View Details</a>
          </div>
        \`);
      }
    });
  </script>
</body>
</html>`;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {Platform.OS === 'web' ? (
        // Web: Full screen OpenStreetMap using Leaflet iframe
        <iframe
          title="Interactive Events Map"
          srcDoc={mapHtml}
          style={{
            width: '100%',
            height: '100%',
            minHeight: '100vh' as any,
            borderWidth: 0,
            margin: 0,
            padding: 0,
          } as any}
        />
      ) : (
        // Native (iOS / Android): Full screen OpenStreetMap using react-native-webview
        <WebView
          originWhitelist={['*']}
          source={{ html: mapHtml }}
          style={{ flex: 1, width: '100%', height: '100%' }}
          onMessage={(event) => {
            try {
              const data = JSON.parse(event.nativeEvent.data);
              if (data?.type === 'OPEN_EVENT' && data?.id) {
                router.push({ pathname: '/event/[id]', params: { id: data.id } });
              }
            } catch {
              // ignore
            }
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
