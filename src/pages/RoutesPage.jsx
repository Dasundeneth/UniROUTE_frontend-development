import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapIcon, SearchIcon, ArrowRightIcon, TruckIcon, MapPin, Clock } from 'lucide-react';
import axios from "axios";

export function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [filteredRoutes, setFilteredRoutes] = useState([]);
  const [locations, setLocations] = useState([]);
  const [fromLocation, setFromLocation] = useState("");
  const [toLocation, setToLocation] = useState("");

  const fetchRoutes = async () => {
    try {
      const res = await axios.get("http://localhost:8000/api/routes");
      setRoutes(res.data);
      setFilteredRoutes(res.data);
      const allLocations = Array.from(
        new Set(res.data.flatMap((r) => [r.from, r.to]))
      );
      setLocations(allLocations);
    } catch (err) {
      console.error("Error fetching routes:", err);
    }
  };

  useEffect(() => {
    fetchRoutes();
  }, []);

  const handleSearch = () => {
    if (!fromLocation && !toLocation) {
      setFilteredRoutes(routes);
      return;
    }
    const filtered = routes.filter((route) => {
      const matchesFrom = !fromLocation || route.from === fromLocation;
      const matchesTo = !toLocation || route.to === toLocation;
      return matchesFrom && matchesTo;
    });
    setFilteredRoutes(filtered);
  };

  return (
    <div className="min-h-screen">
      <div className="ui-hero">
        <div className="ui-container ui-hero-inner">
          <h1 className="ui-hero-title text-3xl sm:text-4xl lg:text-6xl ui-animate-in">Shuttle Routes</h1>
          <p className="ui-hero-subtitle mx-auto ui-animate-in delay-100">
            Explore available shuttle routes across Sri Lanka.
          </p>
        </div>
      </div>

      <div className="ui-container -mt-10 relative z-20">
        {/* Search Form */}
        <div className="max-w-4xl mx-auto mb-10 sm:mb-12 ui-animate-in delay-200">
          <div className="ui-card ui-card-pad">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5">
              <div>
                <label className="ui-label">From</label>
                <select
                  value={fromLocation}
                  onChange={(e) => setFromLocation(e.target.value)}
                  className="ui-field"
                >
                  <option value="">All departure locations</option>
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
                  <option value="">All arrival locations</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleSearch}
                  className="ui-btn ui-btn--primary w-full"
                >
                  <SearchIcon size={18} />
                  Search Routes
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Routes List */}
        <div className="max-w-5xl mx-auto pb-16">
          <h2 className="ui-title text-xl font-extrabold text-slate-900 mb-6">
            {filteredRoutes.length > 0
              ? `${filteredRoutes.length} Routes Found`
              : "No Routes Found"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredRoutes.map((route, index) => (
              <div
                key={route._id}
                className="group relative rounded-[22px] overflow-hidden ui-animate-in"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                {/* Background Image */}
                <div className="absolute inset-0">
                  <img
                    src={route.image || "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=800&q=80"}
                    alt={`${route.from} to ${route.to}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/55 to-black/25" />
                </div>

                {/* Card Content */}
                <div className="relative p-6 pt-20 text-white">
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-lg font-bold">{route.from}</span>
                    <div className="flex-1 border-t border-dashed border-white/30" />
                    <ArrowRightIcon size={16} className="text-indigo-400" />
                    <div className="flex-1 border-t border-dashed border-white/30" />
                    <span className="text-lg font-bold">{route.to}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2">
                      <div className="text-xs text-slate-300 flex items-center gap-1"><MapPin size={10} /> Distance</div>
                      <div className="font-medium text-sm">{route.distance}</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2">
                      <div className="text-xs text-slate-300 flex items-center gap-1"><Clock size={10} /> Duration</div>
                      <div className="font-medium text-sm">{route.duration}</div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2">
                      <div className="text-xs text-slate-300">Ticket Price</div>
                      <div className="font-semibold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-400">
                        Rs. {route.price?.toLocaleString()}
                      </div>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-lg px-3 py-2">
                      <div className="text-xs text-slate-300">Frequency</div>
                      <div className="font-medium text-sm">Every 30 mins</div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t border-white/10">
                    <div className="flex items-center text-slate-300 text-xs gap-1.5">
                      <TruckIcon size={14} />
                      <span>Multiple shuttle types</span>
                    </div>
                    <Link
                      to={`/book-seats?from=${route.from}&to=${route.to}`}
                      className="ui-btn ui-btn--primary"
                    >
                      View Shuttles
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredRoutes.length === 0 && (
            <div className="ui-card ui-card-pad text-center ui-animate-in">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <MapIcon size={28} className="text-slate-400" />
              </div>
              <h3 className="ui-title text-lg font-extrabold text-slate-900 mb-2">No Routes Found</h3>
              <p className="text-slate-600 text-sm">
                Try changing your search criteria or check back later for new routes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
