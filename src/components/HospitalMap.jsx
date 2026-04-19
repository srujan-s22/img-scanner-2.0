import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { Loader2, MapPin, Navigation, Map as MapIcon, ShieldAlert } from 'lucide-react';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icons for smart categories
const emergencyIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});
const recommendedIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

// Create a component that automatically shifts map center if location changes
function MapCenterizer({ location }) {
  const map = useMap();
  useEffect(() => { if (location) map.setView([location.lat, location.lng], 13); }, [location, map]);
  return null;
}

export default function HospitalMap({ recommendation }) {
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [retryCount, setRetryCount] = useState(0);
  
  // Tabs: all, recommended, emergency, clinic, hospital
  const [filter, setFilter] = useState('all');

  const targetCategory = recommendation?.recommendedCategory || 'general';

  useEffect(() => {
    setLoading(true);
    setLocationError('');

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setLocation({ lat, lng });
        fetchHospitals(lat, lng, targetCategory);
      },
      (err) => {
        console.error(err);
        setLocationError('Location permission denied or unavailable.');
        setLoading(false);
      },
      { timeout: 10000 }
    );
  }, [targetCategory, retryCount]);

  const fetchHospitals = async (lat, lng, category) => {
    try {
      const res = await fetch(`/api/hospitals?lat=${lat}&lng=${lng}&category=${category}`);
      const data = await res.json();
      if (data.success) {
        setHospitals(data.data || []);
      } else {
        setLocationError(data.message || 'Failed to fetch hospitals');
      }
    } catch (err) {
      console.error(err);
      setLocationError('Network error while searching for hospitals.');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => setRetryCount(c => c + 1);

  const filteredHospitals = hospitals.filter(h => {
    if (filter === 'all') return true;
    if (filter === 'emergency') return h.isEmergency;
    if (filter === 'recommended') return (h.specialities || []).includes(targetCategory);
    if (filter === 'clinic') return h.type === 'clinic';
    if (filter === 'hospital') return h.type === 'hospital';
    return true;
  });

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 'var(--space-xl)', background: 'var(--color-bg-card)', borderRadius: 'var(--radius-lg)', marginTop: 'var(--space-lg)' }}>
        <Loader2 className="spinner-icon" size={32} color="var(--color-medical)" style={{ animation: 'spin 1s linear infinite', marginBottom: 'var(--space-md)' }} />
        <p className="text-muted">Locating nearby medical options…</p>
      </div>
    );
  }

  if (locationError) {
    return (
      <div style={{ padding: 'var(--space-xl)', background: 'var(--color-bg-card)', borderRadius: 'var(--radius-lg)', textAlign: 'center', border: '1px solid var(--color-border)', marginTop: 'var(--space-lg)' }}>
        <MapPin size={32} color="var(--color-text-muted)" style={{ margin: '0 auto var(--space-md)' }} />
        <p style={{ color: 'var(--color-text-secondary)' }}>{locationError}</p>
        <p className="text-muted" style={{ fontSize: '0.85rem', marginTop: 'var(--space-sm)' }}>
          Enable location services or check your network to view the Smart Assistance Map.
        </p>
        <button className="btn btn-outline btn-sm" style={{ marginTop: 'var(--space-md)' }} onClick={handleRetry}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={{ marginTop: 'var(--space-xl)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-md)', marginBottom: 'var(--space-md)' }}>
        <h2 style={{ fontSize: '1.2rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          <MapIcon size={20} className="text-medical" />
          Smart Assistance Map
        </h2>
        
        {/* Filter Chips */}
        <div style={{ display: 'flex', gap: 'var(--space-xs)', flexWrap: 'wrap' }}>
          {['all', 'recommended', 'emergency', 'hospital', 'clinic'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                fontSize: '0.8rem',
                padding: '4px 10px',
                borderRadius: '50px',
                border: '1px solid',
                borderColor: filter === f ? 'var(--color-medical)' : 'var(--color-border)',
                background: filter === f ? 'rgba(76, 175, 80, 0.1)' : 'transparent',
                color: filter === f ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
                cursor: 'pointer',
                textTransform: 'capitalize'
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: 'var(--space-md)', alignItems: 'start' }}>
        {/* Map View */}
        <div style={{ height: '500px', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--color-border)' }}>
          {(location && location.lat) ? (
            <MapContainer center={[location.lat, location.lng]} zoom={13} style={{ height: '100%', width: '100%' }}>
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <MapCenterizer location={location} />
              
              <Marker position={[location.lat, location.lng]}>
                <Popup><strong>You are here</strong></Popup>
              </Marker>

              {filteredHospitals.map((hospital, idx) => {
                let iconProps = {};
                const isRec = (hospital.specialities || []).includes(targetCategory);
                if (hospital.isEmergency) iconProps.icon = emergencyIcon;
                else if (isRec && targetCategory !== 'general') iconProps.icon = recommendedIcon;
                
                return (
                  <Marker key={hospital.id || idx} position={[hospital.lat, hospital.lng]} {...iconProps}>
                    <Popup>
                      <strong>{hospital.name}</strong><br/>
                      {hospital.distanceKm} km away<br/>
                      {hospital.isEmergency && <span style={{color:'red'}}>Emergency Services<br/></span>}
                      {isRec && <span style={{color:'green'}}>Recommended Match<br/></span>}
                      {hospital.phone && <>📞 {hospital.phone}</>}
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          ) : null}
        </div>

        {/* List View */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)', height: '500px', overflowY: 'auto', paddingRight: '4px' }}>
          {filteredHospitals.length === 0 ? (
            <div style={{ padding: 'var(--space-md)', background: 'var(--color-bg-card)', borderRadius: 'var(--radius-md)' }}>
              <p className="text-muted text-center" style={{ fontSize: '0.9rem' }}>No medical facilities found matching this filter.</p>
            </div>
          ) : (
            filteredHospitals.map((hospital, idx) => {
              const isRec = (hospital.specialities || []).includes(targetCategory);
              return (
                <div key={hospital.id || idx} style={{
                  padding: 'var(--space-md)',
                  background: 'var(--color-bg-card)',
                  border: `1px solid ${hospital.isEmergency ? 'rgba(255,0,0,0.3)' : isRec ? 'rgba(0,255,0,0.3)' : 'var(--color-border)'}`,
                  borderRadius: 'var(--radius-md)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px'
                }}>
                  <h3 style={{ fontSize: '0.95rem' }}>{hospital.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', fontSize: '0.8rem', color: 'var(--color-text-secondary)' }}>
                    <Navigation size={12} />
                    <span>{hospital.distanceKm} km</span>
                    <span style={{ color: 'var(--color-text-muted)' }}>•</span>
                    <span style={{ textTransform: 'capitalize' }}>{hospital.type}</span>
                  </div>
                  
                  {/* Smart tags */}
                  {(isRec || hospital.isEmergency) && (
                    <div style={{ display: 'flex', gap: '4px', marginTop: '4px', flexWrap: 'wrap' }}>
                      {hospital.isEmergency && (
                        <span style={{ fontSize: '0.65rem', background: 'var(--color-error)', color: 'white', padding: '2px 6px', borderRadius: '4px', display: 'flex', alignItems: 'center', gap: '2px' }}>
                          <ShieldAlert size={10} /> Emergency
                        </span>
                      )}
                      {isRec && targetCategory !== 'general' && (
                        <span style={{ fontSize: '0.65rem', background: 'rgba(76, 175, 80, 0.1)', color: 'var(--color-medical)', border: '1px solid', padding: '2px 6px', borderRadius: '4px' }}>
                          Match: {targetCategory}
                        </span>
                      )}
                    </div>
                  )}

                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${hospital.lat},${hospital.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    style={{ fontSize: '0.8rem', color: 'var(--color-accent)', textDecoration: 'none', marginTop: '4px', display: 'inline-block' }}
                  >
                    Get Directions →
                  </a>
                </div>
              );
            })
          )}
        </div>
      </div>
      
      <p style={{marginTop: 'var(--space-md)', fontSize: '0.8rem', color: 'var(--color-text-muted)', textAlign: 'center'}}>
        Map data powered by OpenStreetMap. Not a substitute for professional medical advice. Always call local emergency services in critical situations.
      </p>
    </div>
  );
}
