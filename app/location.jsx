/**
 * @file location.jsx
 * @description Full-screen map location picker screen - Warm Stone & Amber civic super-app design.
 * Powered by MapLibre Native (free OpenFreeMap vector tiles, no API key required).
 */

import React, { useEffect, useRef, useContext, useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Map, Camera, Marker, UserLocation } from '@maplibre/maplibre-react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

import useLocation from '../hooks/useLocation';
import { ReportContext } from '../context/ReportContext';
import { CategoryIcon } from '../constants/categories';

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

// Default fallback coordinates (e.g. Ahmedabad, India)
const DEFAULT_COORDS = {
  latitude: 23.0225,
  longitude: 72.5714
};

export default function LocationPickerScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const { reports } = useContext(ReportContext);
  const cameraRef = useRef(null);
  const [isLocating, setIsLocating] = useState(false);

  const {
    location,
    address,
    loading,
    setLocation,
    setAddress,
    getCurrentLocation
  } = useLocation();

  const activeCoords = location || {
    latitude: params.latitude ? parseFloat(params.latitude) : DEFAULT_COORDS.latitude,
    longitude: params.longitude ? parseFloat(params.longitude) : DEFAULT_COORDS.longitude
  };

  useEffect(() => {
    const initLocation = async () => {
      const res = await getCurrentLocation();
      if (res && res.coords) {
        setLocation(res.coords);
        if (cameraRef.current) {
          cameraRef.current.flyTo({
            center: [res.coords.longitude, res.coords.latitude],
            zoom: 16,
            duration: 800
          });
        }
      }
    };

    initLocation();
  }, []);

  const handleLocationChange = async (coords) => {
    setLocation(coords);
    try {
      const geocode = await Location.reverseGeocodeAsync(coords);
      if (geocode && geocode.length > 0) {
        const place = geocode[0];
        const addressParts = [
          place.name || place.streetNumber,
          place.street,
          place.district || place.subregion,
          place.city,
          place.region,
          place.postalCode
        ].filter(Boolean);

        setAddress(addressParts.join(', ') || 'Unknown Address');
      } else {
        setAddress('Address could not be determined');
      }
    } catch (e) {
      console.error('Drag reverse geocoding failed:', e.message);
      setAddress('Address could not be determined');
    }
  };

  const handleSnapToCurrent = async () => {
    setIsLocating(true);
    try {
      const res = await getCurrentLocation();
      if (res && res.coords) {
        setLocation(res.coords);
        if (cameraRef.current) {
          cameraRef.current.flyTo({
            center: [res.coords.longitude, res.coords.latitude],
            zoom: 16,
            duration: 800
          });
        }
      }
    } finally {
      setIsLocating(false);
    }
  };

  const handleConfirmLocation = () => {
    if (!location && !activeCoords) return;
    const finalCoords = location || activeCoords;
    router.navigate({
      pathname: '/(tabs)/report',
      params: {
        ...params,
        latitude: finalCoords.latitude,
        longitude: finalCoords.longitude,
        address: address || 'Selected Location'
      }
    });
  };

  const handleMapPress = (event) => {
    const [lng, lat] = event.nativeEvent.lngLat;
    handleLocationChange({ latitude: lat, longitude: lng });
  };

  const nearbyIssueMarkers = useMemo(() => {
    return (reports || []).map((rep) => {
      if (!rep.location || !rep.location.latitude || !rep.location.longitude) return null;
      const rLat = parseFloat(rep.location.latitude);
      const rLng = parseFloat(rep.location.longitude);
      if (isNaN(rLat) || isNaN(rLng)) return null;

      return (
        <Marker key={`nearby_${rep._id}`} id={`nearby_${rep._id}`} lngLat={[rLng, rLat]}>
          <View
            className="bg-surface border border-cardBorder w-8 h-8 rounded-xl items-center justify-center opacity-90"
            style={{
              shadowColor: '#1C1917',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 3,
              elevation: 2
            }}
          >
            <CategoryIcon categoryId={rep.category} size={16} color="#F97316" />
          </View>
        </Marker>
      );
    }).filter(Boolean);
  }, [reports]);

  const renderConfirmButtonText = loading ? (
    <ActivityIndicator size="small" color="#FFFFFF" />
  ) : (
    <Text className="text-textLight text-center font-bold text-base">Confirm Location</Text>
  );

  return (
    <SafeAreaView className="flex-1 bg-background justify-between">

      {/* Top Header Navbar */}
      <View className="flex-row items-center justify-between px-5 py-3.5 bg-surface border-b border-cardBorder">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-primary font-bold text-sm">Cancel</Text>
        </TouchableOpacity>
        <Text className="text-textDark font-bold text-base">Pin Location</Text>
        <View className="w-12" />
      </View>

      {/* Map Area */}
      <View style={{ flex: 1 }} className="flex-1 bg-surface relative">
        <Map
          style={StyleSheet.absoluteFillObject}
          mapStyle={MAP_STYLE}
          onPress={handleMapPress}
        >
          <Camera
            ref={cameraRef}
            initialViewState={{
              center: [activeCoords.longitude, activeCoords.latitude],
              zoom: 16
            }}
          />
          <UserLocation />

          {nearbyIssueMarkers}

          <Marker id="tagged-location" lngLat={[activeCoords.longitude, activeCoords.latitude]}>
            <View style={styles.pinWrap}>
              <Ionicons name="location" size={40} color="#F97316" />
            </View>
          </Marker>
        </Map>

        <TouchableOpacity
          onPress={handleSnapToCurrent}
          disabled={isLocating}
          className="absolute bottom-6 right-6 bg-surface border border-cardBorder w-12 h-12 rounded-2xl items-center justify-center z-10"
          style={{
            shadowColor: '#1C1917',
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.12,
            shadowRadius: 6,
            elevation: 4
          }}
        >
          {isLocating ? (
            <ActivityIndicator size="small" color="#F97316" />
          ) : (
            <Ionicons name="locate" size={22} color="#F97316" />
          )}
        </TouchableOpacity>
      </View>

      {/* Details & Submit Panel */}
      <View
        className="bg-surface border-t border-cardBorder px-5 py-4"
        style={{
          shadowColor: '#1C1917',
          shadowOffset: { width: 0, height: -3 },
          shadowOpacity: 0.05,
          shadowRadius: 6,
          elevation: 4
        }}
      >
        <Text className="text-textMuted text-xs font-semibold uppercase tracking-wider mb-1">Detected Address</Text>
        <Text numberOfLines={2} className="text-textDark font-medium text-sm mb-4 h-10 leading-5">
          {address || 'Locating GPS... tap the map to adjust'}
        </Text>

        <TouchableOpacity
          onPress={handleConfirmLocation}
          disabled={loading || (!location && !activeCoords)}
          className={`py-3.5 rounded-2xl items-center ${
            !location && !activeCoords ? 'bg-cardBorder opacity-60' : 'bg-primary active:opacity-90'
          }`}
          style={location || activeCoords ? {
            shadowColor: '#F97316',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.25,
            shadowRadius: 8,
            elevation: 3
          } : undefined}
        >
          {renderConfirmButtonText}
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  pinWrap: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    height: 40
  }
});
