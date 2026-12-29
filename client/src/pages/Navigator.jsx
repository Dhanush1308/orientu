import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import {
  Navigation,
  Footprints,
  RotateCcw,
  CheckCircle2,
  ArrowLeftRight,
  Crosshair,
  MousePointerClick,
  Clock,
  MapPin,
  X
} from 'lucide-react';
import Header from '../components/Header';

// Leaflet default marker fix
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
L.Icon.Default.mergeOptions({
  iconUrl: icon,
  shadowUrl: iconShadow,
});

const CAMPUS_CENTER = [12.9704, 79.1565];

// Custom pin creator for Start (A) and Destination (B)
const createCustomPin = (label, bgColor = 'var(--accent-indigo)') => {
  return L.divIcon({
    className: 'custom-leaflet-pin',
    html: `
      <div style="
        background: ${bgColor};
        width: 38px;
        height: 38px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        font-weight: 800;
        font-size: 14px;
        border: 3px solid #ffffff;
        box-shadow: 0 6px 18px rgba(0,0,0,0.4);
      ">
        ${label}
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 38],
  });
};

// Map click listener component
function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
}

export default function Navigator() {
  const [startPoint, setStartPoint] = useState(null);
  const [endPoint, setEndPoint] = useState(null);
  const [clickMode, setClickMode] = useState('auto'); // 'auto' | 'start' | 'end'
  
  const [route, setRoute] = useState(null);
  const [routeMeta, setRouteMeta] = useState(null); // { distance: meters, duration: seconds }
  const [loadingRoute, setLoadingRoute] = useState(false);

  // Recalculate route whenever startPoint or endPoint changes
  useEffect(() => {
    if (startPoint && endPoint) {
      calculateRoute(startPoint, endPoint);
    } else {
      setRoute(null);
      setRouteMeta(null);
    }
  }, [startPoint, endPoint]);

  const calculateRoute = async (a, b) => {
    setLoadingRoute(true);
    try {
      const url = `https://router.project-osrm.org/route/v1/foot/${a.lng},${a.lat};${b.lng},${b.lat}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const data = await res.json();
      if (data.routes && data.routes[0]) {
        const coords = data.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]);
        setRoute(coords);
        setRouteMeta({
          distance: Math.round(data.routes[0].distance),
          duration: Math.round(data.routes[0].duration)
        });
      } else {
        // Fallback straight line
        setRoute([[a.lat, a.lng], [b.lat, b.lng]]);
        const directDist = Math.round(calculateDirectDistance(a.lat, a.lng, b.lat, b.lng));
        setRouteMeta({ distance: directDist, duration: Math.round(directDist / 1.2) });
      }
    } catch (err) {
      console.error('Routing fallback to straight line', err);
      setRoute([[a.lat, a.lng], [b.lat, b.lng]]);
      const directDist = Math.round(calculateDirectDistance(a.lat, a.lng, b.lat, b.lng));
      setRouteMeta({ distance: directDist, duration: Math.round(directDist / 1.2) });
    } finally {
      setLoadingRoute(false);
    }
  };

  const calculateDirectDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Handle map click
  const handleMapClick = (latlng) => {
    const clickedPoint = {
      lat: latlng.lat,
      lng: latlng.lng,
      label: `(${latlng.lat.toFixed(4)}, ${latlng.lng.toFixed(4)})`
    };

    if (clickMode === 'start') {
      setStartPoint({ ...clickedPoint, name: `Start Point A` });
      setClickMode(endPoint ? 'auto' : 'end');
    } else if (clickMode === 'end') {
      setEndPoint({ ...clickedPoint, name: `Destination B` });
      setClickMode('auto');
    } else {
      // Auto: if no start, set start. If start exists, set end. If both exist, reset to new start.
      if (!startPoint || (startPoint && endPoint)) {
        setStartPoint({ ...clickedPoint, name: `Start Point A` });
        setEndPoint(null);
        setClickMode('end');
      } else {
        setEndPoint({ ...clickedPoint, name: `Destination B` });
        setClickMode('auto');
      }
    }
  };

  const handleSwap = () => {
    if (startPoint && endPoint) {
      const temp = startPoint;
      setStartPoint(endPoint);
      setEndPoint(temp);
    }
  };

  const handleReset = () => {
    setStartPoint(null);
    setEndPoint(null);
    setRoute(null);
    setRouteMeta(null);
    setClickMode('auto');
  };

  const formatWalkTime = (seconds) => {
    const mins = Math.max(1, Math.round(seconds / 60));
    return `~${mins} min walk`;
  };

  return (
    <div className="app-viewport">
      <Header />

      <main className="container">
        {/* Page Title & Controls Header */}
        <div className="flex-between" style={{ marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1 style={{ fontSize: '1.85rem' }}>Interactive Campus Navigator 🗺️</h1>
            <p className="muted" style={{ fontSize: '0.95rem', marginTop: '2px' }}>
              Click anywhere on the map to choose your <strong>Start Point (A)</strong> and <strong>Destination (B)</strong>.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            {startPoint && endPoint && (
              <button className="btn-secondary" onClick={handleSwap} style={{ gap: '6px' }}>
                <ArrowLeftRight size={16} /> Swap Points
              </button>
            )}

            {(startPoint || endPoint) && (
              <button className="btn-secondary" onClick={handleReset} style={{ gap: '6px' }}>
                <RotateCcw size={16} /> Clear All
              </button>
            )}
          </div>
        </div>

        {/* 2-Column Desktop Grid Layout */}
        <div className="grid-2col-main-side" style={{ gridTemplateColumns: '360px 1fr' }}>
          
          {/* Left Controls Column */}
          <div>
            {/* Click Mode Toggle Card */}
            <div
              className="card card-glass"
              style={{
                marginBottom: '1.25rem',
                border: '1.5px solid var(--accent-indigo)',
                background: 'rgba(99, 102, 241, 0.05)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <MousePointerClick size={18} color="var(--accent-indigo)" />
                <h4 style={{ fontSize: '0.95rem' }}>Point Selection Mode</h4>
              </div>
              <p className="muted" style={{ fontSize: '0.8rem', marginBottom: '0.85rem', lineHeight: 1.4 }}>
                Choose which pin to place, then click anywhere on the campus map canvas.
              </p>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => setClickMode(clickMode === 'start' ? 'auto' : 'start')}
                  className={`btn-small ${clickMode === 'start' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{
                    flex: 1,
                    fontSize: '0.8rem',
                    gap: '5px',
                    borderColor: clickMode === 'start' ? 'var(--accent-emerald)' : 'var(--border-color)',
                    background: clickMode === 'start' ? 'var(--accent-emerald)' : 'transparent',
                    color: clickMode === 'start' ? '#fff' : 'var(--text-main)'
                  }}
                >
                  <Crosshair size={14} /> {clickMode === 'start' ? 'Placing Start (A)...' : 'Set Start (A)'}
                </button>

                <button
                  type="button"
                  onClick={() => setClickMode(clickMode === 'end' ? 'auto' : 'end')}
                  className={`btn-small ${clickMode === 'end' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{
                    flex: 1,
                    fontSize: '0.8rem',
                    gap: '5px',
                    borderColor: clickMode === 'end' ? 'var(--accent-rose)' : 'var(--border-color)',
                    background: clickMode === 'end' ? 'var(--accent-rose)' : 'transparent',
                    color: clickMode === 'end' ? '#fff' : 'var(--text-main)'
                  }}
                >
                  <Crosshair size={14} /> {clickMode === 'end' ? 'Placing End (B)...' : 'Set End (B)'}
                </button>
              </div>

              <div style={{ marginTop: '10px', fontSize: '0.78rem', color: 'var(--accent-indigo)', fontWeight: 600 }}>
                {clickMode === 'start' && '📍 Click anywhere on the map to set Start Point (A)'}
                {clickMode === 'end' && '🎯 Click anywhere on the map to set Destination Point (B)'}
                {clickMode === 'auto' && (!startPoint ? '👆 Click anywhere to set Start Point (A)' : !endPoint ? '👆 Click anywhere to set Destination (B)' : '✓ Route active. Click again to set a new Start')}
              </div>
            </div>

            {/* Route Cards */}
            <div className="card card-glass" style={{ marginBottom: '1.25rem' }}>
              <div className="flex-between" style={{ marginBottom: '1rem' }}>
                <div className="flex-center" style={{ gap: '6px' }}>
                  <Navigation size={18} color="var(--accent-indigo)" />
                  <h4>Route Planner</h4>
                </div>
                {startPoint && endPoint && (
                  <span className="tag tag-emerald" style={{ fontSize: '0.7rem' }}>
                    <CheckCircle2 size={12} /> Active Route
                  </span>
                )}
              </div>

              {/* Start Point Card */}
              <div
                style={{
                  background: startPoint ? 'rgba(16, 185, 129, 0.08)' : 'var(--bg-main)',
                  border: '1px solid',
                  borderColor: startPoint ? 'rgba(16, 185, 129, 0.3)' : 'var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.85rem 1rem',
                  marginBottom: '0.85rem'
                }}
              >
                <div className="flex-between" style={{ marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-emerald)' }}></span>
                    START POINT (A)
                  </span>
                  {startPoint && (
                    <button
                      onClick={() => setStartPoint(null)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                      title="Clear Start"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {startPoint ? (
                  <div>
                    <strong style={{ fontSize: '0.9rem' }}>{startPoint.name}</strong>
                    <p className="muted" style={{ fontSize: '0.75rem', marginTop: '2px' }}>
                      Coordinates: {startPoint.label}
                    </p>
                  </div>
                ) : (
                  <button
                    onClick={() => setClickMode('start')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Crosshair size={14} color="var(--accent-indigo)" />
                    <span>Click on map to select Start</span>
                  </button>
                )}
              </div>

              {/* Destination Point Card */}
              <div
                style={{
                  background: endPoint ? 'rgba(244, 63, 94, 0.08)' : 'var(--bg-main)',
                  border: '1px solid',
                  borderColor: endPoint ? 'rgba(244, 63, 94, 0.3)' : 'var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '0.85rem 1rem'
                }}
              >
                <div className="flex-between" style={{ marginBottom: '4px' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-rose)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-rose)' }}></span>
                    DESTINATION (B)
                  </span>
                  {endPoint && (
                    <button
                      onClick={() => setEndPoint(null)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 0 }}
                      title="Clear Destination"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>

                {endPoint ? (
                  <div>
                    <strong style={{ fontSize: '0.9rem' }}>{endPoint.name}</strong>
                    <p className="muted" style={{ fontSize: '0.75rem', marginTop: '2px' }}>
                      Coordinates: {endPoint.label}
                    </p>
                  </div>
                ) : (
                  <button
                    onClick={() => setClickMode('end')}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <Crosshair size={14} color="var(--accent-indigo)" />
                    <span>Click on map to select Destination</span>
                  </button>
                )}
              </div>

              {/* Walking Stats Pill */}
              {startPoint && endPoint && routeMeta && (
                <div
                  style={{
                    background: 'var(--bg-main)',
                    border: '1px solid var(--border-color)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.85rem 1rem',
                    marginTop: '1rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Footprints size={18} color="var(--accent-indigo)" />
                    <div>
                      <strong style={{ fontSize: '0.9rem' }}>{routeMeta.distance} meters</strong>
                      <p className="muted" style={{ fontSize: '0.75rem' }}>Walk Distance</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Clock size={18} color="var(--accent-emerald)" />
                    <div>
                      <strong style={{ fontSize: '0.9rem' }}>{formatWalkTime(routeMeta.duration)}</strong>
                      <p className="muted" style={{ fontSize: '0.75rem' }}>Estimated Walk</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Footpath Guidance */}
            {startPoint && endPoint && (
              <div className="card card-hero" style={{ padding: '1.25rem' }}>
                <div className="flex-center" style={{ gap: '8px', justifyContent: 'flex-start', marginBottom: '0.5rem' }}>
                  <Footprints size={18} color="var(--accent-indigo)" />
                  <h4>Navigation Guidance</h4>
                </div>
                <p style={{ fontSize: '0.85rem', lineHeight: 1.5 }}>
                  Follow the highlighted pedestrian path on the map from <strong>Start Point (A)</strong> to <strong>Destination (B)</strong>.
                  Total estimated walking distance is ~{routeMeta?.distance || 250}m.
                </p>
              </div>
            )}

          </div>

          {/* Right Clean Leaflet Map Canvas */}
          <div
            className="card"
            style={{
              padding: 0,
              overflow: 'hidden',
              height: '660px',
              position: 'relative',
              borderRadius: 'var(--radius-lg)'
            }}
          >
            {/* Interactive hint on map */}
            <div
              style={{
                position: 'absolute',
                top: '12px',
                left: '60px',
                zIndex: 1000,
                background: 'var(--bg-glass-solid)',
                backdropFilter: 'blur(8px)',
                padding: '0.5rem 1rem',
                borderRadius: '999px',
                border: '1px solid var(--border-color)',
                fontSize: '0.8rem',
                fontWeight: 600,
                boxShadow: 'var(--shadow-md)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Crosshair size={14} color="var(--accent-indigo)" />
              <span>
                {clickMode === 'start'
                  ? 'Click anywhere to place Start Pin (A)'
                  : clickMode === 'end'
                  ? 'Click anywhere to place Destination Pin (B)'
                  : (!startPoint ? 'Click map to place Start (A)' : !endPoint ? 'Click map to place Destination (B)' : 'Click map to choose a new location')}
              </span>
            </div>

            <MapContainer center={CAMPUS_CENTER} zoom={17} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />

              {/* Click Listener Component */}
              <MapClickHandler onMapClick={handleMapClick} />

              {/* Start Pin A */}
              {startPoint && (
                <Marker
                  position={[startPoint.lat, startPoint.lng]}
                  icon={createCustomPin('A', 'var(--accent-emerald)')}
                >
                  <Popup>
                    <div style={{ textAlign: 'center', padding: '4px' }}>
                      <strong style={{ color: 'var(--accent-emerald)' }}>Start Point (A)</strong>
                      <p className="muted" style={{ fontSize: '0.75rem', marginTop: '2px' }}>
                        {startPoint.label}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              )}

              {/* Destination Pin B */}
              {endPoint && (
                <Marker
                  position={[endPoint.lat, endPoint.lng]}
                  icon={createCustomPin('B', 'var(--accent-rose)')}
                >
                  <Popup>
                    <div style={{ textAlign: 'center', padding: '4px' }}>
                      <strong style={{ color: 'var(--accent-rose)' }}>Destination (B)</strong>
                      <p className="muted" style={{ fontSize: '0.75rem', marginTop: '2px' }}>
                        {endPoint.label}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              )}

              {/* Walking Route Polyline */}
              {route && (
                <Polyline
                  positions={route}
                  color="var(--accent-indigo)"
                  weight={6}
                  opacity={0.85}
                  dashArray="8, 8"
                />
              )}
            </MapContainer>
          </div>

        </div>
      </main>
    </div>
  );
}