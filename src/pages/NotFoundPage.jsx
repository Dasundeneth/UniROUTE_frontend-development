import { ArrowLeft, Bus as Shuttle, Home, Search, MapPin } from 'lucide-react';
import { useNavigate } from "react-router-dom";

const NotFoundPage = () => {
  const navigate = useNavigate();

  const handleGoHome = () => navigate("/");
  const handleGoBack = () => navigate(-1);
  const handleGoToLogin = () => navigate("/login");

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-indigo-50/50 to-purple-50/30" />
      
      {/* Decorative elements */}
      <div className="absolute top-20 right-20 w-72 h-72 bg-indigo-200/30 rounded-full blur-3xl" />
      <div className="absolute bottom-20 left-20 w-56 h-56 bg-purple-200/30 rounded-full blur-3xl" />
      
      {/* Floating map pins */}
      <div className="absolute top-1/4 left-1/6 animate-float opacity-10">
        <MapPin size={40} className="text-indigo-600" />
      </div>
      <div className="absolute bottom-1/3 right-1/5 animate-float-slow opacity-10">
        <MapPin size={32} className="text-purple-600" />
      </div>

      <div className="relative z-10 max-w-lg w-full text-center animate-fade-in-up">
        {/* 404 Display */}
        <div className="mb-8 relative">
          <div className="text-[10rem] sm:text-[12rem] font-black leading-none gradient-text select-none">
            404
          </div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-float">
            <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-4 shadow-xl shadow-indigo-500/20">
              <Shuttle className="w-10 h-10 text-white" />
            </div>
          </div>
        </div>

        {/* Card */}
        <div className="glass-card rounded-3xl p-8 lg:p-10 mb-6 animate-fade-in-up delay-200">
          <h1 className="text-3xl font-bold text-slate-900 mb-3">
            Route Not Found
          </h1>
          <p className="text-slate-500 mb-8 leading-relaxed">
            Oops! The page you're looking for seems to have taken a different
            route. It might have been moved or doesn't exist.
          </p>

          <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-5 mb-8 text-left border border-indigo-100">
            <h3 className="text-sm font-semibold text-indigo-800 mb-3 flex items-center gap-2">
              <Search size={14} />
              What you can do
            </h3>
            <ul className="text-sm text-indigo-700/80 space-y-2">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Check the URL for typos
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Go back to the previous page
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" /> Return to the homepage
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <button
              onClick={handleGoHome}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3.5 px-6 rounded-xl font-semibold hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2"
            >
              <Home className="w-5 h-5" />
              Go to Homepage
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={handleGoBack}
                className="bg-slate-100 text-slate-700 py-3 px-4 rounded-xl font-medium hover:bg-slate-200 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-1.5 text-sm"
              >
                <ArrowLeft className="w-4 h-4" />
                Go Back
              </button>
              <button
                onClick={handleGoToLogin}
                className="bg-white border-2 border-indigo-200 text-indigo-600 py-3 px-4 rounded-xl font-medium hover:bg-indigo-50 hover:border-indigo-300 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-1.5 text-sm"
              >
                Login
              </button>
            </div>
          </div>
        </div>

        <div className="text-center animate-fade-in-up delay-400">
          <p className="text-sm text-slate-400 mb-1.5">
            Still having trouble? Contact our support team.
          </p>
          <a
            href="mailto:support@uniroute.lk"
            className="text-indigo-600 hover:text-indigo-700 text-sm font-medium transition-colors duration-300"
          >
            support@uniroute.lk
          </a>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
