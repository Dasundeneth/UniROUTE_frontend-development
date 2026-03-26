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
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-800 to-purple-800 pt-32 lg:pt-40 pb-16 lg:pb-24 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <h1 className="text-3xl lg:text-5xl font-black text-white mb-4 tracking-tight animate-fade-in-up">
            Shuttle Routes
          </h1>
          <p className="text-indigo-200/90 text-lg max-w-xl mx-auto animate-fade-in-up delay-100">
            Explore all available shuttle routes across Sri Lanka
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 lg:px-8 -mt-12 relative z-20">
        {/* Search Form */}
        <div className="max-w-4xl mx-auto mb-12 animate-fade-in-up delay-200">
          <div className="glass-card rounded-2xl p-6 lg:p-8 shadow-xl">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  From
                </label>
                <select
                  value={fromLocation}
                  onChange={(e) => setFromLocation(e.target.value)}
                  className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm"
                >
                  <option value="">All departure locations</option>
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
                  <option value="">All arrival locations</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleSearch}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-6 rounded-xl font-semibold hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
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
          <h2 className="text-xl font-bold text-slate-800 mb-6 animate-fade-in">
            {filteredRoutes.length > 0
              ? `${filteredRoutes.length} Routes Found`
              : "No Routes Found"}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredRoutes.map((route, index) => (
              <div
                key={route._id}
                className="group relative rounded-2xl overflow-hidden card-hover animate-fade-in-up"
                style={{ animationDelay: `${index * 80}ms` }}
              >
                {/* Background Image */}
                <div className="absolute inset-0">
                  <img
                    src={route.image || "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=800&q=80"}
                    alt={`${route.from} to ${route.to}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/20" />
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
                      className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-0.5 transition-all duration-300"
                    >
                      View Shuttles
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredRoutes.length === 0 && (
            <div className="glass-card rounded-2xl p-12 text-center animate-fade-in-up">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-4">
                <MapIcon size={28} className="text-slate-400" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">No Routes Found</h3>
              <p className="text-slate-500 text-sm">
                Try changing your search criteria or check back later for new routes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
