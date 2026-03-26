import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
  HelpCircle as HelpCircleIcon,
  MessageCircle as MessageCircleIcon,
  CheckCircle as CheckCircleIcon,
  Phone as PhoneIcon,
  Mail as MailIcon,
  MapPin as MapPinIcon,
  Bot as BotIcon,
  X as XIcon,
  User as UserIcon,
  Send as SendIcon,
  ChevronDown,
} from 'lucide-react';

function Support() {
  const [activeTab, setActiveTab] = useState("faq");
  const [openFaq, setOpenFaq] = useState(null);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    {
      role: "bot",
      content:
        "Hello! I'm ShuttleBuddy, your AI assistant. How can I help you today?",
    },
  ]);
  const [userInput, setUserInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const chatEndRef = useRef(null);
  const navigate = useNavigate();

  const [inputs, setInputs] = useState({
    name: "",
    gmail: "",
    Contact: "",
    Subject: "",
    Message: "",
  });

  // Get user data from localStorage
  useEffect(() => {
    const getUserData = () => {
      try {
        const userInfo = localStorage.getItem("userInfo");
        if (userInfo) {
          const user = JSON.parse(userInfo);
          setInputs((prev) => ({
            ...prev,
            name:
              user.name ||
              `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
              "",
            gmail: user.email || "",
            Contact: user.phone || user.phoneNumber || "",
          }));
          const userId = user._id || user.id;
          if (userId && !localStorage.getItem("userId")) {
            localStorage.setItem("userId", userId);
          }
        }
      } catch (err) {
        console.error("Error loading user data:", err);
      }
    };

    getUserData();
  }, []);

  const handleChange = (e) => {
    setInputs((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError("");
  };

  const sendRequest = async () => {
    try {
      let userId =
        localStorage.getItem("userId") || localStorage.getItem("user_id");

      if (!userId) {
        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        userId = userInfo._id || userInfo.id || null;
        if (userId) {
          localStorage.setItem("userId", userId);
        }
      }

      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/contactUser`,
        {
          name: inputs.name,
          gmail: inputs.gmail,
          Contact: inputs.Contact,
          Subject: inputs.Subject,
          Message: inputs.Message,
          userId: userId || null,
          status: "Open",
          category: "General Inquiry",
          priority: "medium",
        }
      );

      return response.data;
    } catch (err) {
      console.error("Error sending message:", err);
      throw err;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !inputs.name ||
      !inputs.gmail ||
      !inputs.Contact ||
      !inputs.Subject ||
      !inputs.Message
    ) {
      setError("Please fill in all fields");
      return;
    }

    try {
      setIsSubmitting(true);
      setError("");

      const result = await sendRequest();

      if (result.success) {
        setFormSubmitted(true);

        const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
        setInputs({
          name:
            userInfo.name ||
            `${userInfo.firstName || ""} ${userInfo.lastName || ""}`.trim() ||
            "",
          gmail: userInfo.email || "",
          Contact: userInfo.phone || userInfo.phoneNumber || "",
          Subject: "",
          Message: "",
        });

        setTimeout(() => {
          setFormSubmitted(false);
          navigate("/user/userprofile?tab=support");
        }, 3000);
      } else {
        setError(result.message || "Failed to submit support ticket");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to submit support ticket. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;

    setChatMessages((prev) => [...prev, { role: "user", content: userInput }]);
    const lowerInput = userInput.toLowerCase();
    let botResponse;

    if (lowerInput.includes("book") || lowerInput.includes("ticket")) {
      botResponse =
        "You can book tickets on our 'Book Seats' page — choose your route and travel date.";
    } else if (lowerInput.includes("cancel")) {
      botResponse =
        "You can cancel bookings up to 4 hours before departure via 'My Bookings'. A 10% fee applies.";
    } else if (lowerInput.includes("refund")) {
      botResponse =
        "Refunds are processed within 3–5 business days to your original payment method.";
    } else if (lowerInput.includes("track")) {
      botResponse =
        "Track your shuttle in real-time on the 'Track Shuttle' page using your booking ID.";
    } else if (lowerInput.includes("payment")) {
      botResponse =
        "We accept credit/debit cards, mobile banking, and e-wallets — all securely processed.";
    } else if (lowerInput.includes("contact")) {
      botResponse =
        "You can reach us anytime at +94 11 234 5678 or support@uniroute.lk.";
    } else if (["hi", "hello", "hey"].some((w) => lowerInput.includes(w))) {
      botResponse = "Hello! How can I help you today?";
    } else {
      botResponse =
        "I'm not sure I understand. Try asking about booking, cancellations, or payments.";
    }

    setTimeout(() => {
      setChatMessages((prev) => [
        ...prev,
        { role: "bot", content: botResponse },
      ]);
    }, 1000);
    setUserInput("");
  };

  const faqData = [
    {
      question: "How do I book a shuttle ticket?",
      answer:
        "Go to the 'Book Seats' page, choose your route and date, select a shuttle, and complete the payment.",
    },
    {
      question: "Can I cancel my booking?",
      answer:
        "Yes, up to 4 hours before departure. A 10% cancellation fee applies.",
    },
    {
      question: "How can I track my shuttle?",
      answer:
        "Use the 'Track Shuttle' page and enter your shuttle number or booking ID.",
    },
    {
      question: "What payment methods are accepted?",
      answer:
        "We accept credit/debit cards, mobile banking, and e-wallets — all encrypted.",
    },
    {
      question: "How do I get my e-ticket?",
      answer:
        "After payment, your e-ticket will be emailed and available in your dashboard.",
    },
  ];

  return (
    <div className="min-h-screen pb-20">
      {/* Hero Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-800 to-purple-800 pt-32 lg:pt-40 pb-20 lg:pb-28 relative overflow-hidden mb-8">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10 text-center">
          <h1 className="text-3xl lg:text-5xl font-black text-white mb-4 tracking-tight animate-fade-in-up">
            Customer Support
          </h1>
          <p className="text-indigo-200/90 text-lg max-w-xl mx-auto animate-fade-in-up delay-100">
            We're here to help you with any questions or issues
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-5xl mx-auto mb-12 px-4 -mt-16 relative z-20 text-center">
        <div className="glass-card bg-white/90 backdrop-blur-md rounded-2xl p-1.5 inline-flex shadow-xl border border-white/50">
          <button
            onClick={() => setActiveTab("faq")}
            className={`py-2.5 px-6 rounded-xl font-medium text-sm flex items-center gap-2 transition-all duration-300 ${
              activeTab === "faq"
                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md"
                : "text-slate-600 hover:text-slate-800 hover:bg-slate-50"
            }`}
          >
            <HelpCircleIcon size={16} />
            FAQs
          </button>

          <button
            onClick={() => setActiveTab("contact")}
            className={`py-2.5 px-6 rounded-xl font-medium text-sm flex items-center gap-2 transition-all duration-300 ${
              activeTab === "contact"
                ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md"
                : "text-slate-600 hover:text-slate-800 hover:bg-slate-50"
            }`}
          >
            <MessageCircleIcon size={16} />
            Contact Us
          </button>
        </div>
      </div>

      {activeTab === "faq" && (
        <div className="max-w-3xl mx-auto px-4 animate-fade-in-up">
          <h2 className="text-2xl font-bold text-slate-900 mb-6">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {faqData.map((faq, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl border border-slate-100 overflow-hidden card-hover-glow animate-fade-in-up"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4"
                >
                  <h3 className="text-sm font-semibold text-slate-800">{faq.question}</h3>
                  <ChevronDown
                    size={18}
                    className={`text-slate-400 flex-shrink-0 transition-transform duration-300 ${
                      openFaq === index ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <div
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${
                    openFaq === index ? "max-h-60 opacity-100" : "max-h-0 opacity-0"
                  }`}
                >
                  <p className="px-5 pb-5 text-sm text-slate-500 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-8 text-center border border-indigo-100 animate-fade-in-up delay-500">
            <h3 className="text-lg font-bold text-slate-800 mb-2">
              Can't find what you're looking for?
            </h3>
            <p className="text-slate-500 text-sm mb-5">
              Our support team is here to help you with any questions or issues.
            </p>
            <button
              onClick={() => setActiveTab("contact")}
              className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 transition-all duration-300"
            >
              Contact Support
            </button>
          </div>
        </div>
      )}

      {activeTab === "contact" && (
        <div className="max-w-5xl mx-auto px-4 animate-fade-in-up">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2">
              <h2 className="text-2xl font-bold text-slate-900 mb-6">Get in Touch</h2>

              {error && (
                <div className="bg-red-50 border border-red-200/60 rounded-2xl p-4 mb-6 animate-fade-in">
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              )}

              {formSubmitted ? (
                <div className="bg-emerald-50 border border-emerald-200/60 rounded-2xl p-10 text-center animate-scale-in">
                  <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-green-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20">
                    <CheckCircleIcon size={28} className="text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-emerald-800 mb-2">
                    Message Sent Successfully!
                  </h3>
                  <p className="text-emerald-600 text-sm mb-2">
                    Our team will contact you within 24 hours.
                  </p>
                  <p className="text-emerald-500 text-xs">
                    You can view your support tickets in your profile.
                  </p>
                  <button
                    onClick={() => navigate("/user/userprofile?tab=support")}
                    className="mt-5 px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-emerald-500/25 hover:-translate-y-0.5 transition-all duration-300"
                  >
                    Go to Profile
                  </button>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-slate-100 p-6 lg:p-8 shadow-sm">
                  <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                      {[
                        { label: "Full Name", name: "name", type: "text", placeholder: "Your name" },
                        { label: "Email", name: "gmail", type: "email", placeholder: "you@example.com" },
                      ].map((field) => (
                        <div key={field.name}>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">
                            {field.label}
                          </label>
                          <input
                            type={field.type}
                            name={field.name}
                            value={inputs[field.name]}
                            onChange={handleChange}
                            placeholder={field.placeholder}
                            className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm"
                            required
                            disabled={isSubmitting}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Phone</label>
                        <input
                          type="tel"
                          name="Contact"
                          value={inputs.Contact}
                          onChange={handleChange}
                          placeholder="+94 XX XXX XXXX"
                          className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm"
                          required
                          disabled={isSubmitting}
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Subject</label>
                        <input
                          type="text"
                          name="Subject"
                          value={inputs.Subject}
                          onChange={handleChange}
                          placeholder="Subject of your inquiry"
                          className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm"
                          required
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Message
                      </label>
                      <textarea
                        name="Message"
                        value={inputs.Message}
                        onChange={handleChange}
                        rows="5"
                        placeholder="Describe your issue or question..."
                        className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm resize-none"
                        required
                        disabled={isSubmitting}
                      ></textarea>
                    </div>

                    <div className="flex justify-end gap-3">
                      <button
                        type="button"
                        className="px-5 py-2.5 rounded-xl font-medium text-sm border-2 border-slate-200 text-slate-600 hover:bg-slate-50 transition-all duration-300 disabled:opacity-50"
                        onClick={() => {
                          const userInfo = JSON.parse(
                            localStorage.getItem("userInfo") || "{}"
                          );
                          setInputs({
                            name: userInfo.name || "",
                            gmail: userInfo.email || "",
                            Contact:
                              userInfo.phone || userInfo.phoneNumber || "",
                            Subject: "",
                            Message: "",
                          });
                        }}
                        disabled={isSubmitting}
                      >
                        Clear
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold text-sm hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            Submitting...
                          </>
                        ) : (
                          <>
                            <SendIcon size={16} />
                            Send Message
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            <div>
              <h2 className="text-2xl font-bold text-slate-900 mb-6">
                Contact Info
              </h2>
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm mb-5">
                <div className="space-y-5">
                  {[
                    { icon: PhoneIcon, title: "Phone Support", detail: "+94 11 234 5678", sub: "Available 24/7", color: "from-blue-500 to-indigo-600" },
                    { icon: MailIcon, title: "Email Support", detail: "support@uniroute.lk", sub: "Response within 24h", color: "from-purple-500 to-violet-600" },
                    { icon: MapPinIcon, title: "Head Office", detail: "123 Main Street, Colombo 03", sub: "Mon-Fri: 9AM - 5PM", color: "from-pink-500 to-rose-600" },
                  ].map((item) => (
                    <div key={item.title} className="flex items-start gap-3 group">
                      <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                        <item.icon size={16} className="text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm text-slate-800">{item.title}</h3>
                        <p className="text-slate-600 text-sm">{item.detail}</p>
                        <p className="text-xs text-slate-400">{item.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Chatbot Button */}
      <button
        onClick={() => setIsChatOpen(true)}
        className={`fixed bottom-6 right-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 rounded-2xl shadow-xl shadow-indigo-500/25 hover:shadow-2xl hover:shadow-indigo-500/30 hover:-translate-y-1 transition-all duration-300 z-50 ${isChatOpen ? "hidden" : "flex"} items-center gap-2`}
      >
        <MessageCircleIcon size={22} />
        <span className="text-sm font-medium hidden sm:inline">Chat</span>
      </button>

      {/* AI Chatbot Interface */}
      {isChatOpen && (
        <div className="fixed bottom-6 right-6 w-80 md:w-96 bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden border border-slate-100 animate-scale-in" style={{ height: "500px" }}>
          {/* Chat Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center">
                <BotIcon size={16} />
              </div>
              <div>
                <h3 className="font-semibold text-sm">ShuttleBuddy</h3>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs text-indigo-200">Online</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsChatOpen(false)}
              className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
            >
              <XIcon size={16} />
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto bg-slate-50">
            <div className="space-y-3">
              {chatMessages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  } animate-fade-in`}
                >
                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                      message.role === "user"
                        ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-md"
                        : "bg-white border border-slate-200 text-slate-700 rounded-bl-md shadow-sm"
                    }`}
                  >
                    {message.content}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
          </div>

          {/* Chat Input */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 border-t border-slate-100 bg-white"
          >
            <div className="flex gap-2">
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 p-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm"
              />
              <button
                type="submit"
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 transition-all duration-300"
              >
                <SendIcon size={16} />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default Support;
