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
    <div className="min-h-screen">
      <div className="ui-hero">
        <div className="ui-container ui-hero-inner">
          <h1 className="ui-hero-title text-3xl sm:text-4xl lg:text-6xl ui-animate-in">Book Seats</h1>
          <p className="ui-hero-subtitle mx-auto ui-animate-in delay-100">
            Find available shuttles and reserve seats in seconds.
          </p>
        </div>
      </div>

      <div className="ui-container -mt-10 relative z-10">
        {/* Welcome Badge */}
        {(user || localStorage.getItem("userInfo")) && (
          <div className="max-w-4xl mx-auto mb-6 sm:mb-8 ui-animate-in delay-100">
            <div className="ui-badge">
              <CheckCircle size={16} className="text-emerald-500 flex-shrink-0" />
              Welcome, {user?.firstName || user?.name || user?.email || JSON.parse(localStorage.getItem("userInfo") || "{}").firstName || "User"}! You can now book your seats.
            </div>
          </div>
        )}

        {/* Search Form */}
        <div className="max-w-4xl mx-auto mb-10 sm:mb-14 ui-animate-in delay-200">
          <div className="ui-card ui-card-pad">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
              <div>
                <label className="ui-label">From</label>
                <select
                  value={fromLocation}
                  onChange={(e) => setFromLocation(e.target.value)}
                  className="ui-field"
                >
                  <option value="">Select departure</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="ui-label">To</label>
                <select
                  value={toLocation}
                  onChange={(e) => setToLocation(e.target.value)}
                  className="ui-field"
                >
                  <option value="">Select arrival</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="ui-label">Date</label>
                <input
                  type="date"
                  min={today}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="ui-field"
                />
              </div>
              <div className="flex items-end">
                <button
                  onClick={handleSearch}
                  className="ui-btn ui-btn--primary w-full"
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
          <div className="max-w-4xl mx-auto pb-16 ui-animate-in">
            <h2 className="ui-title text-lg sm:text-xl font-extrabold text-slate-900 mb-6">
              {searchResults.length > 0
                ? `Available Shuttles from ${fromLocation} to ${toLocation}`
                : `No shuttles found for ${fromLocation} to ${toLocation}`}
            </h2>

            {searchResults.length > 0 ? (
              <div className="space-y-4 sm:space-y-5">
                {searchResults.map((route, index) => (
                  <div
                    key={route._id || route.routeId}
                    className="ui-card ui-card--flat ui-card-pad flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-5 ui-animate-in">
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex-1">
                      <h3 className="ui-title text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2 mb-2">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                          <ShuttleIcon size={14} className="text-white" />
                        </div>
                        {route.from}
                        <ArrowRight size={14} className="text-indigo-400 flex-shrink-0" />
                        {route.to}
                      </h3>
                      <div className="flex flex-wrap gap-3 text-xs sm:text-sm text-slate-600 mb-3">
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
                      className="ui-btn ui-btn--primary whitespace-nowrap"
                    >
                      Select Seats
                      <ArrowRight size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="ui-card ui-card-pad text-center">
                <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                  <ShuttleIcon size={28} className="text-slate-400" />
                </div>
                <p className="text-slate-700">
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
