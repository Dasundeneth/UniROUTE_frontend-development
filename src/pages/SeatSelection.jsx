// src/pages/SeatSelection.jsx
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Bus as ShuttleIcon, InfoIcon, ChevronRightIcon } from 'lucide-react';

export function SeatSelection() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Get route object from location.state
  const route = location.state?.route || null;
  const travelDate = searchParams.get("date") || "";

  const [seatLayout, setSeatLayout] = useState([]);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengerDetails, setPassengerDetails] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [saving, setSaving] = useState(false);

  // ✅ Move useEffect BEFORE any conditional returns
  useEffect(() => {
    const rows = 10;
    const cols = 4;
    const layout = [];
    let seatNumber = 1;

    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        if (c === 2) {
          row.push(null); // aisle
        } else {
          const seatName = `S${seatNumber}`;
          row.push({
            id: seatNumber,
            name: seatName,
            status: "available",
          });
          seatNumber++;
        }
      }
      layout.push(row);
    }
    setSeatLayout(layout);
  }, []);

  // ✅ NOW you can have conditional returns
  if (!route) {
    return (
      <p className="text-center py-10 text-red-500">
        Route data not available.
      </p>
    );
  }

  const handleSeatClick = (seat) => {
    if (!seat || seat.status === "booked") return;
    setSelectedSeats((prev) =>
      prev.some((s) => s.id === seat.id)
        ? prev.filter((s) => s.id !== seat.id)
        : [...prev, seat]
    );
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPassengerDetails((prev) => ({ ...prev, [name]: value }));
  };

  const handleProceedToPayment = () => {
    if (selectedSeats.length === 0)
      return alert("Please select at least one seat");
    if (
      !passengerDetails.name ||
      !passengerDetails.email ||
      !passengerDetails.phone
    )
      return alert("Please fill in all passenger details");

    // Navigate to Payment page with route object and booking info
    navigate(`/payment/${Date.now()}`, {
      state: {
        // userId: sessionStorage.getItem("userId"),
        route,
        travelDate,
        selectedSeats,
        passengerDetails,
      },
    });
  };

  const pricePerSeat = route.price || 500;

  return (
    <div className="min-h-screen">
      <div className="ui-hero">
        <div className="ui-container ui-hero-inner">
          <h1 className="ui-hero-title text-3xl sm:text-4xl lg:text-6xl ui-animate-in">Select Seats</h1>
          <p className="ui-hero-subtitle mx-auto ui-animate-in delay-100">
            Choose your seats and enter passenger details.
          </p>
        </div>
      </div>

      <div className="ui-container -mt-10 relative z-10 pb-16">

      {/* Route Details */}
      <div className="ui-card ui-card--flat ui-card-pad mb-8 ui-animate-in">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="ui-title text-xl font-extrabold flex items-center text-slate-900">
              <ShuttleIcon size={20} className="mr-2 text-indigo-600" />
              {route.from} → {route.to}
            </h2>
            <p className="text-slate-700 mt-2">
              Distance: {route.distance} km | Duration: {route.duration} hrs
            </p>
            <p className="text-slate-700 mt-1">
              Price per seat: Rs. {pricePerSeat.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-slate-700">
              <span className="font-medium">Date:</span> {travelDate}
            </p>
          </div>
        </div>
      </div>

      {/* Seat Layout & Booking Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Seats */}
        <div className="lg:col-span-2 ui-card ui-card--flat ui-card-pad ui-animate-in delay-100">
          <h2 className="ui-title text-lg sm:text-xl font-extrabold mb-6 text-slate-900">Shuttle Seat Layout</h2>

          <div className="flex gap-6 sm:gap-8 mb-8">
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 bg-gray-200 rounded"></div> Available
            </div>
            <div className="flex items-center gap-3">
              <div className="w-6 h-6 bg-blue-500 rounded"></div> Selected
            </div>
          </div>

          {/* Driver Cabin */}
          <div className="flex justify-center mb-10">
            <div className="w-20 h-12 bg-gray-300 rounded-lg flex items-center justify-center text-xs sm:text-sm font-medium">
              Driver
            </div>
          </div>

          {/* Seats */}
          <div className="space-y-2.5 mb-8">
            {seatLayout.map((row, rowIndex) => (
              <div key={rowIndex} className="flex justify-center gap-2.5">
                {row.map((seat, seatIndex) =>
                  seat === null ? (
                    <div
                      key={`aisle-${rowIndex}-${seatIndex}`}
                      className="w-8"
                    />
                  ) : (
                    <button
                      key={seat.id}
                      className={`w-10 h-10 rounded-[14px] flex items-center justify-center text-xs font-extrabold transition-all duration-200 ${
                        selectedSeats.some((s) => s.id === seat.id)
                          ? "bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md"
                          : "bg-slate-100 hover:bg-slate-200 text-slate-600"
                      }`}
                      onClick={() => handleSeatClick(seat)}
                    >
                      {seat.name}
                    </button>
                  )
                )}
              </div>
            ))}
          </div>
          <div className="text-center mt-6 text-xs sm:text-sm text-gray-500">
            Front of Shuttle
          </div>
        </div>

        {/* Booking Summary */}
        <div className="ui-card ui-card--flat ui-card-pad sticky top-24 h-fit ui-animate-in delay-200">
          <h2 className="ui-title text-lg sm:text-xl font-extrabold mb-6 text-slate-900">Booking Summary</h2>
          <div className="mb-8 space-y-3">
            <p className="text-sm">
              <b>Selected Seats:</b>{" "}
              {selectedSeats.length
                ? selectedSeats.map((s) => s.name).join(", ")
                : "None"}
            </p>
            <p className="text-sm">
              <b>Price per Seat:</b> Rs. {pricePerSeat.toLocaleString()}
            </p>
            <p className="text-base font-semibold text-indigo-600">
              <b>Total:</b> Rs.{" "}
              {(selectedSeats.length * pricePerSeat).toLocaleString()}
            </p>
          </div>

          {/* Passenger Details */}
          <div className="mb-8">
            <h3 className="ui-title font-extrabold mb-4 text-sm text-slate-900">Passenger Details</h3>
            <div className="space-y-3">
              <input
                type="text"
                name="name"
                value={passengerDetails.name}
                onChange={handleInputChange}
                placeholder="Full Name"
                className="ui-field"
              />
              <input
                type="email"
                name="email"
                value={passengerDetails.email}
                onChange={handleInputChange}
                placeholder="Email"
                className="ui-field"
              />
              <input
                type="tel"
                name="phone"
                value={passengerDetails.phone}
                onChange={handleInputChange}
                placeholder="Phone"
                className="ui-field"
              />
            </div>
          </div>

          <button
            onClick={handleProceedToPayment}
            disabled={saving || selectedSeats.length === 0}
            className="ui-btn ui-btn--primary w-full"
          >
            Proceed to Payment <ChevronRightIcon size={18} className="ml-1.5" />
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
