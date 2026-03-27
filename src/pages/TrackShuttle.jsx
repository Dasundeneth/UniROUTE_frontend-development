import React, { useEffect, useState } from "react";
import {
  MapIcon,
  SearchIcon,
  ClockIcon,
  TruckIcon,
  InfoIcon,
  ArrowLeft,
  MapPin,
  Radio,
} from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import axios from "axios";
import { routes, shuttles } from "../utils/mockData";

// Fix for React-Leaflet default icon paths
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

export function TrackShuttle() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedShuttle, setSelectedShuttle] = useState(null);
  const [shuttleLocation, setShuttleLocation] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchShuttleLocation = async (shuttleId) => {
    try {
      setLoading(true);

      const res = await axios.get("http://localhost:8000/api/location", {
        params: {
          shuttleId,
        },
      });

      const location_data = res.data[0];
      console.log("Fetched shuttle location data:", location_data);

      const data =
        res.data && res.data.latitude && res.data.longitude
          ? res.data
          : {
              latitude: location_data?.latitude || 6.9271,
              longitude: location_data?.longitude || 79.8612,
              lastUpdated: new Date().toLocaleTimeString(),
              status: "On Time",
              nextStop: "Warakapola",
              distanceToDestination: "58 km",
              tripStartTime: "08:00 AM",
              arrivalTime: "11:30 AM",
              eta: "2 hrs 15 mins",
            };

      setShuttleLocation(data);
    } catch (error) {
      console.error("Error fetching shuttle location:", error);
      // Mock data when API fails or no data yet
      setShuttleLocation({
        latitude: 6.9271, // Colombo default
        longitude: 79.8612,
        lastUpdated: new Date().toLocaleTimeString(),
        status: "In Transit (Mock)",
        nextStop: "Kurunegala",
        distanceToDestination: "45 km",
        tripStartTime: "07:30 AM",
        arrivalTime: "09:45 AM",
        eta: "1 hr 30 mins",
      });
    } finally {
      setLoading(false);
    }
  };

  // Auto-refresh every 30s
  useEffect(() => {
    if (!selectedShuttle) return;
    fetchShuttleLocation(selectedShuttle.id);
    const interval = setInterval(
      () => fetchShuttleLocation(selectedShuttle.id),
      30000,
    );
    return () => clearInterval(interval);
  }, [selectedShuttle]);

  const handleSearch = () => {
    const found = shuttles.find(
      (b) =>
        b.id.toString().includes(searchQuery) ||
        b.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );
    if (found) setSelectedShuttle(found);
  };

  const handleShuttleSelect = (shuttle) => {
    setSelectedShuttle(shuttle);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-800 to-purple-800 pt-32 lg:pt-40 pb-16 lg:pb-24 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <h1 className="text-3xl lg:text-5xl font-black text-white mb-4 tracking-tight animate-fade-in-up">
            Track Your Shuttle
          </h1>
          <p className="text-indigo-200/90 text-lg max-w-xl mx-auto animate-fade-in-up delay-100">
            Real-time tracking for all available shuttles
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 lg:px-8 -mt-12 relative z-20">
        {/* Search */}
        <div className="max-w-3xl mx-auto mb-10 animate-fade-in-up delay-200">
          <div className="glass-card rounded-2xl p-6 lg:p-8 shadow-xl">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Enter Shuttle Number or Route
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <SearchIcon size={16} className="text-slate-400" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm"
                    placeholder="Shuttle number, route, or booking ID"
                  />
                </div>
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleSearch}
                  className="w-full md:w-auto bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-8 rounded-xl font-semibold hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <MapPin size={16} />
                  Track
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main */}
        {!selectedShuttle ? (
          <div className="max-w-5xl mx-auto pb-16">
            <h2 className="text-xl font-bold text-slate-800 mb-6 animate-fade-in">
              Available Shuttles for Tracking
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {shuttles.map((shuttle, index) => (
                <div
                  key={shuttle.id}
                  className="bg-white rounded-2xl border border-slate-100 overflow-hidden card-hover-glow cursor-pointer animate-fade-in-up"
                  style={{ animationDelay: `${index * 80}ms` }}
                  onClick={() => handleShuttleSelect(shuttle)}
                >
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                          <TruckIcon size={18} className="text-white" />
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-slate-900">
                            {shuttle.name}
                          </h3>
                          <p className="text-xs text-slate-400">
                            Shuttle #{shuttle.id}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 rounded-full text-xs font-semibold border border-emerald-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Active
                      </span>
                    </div>
                    <div className="space-y-2 mb-5">
                      <div className="flex items-center text-sm text-slate-600 gap-2">
                        <MapIcon size={14} className="text-indigo-500" />
                        <span>
                          {shuttle.route.from} → {shuttle.route.to}
                        </span>
                      </div>
                      <div className="flex items-center text-sm text-slate-600 gap-2">
                        <ClockIcon size={14} className="text-indigo-500" />
                        <span>
                          Departure: {shuttle.departureTime} | Arrival:{" "}
                          {shuttle.arrivalTime}
                        </span>
                      </div>
                    </div>
                    <button
                      className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleShuttleSelect(shuttle);
                      }}
                    >
                      <Radio size={14} />
                      Track This Shuttle
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="max-w-5xl mx-auto pb-16 animate-fade-in-up">
            <div className="bg-white rounded-2xl border border-slate-100 shadow-lg overflow-hidden mb-8">
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                      <TruckIcon size={20} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold">
                        {selectedShuttle.name} (Shuttle #{selectedShuttle.id})
                      </h2>
                      <p className="text-indigo-200 text-sm">
                        {selectedShuttle.route.from} →{" "}
                        {selectedShuttle.route.to}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedShuttle(null)}
                    className="flex items-center gap-2 px-4 py-2 border-2 border-white/30 rounded-xl text-sm font-medium hover:bg-white/10 hover:border-white/50 transition-all duration-300"
                  >
                    <ArrowLeft size={14} />
                    Change Shuttle
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Map */}
                  <div className="h-[400px] w-full rounded-2xl overflow-hidden border border-slate-100">
                    <MapContainer
                      center={[
                        Number(shuttleLocation?.latitude || 6.9271),
                        Number(shuttleLocation?.longitude || 79.8612),
                      ]}
                      zoom={13}
                      style={{ height: "100%", width: "100%" }}
                    >
                      <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution="&copy; OpenStreetMap contributors"
                      />
                      <Marker
                        position={[
                          Number(shuttleLocation?.latitude || 6.9271),
                          Number(shuttleLocation?.longitude || 79.8612),
                        ]}
                      >
                        <Popup>
                          <strong>{selectedShuttle.name}</strong>
                          <br />
                          {shuttleLocation?.status || "Location resolving..."}
                          <br />
                          Next stop: {shuttleLocation?.nextStop || "N/A"}
                        </Popup>
                      </Marker>
                    </MapContainer>
                  </div>

                  {/* Info */}
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg mb-4">
                      Current Status
                    </h3>
                    <div className="space-y-4">
                      {[
                        {
                          label: "Last Updated",
                          value: shuttleLocation?.lastUpdated || "Fetching...",
                        },
                        {
                          label: "Status",
                          value: shuttleLocation?.status || "Pending",
                          highlight: true,
                        },
                        {
                          label: "Next Stop",
                          value: shuttleLocation?.nextStop || "Pending",
                        },
                        {
                          label: "Distance",
                          value:
                            shuttleLocation?.distanceToDestination ||
                            "Calculating...",
                        },
                        {
                          label: "Trip Start Time",
                          value:
                            shuttleLocation?.tripStartTime ||
                            selectedShuttle.departureTime,
                        },
                        {
                          label: "Arrival Time",
                          value:
                            shuttleLocation?.arrivalTime ||
                            selectedShuttle.arrivalTime,
                        },
                        {
                          label: "ETA to Destination",
                          value: shuttleLocation?.eta || "Calculating...",
                        },
                      ].map((item) => (
                        <div
                          key={item.label}
                          className="flex items-center justify-between py-3 border-b border-slate-100 last:border-0"
                        >
                          <span className="text-sm text-slate-500">
                            {item.label}
                          </span>
                          <span
                            className={`text-sm font-semibold ${item.highlight ? "text-emerald-600" : "text-slate-800"}`}
                          >
                            {item.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Info Banner */}
                <div className="mt-6 bg-gradient-to-br from-indigo-50 to-purple-50 p-5 rounded-2xl flex items-start border border-indigo-100">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0 mr-3">
                    <InfoIcon size={14} className="text-white" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-slate-800">
                      Live Tracking Information
                    </h4>
                    <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                      This page automatically refreshes every 30 seconds to show
                      the most up-to-date shuttle location and journey progress.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
