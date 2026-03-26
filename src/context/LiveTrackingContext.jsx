/**
 * Live Tracking Context - Manages real-time tracking state globally
 * Allows any component to access live location and status data
 */

import React, { createContext, useContext, useState, useCallback } from "react";
import { liveLocationService } from "../services/LiveLocationService";

const LiveTrackingContext = createContext();

export function LiveTrackingProvider({ children }) {
  const [trackedShuttles, setTrackedShuttles] = useState(new Map());
  const [shuttleLocations, setShuttleLocations] = useState(new Map());
  const [shuttleStatuses, setShuttleStatuses] = useState(new Map());
  const [activeConnections, setActiveConnections] = useState(new Map());
  const [errors, setErrors] = useState(new Map());
  const [loading, setLoading] = useState(false);

  /**
   * Start tracking a shuttle for live updates
   */
  const trackShuttle = useCallback((shuttleId, updateInterval = 5000) => {
    setLoading(true);

    const onLocationUpdate = (data) => {
      setShuttleLocations((prev) => {
        const updated = new Map(prev);
        updated.set(data.shuttleId, data);
        return updated;
      });
    };

    const onStatusUpdate = (data) => {
      setShuttleStatuses((prev) => {
        const updated = new Map(prev);
        updated.set(data.shuttleId, data);
        return updated;
      });
    };

    const onError = (errorData) => {
      setErrors((prev) => {
        const updated = new Map(prev);
        updated.set(errorData.shuttleId, errorData);
        return updated;
      });
      console.error("Tracking error:", errorData);
    };

    // Start live tracking
    const connectionId = liveLocationService.startLiveTracking(
      shuttleId,
      updateInterval,
      onLocationUpdate,
      onError
    );

    // Also fetch status
    liveLocationService.fetchShuttleStatus(shuttleId, onStatusUpdate, onError);

    setTrackedShuttles((prev) => {
      const updated = new Map(prev);
      updated.set(shuttleId, { connectionId, startTime: new Date() });
      return updated;
    });

    setActiveConnections((prev) => {
      const updated = new Map(prev);
      updated.set(shuttleId, connectionId);
      return updated;
    });

    setLoading(false);

    return connectionId;
  }, []);

  /**
   * Stop tracking a specific shuttle
   */
  const stopTrackingShuttle = useCallback((shuttleId) => {
    const connectionId = activeConnections.get(shuttleId);
    if (connectionId) {
      liveLocationService.stopLiveTracking(connectionId);
      setActiveConnections((prev) => {
        const updated = new Map(prev);
        updated.delete(shuttleId);
        return updated;
      });

      setTrackedShuttles((prev) => {
        const updated = new Map(prev);
        updated.delete(shuttleId);
        return updated;
      });
    }
  }, [activeConnections]);

  /**
   * Stop tracking all shuttles
   */
  const stopAllTracking = useCallback(() => {
    liveLocationService.stopAllTracking();
    setTrackedShuttles(new Map());
    setActiveConnections(new Map());
    setShuttleLocations(new Map());
    setShuttleStatuses(new Map());
  }, []);

  /**
   * Get location for a specific shuttle
   */
  const getShuttleLocation = useCallback(
    (shuttleId) => shuttleLocations.get(shuttleId) || null,
    [shuttleLocations]
  );

  /**
   * Get status for a specific shuttle
   */
  const getShuttleStatus = useCallback(
    (shuttleId) => shuttleStatuses.get(shuttleId) || null,
    [shuttleStatuses]
  );

  /**
   * Get error for a specific shuttle
   */
  const getShuttleError = useCallback(
    (shuttleId) => errors.get(shuttleId) || null,
    [errors]
  );

  /**
   * Get all tracked shuttles
   */
  const getAllTrackedShuttles = useCallback(() => {
    return Array.from(trackedShuttles.keys());
  }, [trackedShuttles]);

  /**
   * Check if a shuttle is being tracked
   */
  const isShuttleTracked = useCallback(
    (shuttleId) => trackedShuttles.has(shuttleId),
    [trackedShuttles]
  );

  /**
   * Clear error for a shuttle
   */
  const clearError = useCallback((shuttleId) => {
    setErrors((prev) => {
      const updated = new Map(prev);
      updated.delete(shuttleId);
      return updated;
    });
  }, []);

  /**
   * Clear all data
   */
  const clearAllData = useCallback(() => {
    setTrackedShuttles(new Map());
    setShuttleLocations(new Map());
    setShuttleStatuses(new Map());
    setActiveConnections(new Map());
    setErrors(new Map());
    liveLocationService.clearCache();
  }, []);

  const value = {
    // State
    trackedShuttles: Array.from(trackedShuttles.keys()),
    shuttleLocations,
    shuttleStatuses,
    activeConnections,
    errors,
    loading,

    // Methods
    trackShuttle,
    stopTrackingShuttle,
    stopAllTracking,
    getShuttleLocation,
    getShuttleStatus,
    getShuttleError,
    getAllTrackedShuttles,
    isShuttleTracked,
    clearError,
    clearAllData,
  };

  return (
    <LiveTrackingContext.Provider value={value}>
      {children}
    </LiveTrackingContext.Provider>
  );
}

/**
 * Custom hook to use Live Tracking Context
 */
export function useLiveTracking() {
  const context = useContext(LiveTrackingContext);
  if (context === undefined) {
    throw new Error(
      "useLiveTracking must be used within a LiveTrackingProvider"
    );
  }
  return context;
}

export default LiveTrackingContext;
