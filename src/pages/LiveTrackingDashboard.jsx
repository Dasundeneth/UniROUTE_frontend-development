/**
 * Live Tracking Dashboard Page
 * Main interface for real-time shuttle tracking
 * Combines location tracking and status updates in one view
 * Features: Multiple shuttle search, quick selection, alerts
 */

import React, { useState, useEffect } from "react";
import {
  Search,
  AlertCircle,
  MapPin,
  Clock,
  TruckIcon,
  X,
  Plus,
  Minimize2,
  Maximize2,
} from 'lucide-react';
import { LiveLocationTracker } from "../components/LiveLocationTracker";
import { ShuttleStatusIndicator } from "../components/ShuttleStatusIndicator";
import { useLiveTracking } from "../context/LiveTrackingContext";
import axios from "axios";

export function LiveTrackingDashboard() {
  const { getAllTrackedShuttles, isShuttleTracked, trackShuttle, stopTrackingShuttle } =
    useLiveTracking();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedShuttles, setSelectedShuttles] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedShuttleId, setExpandedShuttleId] = useState(null);
  const [compactMode, setCompactMode] = useState(false);
  const [recentSearches, setRecentSearches] = useState(
    JSON.parse(localStorage.getItem("recentShuttleSearches") || "[]")
  );

  // Fetch all available shuttles for search
  const handleSearch = async (query) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    setLoading(true);
    try {
      const response = await axios.get("http://localhost:8000/api/shuttle", {
        params: { search: query },
      });

      setSearchResults(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error searching shuttles:", error);
      setSearchResults([]);
    } finally {
      setLoading(false);
    }
  };

  // Handle shuttle selection
  const handleSelectShuttle = (shuttle) => {
    if (!selectedShuttles.find((b) => b.id === shuttle.id)) {
      setSelectedShuttles([...selectedShuttles, shuttle]);
      trackShuttle(shuttle.id);

      // Save to recent searches
      const updated = [shuttle, ...recentSearches.filter((b) => b.id !== shuttle.id)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem("recentShuttleSearches", JSON.stringify(updated));
    }
    setSearchQuery("");
    setSearchResults([]);
  };

  // Handle shuttle removal
  const handleRemoveShuttle = (shuttleId) => {
    setSelectedShuttles(selectedShuttles.filter((b) => b.id !== shuttleId));
    stopTrackingShuttle(shuttleId);
    if (expandedShuttleId === shuttleId) {
      setExpandedShuttleId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Live Shuttle Tracking
          </h1>
          <p className="text-gray-600">
            Track multiple shuttles in real-time with live location updates and status
          </p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          {/* Search Bar */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-3">
              Search for Shuttle to Track
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search size={20} className="text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  handleSearch(e.target.value);
                }}
                placeholder="Enter shuttle number, route, or ID..."
                className="w-full pl-11 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
              />

              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-20 max-h-64 overflow-y-auto">
                  {searchResults.map((shuttle) => (
                    <div
                      key={shuttle.id}
                      onClick={() => handleSelectShuttle(shuttle)}
                      className="flex items-center justify-between p-4 hover:bg-blue-50 cursor-pointer border-b last:border-b-0"
                    >
                      <div className="flex items-center gap-3">
                        <TruckIcon size={18} className="text-blue-600" />
                        <div>
                          <p className="font-semibold text-gray-900">
                            {shuttle.name || `Shuttle #${shuttle.id}`}
                          </p>
                          <p className="text-sm text-gray-600">
                            {shuttle.route
                              ? `${shuttle.route.from} - ${shuttle.route.to}`
                              : "Route not available"}
                          </p>
                        </div>
                      </div>
                      <Plus size={18} className="text-gray-400" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {loading && (
              <p className="text-sm text-gray-600 mt-2">Searching...</p>
            )}
          </div>

          {/* Recent Searches */}
          {recentSearches.length > 0 && selectedShuttles.length === 0 && (
            <div>
              <label className="block text-gray-700 font-semibold mb-3">
                Recent Searches
              </label>
              <div className="flex flex-wrap gap-2">
                {recentSearches.map((shuttle) => (
                  <button
                    key={shuttle.id}
                    onClick={() => handleSelectShuttle(shuttle)}
                    className="px-4 py-2 bg-gray-100 hover:bg-blue-100 text-gray-700 rounded-lg transition text-sm"
                  >
                    <span className="font-medium">{shuttle.name || `Shuttle #${shuttle.id}`}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Toggle Buttons */}
        {selectedShuttles.length > 0 && (
          <div className="mb-4 flex justify-end gap-2">
            <button
              onClick={() => setCompactMode(!compactMode)}
              className="flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg shadow hover:shadow-md transition"
            >
              {compactMode ? <Maximize2 size={18} /> : <Minimize2 size={18} />}
              {compactMode ? "Expand" : "Compact"}
            </button>
          </div>
        )}

        {/* Tracked Shuttles Display */}
        {selectedShuttles.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <MapPin size={48} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              No shuttles being tracked
            </h2>
            <p className="text-gray-600">
              Search for a shuttle and add it to start live tracking
            </p>
          </div>
        ) : compactMode ? (
          // Compact Grid View
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {selectedShuttles.map((shuttle) => (
              <div key={shuttle.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="bg-blue-600 text-white p-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-lg">{shuttle.name || `Shuttle #${shuttle.id}`}</h3>
                    <p className="text-sm opacity-90">
                      {shuttle.route?.from} - {shuttle.route?.to}
                    </p>
                  </div>
                  <button
                    onClick={() => handleRemoveShuttle(shuttle.id)}
                    className="p-2 hover:bg-blue-700 rounded"
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="p-4 h-64 bg-gray-100">
                  <ShuttleStatusIndicator shuttleId={shuttle.id} />
                </div>
                <div className="p-4 text-center border-t border-gray-200">
                  <button
                    onClick={() => setExpandedShuttleId(shuttle.id)}
                    className="text-blue-600 hover:text-blue-700 font-semibold text-sm"
                  >
                    View Full Details →
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Full View
          <div className="space-y-6">
            {selectedShuttles.map((shuttle) => (
              <div
                key={shuttle.id}
                className={`bg-white rounded-lg shadow-lg overflow-hidden transition-all ${
                  expandedShuttleId === shuttle.id ? "ring-2 ring-blue-500" : ""
                }`}
              >
                {/* Shuttle Header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-6 flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">
                      {shuttle.name || `Shuttle #${shuttle.id}`}
                    </h2>
                    <div className="flex gap-4 text-sm">
                      {shuttle.route && (
                        <>
                          <span className="flex items-center gap-1">
                            <MapPin size={16} />
                            {shuttle.route.from} → {shuttle.route.to}
                          </span>
                          {shuttle.departureTime && (
                            <span className="flex items-center gap-1">
                              <Clock size={16} />
                              Depart: {shuttle.departureTime}
                            </span>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleRemoveShuttle(shuttle.id)}
                    className="p-2 hover:bg-white hover:bg-opacity-20 rounded-lg transition"
                  >
                    <X size={24} />
                  </button>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Map */}
                    <div className="lg:col-span-2">
                      <LiveLocationTracker
                        shuttleId={shuttle.id}
                        routeStartPoint={
                          shuttle.route?.startCoords || [0.3131, 101.6869]
                        }
                        routeEndPoint={shuttle.route?.endCoords || [1.3521, 103.8198]}
                      />
                    </div>

                    {/* Status */}
                    <div className="lg:col-span-1">
                      <ShuttleStatusIndicator shuttleId={shuttle.id} />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Info Footer */}
        {selectedShuttles.length > 0 && !compactMode && (
          <div className="mt-8 bg-blue-50 border-l-4 border-blue-500 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle size={20} className="text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-blue-800 font-semibold">Live Tracking Active</p>
              <p className="text-blue-700 text-sm mt-1">
                Real-time location and status updates are refreshing every 5 seconds.
                Data is cached and connection is automatically managed.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default LiveTrackingDashboard;
