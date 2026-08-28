import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  ViewStyle,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../theme';
import { AppText } from '../ui/AppText';

export interface MapLocationPickerProps {
  initialLat?: number;
  initialLng?: number;
  onLocationSelect: (lat: number, lng: number) => void;
  style?: ViewStyle;
}

export const MapLocationPicker: React.FC<MapLocationPickerProps> = ({
  initialLat = 24.8607, // Karachi default
  initialLng = 67.0011,
  onLocationSelect,
  style,
}) => {
  const { colors, radius, spacing } = useTheme();
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentLat, setCurrentLat] = useState(initialLat);
  const [currentLng, setCurrentLng] = useState(initialLng);

  const handleSelect = React.useCallback(
    (lat: number, lng: number) => {
      setCurrentLat(lat);
      setCurrentLng(lng);
      onLocationSelect(lat, lng);
    },
    [onLocationSelect]
  );

  // Listen for postMessage from Leaflet map iframe on Web
  React.useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      const handleMessage = (event: MessageEvent) => {
        try {
          const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
          if (data && data.type === 'LOCATION_SELECTED' && data.lat && data.lng) {
            handleSelect(data.lat, data.lng);
          }
        } catch {
          // ignore non-JSON messages
        }
      };

      window.addEventListener('message', handleMessage);
      return () => window.removeEventListener('message', handleMessage);
    }
  }, [handleSelect]);

  const getMapHtml = (lat: number, lng: number) => `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          html, body, #map {
            height: 100%;
            width: 100%;
            overflow: hidden;
            background: #111827;
          }
          .leaflet-container {
            font-family: system-ui, -apple-system, sans-serif;
          }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          var map = L.map('map').setView([${lat}, ${lng}], 13);
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap'
          }).addTo(map);

          var marker = L.marker([${lat}, ${lng}], { draggable: true }).addTo(map);

          function notifyLocation(l1, l2) {
            var msg = JSON.stringify({ type: 'LOCATION_SELECTED', lat: l1, lng: l2 });
            if (window.parent) {
              window.parent.postMessage(msg, '*');
            }
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage(msg);
            }
          }

          marker.on('dragend', function(e) {
            var coord = e.target.getLatLng();
            notifyLocation(coord.lat, coord.lng);
          });

          map.on('click', function(e) {
            var l1 = e.latlng.lat;
            var l2 = e.latlng.lng;
            marker.setLatLng([l1, l2]);
            notifyLocation(l1, l2);
          });
        </script>
      </body>
    </html>
  `;

  const mapHtml = getMapHtml(currentLat, currentLng);

  return (
    <View style={[{ marginBottom: spacing.md }, style]}>
      {/* Clean Header Bar */}
      <View style={styles.headerBar}>
        <AppText variant="sm" weight="bold" color="primary">
          Pin Location
        </AppText>
        <TouchableOpacity
          activeOpacity={0.7}
          onPress={() => setIsExpanded(true)}
          style={[styles.expandBtn, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
        >
          <Ionicons name="expand-outline" size={16} color={colors.accent} />
          <AppText variant="xs" weight="bold" color="accent" style={{ marginLeft: 4 }}>
            Expand Map
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Inline Preview Map */}
      <View
        style={[
          styles.mapContainer,
          {
            borderColor: colors.border,
            borderRadius: radius.lg,
            backgroundColor: colors.surfaceElevated,
          },
        ]}
      >
        {Platform.OS === 'web' ? (
          <iframe
            title="Location Picker Map"
            srcDoc={mapHtml}
            style={styles.iframe}
            frameBorder="0"
          />
        ) : (
          <WebView
            originWhitelist={['*']}
            source={{ html: mapHtml }}
            style={{ flex: 1, width: '100%', height: '100%' }}
            onMessage={(event) => {
              try {
                const data = JSON.parse(event.nativeEvent.data);
                if (data && data.type === 'LOCATION_SELECTED' && data.lat && data.lng) {
                  handleSelect(data.lat, data.lng);
                }
              } catch {
                // ignore
              }
            }}
          />
        )}
      </View>

      {/* Fullscreen Expanded Modal Map */}
      <Modal visible={isExpanded} animationType="slide" onRequestClose={() => setIsExpanded(false)}>
        <SafeAreaView style={[styles.modalContainer, { backgroundColor: colors.bg }]}>
          <View style={[styles.modalHeader, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
            <AppText variant="md" weight="bold">
              Select Venue Location
            </AppText>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsExpanded(false)}
              style={[styles.closeModalBtn, { backgroundColor: colors.accent, borderRadius: radius.full }]}
            >
              <AppText variant="xs" weight="bold" customColor="#FFFFFF">
                Done
              </AppText>
            </TouchableOpacity>
          </View>

          <View style={styles.expandedMapWrapper}>
            {Platform.OS === 'web' ? (
              <iframe
                title="Expanded Location Picker Map"
                srcDoc={mapHtml}
                style={styles.iframe}
                frameBorder="0"
              />
            ) : (
              <WebView
                originWhitelist={['*']}
                source={{ html: mapHtml }}
                style={{ flex: 1, width: '100%', height: '100%' }}
                onMessage={(event) => {
                  try {
                    const data = JSON.parse(event.nativeEvent.data);
                    if (data && data.type === 'LOCATION_SELECTED' && data.lat && data.lng) {
                      handleSelect(data.lat, data.lng);
                    }
                  } catch {
                    // ignore
                  }
                }}
              />
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  headerBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  expandBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  mapContainer: {
    height: 190,
    width: '100%',
    overflow: 'hidden',
    borderWidth: 1,
  },
  iframe: {
    width: '100%',
    height: '100%',
    borderWidth: 0,
  } as any,
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  closeModalBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  expandedMapWrapper: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
});
