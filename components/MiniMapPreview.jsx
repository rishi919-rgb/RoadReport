/**
 * @file MiniMapPreview.jsx
 * @description Ultra-fast, native MapLibre map preview using free OpenFreeMap vector tiles.
 * No API key, no WebView, no billing account required.
 */

import React, { memo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Map, Camera, Marker } from '@maplibre/maplibre-react-native';
import { Ionicons } from '@expo/vector-icons';

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

const MiniMapPreview = ({ latitude = 23.0225, longitude = 72.5714, height = 180 }) => {
  const lat = parseFloat(latitude) || 23.0225;
  const lng = parseFloat(longitude) || 72.5714;

  return (
    <View style={[{ height, width: '100%' }, styles.container]}>
      <Map
        style={StyleSheet.absoluteFillObject}
        mapStyle={MAP_STYLE}
        dragPan={false}
        touchZoom={false}
        touchRotate={false}
        touchPitch={false}
        doubleTapZoom={false}
        doubleTapHoldZoom={false}
        compass={false}
        scaleBar={false}
      >
        <Camera initialViewState={{ center: [lng, lat], zoom: 15 }} />
        <Marker id="preview-pin" lngLat={[lng, lat]}>
          <View style={styles.pinWrap}>
            <Ionicons name="location" size={30} color="#F97316" />
          </View>
        </Marker>
      </Map>

      {/* GPS Coordinate Tag Overlay */}
      <View style={styles.badge}>
        <Ionicons name="navigate" size={12} color="#F97316" style={{ marginRight: 4 }} />
        <Text style={styles.badgeText}>
          {lat.toFixed(4)}, {lng.toFixed(4)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: '#F5F0EB',
    position: 'relative'
  },
  pinWrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 30
  },
  badge: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(253, 250, 247, 0.95)',
    borderWidth: 1,
    borderColor: '#E8E0D8',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#1C1917',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1C1917'
  }
});

export default memo(MiniMapPreview);
