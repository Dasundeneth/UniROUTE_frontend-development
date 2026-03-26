/**
 * Live Location Tracker Component
 * Displays real-time shuttle location on an interactive map
 * Shows location updates, route, and tracking interval control
 */

import React, { useEffect, useState, useRef } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import {
  RefreshCw,
  Pause,
  Play,
  MapPin,
  AlertCircle,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useLiveTracking } from "../context/LiveTrackingContext";
import { liveLocationService } from "../services/LiveLocationService";

// Fix for React-Leaflet default icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Custom shuttle marker icon
const shuttleIcon = L.divIcon({
  html: `<div style="background-color: #3B82F6; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">🚌</div>`,
  iconSize: [30, 30],
  className: "shuttle-marker",
});

// Destination marker icon
const destinationIcon = L.divIcon({
  html: `<div style="background-color: #10B981; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">📍</div>`,
  iconSize: [24, 24],
  className: "destination-marker",
});

// Starting point marker icon
const startIcon = L.divIcon({
  html: `<div style="background-color: #F59E0B; width: 24px; height: 24px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: white; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">📌</div>`,
  iconSize: [24, 24],
  className: "start-marker",
});

export function LiveLocationTracker({ shuttleId, routeStartPoint, routeEndPoint }) {
  const { getShuttleLocation, getShuttleError, trackShuttle, stopTrackingShuttle } =
    useLiveTracking();
  const [isTracking, setIsTracking] = useState(true);
  const [updateInterval, setUpdateInterval] = useState(5000);
  const [locationHistory, setLocationHistory] = useState([]);
  const [connectionId, setConnectionId] = useState(null);
  const mapRef = useRef(null);
  const connectionIdRef = useRef(null);

  const shuttleLocation = getShuttleLocation(shuttleId);
  const shuttleError = getShuttleError(shuttleId);

  const currentLat = shuttleLocation?.location?.latitude || 0.3131;
  const currentLng = shuttleLocation?.location?.longitude || 101.6869;

  // Initialize tracking
  useEffect(() => {
    const connId = trackShuttle(shuttleId, updateInterval);
    connectionIdRef.current = connId;
    setConnectionId(connId);

    return () => {
      if (connectionIdRef.current) {
        stopTrackingShuttle(shuttleId);
      }
    };
  }, [shuttleId, updateInterval, trackShuttle, stopTrackingShuttle]);

  // Track location history for polyline
  useEffect(() => {
    if (shuttleLocation?.location) {
      setLocationHistory((prev) => {
        const updated = [
          ...prev,
          [shuttleLocation.location.latitude, shuttleLocation.location.longitude],
        ];
        // Keep last 50 points
        return updated.slice(-50);
      });
    }
  }, [shuttleLocation]);

  const handleTogglePause = () => {
    if (isTracking) {
      stopTrackingShuttle(shuttleId);
      setIsTracking(false);
    } else {
      const connId = trackShuttle(shuttleId, updateInterval);
      connectionIdRef.current = connId;
      setIsTracking(true);
    }
  };

  const handleRefresh = () => {
    stopTrackingShuttle(shuttleId);
    const connId = trackShuttle(shuttleId, updateInterval);
    connectionIdRef.current = connId;
  };

  const handleIntervalChange = (newInterval) => {
    setUpdateInterval(newInterval);
    stopTrackingShuttle(shuttleId);
    const connId = trackShuttle(shuttleId, newInterval);
    connectionIdRef.current = connId;
  };

  if (!shuttleLocation) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-center h-96 bg-gray-100 rounded-lg flex-col gap-4">
          {shuttleError ? (
            <>
              <AlertCircle size={48} className="text-red-500" />
              <p className="text-red-600 font-semibold">
                {shuttleError.message}
              </p>
            </>
          ) : (
            <>
              <div className="animate-spin">
                <RefreshCw size={36} className="text-blue-600" />
              </div>
              <p className="text-gray-600 font-semibold">
                Loading location data...
              </p>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header Controls */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <MapPin size={20} />
            <h3 className="text-lg font-semibold">Live Location Tracking</h3>
            <span
              className={`flex items-center gap-1 ml-4 px-3 py-1 rounded-full text-sm ${
                isTracking
                  ? "bg-green-500 text-white"
                  : "bg-yellow-500 text-white"
              }`}
            >
              {isTracking ? (
                <>
                  <Wifi size={14} /> Active
                </>
              ) : (
                <>
                  <WifiOff size={14} /> Paused
                </>
              )}
            </span>
          </div>
          <span className="text-sm opacity-90">
            Updated: {shuttleLocation?.timestamp?.toLocaleTimeString() || "—"}
          </span>
        </div>

        {/* Control Bar */}
        <div className="flex flex-wrap gap-2 items-center">
          <button
            onClick={handleTogglePause}
            className="flex items-center gap-2 bg-white text-blue-600 px-3 py-2 rounded hover:bg-gray-100 transition"
            title={isTracking ? "Pause tracking" : "Resume tracking"}
          >
            {isTracking ? <Pause size={16} /> : <Play size={16} />}
            <span className="text-sm font-medium">
              {isTracking ? "Pause" : "Resume"}
            </span>
          </button>

          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 bg-white text-blue-600 px-3 py-2 rounded hover:bg-gray-100 transition"
            title="Refresh location"
          >
            <RefreshCw size={16} />
            <span className="text-sm font-medium">Refresh</span>
          </button>

          {/* Update Interval Selector */}
          <div className="bg-white bg-opacity-20 rounded px-3 py-2">
            <label className="text-sm font-medium block mb-1">
              Refresh Rate:
            </label>
            <select
              value={updateInterval}
              onChange={(e) => handleIntervalChange(Number(e.target.value))}
              className="bg-white text-gray-700 rounded px-2 py-1 text-sm"
            >
              <option value={3000}>3 sec</option>
              <option value={5000}>5 sec</option>
              <option value={10000}>10 sec</option>
              <option value={30000}>30 sec</option>
              <option value={60000}>1 min</option>
            </select>
          </div>
        </div>
      </div>

      {/* Map Container */}
      <div className="relative">
        <div className="h-96 w-full">
          <MapContainer
            center={[currentLat, currentLng]}
            zoom={14}
            style={{ height: "100%", width: "100%" }}
            ref={mapRef}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />

            {/* Route Start Point */}
            {routeStartPoint && (
              <Marker position={routeStartPoint} icon={startIcon}>
                <Popup>
                  <div className="text-sm">
                    <strong>Start Point</strong>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Current Shuttle Location */}
            <Marker position={[currentLat, currentLng]} icon={shuttleIcon}>
              <Popup>
                <div className="text-sm">
                  <strong>Shuttle Location</strong>
                  <br />
                  Lat: {currentLat.toFixed(4)}
                  <br />
                  Lng: {currentLng.toFixed(4)}
                  <br />
                  Accuracy: {shuttleLocation?.location?.accuracy || 10}m
                </div>
              </Popup>
            </Marker>

            {/* Route End Point */}
            {routeEndPoint && (
              <Marker position={routeEndPoint} icon={destinationIcon}>
                <Popup>
                  <div className="text-sm">
                    <strong>Destination</strong>
                  </div>
                </Popup>
              </Marker>
            )}

            {/* Route Trail (Polyline) */}
            {locationHistory.length > 1 && (
              <Polyline
                positions={locationHistory}
                color="rgba(59, 130, 246, 0.5)"
                weight={3}
                opacity={0.6}
                dashArray="5, 5"
              />
            )}
          </MapContainer>
        </div>

        {/* Info Overlay */}
        <div className="absolute bottom-4 left-4 bg-white bg-opacity-95 rounded-lg shadow-lg p-4 max-w-xs">
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-semibold text-gray-700">Coordinates:</span>
              <p className="text-gray-600">
                {currentLat.toFixed(6)}, {currentLng.toFixed(6)}
              </p>
            </div>
            <div>
              <span className="font-semibold text-gray-700">
                Accuracy:
              </span>
              <p className="text-gray-600">
                {shuttleLocation?.location?.accuracy || 10}m
              </p>
            </div>
            <div>
              <span className="font-semibold text-gray-700">
                Points Tracked:
              </span>
              <p className="text-gray-600">{locationHistory.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {shuttleError && (
        <div className="bg-red-50 border-t border-red-200 p-4 flex items-start gap-3">
          <AlertCircle size={20} className="text-red-600 flex-shrink-0" />
          <div>
            <p className="text-red-800 font-semibold">Error</p>
            <p className="text-red-700 text-sm">{shuttleError.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default LiveLocationTracker;
