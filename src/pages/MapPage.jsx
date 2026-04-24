import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNeeds } from '../contexts/NeedsContext';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import { URGENCY_COLORS, CATEGORY_ICONS, DEMO_VOLUNTEER } from '../utils/seedData';
import { MapPin, Layers, Navigation, X, ArrowRight, Users } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';

// Required to fix Leaflet default icon issues in some bundlers, though we use custom icons
import 'leaflet/dist/leaflet.css';

const URGENCY_FILTERS = ['All', 'Critical', 'High', 'Medium', 'Low'];

// Component to dynamically change map view
function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function MapPage() {
  const { needs, claimNeed } = useNeeds();
  const { userProfile } = useAuth();
  const toast = useToast();

  const profile = userProfile || DEMO_VOLUNTEER;
  const [selectedNeed, setSelectedNeed] = useState(null);
  const [urgencyFilter, setUrgencyFilter] = useState('All');
  const [showHeatmap, setShowHeatmap] = useState(false);

  const filteredNeeds = useMemo(() => {
    return needs.filter(n => {
      if (n.status === 'Resolved') return false;
      if (urgencyFilter !== 'All' && n.urgencyLevel !== urgencyFilter) return false;
      return true;
    });
  }, [needs, urgencyFilter]);

  const handleClaim = async (needId) => {
    try {
      await claimNeed(needId, profile.uid);
      toast.success('Task claimed! 🎉');
    } catch (err) {
      toast.error('Failed to claim');
    }
  };

  // Default center (Kota, Rajasthan)
  const defaultCenter = [25.18, 75.83];

  const createCustomIcon = (need, isSelected) => {
    const isCritical = need.urgencyLevel === 'Critical';
    const ringHtml = isCritical 
      ? `<div style="position: absolute; width: 32px; height: 32px; border-radius: 50%; background-color: ${URGENCY_COLORS[need.urgencyLevel]}40; animation: ping 1s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>` 
      : '';
      
    const selectedStyle = isSelected ? `box-shadow: 0 0 0 2px white, 0 0 0 4px #1A73E8;` : `box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);`;

    return L.divIcon({
      className: 'custom-leaflet-icon',
      html: `
        <div style="position: relative; display: flex; align-items: center; justify-content: center; width: 24px; height: 24px;">
          ${ringHtml}
          <div style="background-color: ${URGENCY_COLORS[need.urgencyLevel]}; width: 24px; height: 24px; border-radius: 50%; border: 2px solid white; z-index: 10; position: relative; display: flex; align-items: center; justify-content: center; color: white; font-size: 10px; font-weight: bold; ${selectedStyle}">
            ${CATEGORY_ICONS[need.category]?.slice(0, 1) || '!'}
          </div>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });
  };

  return (
    <div className="relative -m-4 md:-m-6 h-[calc(100vh-4rem)] flex flex-col z-0">
      {/* Filter bar floating on top */}
      <div className="absolute top-4 left-4 right-4 z-[400] flex items-center gap-3 pointer-events-none">
        {/* Search */}
        <div className="flex-1 max-w-sm pointer-events-auto">
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
            <input
              type="text"
              placeholder="Search location..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white shadow-lg border-none text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
        </div>

        {/* Urgency filter chips */}
        <div className="hidden md:flex items-center gap-2 pointer-events-auto">
          {URGENCY_FILTERS.map(urg => (
            <button
              key={urg}
              onClick={() => setUrgencyFilter(urg)}
              className={`px-3 py-2 rounded-lg text-xs font-medium shadow-md transition-all ${
                urgencyFilter === urg
                  ? 'bg-primary text-white'
                  : 'bg-white text-text-muted hover:bg-gray-50'
              }`}
            >
              {urg !== 'All' && (
                <span
                  className="w-2 h-2 rounded-full inline-block mr-1.5"
                  style={{ backgroundColor: URGENCY_COLORS[urg] }}
                />
              )}
              {urg}
            </button>
          ))}
        </div>

        {/* Controls */}
        <button
          onClick={() => setShowHeatmap(!showHeatmap)}
          className={`p-2.5 rounded-xl shadow-md transition-all pointer-events-auto ${
            showHeatmap ? 'bg-primary text-white' : 'bg-white text-text-muted hover:bg-gray-50'
          }`}
          title="Toggle Heatmap"
        >
          <Layers className="w-5 h-5" />
        </button>

        <button
          className="p-2.5 rounded-xl bg-white shadow-md text-text-muted hover:bg-gray-50 transition-all pointer-events-auto"
          title="My Location"
        >
          <Navigation className="w-5 h-5" />
        </button>
      </div>

      {/* Actual Map Area */}
      <div className="flex-1 relative z-0">
        <MapContainer 
          center={defaultCenter} 
          zoom={12} 
          scrollWheelZoom={true} 
          className="w-full h-full"
          zoomControl={false}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          
          <MapUpdater center={defaultCenter} />

          {/* Heatmap overlay (emulated via overlapping circles) */}
          {showHeatmap && filteredNeeds.map((need) => (
            <Circle
              key={`heat-${need.id}`}
              center={[need.location?.lat || defaultCenter[0], need.location?.lng || defaultCenter[1]]}
              pathOptions={{ fillColor: URGENCY_COLORS[need.urgencyLevel], color: 'transparent', fillOpacity: 0.35 }}
              radius={(need.urgencyScore || 50) * 15}
            />
          ))}

          {/* Markers */}
          {filteredNeeds.map((need) => {
            const isSelected = selectedNeed?.id === need.id;
            const lat = need.location?.lat || defaultCenter[0] + (Math.random() - 0.5) * 0.1;
            const lng = need.location?.lng || defaultCenter[1] + (Math.random() - 0.5) * 0.1;

            return (
              <Marker
                key={need.id}
                position={[lat, lng]}
                icon={createCustomIcon(need, isSelected)}
                eventHandlers={{
                  click: () => setSelectedNeed(need),
                }}
              >
                <Popup>
                  <div className="font-heading font-bold text-sm mb-1">{need.title}</div>
                  <div className="text-xs text-gray-500">{need.location?.address}</div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>

        {/* Legend */}
        <div className="absolute bottom-6 right-6 bg-white/90 backdrop-blur-md p-4 rounded-xl shadow-lg z-[400] border border-gray-100">
          <div className="text-xs font-bold text-gray-700 mb-3 tracking-wider uppercase">Urgency Level</div>
          <div className="space-y-2.5">
            {Object.entries(URGENCY_COLORS).map(([level, color]) => (
              <div key={level} className="flex items-center gap-3 text-sm font-medium">
                <div className="w-3.5 h-3.5 rounded-full shadow-sm" style={{ backgroundColor: color }} />
                <span className="text-gray-600">{level}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Selected need detail panel */}
      <AnimatePresence>
        {selectedNeed && (
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute top-0 right-0 bottom-0 w-full md:w-96 bg-white shadow-2xl z-[500] overflow-y-auto"
          >
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <span
                  className="text-xs font-bold px-3 py-1 rounded-full text-white"
                  style={{ backgroundColor: URGENCY_COLORS[selectedNeed.urgencyLevel] }}
                >
                  {selectedNeed.urgencyLevel}
                </span>
                <button
                  onClick={() => setSelectedNeed(null)}
                  className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5 text-text-muted" />
                </button>
              </div>

              <h2 className="font-heading font-bold text-xl text-text-primary mb-2">{selectedNeed.title}</h2>

              <div className="flex items-center gap-1.5 text-text-muted text-sm mb-4">
                <MapPin className="w-4 h-4 shrink-0" />
                <span className="truncate">{selectedNeed.location?.address}</span>
              </div>

              <p className="text-text-muted text-sm leading-relaxed mb-4">{selectedNeed.description}</p>

              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-1.5 text-sm text-text-muted">
                  <Users className="w-4 h-4" />
                  <span>
                    {(selectedNeed.volunteersAssigned || []).length}/{selectedNeed.volunteersNeeded} volunteers
                  </span>
                </div>
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-md"
                  style={{ backgroundColor: URGENCY_COLORS[selectedNeed.urgencyLevel] }}
                  title="Urgency Score"
                >
                  {selectedNeed.urgencyScore}
                </div>
              </div>

              {/* Progress */}
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-6">
                <div
                  className="h-full bg-primary rounded-full"
                  style={{
                    width: `${Math.round(((selectedNeed.volunteersAssigned || []).length / selectedNeed.volunteersNeeded) * 100)}%`,
                  }}
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleClaim(selectedNeed.id)}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  Claim Task
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
