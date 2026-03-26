/**
 * Live Location Service - Handles real-time shuttle location tracking and status updates
 * Uses polling/WebSocket to fetch live data from backend
 * Features: Auto-refresh, error handling, connection management
 */

class LiveLocationService {
  constructor() {
    this.locationCache = new Map();
    this.statusCache = new Map();
    this.activeConnections = new Map();
    this.updateIntervals = new Map();
    this.wsConnections = new Map();
    this.retryAttempts = new Map();
    this.maxRetries = 3;
    this.retryDelay = 5000; // 5 seconds
  }

  /**
   * Start polling for real-time location updates
   * @param {string} shuttleId - Shuttle ID to track
   * @param {number} interval - Update interval in milliseconds (default: 5s)
   * @param {function} onLocationUpdate - Callback when location updates
   * @param {function} onError - Error callback
   * @returns {string} Connection ID to stop polling later
   */
  startLiveTracking(shuttleId, interval = 5000, onLocationUpdate, onError) {
    const connectionId = `${shuttleId}-${Date.now()}`;

    if (this.activeConnections.has(shuttleId)) {
      const existingId = this.activeConnections.get(shuttleId);
      this.stopLiveTracking(existingId);
    }

    // Immediate first fetch
    this.fetchLocationUpdate(shuttleId, onLocationUpdate, onError);

    // Set up polling
    const intervalId = setInterval(() => {
      this.fetchLocationUpdate(shuttleId, onLocationUpdate, onError);
    }, interval);

    this.updateIntervals.set(connectionId, intervalId);
    this.activeConnections.set(shuttleId, connectionId);

    return connectionId;
  }

  /**
   * Fetch location update from backend
   */
  async fetchLocationUpdate(shuttleId, onLocationUpdate, onError) {
    try {
      const response = await fetch(
        `http://localhost:8000/api/location?shuttleId=${shuttleId}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      // Cache the location
      if (data && data.length > 0) {
        const locationData = data[0];
        this.locationCache.set(shuttleId, {
          ...locationData,
          lastUpdated: new Date(),
          accuracy: locationData.accuracy || 10,
        });

        if (onLocationUpdate) {
          onLocationUpdate({
            shuttleId,
            location: {
              latitude: Number(locationData.latitude),
              longitude: Number(locationData.longitude),
              accuracy: locationData.accuracy || 10,
            },
            timestamp: new Date(),
          });
        }

        // Reset retry attempts on success
        this.retryAttempts.delete(shuttleId);
      }
    } catch (error) {
      console.error(`Error fetching location for shuttle ${shuttleId}:`, error);

      // Implement retry logic
      const attempts = this.retryAttempts.get(shuttleId) || 0;
      if (attempts < this.maxRetries) {
        this.retryAttempts.set(shuttleId, attempts + 1);
        setTimeout(() => {
          this.fetchLocationUpdate(shuttleId, onLocationUpdate, onError);
        }, this.retryDelay);
      } else if (onError) {
        onError({
          shuttleId,
          message: `Failed to fetch location after ${this.maxRetries} attempts`,
          error,
        });
      }
    }
  }

  /**
   * Fetch shuttle status (On Time, Delayed, Completed, etc.)
   */
  async fetchShuttleStatus(shuttleId, onStatusUpdate, onError) {
    try {
      const response = await fetch(
        `http://localhost:8000/api/shuttle-status?shuttleId=${shuttleId}`
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const statusData = await response.json();

      // Cache the status
      this.statusCache.set(shuttleId, {
        ...statusData,
        lastUpdated: new Date(),
      });

      if (onStatusUpdate) {
        onStatusUpdate({
          shuttleId,
          status: statusData.status || "Unknown",
          delayInMinutes: statusData.delayInMinutes || 0,
          nextStop: statusData.nextStop || "N/A",
          distanceToNextStop: statusData.distanceToNextStop || 0,
          distanceToDestination: statusData.distanceToDestination || 0,
          passengersOnBoard: statusData.passengersOnBoard || 0,
          capacity: statusData.capacity || 0,
          estimatedArrival: statusData.estimatedArrival || null,
          route: statusData.route || {},
        });
      }
    } catch (error) {
      console.error(`Error fetching status for shuttle ${shuttleId}:`, error);
      if (onError) {
        onError({
          shuttleId,
          message: "Failed to fetch shuttle status",
          error,
        });
      }
    }
  }

  /**
   * Get cached location data
   */
  getCachedLocation(shuttleId) {
    return this.locationCache.get(shuttleId) || null;
  }

  /**
   * Get cached status data
   */
  getCachedStatus(shuttleId) {
    return this.statusCache.get(shuttleId) || null;
  }

  /**
   * Stop live tracking for a shuttle
   */
  stopLiveTracking(connectionId) {
    if (this.updateIntervals.has(connectionId)) {
      clearInterval(this.updateIntervals.get(connectionId));
      this.updateIntervals.delete(connectionId);
    }

    // Remove from active connections
    for (const [shuttleId, id] of this.activeConnections.entries()) {
      if (id === connectionId) {
        this.activeConnections.delete(shuttleId);
        break;
      }
    }
  }

  /**
   * Stop all active tracking connections
   */
  stopAllTracking() {
    this.updateIntervals.forEach((intervalId) => {
      clearInterval(intervalId);
    });
    this.updateIntervals.clear();
    this.activeConnections.clear();
    this.wsConnections.forEach((ws) => {
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.close();
      }
    });
    this.wsConnections.clear();
  }

  /**
   * Get multiple shuttles' real-time data
   */
  async fetchMultipleShuttlesStatus(shuttleIds) {
    try {
      const promises = shuttleIds.map((shuttleId) =>
        fetch(`http://localhost:8000/api/shuttle-status?shuttleId=${shuttleId}`)
          .then((res) => res.json())
          .then((data) => ({
            shuttleId,
            status: data.status,
            location: { lat: data.latitude, lng: data.longitude },
            delay: data.delayInMinutes || 0,
          }))
          .catch((err) => ({
            shuttleId,
            error: err.message,
          }))
      );

      const results = await Promise.all(promises);
      return results;
    } catch (error) {
      console.error("Error fetching multiple shuttle statuses:", error);
      return [];
    }
  }

  /**
   * Calculate distance between two coordinates (Haversine formula)
   */
  calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Earth's radius in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  /**
   * Get ETA (Estimated Time of Arrival) based on current speed and distance
   */
  calculateETA(distanceKm, averageSpeedKmh = 60) {
    if (!distanceKm || distanceKm === 0) return null;
    const hours = distanceKm / averageSpeedKmh;
    const minutes = Math.round(hours * 60);
    const now = new Date();
    const eta = new Date(now.getTime() + minutes * 60000);
    return {
      minutes,
      hours: Math.floor(hours),
      eta: eta.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  }

  /**
   * Determine shuttle status color for UI
   */
  getStatusColor(status) {
    const statusMap = {
      "On Time": "green",
      "Delayed": "red",
      "Completed": "blue",
      "Scheduled": "gray",
      "In Transit": "yellow",
      "Stopped": "orange",
      "Maintenance": "purple",
      "Cancelled": "red",
    };
    return statusMap[status] || "gray";
  }

  /**
   * Determine shuttle status icon for UI
   */
  getStatusIcon(status) {
    const iconMap = {
      "On Time": "✓",
      "Delayed": "⚠",
      "Completed": "✓✓",
      "Scheduled": "📅",
      "In Transit": "🚌",
      "Stopped": "⏹",
      "Maintenance": "🔧",
      "Cancelled": "✕",
    };
    return iconMap[status] || "•";
  }

  /**
   * Clear all cached data
   */
  clearCache() {
    this.locationCache.clear();
    this.statusCache.clear();
  }

  /**
   * Clear specific shuttle cache
   */
  clearShuttleCache(shuttleId) {
    this.locationCache.delete(shuttleId);
    this.statusCache.delete(shuttleId);
  }
}

// Export singleton instance
export const liveLocationService = new LiveLocationService();
export default LiveLocationService;
