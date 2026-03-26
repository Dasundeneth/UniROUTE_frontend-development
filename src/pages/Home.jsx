import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Bus as ShuttleIcon,
  MapPinIcon,
  CalendarIcon,
  CreditCardIcon,
  TicketIcon,
  ArrowRight,
  Shield,
  Zap,
  Clock,
} from 'lucide-react';
import { routes } from "../utils/mockData";
import { useAuth } from "../context/AuthContext";

export function Home() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleBookSeats = () => {
    if (!isAuthenticated) {
      alert("Please login to book seats");
      navigate("/login");
      return;
    }
    navigate("/book-seats");
  };

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=2069&q=80"
            alt="Sri Lankan shuttle on the road"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900/90 via-indigo-900/80 to-purple-900/70" />
        </div>

        {/* Floating particles */}
        <div className="particles">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="particle"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${60 + Math.random() * 40}%`,
                animationDuration: `${8 + Math.random() * 12}s`,
                animationDelay: `${Math.random() * 5}s`,
                width: `${3 + Math.random() * 5}px`,
                height: `${3 + Math.random() * 5}px`,
              }}
            />
          ))}
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 lg:px-8 text-center relative z-10 pt-20">
          <div className="max-w-4xl mx-auto">
            <div className="animate-fade-in-up">
              <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-indigo-200 text-sm font-medium mb-6">
                <Zap size={14} className="mr-2 text-yellow-400" />
                Sri Lanka's #1 University Shuttle Platform
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-white mb-6 animate-fade-in-up delay-100 leading-tight lg:leading-[1.15]">
              Your Campus. <span className="gradient-text-light">Your Shuttle.</span>
              <br className="hidden sm:block" /> Your Way.
            </h1>

            <p className="text-lg sm:text-xl text-indigo-200/90 mb-12 max-w-2xl mx-auto animate-fade-in-up delay-200 leading-relaxed">
              Travel comfortably and safely with UniRoute — the dedicated
              university shuttle management platform designed for students.
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 sm:gap-6 animate-fade-in-up delay-300">
              <button
                onClick={handleBookSeats}
                className="group relative inline-flex items-center justify-center px-8 py-4 w-full sm:w-auto rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-lg shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:-translate-y-1 transition-all duration-300"
              >
                Book Your Seats Now
                <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform duration-300" />
              </button>
              <Link
                to="/track-shuttle"
                className="inline-flex items-center justify-center px-8 py-4 w-full sm:w-auto rounded-xl bg-white/5 backdrop-blur-sm border-2 border-white/20 text-white font-bold text-lg hover:bg-white/10 hover:border-white/40 hover:-translate-y-1 transition-all duration-300"
              >
                Track Your Shuttle
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-6 max-w-lg mx-auto mt-16 animate-fade-in-up delay-500">
              {[
                { value: "5K+", label: "Students" },
                { value: "50+", label: "Routes" },
                { value: "99%", label: "On Time" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <div className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</div>
                  <div className="text-sm text-indigo-300/70 mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-slate-50 to-transparent z-10" />
      </section>

      {/* How It Works Section */}
      <section className="py-20 lg:py-28 bg-white relative">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col items-center text-center mb-16">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-sm font-bold tracking-wide uppercase mb-4 border border-indigo-100">
              Simple Process
            </span>
            <h2 className="text-3xl lg:text-5xl font-black text-slate-900 mb-6 tracking-tight">
              How It Works
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl text-center">
              Book your shuttle in three simple steps and travel with confidence
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { icon: MapPinIcon, title: "Choose Your Route", desc: "Select your departure and arrival locations, along with your preferred travel date.", colorClasses: "from-indigo-100 to-indigo-50 text-indigo-600", step: "01" },
              { icon: ShuttleIcon, title: "Select Your Seats", desc: "Choose from available shuttles and select your preferred seats from the interactive seating map.", colorClasses: "from-purple-100 to-purple-50 text-purple-600", step: "02" },
              { icon: TicketIcon, title: "Get Your E-Ticket", desc: "Complete your payment securely and receive your e-ticket instantly via email or SMS.", colorClasses: "from-cyan-100 to-cyan-50 text-cyan-600", step: "03" },
            ].map((item, index) => (
              <div
                key={item.step}
                className="group relative text-center p-8 rounded-3xl bg-white border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-500 animate-fade-in-up"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                {/* Step number */}
                <div className="absolute -top-3 -right-3 w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 text-white font-bold text-sm flex items-center justify-center shadow-lg">
                  {item.step}
                </div>

                <div className={`w-20 h-20 rounded-2xl bg-gradient-to-br ${item.colorClasses} flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-500`}>
                  <item.icon size={32} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                <p className="text-slate-500 leading-relaxed text-sm">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Routes Section */}
      <section className="py-20 lg:py-28 bg-gradient-to-br from-slate-50 to-indigo-50/30">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col items-center text-center mb-16">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-sm font-bold tracking-wide uppercase mb-4 border border-indigo-100">
              Top Destinations
            </span>
            <h2 className="text-3xl lg:text-5xl font-black text-slate-900 mb-6 tracking-tight">
              Popular Routes
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl text-center">
              Explore our most booked shuttle routes across Sri Lanka
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {routes.slice(0, 6).map((route, index) => (
              <div
                key={route.id}
                className="group relative rounded-3xl overflow-hidden shadow-md hover:shadow-xl hover:shadow-indigo-500/20 transition-all duration-500 animate-fade-in-up aspect-[4/3] flex flex-col justify-end"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                {/* Background Image */}
                <div className="absolute inset-0">
                  <img
                    src={route.image || "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=800&q=80"}
                    alt={`${route.from} to ${route.to}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                </div>

                {/* Card Content */}
                <div className="relative p-6 lg:p-8 mt-auto z-10 w-full">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-xl font-bold text-white drop-shadow-md">{route.from}</span>
                    <div className="flex-1 border-t-2 border-dashed border-white/40 mx-2" />
                    <ArrowRight size={18} className="text-indigo-300 drop-shadow-md" />
                    <div className="flex-1 border-t-2 border-dashed border-white/40 mx-2" />
                    <span className="text-xl font-bold text-white drop-shadow-md">{route.to}</span>
                  </div>

                  <div className="flex gap-5 text-sm font-medium text-slate-200 mb-6 drop-shadow-sm">
                    <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                      <MapPinIcon size={14} className="text-indigo-300" />
                      {route.distance}
                    </span>
                    <span className="flex items-center gap-1.5 bg-black/20 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                      <Clock size={14} className="text-indigo-300" />
                      {route.duration}
                    </span>
                  </div>

                  <div className="flex justify-between items-end">
                    <div>
                      <span className="block text-sm font-medium text-slate-300 mb-1 drop-shadow-sm">Starting from</span>
                      <div className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-amber-400 drop-shadow-md">
                        Rs. {route.price.toLocaleString()}
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        if (!isAuthenticated) {
                          alert("Please login to book seats");
                          navigate("/login");
                          return;
                        }
                        navigate(`/book-seats?from=${route.from}&to=${route.to}`);
                      }}
                      className="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-500/30 hover:-translate-y-0.5 transition-all duration-300"
                    >
                      Book Now
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Link
              to="/routes"
              className="group inline-flex items-center px-8 py-3.5 border-2 border-indigo-600 text-indigo-600 rounded-xl font-semibold hover:bg-indigo-600 hover:text-white transition-all duration-300"
            >
              View All Routes
              <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform duration-300" />
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 lg:py-28 bg-slate-50">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col items-center text-center mb-16">
            <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-indigo-50 text-indigo-600 text-sm font-bold tracking-wide uppercase mb-4 border border-indigo-100">
              Our Features
            </span>
            <h2 className="text-3xl lg:text-5xl font-black text-slate-900 mb-6 tracking-tight">
              Why Choose UniRoute
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl text-center">
              Premium features designed for the best university shuttle experience
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: CreditCardIcon, title: "Secure Payments", desc: "Multiple secure payment options with instant confirmation.", color: "from-green-500 to-emerald-600" },
              { icon: CalendarIcon, title: "Easy Rescheduling", desc: "Hassle-free rescheduling of your bookings when plans change.", color: "from-blue-500 to-indigo-600" },
              { icon: TicketIcon, title: "Instant E-Tickets", desc: "Receive your e-tickets instantly via email or SMS.", color: "from-purple-500 to-violet-600" },
              { icon: ShuttleIcon, title: "Live Tracking", desc: "Track your shuttle in real-time to plan your journey better.", color: "from-orange-500 to-red-500" },
            ].map((feature, index) => (
              <div
                key={feature.title}
                className="group flex flex-col items-center text-center p-8 rounded-3xl bg-white border border-slate-100 shadow-lg shadow-slate-200/40 hover:shadow-2xl hover:shadow-indigo-500/10 hover:-translate-y-1 transition-all duration-500 animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.color} text-white flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-lg transition-transform duration-500`}>
                  <feature.icon size={28} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-20 lg:py-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-700 via-indigo-800 to-purple-900" />

        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl" />

        <div className="container mx-auto px-4 lg:px-8 text-center relative z-10">
          <h2 className="text-3xl lg:text-5xl font-black text-white mb-6 tracking-tight animate-fade-in-up">
            Ready to Book Your Journey?
          </h2>
          <p className="text-xl text-indigo-200/90 mb-10 max-w-2xl mx-auto text-center animate-fade-in-up delay-100 leading-relaxed">
            Join thousands of satisfied travelers who book their shuttle tickets
            with UniRoute every day.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-6 animate-fade-in-up delay-200">
            <button
              onClick={handleBookSeats}
              className="group inline-flex items-center justify-center w-full sm:w-auto px-8 py-4 rounded-xl bg-white text-indigo-700 font-bold text-lg shadow-xl hover:shadow-2xl hover:shadow-white/20 hover:-translate-y-1 transition-all duration-300"
            >
              Book Now
              <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform duration-300" />
            </button>
            <Link
              to="/track-shuttle"
              className="inline-flex items-center justify-center w-full sm:w-auto px-8 py-4 rounded-xl border-2 border-indigo-300/30 bg-white/5 backdrop-blur-sm text-white font-bold text-lg hover:bg-white/10 hover:border-white/50 hover:-translate-y-1 transition-all duration-300"
            >
              Track Your Shuttle
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
