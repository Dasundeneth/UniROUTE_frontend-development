# Live Location Tracking - Quick Start Integration Guide

## 🚀 Quick Start (5 Minutes)

### Step 1: Add Provider to App.jsx

```jsx
// src/App.jsx
import { LiveTrackingProvider } from "./context/LiveTrackingContext";

function App() {
  const handleLogin = (user) => {
    console.log("User logged in:", user);
  };

  // ... existing code ...

  return (
    <AuthProvider>
      <LiveTrackingProvider>
        {/* Your existing routes */}
      </LiveTrackingProvider>
    </AuthProvider>
  );
}

export default App;
```

### Step 2: Add Route to AppRoute.jsx

```jsx
// src/AppRoute.jsx
import { LiveTrackingDashboard } from "./pages/LiveTrackingDashboard";

// Add this route anywhere in your Routes
<Route path="/live-tracking" element={<LiveTrackingDashboard />} />
```

### Step 3: Add Navigation Link (Optional)

In your Header.jsx or navigation component:

```jsx
<Link to="/live-tracking" className="nav-link">
  🗺️ Live Tracking
</Link>
```

### Step 4: Done! 

Visit `http://localhost:3000/live-tracking` to start using the feature!

---

## 📋 Features Included

✅ **Real-time Location Tracking**
- Interactive map with live shuttle location
- Pause/Resume tracking
- Adjustable refresh rates (3s-1min)
- Route trail visualization
- Location history (last 50 points)

✅ **Shuttle Status Updates**
- Current status (On Time, Delayed, etc.)
- Next stop information
- Distance metrics
- Passenger count & occupancy
- ETA calculation
- Delay alerts

✅ **Multi-Shuttle Tracking**
- Track multiple shuttles simultaneously
- Quick search with autocomplete
- Recent searches saved
- Toggle between compact and full views
- Easy shuttle addition/removal

✅ **Smart Features**
- Auto-refresh data
- Error handling & retry logic
- Responsive design
- Mobile-friendly
- Connection management

---

## 🎯 Usage Examples

### Use in Existing TrackShuttle Page

```jsx
// src/pages/TrackShuttle.jsx - Add to your existing code
import { LiveLocationTracker } from "../components/LiveLocationTracker";
import { ShuttleStatusIndicator } from "../components/ShuttleStatusIndicator";

export function TrackShuttle() {
  const [selectedShuttle, setSelectedShuttle] = useState(null);

  // ... existing code ...

  if (selectedShuttle) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Map */}
          <div className="lg:col-span-2">
            <LiveLocationTracker
              shuttleId={selectedShuttle.id}
              routeStartPoint={[6.9271, 80.7789]}
              routeEndPoint={[7.2906, 80.6337]}
            />
          </div>
          {/* Status */}
          <div className="lg:col-span-1">
            <ShuttleStatusIndicator shuttleId={selectedShuttle.id} />
          </div>
        </div>
      </div>
    );
  }

  // ... rest of existing code ...
}
```

### Use in Driver Dashboard

```jsx
// src/pages/DriverDashboard.jsx
import { LiveLocationTracker } from "../components/LiveLocationTracker";
import { ShuttleStatusIndicator } from "../components/ShuttleStatusIndicator";

export function DriverDashboard() {
  const shuttleId = "SHUTTLE_001"; // Get from state/props

  return (
    <div>
      {/* Add to existing dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div>
          <h3 className="text-lg font-bold mb-4">Live Location</h3>
          <LiveLocationTracker shuttleId={shuttleId} />
        </div>
        <div>
          <h3 className="text-lg font-bold mb-4">Shuttle Status</h3>
          <ShuttleStatusIndicator shuttleId={shuttleId} />
        </div>
      </div>
    </div>
  );
}
```

### Use in User Dashboard

```jsx
// src/pages/UserDashboard.jsx
import { useLiveTracking } from "../context/LiveTrackingContext";

export function UserDashboard() {
  const { trackShuttle } = useLiveTracking();

  // Track user's current booking
  useEffect(() => {
    if (currentBooking?.shuttleId) {
      trackShuttle(currentBooking.shuttleId);
    }
  }, [currentBooking]);

  return (
    <div>
      {/* ... existing dashboard content ... */}
      
      {currentBooking && (
        <div className="mt-8">
          <h3 className="text-lg font-bold mb-4">Track Your Shuttle</h3>
          <LiveLocationTracker shuttleId={currentBooking.shuttleId} />
        </div>
      )}
    </div>
  );
}
```

---

## 🔌 Backend API Requirements

Make sure your backend has these endpoints:

### 1. Get Shuttle Location
```
Endpoint: GET /api/location?shuttleId={shuttleId}

Response:
[{
  "latitude": 6.9271,
  "longitude": 80.7789,
  "accuracy": 10,
  "lastUpdated": "2026-03-25T10:30:00Z"
}]
```

### 2. Get Shuttle Status
```
Endpoint: GET /api/shuttle-status?shuttleId={shuttleId}

Response:
{
  "status": "On Time",
  "delayInMinutes": 0,
  "nextStop": "Galle Face",
  "distanceToNextStop": 2.5,
  "distanceToDestination": 45.3,
  "passengersOnBoard": 32,
  "capacity": 50,
  "estimatedArrival": "2026-03-25T11:15:00Z",
  "route": {
    "from": "Colombo",
    "to": "Kandy"
  }
}
```

### 3. Search Shuttles (Optional but recommended)
```
Endpoint: GET /api/shuttle?search={query}

Response:
[{
  "id": "B1001",
  "name": "Superline Express",
  "route": {
    "from": "Colombo",
    "to": "Kandy"
  },
  "departureTime": "07:30",
  "arrivalTime": "11:00"
}]
```

---

## 📁 New Files Added

```
src/
├── context/
│   └── LiveTrackingContext.jsx           ← Added
├── services/
│   └── LiveLocationService.jsx           ← Added
├── components/
│   ├── LiveLocationTracker.jsx           ← Added
│   └── ShuttleStatusIndicator.jsx            ← Added
└── pages/
    └── LiveTrackingDashboard.jsx         ← Added

LIVE_TRACKING_GUIDE.md                   ← Added
LIVE_TRACKING_QUICK_START.md             ← Added (this file)
```

**No existing files were modified!**

---

## ⚙️ Configuration

### Change Default Update Interval

```jsx
// In components or pages
<LiveLocationTracker shuttleId="B1001" />

// To use different interval: use context hook
const { trackShuttle } = useLiveTracking();
trackShuttle("B1001", 10000); // 10 second interval
```

### Change Refresh Rate in Dashboard

Use the dropdown in LiveTrackingDashboard header:
- 3s - Most frequent (use for active driving)
- 5s - Recommended (good balance)
- 10s - Normal tracking
- 30s - Background monitoring
- 1min - Low bandwidth mode

---

## 🎨 Customization

### Change Map Center Point

```jsx
<LiveLocationTracker
  shuttleId="B1001"
  routeStartPoint={[YOUR_LAT, YOUR_LNG]}
  routeEndPoint={[DEST_LAT, DEST_LNG]}
/>
```

### Change Status Colors

Edit `src/components/ShuttleStatusIndicator.jsx`:
```jsx
const getStatusStyles = (status) => {
  // Modify color mappings here
  const baseClasses = "rounded-full px-4 py-2 font-semibold text-white text-sm ";

  switch (status) {
    case "On Time":
      return baseClasses + "bg-green-500";
    // ... modify colors ...
  }
};
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Map not showing | Ensure `import "leaflet/dist/leaflet.css"` in entry file |
| White/blank map | Check network tab - tiles may be blocked by CORS |
| Location not updating | Verify `/api/location` endpoint is working |
| Status showing empty | Check `/api/shuttle-status` returns proper response |
| Tracking not starting | Ensure LiveTrackingProvider wraps your app |
| Memory leak warnings | Check components unmount properly |

---

## 📊 Performance Tips

1. **For multiple shuttles**: Use compact view mode to reduce rendering
2. **Mobile users**: Start with 10-30s refresh interval
3. **High traffic**: Use dashboard's refresh rate selector to adjust
4. **Server load**: Increase update interval or implement caching

---

## ✅ Checklist

- [ ] Added `LiveTrackingProvider` to App.jsx
- [ ] Added route `/live-tracking` to AppRoute.jsx
- [ ] Backend endpoints configured and tested
- [ ] Navigation link added (optional)
- [ ] Tested with a sample shuttle ID
- [ ] Mobile view tested
- [ ] Performance verified

---

## 🎓 Next Steps

1. **Test the feature**: Visit `/live-tracking` page
2. **Integrate into existing pages**: Use examples above
3. **Customize appearance**: Modify colors, sizes per your theme
4. **Deploy**: Feature is production-ready
5. **Monitor**: Check browser console for any errors

---

## 📞 Quick Reference

```jsx
// Import wherever needed:
import { useLiveTracking } from "./context/LiveTrackingContext";
import { LiveLocationTracker } from "./components/LiveLocationTracker";
import { ShuttleStatusIndicator } from "./components/ShuttleStatusIndicator";

// Hook usage:
const { trackShuttle, stopTrackingShuttle, getShuttleLocation, getShuttleStatus } = useLiveTracking();

// Component usage:
<LiveLocationTracker shuttleId="B1001" />
<ShuttleStatusIndicator shuttleId="B1001" />
```

---

**Status**: ✅ Production Ready
**Last Updated**: March 2026
**License**: Match your project license
