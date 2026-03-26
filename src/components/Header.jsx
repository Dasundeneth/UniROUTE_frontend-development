import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Bus as ShuttleIcon, MenuIcon, UserIcon, X, LogOutIcon, ChevronDown } from 'lucide-react';
import { useAuth } from "../context/AuthContext";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, logout } = useAuth();

  // Scroll detection for glassmorphism effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { path: "/", label: "Home" },
    { path: "/track-shuttle", label: "Track Shuttle" },
    { path: "/book-seats", label: "Book Seats" },
    { path: "/routes", label: "Routes" },
    { path: "/support", label: "Support" },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        isScrolled
          ? "bg-white/95 backdrop-blur-xl shadow-lg shadow-indigo-500/5 border-b border-indigo-100/50"
          : "bg-transparent"
      }`}
    >
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 group"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
              isScrolled ? "bg-indigo-600 text-white" : "bg-white text-indigo-600"
            }`}>
              <ShuttleIcon size={22} className={isScrolled ? "text-white" : "text-indigo-600"} />
            </div>
            <span className={`text-2xl font-black tracking-tight transition-colors duration-300 ${
              isScrolled ? "text-indigo-950" : "text-white"
            }`}>
              UniRoute
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`relative px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 ${
                  isScrolled
                    ? isActive(link.path)
                      ? "text-indigo-600 bg-indigo-50"
                      : "text-slate-600 hover:text-indigo-600 hover:bg-slate-50"
                    : isActive(link.path)
                    ? "text-white bg-white/15"
                    : "text-indigo-50 hover:text-white hover:bg-white/10"
                }`}
              >
                {link.label}
                {isActive(link.path) && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-current" />
                )}
              </Link>
            ))}
            {isAuthenticated && (
              <Link
                to="/user/userprofile"
                className={`relative px-4 py-2 rounded-lg font-medium text-sm transition-all duration-300 ${
                  isScrolled
                    ? isActive("/user/userprofile") ? "text-indigo-600 bg-indigo-50" : "text-slate-600 hover:text-indigo-600 hover:bg-slate-50"
                    : isActive("/user/userprofile") ? "text-white bg-white/15" : "text-indigo-50 hover:text-white hover:bg-white/10"
                }`}
              >
                Dashboard
              </Link>
            )}
          </nav>

          {/* Auth Buttons */}
          <div className="hidden lg:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <div className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border transition-colors ${
                  isScrolled ? "bg-slate-50 border-slate-200" : "bg-white/10 border-white/20 backdrop-blur-sm"
                }`}>
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                    isScrolled ? "bg-indigo-100 text-indigo-600" : "bg-white/20 text-white"
                  }`}>
                    {(user?.name || user?.firstName || "U").charAt(0).toUpperCase()}
                  </div>
                  <span className={`font-medium text-sm ${
                    isScrolled ? "text-slate-700" : "text-white"
                  }`}>
                    {user?.name || user?.firstName || "User"}
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className={`px-4 py-2 rounded-xl font-medium text-sm flex items-center transition-all duration-300 hover:-translate-y-0.5 ${
                    isScrolled
                      ? "border-2 border-slate-200 text-slate-600 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                      : "border-2 border-white/30 text-white hover:bg-white/20"
                  }`}
                >
                  <LogOutIcon size={16} className="mr-2" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate("/login")}
                  className={`px-6 py-2.5 rounded-xl font-medium text-sm transition-all duration-300 hover:-translate-y-0.5 ${
                    isScrolled
                      ? "border-2 border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                      : "border-2 border-white/40 text-white hover:bg-white/10 backdrop-blur-sm"
                  }`}
                >
                  Login
                </button>
                <button
                  onClick={() => navigate("/signup")}
                  className={`px-6 py-2.5 rounded-xl font-bold text-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg ${
                    isScrolled
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:shadow-indigo-500/25 border-2 border-transparent"
                      : "bg-white text-indigo-700 hover:shadow-white/25 border-2 border-white"
                  }`}
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className={`lg:hidden p-2 rounded-xl transition-all duration-300 z-50 ${
              isScrolled || isMenuOpen ? "text-slate-800 bg-slate-100 hover:bg-slate-200" : "text-white hover:bg-white/20"
            }`}
            onClick={toggleMenu}
          >
            <div className="relative w-6 h-6">
              <MenuIcon
                size={24}
                className={`absolute inset-0 transition-all duration-300 ${
                  isMenuOpen ? "opacity-0 rotate-90 scale-0" : "opacity-100 rotate-0 scale-100"
                }`}
              />
              <X
                size={24}
                className={`absolute inset-0 transition-all duration-300 ${
                  isMenuOpen ? "opacity-100 rotate-0 scale-100" : "opacity-0 -rotate-90 scale-0"
                }`}
              />
            </div>
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        <div
          className={`lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity duration-300 ${
            isMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
          }`}
          onClick={toggleMenu}
        />

        {/* Mobile Menu Panel */}
        <div
          className={`lg:hidden fixed top-0 right-0 bottom-0 w-[280px] bg-white shadow-2xl z-50 transform transition-transform duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] flex flex-col ${
            isMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="p-6 pb-4 border-b border-slate-100">
            <Link to="/" className="flex items-center gap-2" onClick={toggleMenu}>
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
                <ShuttleIcon size={18} className="text-white" />
              </div>
              <span className="text-xl font-black text-indigo-950">UniRoute</span>
            </Link>
          </div>
          
          <nav className="flex-1 overflow-y-auto py-4 px-3 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={toggleMenu}
                className={`px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200 ${
                  isActive(link.path)
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && (
              <Link
                to="/user/userprofile"
                onClick={toggleMenu}
                className={`px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-200 ${
                  isActive("/user/userprofile")
                    ? "bg-indigo-50 text-indigo-600"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                Dashboard
              </Link>
            )}
          </nav>

          <div className="p-4 border-t border-slate-100 bg-slate-50">
            {isAuthenticated ? (
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 px-2 py-1">
                  <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                    {(user?.name || user?.firstName || "U").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-800">{user?.name || user?.firstName || "User"}</div>
                    <div className="text-xs text-slate-500">Passenger Account</div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center text-red-600 bg-red-50 hover:bg-red-100 transition-colors"
                >
                  <LogOutIcon size={16} className="mr-2" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <button
                  onClick={() => { toggleMenu(); navigate("/login"); }}
                  className="w-full py-3 rounded-xl font-semibold text-sm border-2 border-indigo-100 text-indigo-600 hover:bg-indigo-50 transition-colors"
                >
                  Login
                </button>
                <button
                  onClick={() => { toggleMenu(); navigate("/signup"); }}
                  className="w-full py-3 rounded-xl font-bold text-sm bg-indigo-600 text-white hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
