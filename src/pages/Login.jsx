import { Bus as Shuttle, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ForgotPassword from "../components/ForgotPassword";
import UserService from "../services/UserService";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";

const validateEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const trimmedEmail = email.trim();

  if (trimmedEmail.length > 254) return false; // RFC 5321
  if (trimmedEmail.startsWith(".") || trimmedEmail.endsWith(".")) return false;
  if (trimmedEmail.includes("..")) return false;

  return emailRegex.test(trimmedEmail);
};

const validateLoginForm = (formData) => {
  const errors = {};

  // Email validation
  if (!formData.email?.trim()) {
    errors.email = "Email is required";
  } else if (!validateEmail(formData.email)) {
    errors.email = "Please enter a valid email address";
  } else if (formData.email.trim().length > 254) {
    errors.email = "Email address is too long";
  }

  // Password validation
  if (!formData.password) {
    errors.password = "Password is required";
  } else if (formData.password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (formData.password.length > 128) {
    errors.password = "Password is too long";
  }

  return errors;
};

const Login = ({ onLogin, onSwitchToSignup }) => {
  const navigate = useNavigate();
  const [currentView, setCurrentView] = useState("login");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);

  const normalizeRole = (role) => {
    if (!role) return null;
    const normalizedRole = role.toLowerCase().trim();

    if (normalizedRole === "admin" || normalizedRole.includes("admin"))
      return "admin";
    if (normalizedRole === "passenger") return "passenger";
    if (normalizedRole === "driver") return "driver";
    if (normalizedRole === "operator") return "operator";

    return normalizedRole;
  };

  // Check for account lockout
  useEffect(() => {
    const lockoutTime = localStorage.getItem("loginLockoutTime");
    if (lockoutTime) {
      const lockoutEnd = new Date(lockoutTime);
      const now = new Date();

      if (now < lockoutEnd) {
        setIsLocked(true);
        const remainingTime = Math.ceil((lockoutEnd - now) / 1000 / 60);
        setErrors({
          general: `Too many failed login attempts. Please try again in ${remainingTime} minute(s).`,
        });

        // Auto-unlock after time expires
        setTimeout(() => {
          setIsLocked(false);
          setErrors({});
          localStorage.removeItem("loginLockoutTime");
          setLoginAttempts(0);
        }, lockoutEnd - now);
      } else {
        localStorage.removeItem("loginLockoutTime");
        setIsLocked(false);
      }
    }
  }, []);

  const handleGoogleLogin = useCallback(
    async (response) => {
      try {
        setLoading(true);
        setErrors({});

        if (!response.credential) {
          throw new Error("No credential received from Google");
        }

        console.log("Google login credential received");

        const result = await fetch("http://localhost:8000/api/v1/auth/google", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            credential: response.credential,
            userData: {},
          }),
        });

        const data = await result.json();
        console.log("Google login response:", data);

        if (data.success && data.token && data.user) {
          const user = data.user;
          const token = data.token;

          console.log("Google login successful for:", user.email);

          const essentialUserData = {
            _id: user._id || user.id,
            id: user._id || user.id,
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            email: user.email,
            role: user.role || "passenger",
            phoneNumber: user.phoneNumber || "",
            isActive: user.isActive !== false,
            isGoogleUser: user.isGoogleUser || false,
            createdAt: user.createdAt || new Date().toISOString(),
          };

          localStorage.setItem("userInfo", JSON.stringify(essentialUserData));
          localStorage.setItem("user", JSON.stringify(essentialUserData));
          localStorage.setItem("token", token);
          localStorage.setItem("authToken", token);
          localStorage.setItem("userId", essentialUserData._id);
          localStorage.setItem("user_id", essentialUserData._id);

          // Reset login attempts on success
          setLoginAttempts(0);
          localStorage.removeItem("loginLockoutTime");

          if (typeof onLogin === "function") {
            onLogin(essentialUserData);
          }

          const userRole = essentialUserData.role;
          const normalizedRole = normalizeRole(userRole);

          const isAdminUser =
            normalizedRole === "admin" ||
            essentialUserData.email?.toLowerCase().includes("admin");

          setTimeout(() => {
            if (isAdminUser || normalizedRole === "admin") {
              navigate("/admin/admindashboard", { replace: true });
            } else if (normalizedRole === "driver") {
              navigate("/driver/profile", { replace: true });
            } else if (normalizedRole === "operator") {
              navigate("/operator/dashboard", { replace: true });
            } else {
              navigate("/user/userprofile", { replace: true });
            }
          }, 500);
        } else {
          throw new Error(data.message || "Google login failed");
        }
      } catch (error) {
        console.error("Google login error:", error);
        let errorMessage = "Google login failed. Please try again.";

        if (error.message.includes("User not found")) {
          errorMessage =
            "No account found with this Google account. Please sign up first.";
        } else if (error.message.includes("token")) {
          errorMessage = "Google authentication failed. Please try again.";
        }

        setErrors({ general: errorMessage });
      } finally {
        setLoading(false);
      }
    },
    [navigate, onLogin]
  );

  useEffect(() => {
    const initializeGoogleSignIn = () => {
      if (window.google?.accounts?.id) {
        try {
          window.google.accounts.id.initialize({
            client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
            callback: handleGoogleLogin,
            auto_select: false,
            cancel_on_tap_outside: true,
          });
        } catch (error) {
          console.error("Failed to initialize Google Sign-In:", error);
          setErrors({ general: "Failed to initialize Google Sign-In" });
        }
      }
    };

    if (window.google?.accounts?.id) {
      initializeGoogleSignIn();
    } else {
      const existingScript = document.querySelector(
        'script[src="https://accounts.google.com/gsi/client"]'
      );

      if (!existingScript) {
        const script = document.createElement("script");
        script.src = "https://accounts.google.com/gsi/client";
        script.async = true;
        script.defer = true;
        script.onload = () => {
          console.log("Google script loaded for login");
          setTimeout(initializeGoogleSignIn, 100);
        };
        script.onerror = () => {
          console.error("Failed to load Google script");
          setErrors({
            general:
              "Failed to load Google Sign-In. Please check your internet connection.",
          });
        };
        document.head.appendChild(script);
      }
    }

    return () => {
      if (window.google?.accounts?.id) {
        try {
          window.google.accounts.id.cancel();
        } catch {
          // Silent error handling
        }
      }
    };
  }, [handleGoogleLogin]);

  const handleSwitchToForgotPassword = () => {
    console.log("Switching to forgot password view");
    setCurrentView("forgot-password");
  };

  const handleBackToLogin = () => {
    console.log("Switching back to login view");
    setCurrentView("login");
    setErrors({});
  };

  const handleGoogleLoginClick = () => {
    if (isLocked) {
      return;
    }

    if (window.google?.accounts?.id) {
      try {
        window.google.accounts.id.prompt((notification) => {
          if (notification.isNotDisplayed()) {
            console.log(
              "Google Sign-In prompt not displayed:",
              notification.getNotDisplayedReason()
            );
            setErrors({
              general:
                "Google Sign-In popup was blocked. Please check your popup blocker settings and try again.",
            });
          } else if (notification.isSkippedMoment()) {
            console.log(
              "Google Sign-In prompt skipped:",
              notification.getSkippedReason()
            );
          }
        });
      } catch (error) {
        console.error("Error showing Google prompt:", error);
        setErrors({
          general: "Failed to show Google Sign-In. Please try again.",
        });
      }
    } else {
      setErrors({
        general:
          "Google Sign-In is not available. Please refresh the page and try again.",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if locked
    if (isLocked) {
      return;
    }

    setLoading(true);
    setErrors({});

    // Validate form
    const newErrors = validateLoginForm(formData);

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    // Clean and prepare data
    const cleanedData = {
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
    };

    try {
      console.log("Starting login process");
      console.log("Login credentials:", {
        email: cleanedData.email,
        password: "***",
      });

      const result = await UserService.login(cleanedData);

      if (result?.success && result?.data?.token && result?.data?.user) {
        const user = result.data.user;
        const token = result.data.token;

        // Reset login attempts on success
        setLoginAttempts(0);
        localStorage.removeItem("loginLockoutTime");

        try {
          const essentialUserData = {
            _id: user._id || user.id || `temp_${Date.now()}`,
            id: user._id || user.id || `temp_${Date.now()}`,
            firstName: user.firstName || "",
            lastName: user.lastName || "",
            email: user.email || cleanedData.email,
            role: user.role || user.userType || user.accountType || "passenger",
            phoneNumber: user.phoneNumber || user.phone || "",
            isActive: user.isActive !== false,
            createdAt: user.createdAt || new Date().toISOString(),
          };

          localStorage.setItem("userInfo", JSON.stringify(essentialUserData));
          localStorage.setItem("user", JSON.stringify(essentialUserData));
          localStorage.setItem("token", token);
          localStorage.setItem("authToken", token);
          localStorage.setItem("userId", essentialUserData._id);
          localStorage.setItem("user_id", essentialUserData._id);

          if (typeof onLogin === "function") {
            onLogin(essentialUserData);
          }

          const userRole = essentialUserData.role;
          const normalizedRole = normalizeRole(userRole);

          const isAdminUser =
            normalizedRole === "admin" ||
            essentialUserData.email?.toLowerCase().includes("admin") ||
            essentialUserData.email === "admin2@gmail.com";

          setTimeout(() => {
            if (isAdminUser || normalizedRole === "admin") {
              navigate("/admin/admindashboard", { replace: true });
            } else if (normalizedRole === "driver") {
              navigate("/driver/profile", { replace: true });
            } else if (normalizedRole === "operator") {
              navigate("/operator/dashboard", { replace: true });
            } else {
              navigate("/user/userprofile", { replace: true });
            }
          }, 500);
        } catch (storageError) {
          console.error("Storage error:", storageError);
          setErrors({
            general: "Failed to save login data. Please try again.",
          });
        }
      } else {
        // Handle failed login attempt
        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);

        // Lock account after 5 failed attempts
        if (newAttempts >= 5) {
          const lockoutEnd = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
          localStorage.setItem("loginLockoutTime", lockoutEnd.toISOString());
          setIsLocked(true);
          setErrors({
            general:
              "Too many failed login attempts. Your account has been temporarily locked for 15 minutes.",
          });
        } else {
          console.error("Login failed:", result);
          const errorMessage =
            result?.message ||
            result?.error?.message ||
            "Invalid email or password";

          const remainingAttempts = 5 - newAttempts;
          setErrors({
            general: `${errorMessage}. ${remainingAttempts} attempt(s) remaining before temporary lockout.`,
          });
        }
      }
    } catch (err) {
      console.error("Login exception:", err);

      const newAttempts = loginAttempts + 1;
      setLoginAttempts(newAttempts);

      let errorMessage = "Something went wrong. Please try again.";

      if (err.response?.status === 401) {
        errorMessage = "Invalid email or password";
      } else if (err.response?.status === 429) {
        errorMessage = "Too many login attempts. Please wait and try again.";
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }

      // Lock after 5 attempts
      if (newAttempts >= 5) {
        const lockoutEnd = new Date(Date.now() + 15 * 60 * 1000);
        localStorage.setItem("loginLockoutTime", lockoutEnd.toISOString());
        setIsLocked(true);
        setErrors({
          general:
            "Too many failed login attempts. Your account has been temporarily locked for 15 minutes.",
        });
      } else {
        const remainingAttempts = 5 - newAttempts;
        setErrors({
          general: `${errorMessage}. ${remainingAttempts} attempt(s) remaining before temporary lockout.`,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (errors.general) setErrors((prev) => ({ ...prev, general: "" }));
  };

  if (currentView === "forgot-password") {
    return <ForgotPassword onBackToLogin={handleBackToLogin} />;
  }

  return (
    <>
      <Header />
      <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden">
        {/* Animated gradient background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 animate-gradient" />
        <div className="absolute top-20 right-20 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl animate-float-slow" />
        <div className="absolute bottom-20 left-20 w-60 h-60 bg-purple-600/20 rounded-full blur-3xl animate-float" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-3xl" />

        <div className="relative z-10 w-full max-w-lg mt-28 animate-scale-in">
          <div className="glass-card rounded-3xl overflow-hidden bg-white/95 shadow-2xl">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 p-8 text-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-30">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
              </div>
              <div className="relative z-10">
                <div className="flex justify-center mb-4">
                  <div className="bg-white/15 backdrop-blur-sm rounded-2xl p-3 border border-white/20">
                    <Shuttle className="w-8 h-8 text-white" />
                  </div>
                </div>
                <h1 className="text-2xl font-bold text-white mb-1">Welcome Back</h1>
                <p className="text-indigo-200 text-sm">
                  Sign in to continue your journey
                </p>
              </div>
            </div>

            <div className="p-8">
              {errors.general && (
                <div className="bg-red-50 border border-red-200/80 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm animate-fade-in-down flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-red-100 text-red-500 flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-bold">!</span>
                  {errors.general}
                </div>
              )}

              {loginAttempts > 0 && loginAttempts < 5 && !errors.general && (
                <div className="bg-amber-50 border border-amber-200/80 text-amber-700 px-4 py-3 rounded-xl mb-5 text-sm animate-fade-in-down">
                  ⚠️ Warning: {5 - loginAttempts} login attempt(s) remaining
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Email Address
                    </label>
                    <div className="relative group">
                      <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-indigo-500 transition-colors duration-200" />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        disabled={isLocked}
                        className={`w-full pl-12 pr-4 py-3.5 bg-slate-50 border-2 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm ${
                          errors.email ? "border-red-400 bg-red-50/50" : "border-slate-200"
                        } ${isLocked ? "bg-slate-100 cursor-not-allowed opacity-60" : ""}`}
                        placeholder="you@university.edu"
                        autoComplete="email"
                      />
                    </div>
                    {errors.email && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.email}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">
                      Password
                    </label>
                    <div className="relative group">
                      <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5 group-focus-within:text-indigo-500 transition-colors duration-200" />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        disabled={isLocked}
                        className={`w-full pl-12 pr-12 py-3.5 bg-slate-50 border-2 rounded-xl focus:outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm ${
                          errors.password ? "border-red-400 bg-red-50/50" : "border-slate-200"
                        } ${isLocked ? "bg-slate-100 cursor-not-allowed opacity-60" : ""}`}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={isLocked}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-slate-400 hover:text-indigo-600 transition-colors duration-200 disabled:cursor-not-allowed"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-red-500 text-xs mt-1.5 ml-1">{errors.password}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <input
                        id="remember-me"
                        name="remember-me"
                        type="checkbox"
                        disabled={isLocked}
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded disabled:cursor-not-allowed"
                      />
                      <label
                        htmlFor="remember-me"
                        className={`ml-2 block text-sm text-slate-600 ${isLocked ? "opacity-50" : ""}`}
                      >
                        Remember me
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={handleSwitchToForgotPassword}
                      disabled={loading || isLocked}
                      className="text-sm text-indigo-600 hover:text-indigo-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading || isLocked}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3.5 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none flex items-center justify-center"
                  >
                    {loading ? (
                      <>
                        <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white mr-2"></div>
                        Signing in...
                      </>
                    ) : isLocked ? (
                      "Account Temporarily Locked"
                    ) : (
                      "Sign In"
                    )}
                  </button>

                  <div className="mt-6">
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200" />
                      </div>
                      <div className="relative flex justify-center text-sm">
                        <span className="px-3 bg-white text-slate-400 text-xs">
                          Or continue with
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleLoginClick}
                      disabled={loading || isLocked}
                      className="mt-4 w-full flex items-center justify-center px-4 py-3 border-2 border-slate-200 rounded-xl bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 hover:-translate-y-0.5 focus:outline-none focus:ring-4 focus:ring-slate-500/10 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
                    >
                      <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                      {loading ? "Connecting..." : "Continue with Google"}
                    </button>
                  </div>
                </div>
              </form>

              <div className="mt-6 text-center">
                <p className="text-slate-500 text-sm">
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={onSwitchToSignup}
                    disabled={loading || isLocked}
                    className="text-indigo-600 hover:text-indigo-700 font-semibold transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Sign up here
                  </button>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Login;
