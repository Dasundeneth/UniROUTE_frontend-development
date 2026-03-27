// src/pages/BookSeats.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Bus as ShuttleIcon,
  ClockIcon,
  MapPinIcon,
  WifiIcon,
  UsbIcon,
  BatteryChargingIcon,
  AlignJustifyIcon,
  SearchIcon,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export function BookSeats() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [fromLocation, setFromLocation] = useState(searchParams.get("from") || "");
  const [toLocation, setToLocation] = useState(searchParams.get("to") || "");
  const [date, setDate] = useState("");
  const [routes, setRoutes] = useState([]);
  const [locations, setLocations] = useState([]);
  const [searchResults, setSearchResults] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userInfo = localStorage.getItem("userInfo");
    console.log("Authentication check:", { isAuthenticated, user, token, userInfo });
    const timer = setTimeout(() => { setAuthChecked(true); }, 500);
    return () => clearTimeout(timer);
  }, [isAuthenticated, user]);

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        const res = await axios.get("http://localhost:8000/api/routes");
        setRoutes(res.data);
        const uniqueLocations = [...new Set(res.data.flatMap((r) => [r.from, r.to]))];
        setLocations(uniqueLocations);
      } catch (err) {
        console.error("Error fetching routes:", err);
      }
    };
    fetchRoutes();
  }, []);

  useEffect(() => {
    if (!authChecked) return;
    const token = localStorage.getItem("token");
    const hasAuth = isAuthenticated || !!token;
    if (!hasAuth) {
      console.log("User not authenticated, redirecting to login");
      alert("Please login to book seats");
      navigate("/login");
      return;
    }
    if (fromLocation && toLocation && date) {
      handleSearch();
    }
  }, [authChecked, isAuthenticated, fromLocation, toLocation, date]);

  const handleSearch = () => {
    if (!fromLocation || !toLocation || !date) {
      alert("Please fill all the fields");
      return;
    }
    const filteredRoutes = routes.filter(
      (r) => r.from === fromLocation && r.to === toLocation
    );
    setSearchResults(filteredRoutes);
    setHasSearched(true);
  };

  const handleSelectShuttle = (route) => {
    const token = localStorage.getItem("token");
    const hasAuth = isAuthenticated || !!token;
    if (!hasAuth) {
      alert("Please login to continue");
      navigate("/login");
      return;
    }
    const routeIdentifier = route.routeId || route._id;
    navigate(`/seat-selection/${routeIdentifier}?date=${date}`, { state: { route } });
  };

  const renderFacilityIcons = (facilities = []) => (
    <div className="flex space-x-2">
      {facilities.includes("AC") && (
        <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center" title="AC">
          <BatteryChargingIcon size={14} className="text-indigo-600" />
        </div>
      )}
      {facilities.includes("WiFi") && (
        <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center" title="WiFi">
          <WifiIcon size={14} className="text-indigo-600" />
        </div>
      )}
      {facilities.includes("USB Charging") && (
        <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center" title="USB Charging">
          <UsbIcon size={14} className="text-indigo-600" />
        </div>
      )}
      {facilities.includes("Reclining Seats") && (
        <div className="w-7 h-7 rounded-lg bg-indigo-50 flex items-center justify-center" title="Reclining Seats">
          <AlignJustifyIcon size={14} className="text-indigo-600" />
        </div>
      )}
    </div>
  );

  if (!authChecked) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center animate-pulse">
            <ShuttleIcon size={20} className="text-white" />
          </div>
          <span className="text-slate-500 text-sm">Loading...</span>
        </div>
      </div>
    );
  }

  const token = localStorage.getItem("token");
  if (!isAuthenticated && !token) {
    return null;
  }

  return (
    <div className="min-h-screen pt-20">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-800 to-purple-800 py-14 lg:py-20 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <h1 className="text-3xl lg:text-5xl font-bold text-white mb-3 animate-fade-in-up">
            Book Your Shuttle Seats
          </h1>
          <p className="text-indigo-200/80 text-lg max-w-xl mx-auto animate-fade-in-up delay-100">
            Find available shuttles and reserve your seats in seconds
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 lg:px-8 -mt-8 relative z-10">
        {/* Welcome Badge */}
        {(user || localStorage.getItem("userInfo")) && (
          <div className="max-w-4xl mx-auto mb-4 animate-fade-in-up delay-100">
            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-200/60 text-emerald-700 px-4 py-3 rounded-xl text-sm">
              <CheckCircle size={16} className="text-emerald-500 flex-shrink-0" />
              Welcome, {user?.firstName || user?.name || user?.email || JSON.parse(localStorage.getItem("userInfo") || "{}").firstName || "User"}! You can now book your seats.
            </div>
          </div>
        )}

        {/* Search Form */}
        <div className="max-w-4xl mx-auto mb-10 animate-fade-in-up delay-200">
          <div className="glass-card rounded-2xl p-6 lg:p-8 shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">From</label>
                <select
                  value={fromLocation}
                  onChange={(e) => setFromLocation(e.target.value)}
                  className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm"
                >
                  <option value="">Select departure</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">To</label>
                <select
                  value={toLocation}
                  onChange={(e) => setToLocation(e.target.value)}
                  className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm"
                >
                  <option value="">Select arrival</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Date</label>
                <input
                  type="date"
                  min={today}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleSearch}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <SearchIcon size={18} />
                  Search
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Search Results */}
        {hasSearched && (
          <div className="max-w-4xl mx-auto pb-16 animate-fade-in-up">
            <h2 className="text-xl font-bold text-slate-800 mb-6">
              {searchResults.length > 0
                ? `Available Shuttles from ${fromLocation} to ${toLocation}`
                : `No shuttles found for ${fromLocation} to ${toLocation}`}
            </h2>

            {searchResults.length > 0 ? (
              <div className="space-y-4">
                {searchResults.map((route, index) => (
                  <div
                    key={route._id || route.routeId}
                    className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 card-hover-glow animate-fade-in-up"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-2">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                          <ShuttleIcon size={16} className="text-white" />
                        </div>
                        {route.from}
                        <ArrowRight size={16} className="text-indigo-400" />
                        {route.to}
                      </h3>
                      <div className="flex flex-wrap gap-3 text-sm text-slate-500 mb-3">
                        <span className="flex items-center gap-1">
                          <MapPinIcon size={13} /> {route.distance} km
                        </span>
                        <span className="flex items-center gap-1">
                          <ClockIcon size={13} /> {route.duration} hrs
                        </span>
                        <span className="font-semibold text-indigo-600">
                          Rs. {route.price.toLocaleString()}
                        </span>
                      </div>
                      {renderFacilityIcons(route.facilities)}
                    </div>
                    <button
                      onClick={() => handleSelectShuttle(route)}
                      className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-2 whitespace-nowrap"
                    >
                      Select Seats
                      <ArrowRight size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="glass-card rounded-2xl p-12 text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <ShuttleIcon size={28} className="text-slate-400" />
                </div>
                <p className="text-slate-500">
                  No shuttles available. Please try a different route or date.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
