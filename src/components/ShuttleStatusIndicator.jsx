/**
 * Shuttle Status Indicator Component
 * Displays real-time shuttle status information:
 * - On Time, Delayed, Completed status
 * - Current stop and distance information
 * - Passenger count and capacity
 * - ETA to destination
 */

import React, { useEffect, useState } from "react";
import {
  Clock,
  AlertTriangle,
  CheckCircle,
  Users,
  MapPin,
  Navigation,
  Gauge,
  ListEnd,
} from 'lucide-react';
import { useLiveTracking } from "../context/LiveTrackingContext";
import { liveLocationService } from "../services/LiveLocationService";

export function ShuttleStatusIndicator({ shuttleId, refreshInterval = 5000 }) {
  const { getShuttleStatus, getShuttleError, trackShuttle } = useLiveTracking();
  const [statusDetails, setStatusDetails] = useState(null);
  const [refreshTimer, setRefreshTimer] = useState(null);
  const [eta, setEta] = useState(null);

  const shuttleStatus = getShuttleStatus(shuttleId);
  const shuttleError = getShuttleError(shuttleId);

  // Fetch and update status
  useEffect(() => {
    const fetchStatus = () => {
      liveLocationService.fetchShuttleStatus(
        shuttleId,
        (statusData) => {
          setStatusDetails(statusData);

          // Calculate ETA if distance available
          if (statusData.distanceToDestination) {
            const calculatedEta = liveLocationService.calculateETA(
              statusData.distanceToDestination,
              60 // Average speed in km/h
            );
            setEta(calculatedEta);
          }
        },
        (error) => {
          console.error("Error fetching status:", error);
        }
      );
    };

    fetchStatus();

    // Set up refresh interval
    const interval = setInterval(fetchStatus, refreshInterval);
    setRefreshTimer(interval);

    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [shuttleId, refreshInterval]);

  const getStatusStyles = (status) => {
    const baseClasses = "rounded-full px-4 py-2 font-semibold text-white text-sm ";

    switch (status) {
      case "On Time":
        return baseClasses + "bg-green-500";
      case "Delayed":
        return baseClasses + "bg-red-500";
      case "Completed":
        return baseClasses + "bg-blue-500";
      case "Scheduled":
        return baseClasses + "bg-gray-500";
      case "In Transit":
        return baseClasses + "bg-yellow-500";
      case "Stopped":
        return baseClasses + "bg-orange-500";
      default:
        return baseClasses + "bg-gray-500";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "On Time":
        return <CheckCircle size={18} />;
      case "Delayed":
        return <AlertTriangle size={18} />;
      case "Completed":
        return <CheckCircle size={18} />;
      case "In Transit":
        return <Navigation size={18} />;
      default:
        return <Clock size={18} />;
    }
  };

  const displayStatus = statusDetails || shuttleStatus;

  if (shuttleError) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle size={24} className="text-red-600 flex-shrink-0" />
          <div>
            <h3 className="text-red-800 font-semibold mb-1">Status Error</h3>
            <p className="text-red-700 text-sm">{shuttleError.message}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!displayStatus) {
    return (
      <div className="bg-gray-50 rounded-lg p-8 flex items-center justify-center min-h-64">
        <div className="text-center">
          <div className="animate-spin inline-block mb-4">
            <Clock size={32} className="text-gray-400" />
          </div>
          <p className="text-gray-600 font-medium">Loading status...</p>
        </div>
      </div>
    );
  }

  const occupancyPercent =
    displayStatus.capacity && displayStatus.passengersOnBoard
      ? Math.round((displayStatus.passengersOnBoard / displayStatus.capacity) * 100)
      : 0;

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      {/* Header with Status Badge */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 border-b border-blue-200">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-800">Shuttle Status</h3>
          <div className={`flex items-center gap-2 ${getStatusStyles(displayStatus.status)}`}>
            {getStatusIcon(displayStatus.status)}
            <span>{displayStatus.status}</span>
          </div>
        </div>

        {/* Delay Alert */}
        {displayStatus.delayInMinutes > 0 && (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded flex items-start gap-2">
            <AlertTriangle size={18} className="text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-yellow-800 font-semibold text-sm">
                Delayed by {displayStatus.delayInMinutes} minutes
              </p>
              <p className="text-yellow-700 text-xs">
                Please plan accordingly
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Status Details Grid */}
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Current Stop */}
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <div className="flex items-start gap-3">
              <MapPin size={20} className="text-blue-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="text-gray-600 text-sm font-medium">Current Stop</p>
                <p className="text-gray-900 font-semibold text-lg">
                  {displayStatus.nextStop || "Not Available"}
                </p>
              </div>
            </div>
          </div>

          {/* Distance to Next Stop */}
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <div className="flex items-start gap-3">
              <Gauge size={20} className="text-green-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="text-gray-600 text-sm font-medium">
                  Distance to Next Stop
                </p>
                <p className="text-gray-900 font-semibold text-lg">
                  {displayStatus.distanceToNextStop
                    ? `${displayStatus.distanceToNextStop} km`
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* Distance to Destination */}
          <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
            <div className="flex items-start gap-3">
              <ListEnd size={20} className="text-purple-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="text-gray-600 text-sm font-medium">
                  Distance to Destination
                </p>
                <p className="text-gray-900 font-semibold text-lg">
                  {displayStatus.distanceToDestination
                    ? `${displayStatus.distanceToDestination} km`
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>

          {/* ETA */}
          {eta && (
            <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
              <div className="flex items-start gap-3">
                <Clock size={20} className="text-indigo-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <p className="text-gray-600 text-sm font-medium">
                    Estimated Arrival
                  </p>
                  <p className="text-gray-900 font-semibold text-lg">
                    {eta.eta}
                  </p>
                  <p className="text-gray-500 text-xs">
                    ~{eta.minutes} minutes from now
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Passenger Count & Capacity */}
        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
          <div className="flex items-start gap-3 mb-4">
            <Users size={20} className="text-gray-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <p className="text-gray-600 text-sm font-medium mb-2">
                Passenger Count
              </p>
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl font-bold text-gray-900">
                  {displayStatus.passengersOnBoard || 0}
                </span>
                <span className="text-sm text-gray-600">
                  / {displayStatus.capacity || "Unknown"} capacity
                </span>
              </div>

              {/* Capacity Bar */}
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all ${
                    occupancyPercent > 80
                      ? "bg-red-500"
                      : occupancyPercent > 50
                      ? "bg-yellow-500"
                      : "bg-green-500"
                  }`}
                  style={{ width: `${occupancyPercent}%` }}
                />
              </div>
              <p className="text-xs text-gray-600 mt-2">
                Occupancy: {occupancyPercent}%
              </p>
            </div>
          </div>
        </div>

        {/* Route Information */}
        {displayStatus.route && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <h4 className="font-semibold text-gray-900 mb-3">Route Information</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full" />
                <div>
                  <p className="text-xs text-gray-600">Start</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {displayStatus.route.from || "N/A"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full" />
                <div>
                  <p className="text-xs text-gray-600">Destination</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {displayStatus.route.to || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer with Last Update */}
      <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 text-xs text-gray-600 flex justify-between items-center">
        <span>Last updated: {new Date().toLocaleTimeString()}</span>
        {displayStatus.status && (
          <span>
            Status:{" "}
            <span
              className={`font-semibold ${
                displayStatus.status === "On Time"
                  ? "text-green-600"
                  : displayStatus.status === "Delayed"
                  ? "text-red-600"
                  : "text-gray-600"
              }`}
            >
              {displayStatus.status}
            </span>
          </span>
        )}
      </div>
    </div>
  );
}

export default ShuttleStatusIndicator;
