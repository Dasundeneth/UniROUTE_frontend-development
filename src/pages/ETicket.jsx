import React, { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Bus as ShuttleIcon,
  CalendarIcon,
  MapPinIcon,
  UserIcon,
  MailIcon,
  PhoneIcon,
  TicketIcon,
  DownloadIcon,
  CheckCircleIcon,
  AlertCircle,
  ArrowLeft,
  Clock,
  CreditCard,
  Armchair,
} from 'lucide-react';
import axios from "axios";
import { jsPDF } from "jspdf";

export function ETicket() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const bookingFromState = location.state?.booking;

  useEffect(() => {
    const fetchBooking = async () => {
      if (bookingFromState) {
        setBooking(bookingFromState);
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const response = await axios.get(
          `http://localhost:8000/api/bookings/${bookingId}`
        );
        if (response.data.success && response.data.booking) {
          setBooking(response.data.booking);
        } else {
          throw new Error("Booking not found");
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Failed to load booking details"
        );
      } finally {
        setLoading(false);
      }
    };

    if (bookingId) fetchBooking();
    else {
      setError("No booking ID provided");
      setLoading(false);
    }
  }, [bookingId, bookingFromState]);

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-US", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        })
      : "N/A";

  const formatTime = (date) =>
    date
      ? new Date(date).toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
        })
      : "N/A";

  const handleDownloadPDF = async () => {
    if (!booking) return;

    try {
      setDownloading(true);
      const doc = new jsPDF();
      let y = 20;

      doc.setFont("helvetica", "bold");
      doc.setFontSize(20);
      doc.text("UniRoute E-Ticket", 70, y);
      y += 10;

      doc.setFontSize(12);
      doc.setFont("helvetica", "normal");
      doc.text(`Booking ID: ${booking.bookingId || booking._id}`, 14, y);
      y += 10;

      doc.text(`Status: ${booking.paymentStatus}`, 14, y);
      y += 10;

      doc.line(14, y, 196, y);
      y += 10;

      doc.setFont("helvetica", "bold");
      doc.text("Journey Details", 14, y);
      y += 8;
      doc.setFont("helvetica", "normal");
      doc.text(`From: ${booking.route?.from || "N/A"}`, 14, y);
      y += 8;
      doc.text(`To: ${booking.route?.to || "N/A"}`, 14, y);
      y += 8;
      doc.text(`Date: ${formatDate(booking.date)}`, 14, y);
      y += 8;
      doc.text(
        `Departure Time: ${booking.route?.departureTime || "As per schedule"}`,
        14,
        y
      );
      y += 10;

      doc.line(14, y, 196, y);
      y += 10;

      doc.setFont("helvetica", "bold");
      doc.text("Passenger Details", 14, y);
      y += 8;
      doc.setFont("helvetica", "normal");
      doc.text(`Name: ${booking.passenger?.name || "N/A"}`, 14, y);
      y += 8;
      doc.text(`Email: ${booking.passenger?.email || "N/A"}`, 14, y);
      y += 8;
      doc.text(`Phone: ${booking.passenger?.phone || "N/A"}`, 14, y);
      y += 10;

      doc.line(14, y, 196, y);
      y += 10;

      doc.setFont("helvetica", "bold");
      doc.text("Seat Details", 14, y);
      y += 8;
      doc.setFont("helvetica", "normal");
      if (booking.seats?.length) {
        doc.text(
          `Selected Seats: ${booking.seats.map((s) => s.name).join(", ")}`,
          14,
          y
        );
      } else {
        doc.text("Selected Seats: N/A", 14, y);
      }
      y += 10;

      doc.line(14, y, 196, y);
      y += 10;

      doc.setFont("helvetica", "bold");
      doc.text("Payment Summary", 14, y);
      y += 8;
      doc.setFont("helvetica", "normal");
      doc.text(`No. of Seats: ${booking.seats?.length || 0}`, 14, y);
      y += 8;
      doc.text(
        `Price per Seat: Rs. ${(booking.route?.price || 0).toLocaleString()}`,
        14,
        y
      );
      y += 8;
      doc.text(
        `Total Amount: Rs. ${(booking.totalAmount || 0).toLocaleString()}`,
        14,
        y
      );
      y += 10;

      doc.line(14, y, 196, y);
      y += 10;

      doc.setFont("helvetica", "italic");
      doc.setFontSize(10);
      doc.text(
        "Please arrive at the boarding point 15 minutes before departure.",
        14,
        y
      );
      y += 6;
      doc.text(
        `Booked on: ${formatDate(booking.bookingDate || booking.createdAt)} at ${formatTime(
          booking.bookingDate || booking.createdAt
        )}`,
        14,
        y
      );
      y += 10;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text(
        "For cancellations or inquiries, contact UniRoute Support at support@uniroute.com",
        14,
        y
      );

      doc.save(`e-ticket-${booking.bookingId || bookingId}.pdf`);
    } catch (err) {
      console.error("Error generating PDF:", err);
      alert("Failed to download PDF. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  // Loading State
  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="text-center animate-fade-in-up">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
            <div className="w-8 h-8 border-3 border-indigo-200 border-t-indigo-600 rounded-full animate-spin" />
          </div>
          <p className="text-slate-500 font-medium">Loading your e-ticket...</p>
        </div>
      </div>
    );

  // Error State
  if (error || !booking)
    return (
      <div className="min-h-screen flex items-center justify-center pt-20 px-4">
        <div className="text-center animate-fade-in-up max-w-md">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-red-100 to-rose-100 flex items-center justify-center">
            <AlertCircle size={28} className="text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Booking Not Found</h2>
          <p className="text-slate-500 mb-6 text-sm">
            {error || "We couldn't find your booking details."}
          </p>
          <button
            onClick={() => navigate("/book-seats")}
            className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-sm font-semibold rounded-xl hover:shadow-lg hover:shadow-indigo-500/25 hover:-translate-y-0.5 transition-all duration-300"
          >
            Book New Trip
          </button>
        </div>
      </div>
    );

  const statusColor =
    booking.paymentStatus?.toLowerCase() === "paid" || booking.paymentStatus?.toLowerCase() === "confirmed"
      ? "from-emerald-400 to-green-500"
      : "from-amber-400 to-orange-500";

  const statusTextColor =
    booking.paymentStatus?.toLowerCase() === "paid" || booking.paymentStatus?.toLowerCase() === "confirmed"
      ? "text-emerald-700 bg-emerald-50 border-emerald-200"
      : "text-amber-700 bg-amber-50 border-amber-200";

  return (
    <div className="min-h-screen pt-20 pb-12">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-800 to-purple-800 py-10 lg:py-14 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
        </div>
        <div className="container mx-auto px-4 lg:px-8 relative z-10">
          <div className="flex items-center justify-between">
            <div className="animate-fade-in-up">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                  <TicketIcon size={20} className="text-white" />
                </div>
                <h1 className="text-2xl lg:text-3xl font-bold text-white">E-Ticket</h1>
              </div>
              <p className="text-indigo-200/70 text-sm">
                Booking ID: {booking.bookingId || booking._id}
              </p>
            </div>
            <div className="flex items-center gap-3 animate-fade-in-up delay-100">
              <button
                onClick={() => navigate("/user/userprofile")}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-white/20 text-white text-sm font-medium hover:bg-white/10 hover:border-white/40 transition-all duration-300"
              >
                <ArrowLeft size={16} />
                <span className="hidden sm:inline">Back to Profile</span>
              </button>
              <button
                onClick={handleDownloadPDF}
                disabled={downloading}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-700 text-sm font-bold hover:shadow-lg hover:shadow-white/20 hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50"
              >
                <DownloadIcon size={16} />
                {downloading ? "Downloading..." : "Download PDF"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Ticket Card */}
      <div className="container mx-auto px-4 lg:px-8 -mt-6 relative z-10">
        <div className="max-w-3xl mx-auto">
          {/* Status Badge */}
          <div className="flex justify-center mb-6 animate-fade-in-up delay-200">
            <span className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold border ${statusTextColor}`}>
              <CheckCircleIcon size={14} />
              {booking.paymentStatus}
            </span>
          </div>

          {/* Main Ticket */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-lg overflow-hidden animate-fade-in-up delay-300">
            {/* Journey Section */}
            <div className="p-6 lg:p-8 border-b border-dashed border-slate-200 relative">
              {/* Decorative notches */}
              <div className="absolute -bottom-3.5 -left-3.5 w-7 h-7 rounded-full bg-slate-50 border border-slate-100" />
              <div className="absolute -bottom-3.5 -right-3.5 w-7 h-7 rounded-full bg-slate-50 border border-slate-100" />

              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <ShuttleIcon size={16} className="text-white" />
                </div>
                <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">Journey Details</h2>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-center">
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">From</p>
                  <p className="text-xl font-bold text-slate-900">{booking.route?.from || "N/A"}</p>
                </div>
                <div className="flex-1 mx-4 flex items-center gap-2">
                  <div className="flex-1 border-t-2 border-dashed border-slate-200" />
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center flex-shrink-0">
                    <ShuttleIcon size={14} className="text-indigo-600" />
                  </div>
                  <div className="flex-1 border-t-2 border-dashed border-slate-200" />
                </div>
                <div className="text-center">
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">To</p>
                  <p className="text-xl font-bold text-slate-900">{booking.route?.to || "N/A"}</p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <CalendarIcon size={14} className="text-indigo-500" />
                  {formatDate(booking.date)}
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Clock size={14} className="text-indigo-500" />
                  {booking.route?.departureTime || "As per schedule"}
                </div>
              </div>
            </div>

            {/* Passenger Section */}
            <div className="p-6 lg:p-8 border-b border-dashed border-slate-200 relative">
              <div className="absolute -bottom-3.5 -left-3.5 w-7 h-7 rounded-full bg-slate-50 border border-slate-100" />
              <div className="absolute -bottom-3.5 -right-3.5 w-7 h-7 rounded-full bg-slate-50 border border-slate-100" />

              <div className="flex items-center gap-2 mb-5">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center">
                  <UserIcon size={16} className="text-white" />
                </div>
                <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">Passenger Details</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Name</p>
                  <p className="text-sm font-semibold text-slate-800">{booking.passenger?.name || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Email</p>
                  <p className="text-sm font-semibold text-slate-800 truncate">{booking.passenger?.email || "N/A"}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Phone</p>
                  <p className="text-sm font-semibold text-slate-800">{booking.passenger?.phone || "N/A"}</p>
                </div>
              </div>
            </div>

            {/* Seats & Payment Section */}
            <div className="p-6 lg:p-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Seats */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-500 to-green-600 flex items-center justify-center">
                      <Armchair size={16} className="text-white" />
                    </div>
                    <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">Seats</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {booking.seats?.length ? (
                      booking.seats.map((seat, i) => (
                        <span
                          key={i}
                          className="px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-bold border border-indigo-100"
                        >
                          {seat.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-slate-400 text-sm">N/A</span>
                    )}
                  </div>
                </div>

                {/* Payment */}
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center">
                      <CreditCard size={16} className="text-white" />
                    </div>
                    <h2 className="text-sm font-semibold text-slate-800 uppercase tracking-wider">Payment</h2>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Seats</span>
                      <span className="text-slate-700 font-medium">{booking.seats?.length || 0}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">Price per Seat</span>
                      <span className="text-slate-700 font-medium">Rs. {(booking.route?.price || 0).toLocaleString()}</span>
                    </div>
                    <div className="h-px bg-slate-100 my-1" />
                    <div className="flex justify-between">
                      <span className="text-sm font-semibold text-slate-700">Total</span>
                      <span className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                        Rs. {(booking.totalAmount || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer Notice */}
            <div className="bg-gradient-to-br from-slate-50 to-indigo-50/30 px-6 lg:px-8 py-4 border-t border-slate-100">
              <p className="text-xs text-slate-400 text-center">
                Please arrive at the boarding point 15 minutes before departure. For cancellations or inquiries, contact{" "}
                <span className="text-indigo-500 font-medium">support@uniroute.com</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
