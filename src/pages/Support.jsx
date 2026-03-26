import React, { useEffect, useState, useRef } from 'react';
import { HelpCircleIcon, MessageCircleIcon, PhoneIcon, MailIcon, MapPinIcon, ArrowRightIcon, CheckCircleIcon, SendIcon, BotIcon, UserIcon, XIcon, ChevronDown } from 'lucide-react';
import axios from "axios";

export function Support() {
  const [activeTab, setActiveTab] = useState('faq');
  const [openFaq, setOpenFaq] = useState(null);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([{
    role: 'bot',
    content: "Hello! I'm ShuttleBuddy, your AI assistant. How can I help you today?"
  }]);
  const [userInput, setUserInput] = useState('');
  const chatEndRef = useRef(null);

  const handleInputChange = e => {
    const { name, value } = e.target;
    setContactForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitContact = async (e) => {
    e.preventDefault();
    const userId = localStorage.getItem("userId");
    try {
      const response = await axios.post("http://localhost:8000/api/contact/", {
        name: contactForm.name,
        gmail: contactForm.email,
        Contact: contactForm.phone,
        Subject: contactForm.subject,
        Message: contactForm.message,
        userId: userId || null,
      });
      console.log("Response:", response.data);
      setFormSubmitted(true);
      setTimeout(() => {
        setFormSubmitted(false);
        setContactForm({ name: "", email: "", phone: "", subject: "", message: "" });
      }, 5000);
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message. Please try again.");
    }
  };

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages]);

  const handleSendMessage = e => {
    e.preventDefault();
    if (!userInput.trim()) return;
    setChatMessages(prev => [...prev, { role: 'user', content: userInput }]);
    setTimeout(() => {
      let botResponse;
      const lowerInput = userInput.toLowerCase();
      if (lowerInput.includes('book') || lowerInput.includes('ticket')) {
        botResponse = "You can book tickets by visiting our 'Book Seats' page. Select your origin, destination, and travel date, then choose your preferred shuttle and seats.";
      } else if (lowerInput.includes('cancel')) {
        botResponse = "You can cancel your booking up to 4 hours before departure. A 10% cancellation fee applies. Go to 'My Bookings' in your dashboard to cancel.";
      } else if (lowerInput.includes('refund')) {
        botResponse = 'Refunds are processed within 3-5 business days to your original payment method. A 10% cancellation fee applies to all cancellations.';
      } else if (lowerInput.includes('track') || lowerInput.includes('location')) {
        botResponse = "You can track your shuttle in real-time by visiting our 'Track Shuttle' page and entering your booking details or shuttle number.";
      } else if (lowerInput.includes('payment') || lowerInput.includes('pay')) {
        botResponse = 'We accept credit/debit cards, mobile banking, and e-wallets. All transactions are secure and encrypted.';
      } else if (lowerInput.includes('contact') || lowerInput.includes('support')) {
        botResponse = "You can reach our customer support team at +94 11 234 5678 or email us at support@uniroute.lk. We're available 24/7.";
      } else if (lowerInput.includes('hello') || lowerInput.includes('hi') || lowerInput.includes('hey')) {
        botResponse = 'Hello! How can I help you with your shuttle travel needs today?';
      } else {
        botResponse = "I'm not sure I understand your question. Could you rephrase it or ask about booking, cancellation, refunds, tracking, or payment methods?";
      }
      setChatMessages(prev => [...prev, { role: 'bot', content: botResponse }]);
    }, 1000);
    setUserInput('');
  };

  const faqData = [
    { question: 'How do I book a shuttle ticket?', answer: "You can book a shuttle ticket by visiting our 'Book Seats' page, selecting your origin and destination, choosing your travel date, selecting a shuttle, and completing the payment process. You'll receive an e-ticket via email or SMS after successful booking." },
    { question: 'Can I cancel my booking?', answer: 'Yes, you can cancel your booking up to 4 hours before the scheduled departure time. A 10% cancellation fee will be charged, and the remaining amount will be refunded to your original payment method within 3-5 business days.' },
    { question: 'How can I track my shuttle?', answer: "You can track your shuttle in real-time by visiting our 'Track Shuttle' page and entering your shuttle number, route details, or booking ID. The system will show you the current location of your shuttle and the estimated arrival time." },
    { question: 'What payment methods are accepted?', answer: 'We accept credit/debit cards, mobile banking, and e-wallets for online payments. All transactions are secure and encrypted.' },
    { question: 'How do I get my e-ticket?', answer: 'After successful payment, your e-ticket will be sent to your registered email address and phone number via SMS. You can also view and download your e-ticket from your account dashboard.' },
    { question: 'Can I change my seat after booking?', answer: "Yes, you can change your seat up to 4 hours before departure, subject to availability. Log in to your account, go to 'My Bookings', select the booking you want to modify, and click on 'Change Seats'." },
    { question: 'What if I miss my shuttle?', answer: 'If you miss your shuttle, your ticket becomes invalid. However, you can contact our customer support team, and they might be able to help you book a seat on the next available shuttle, subject to availability and additional charges.' },
    { question: 'How early should I arrive at the shuttle station?', answer: 'We recommend arriving at the shuttle station at least 15-30 minutes before the scheduled departure time to ensure a smooth boarding process.' },
  ];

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
            Customer Support
          </h1>
          <p className="text-indigo-200/80 text-lg max-w-xl mx-auto animate-fade-in-up delay-100">
            We're here to help you with any questions or issues
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 lg:px-8 -mt-6 relative z-10 pb-16">
        {/* Tabs */}
        <div className="max-w-5xl mx-auto mb-10">
          <div className="glass-card rounded-2xl p-1.5 inline-flex shadow-lg animate-fade-in-up delay-200">
            <button
              onClick={() => setActiveTab('faq')}
              className={`py-2.5 px-6 rounded-xl font-medium text-sm flex items-center gap-2 transition-all duration-300 ${
                activeTab === 'faq'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <HelpCircleIcon size={16} />
              FAQs
            </button>
            <button
              onClick={() => setActiveTab('contact')}
              className={`py-2.5 px-6 rounded-xl font-medium text-sm flex items-center gap-2 transition-all duration-300 ${
                activeTab === 'contact'
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <MessageCircleIcon size={16} />
              Contact Us
            </button>
          </div>
        </div>

        {/* FAQ Tab */}
        {activeTab === 'faq' && (
          <div className="max-w-3xl mx-auto animate-fade-in-up">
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
                        openFaq === index ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className={`overflow-hidden transition-all duration-300 ease-in-out ${
                      openFaq === index ? 'max-h-60 opacity-100' : 'max-h-0 opacity-0'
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
                onClick={() => setActiveTab('contact')}
                className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 transition-all duration-300"
              >
                Contact Support
              </button>
            </div>
          </div>
        )}

        {/* Contact Us Tab */}
        {activeTab === 'contact' && (
          <div className="max-w-5xl mx-auto animate-fade-in-up">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Contact Form */}
              <div className="lg:col-span-2">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Get in Touch</h2>
                {formSubmitted ? (
                  <div className="bg-emerald-50 border border-emerald-200/60 rounded-2xl p-10 text-center animate-scale-in">
                    <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-green-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/20">
                      <CheckCircleIcon size={28} className="text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-emerald-800 mb-2">Message Sent!</h3>
                    <p className="text-emerald-600 text-sm">
                      Our support team will get back to you within 24 hours.
                    </p>
                  </div>
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-100 p-6 lg:p-8 shadow-sm">
                    <form onSubmit={handleSubmitContact}>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">Full Name</label>
                          <input type="text" name="name" value={contactForm.name} onChange={handleInputChange}
                            className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm"
                            placeholder="Your name" required />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                          <input type="email" name="email" value={contactForm.email} onChange={handleInputChange}
                            className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm"
                            placeholder="you@example.com" required />
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">Phone Number</label>
                          <input type="tel" name="phone" value={contactForm.phone} onChange={handleInputChange}
                            className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm"
                            placeholder="+94 XX XXX XXXX" />
                        </div>
                        <div>
                          <label className="block text-sm font-semibold text-slate-700 mb-2">Subject</label>
                          <select name="subject" value={contactForm.subject} onChange={handleInputChange}
                            className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm" required>
                            <option value="">Select a subject</option>
                            <option value="Booking Issue">Booking Issue</option>
                            <option value="Cancellation & Refund">Cancellation & Refund</option>
                            <option value="Payment Problem">Payment Problem</option>
                            <option value="Shuttle Tracking">Shuttle Tracking</option>
                            <option value="Technical Support">Technical Support</option>
                            <option value="General Inquiry">General Inquiry</option>
                          </select>
                        </div>
                      </div>
                      <div className="mb-6">
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Message</label>
                        <textarea name="message" value={contactForm.message} onChange={handleInputChange} rows={5}
                          className="w-full p-3 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all duration-200 text-sm resize-none"
                          placeholder="Describe your issue or question..." required></textarea>
                      </div>
                      <button type="submit"
                        className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-2">
                        <SendIcon size={16} />
                        Send Message
                      </button>
                    </form>
                  </div>
                )}
              </div>

              {/* Contact Information */}
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-6">Contact Info</h2>
                <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm mb-5">
                  <div className="space-y-5">
                    {[
                      { icon: PhoneIcon, title: 'Phone Support', detail: '+94 11 234 5678', sub: 'Available 24/7', color: 'from-blue-500 to-indigo-600' },
                      { icon: MailIcon, title: 'Email Support', detail: 'support@uniroute.lk', sub: 'Response within 24h', color: 'from-purple-500 to-violet-600' },
                      { icon: MapPinIcon, title: 'Head Office', detail: '123 Main Street, Colombo 03', sub: 'Mon-Fri: 9AM - 5PM', color: 'from-pink-500 to-rose-600' },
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

                <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm">
                  <h3 className="font-semibold text-sm text-slate-800 mb-4">Quick Links</h3>
                  <ul className="space-y-2.5">
                    {['Terms & Conditions', 'Privacy Policy', 'Refund Policy', 'About Us'].map(link => (
                      <li key={link}>
                        <a href="#" className="flex items-center text-sm text-indigo-600 hover:text-indigo-700 group transition-colors">
                          <ArrowRightIcon size={13} className="mr-2 group-hover:translate-x-0.5 transition-transform duration-200" />
                          {link}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI Chatbot Button */}
        <button
          onClick={() => setIsChatOpen(true)}
          className={`fixed bottom-6 right-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 rounded-2xl shadow-xl shadow-indigo-500/25 hover:shadow-2xl hover:shadow-indigo-500/30 hover:-translate-y-1 transition-all duration-300 z-50 ${isChatOpen ? 'hidden' : 'flex'} items-center gap-2`}
        >
          <MessageCircleIcon size={22} />
          <span className="text-sm font-medium hidden sm:inline">Chat</span>
        </button>

        {/* AI Chatbot Interface */}
        {isChatOpen && (
          <div className="fixed bottom-6 right-6 w-80 md:w-96 bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden border border-slate-100 animate-scale-in" style={{ height: '500px' }}>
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
              <button onClick={() => setIsChatOpen(false)} className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
                <XIcon size={16} />
              </button>
            </div>
            {/* Chat Messages */}
            <div className="flex-1 p-4 overflow-y-auto bg-slate-50">
              <div className="space-y-3">
                {chatMessages.map((message, index) => (
                  <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                    <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm ${
                      message.role === 'user'
                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-md'
                        : 'bg-white border border-slate-200 text-slate-700 rounded-bl-md shadow-sm'
                    }`}>
                      {message.content}
                    </div>
                  </div>
                ))}
                <div ref={chatEndRef} />
              </div>
            </div>
            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-100 bg-white">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={userInput}
                  onChange={e => setUserInput(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 p-2.5 bg-slate-50 border-2 border-slate-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all text-sm"
                />
                <button type="submit" className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 transition-all duration-300">
                  <SendIcon size={16} />
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}