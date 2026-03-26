import React from 'react';
import { useNavigate } from 'react-router-dom';
import { UserIcon, TruckIcon, ArrowRight } from 'lucide-react';

export function SelectUserType() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950" />
      <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl" />
      <div className="absolute bottom-20 right-1/4 w-72 h-72 bg-purple-600/15 rounded-full blur-3xl" />

      <div className="relative z-10 max-w-lg w-full animate-fade-in-up">
        <div className="text-center mb-10">
          <h1 className="text-3xl lg:text-4xl font-bold text-white mb-3">
            Join <span className="gradient-text-light">UniRoute</span>
          </h1>
          <p className="text-indigo-300/70 text-sm">
            Select your account type to continue with registration
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Passenger Card */}
          <button
            onClick={() => navigate('/user-signup')}
            className="group relative bg-white/5 backdrop-blur-sm border-2 border-white/10 rounded-2xl p-8 text-left flex flex-col h-full hover:border-indigo-400/50 hover:bg-white/10 hover:-translate-y-2 transition-all duration-400 overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl translate-x-10 -translate-y-10 group-hover:bg-indigo-500/20 transition-colors duration-300" />
            <div className="relative z-10 flex flex-col h-full w-full">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-indigo-500/30 transition-all duration-300">
                <UserIcon size={24} className="text-white" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Passenger</h2>
              <p className="text-indigo-300/60 text-sm leading-relaxed mb-4">
                Book tickets, track shuttles, and manage your journeys
              </p>
              <div className="flex items-center text-indigo-400 text-sm font-medium group-hover:text-indigo-300 transition-colors mt-auto pt-2">
                Get started
                <ArrowRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform duration-300" />
              </div>
            </div>
          </button>

          {/* Driver Card */}
          <button
            onClick={() => navigate('/driver-signup')}
            className="group relative bg-white/5 backdrop-blur-sm border-2 border-white/10 rounded-2xl p-8 text-left flex flex-col h-full hover:border-cyan-400/50 hover:bg-white/10 hover:-translate-y-2 transition-all duration-400 overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl translate-x-10 -translate-y-10 group-hover:bg-cyan-500/20 transition-colors duration-300" />
            <div className="relative z-10 flex flex-col h-full w-full">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center mb-5 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-cyan-500/30 transition-all duration-300">
                <TruckIcon size={24} className="text-white" />
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Driver</h2>
              <p className="text-indigo-300/60 text-sm leading-relaxed mb-4">
                Manage routes, update shuttle status, and view passengers
              </p>
              <div className="flex items-center text-cyan-400 text-sm font-medium group-hover:text-cyan-300 transition-colors mt-auto pt-2">
                Get started
                <ArrowRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform duration-300" />
              </div>
            </div>
          </button>
        </div>

        <div className="mt-10 text-center animate-fade-in-up delay-300">
          <p className="text-indigo-300/50 text-sm">
            Already have an account?{' '}
            <button
              onClick={() => navigate('/login')}
              className="text-indigo-400 font-medium hover:text-white transition-colors duration-300"
            >
              Login here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}