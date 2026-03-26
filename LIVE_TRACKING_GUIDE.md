# Live Location Tracking and Shuttle Status Feature - Usage Guide

## Overview

The **Live Location Tracking and Shuttle Status** feature provides real-time monitoring of shuttle locations and operational status. This feature includes automatic location updates, status monitoring, and a comprehensive dashboard for tracking multiple shuttles simultaneously.

---

## Components

### 1. **LiveLocationService** (`src/services/LiveLocationService.jsx`)
Core service for managing real-time tracking.

**Key Methods:**
- `startLiveTracking(shuttleId, interval, onLocationUpdate, onError)` - Start polling for location updates
- `fetchShuttleStatus(shuttleId, onStatusUpdate, onError)` - Fetch current shuttle status
- `stopLiveTracking(connectionId)` - Stop tracking a specific connection
- `stopAllTracking()` - Stop all active tracking
- `getCachedLocation(shuttleId)` - Get cached location data
- `getCachedStatus(shuttleId)` - Get cached status data
- `calculateDistance(lat1, lon1, lat2, lon2)` - Calculate distance using Haversine formula
- `calculateETA(distanceKm, averageSpeedKmh)` - Calculate estimated time of arrival
- `getStatusColor(status)` - Get color code for status badge
- `clearCache()` / `clearShuttleCache(shuttleId)` - Clear cached data

**Features:**
- Automatic retry logic (3 attempts with 5s delay)
- Connection pooling and management
- Location caching for performance
- Error handling and recovery

---

### 2. **LiveTrackingContext** (`src/context/LiveTrackingContext.jsx`)
Global state management for live tracking.

**Provider Setup:**
```jsx
import { LiveTrackingProvider } from "./context/LiveTrackingContext";

function App() {
  return (
    <LiveTrackingProvider>
      {/* Your app components */}
    </LiveTrackingProvider>
  );
}
```

**Hook Usage:**
```jsx
import { useLiveTracking } from "./context/LiveTrackingContext";

function YourComponent() {
  const {
    trackShuttle,
    stopTrackingShuttle,
    getShuttleLocation,
    getShuttleStatus,
    getShuttleError,
    isShuttleTracked,
  } = useLiveTracking();

  // Your component logic
}
```

**Available Methods:**
- `trackShuttle(shuttleId, updateInterval)` - Start tracking a shuttle
- `stopTrackingShuttle(shuttleId)` - Stop tracking a specific shuttle
- `stopAllTracking()` - Stop all tracking
- `getShuttleLocation(shuttleId)` - Get location data
- `getShuttleStatus(shuttleId)` - Get status data
- `getShuttleError(shuttleId)` - Get error information
- `isShuttleTracked(shuttleId)` - Check if shuttle is tracked
- `clearError(shuttleId)` - Clear error for a shuttle
- `clearAllData()` - Clear all tracking data

---

### 3. **LiveLocationTracker Component** (`src/components/LiveLocationTracker.jsx`)
Interactive map component for displaying real-time shuttle location.

**Props:**
- `shuttleId` (string, required) - Shuttle ID to track
- `routeStartPoint` (array, optional) - [latitude, longitude] of start point
- `routeEndPoint` (array, optional) - [latitude, longitude] of destination

**Features:**
- Real-time location updates on map
- Interactive map controls (zoom, pan)
- Pause/resume tracking
- Adjustable refresh rate (3s, 5s, 10s, 30s, 1min)
- Route trail visualization (polyline)
- Location history tracking (last 50 points)
- Custom shuttle/destination/start point markers
- Coordinates and accuracy display
- Error handling and status indicators

**Example Usage:**
```jsx
import { LiveLocationTracker } from "../components/LiveLocationTracker";

function MyPage() {
  return (
    <LiveLocationTracker
      shuttleId="B1001"
      routeStartPoint={[6.9271, 80.7789]} // Colombo
      routeEndPoint={[7.2906, 80.6337]}   // Kandy
    />
  );
}
```

---

### 4. **ShuttleStatusIndicator Component** (`src/components/ShuttleStatusIndicator.jsx`)
Displays comprehensive shuttle status information.

**Props:**
- `shuttleId` (string, required) - Shuttle ID to display status for
- `refreshInterval` (number, optional) - Refresh interval in milliseconds (default: 5000)

**Displays:**
- Current shuttle status (On Time, Delayed, Completed, etc.)
- Delay duration (if applicable)
- Current stop location
- Distance to next stop
- Distance to destination
- Estimated time of arrival (ETA)
- Passenger count and occupancy percentage
- Capacity bar visualization
- Route information (from/to)
- Last update timestamp

**Status Types:**
- "On Time" - Green badge
- "Delayed" - Red badge with delay duration
- "Completed" - Blue badge
- "Scheduled" - Gray badge
- "In Transit" - Yellow badge
- "Stopped" - Orange badge
- "Maintenance" - Purple badge
- "Cancelled" - Red badge

**Example Usage:**
```jsx
import { ShuttleStatusIndicator } from "../components/ShuttleStatusIndicator";

function MyPage() {
  return <ShuttleStatusIndicator shuttleId="B1001" refreshInterval={5000} />;
}
```

---

### 5. **LiveTrackingDashboard Page** (`src/pages/LiveTrackingDashboard.jsx`)
Complete dashboard for managing and viewing multiple shuttle tracking.

**Features:**
- Multi-shuttle tracking capability
- Real-time search with auto-complete
- Recent searches saved to localStorage
- Compact grid view and full detailed view
- Toggle between viewing modes
- Remove shuttles from tracking
- Expandable shuttle details
- Visual status indicators
- Responsive design for mobile and desktop

**Example Usage:**
```jsx
import { LiveTrackingDashboard } from "../pages/LiveTrackingDashboard";

function App() {
  return <LiveTrackingDashboard />;
}
```

---

## Integration within Existing App

### 1. **Add Provider to App**

In your `src/index.jsx` or `src/App.jsx`:

```jsx
import { LiveTrackingProvider } from "./context/LiveTrackingContext";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <AuthProvider>
      <LiveTrackingProvider>
        {/* Your app routes and components */}
      </LiveTrackingProvider>
    </AuthProvider>
  );
}

export default App;
```

### 2. **Add Route to Navigation**

In your `src/AppRoute.jsx`:

```jsx
import { LiveTrackingDashboard } from "./pages/LiveTrackingDashboard";

// Add to routes
<Route path="/live-tracking" element={<LiveTrackingDashboard />} />
```

### 3. **Add Navigation Link**

In your `src/components/Header.jsx`:

```jsx
<Link to="/live-tracking" className="nav-link">
  Live Tracking
</Link>
```

### 4. **Use in Existing Pages**

You can embed the tracker in existing pages like `UserDashboard` or `TrackShuttle`:

```jsx
import { LiveLocationTracker } from "../components/LiveLocationTracker";
import { ShuttleStatusIndicator } from "../components/ShuttleStatusIndicator";
import { useLiveTracking } from "../context/LiveTrackingContext";

export function UserDashboard() {
  const { trackShuttle } = useLiveTracking();

  useEffect(() => {
    // Start tracking when component mounts
    trackShuttle("B1001");
  }, [trackShuttle]);

  return (
    <div>
      {/* Your existing content */}
      <LiveLocationTracker shuttleId="B1001" />
      <ShuttleStatusIndicator shuttleId="B1001" />
    </div>
  );
}
```

---

## Backend API Endpoints Expected

The service expects the following backend endpoints:

### 1. **Get Shuttle Location**
```
GET /api/location?shuttleId={shuttleId}
Response: [{
  latitude: number,
  longitude: number,
  accuracy: number,
  lastUpdated: timestamp
}]
```

### 2. **Get Shuttle Status**
```
GET /api/shuttle-status?shuttleId={shuttleId}
Response: {
  status: "On Time|Delayed|Completed|...",
  delayInMinutes: number,
  nextStop: string,
  distanceToNextStop: number,
  distanceToDestination: number,
  passengersOnBoard: number,
  capacity: number,
  estimatedArrival: timestamp,
  route: { from: string, to: string }
}
```

### 3. **Search Shuttles**
```
GET /api/shuttle?search={query}
Response: [{
  id: string,
  name: string,
  route: { from: string, to: string },
  departureTime: string,
  arrivalTime: string
}]
```

---

## Advanced Usage Examples

### Example 1: Track Multiple Shuttles
```jsx
import { useLiveTracking } from "./context/LiveTrackingContext";

function MultiTrackingExample() {
  const { trackShuttle, stopTrackingShuttle, getAllTrackedShuttles } = useLiveTracking();

  // Track multiple shuttles
  useEffect(() => {
    trackShuttle("B1001");
    trackShuttle("B1002");
    trackShuttle("B1003");

    return () => {
      // Cleanup
      stopTrackingShuttle("B1001");
      stopTrackingShuttle("B1002");
      stopTrackingShuttle("B1003");
    };
  }, []);

  const allShuttles = getAllTrackedShuttles();

  return (
    <div>
      <p>Currently tracking: {allShuttles.length} shuttles</p>
    </div>
  );
}
```

### Example 2: Custom Update Intervals
```jsx
function CustomIntervalExample() {
  const { trackShuttle } = useLiveTracking();

  useEffect(() => {
    // Track with 10-second interval
    trackShuttle("B1001", 10000);
  }, [trackShuttle]);

  return <LiveLocationTracker shuttleId="B1001" />;
}
```

### Example 3: Error Handling
```jsx
function ErrorHandlingExample() {
  const { getShuttleError, clearError } = useLiveTracking();

  const error = getShuttleError("B1001");

  if (error) {
    return (
      <div className="error-box">
        <p>{error.message}</p>
        <button onClick={() => clearError("B1001")}>Dismiss</button>
      </div>
    );
  }

  return <LiveLocationTracker shuttleId="B1001" />;
}
```

### Example 4: Distance and ETA Calculation
```jsx
import { liveLocationService } from "./services/LiveLocationService";

function DistanceExample() {
  const distance = liveLocationService.calculateDistance(
    6.9271, // Start latitude
    80.7789, // Start longitude
    7.2906, // End latitude
    80.6337  // End longitude
  );

  const eta = liveLocationService.calculateETA(distance, 60); // 60 km/h average

  return (
    <div>
      <p>Distance: {distance.toFixed(2)} km</p>
      <p>ETA: {eta.eta}</p>
      <p>Time remaining: {eta.minutes} minutes</p>
    </div>
  );
}
```

---

## Performance Considerations

1. **Connection Management**
   - Automatic connection pooling
   - Cleanup on component unmount
   - Single connection per shuttle ID

2. **Caching**
   - Location data cached
   - Status data cached
   - Configurable cache clearing

3. **Update Intervals**
   - Default: 5 seconds
   - Adjustable: 3s, 5s, 10s, 30s, 1min
   - Larger intervals for multiple shuttles

4. **Error Recovery**
   - Automatic retry (3 attempts)
   - 5-second retry delay
   - Graceful fallback UI

---

## Troubleshooting

### Issue: Location not updating
- Check backend endpoint `/api/location` is working
- Verify shuttle ID is correct
- Check network/CORS settings
- Review browser console for errors

### Issue: Status showing "N/A"
- Ensure `/api/shuttle-status` endpoint returns proper data
- Verify response includes required fields
- Check data format matches expected schema

### Issue: Memory usage increasing
- Ensure `stopTrackingShuttle()` or `stopAllTracking()` is called on cleanup
- Check for component unmount issues
- Verify intervals are being cleared properly

### Issue: Map not displaying
- Ensure Leaflet CSS is imported (`import "leaflet/dist/leaflet.css"`)
- Check MapContainer has explicit height
- Verify tile layer URL is accessible

---

## File Structure

```
src/
├── context/
│   └── LiveTrackingContext.jsx       # Global state management
├── services/
│   └── LiveLocationService.jsx       # Core tracking service
├── components/
│   ├── LiveLocationTracker.jsx       # Map component
│   └── ShuttleStatusIndicator.jsx        # Status display component
└── pages/
    └── LiveTrackingDashboard.jsx     # Main dashboard page
```

---

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile browsers (iOS Safari, Chrome Mobile)

---

## Dependencies

Make sure these packages are installed:
- `react` 18+
- `react-leaflet` 4+
- `leaflet` 1.9+
- `lucide-react` (for icons)
- `axios` (for API calls)

---

## Notes

- All tracking data persists during session but clears on component unmount
- Recent searches are saved to localStorage for quick access
- Coordinates default to Kuala Lumpur if not provided
- Map tiles loaded from OpenStreetMap (free tier)
- No changes made to existing TrackShuttle or other features

---

## Support & Maintenance

For issues or enhancements:
1. Check component prop requirements
2. Verify backend API responses
3. Review console errors
4. Clear browser cache/storage
5. Restart development server

**Last Updated:** March 2026
