import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, Marker, Popup, useMap, LayersControl } from 'react-leaflet';
import L from 'leaflet';
import * as turf from '@turf/turf';
import 'leaflet/dist/leaflet.css';
import { MapPin, Crop } from 'lucide-react';
import FieldInspectionModal from './FieldInspectionModal';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const redMarker = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const FitBounds = ({ data }) => {
  const map = useMap();
  useEffect(() => {
    if (data && data.length > 0) {
      const bounds = L.latLngBounds(data.map(c => [c.lat, c.lng]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
    }
  }, [data, map]);
  return null;
};

const SetCenter = ({ coord }) => {
  const map = useMap();
  useEffect(() => {
    if (coord && coord.lat && coord.lng) {
      map.flyTo([coord.lat, coord.lng], 16, { animate: true });
    }
  }, [coord, map]);
  return null;
};

const InteractiveMap = ({ initialCoordinates = [], centerCoord = null, readOnly = false, height = "400px", landData = {} }) => {
  const [mapCenter] = useState([20.5937, 78.9629]);
  const [points, setPoints] = useState(initialCoordinates);
  const [calculatedArea, setCalculatedArea] = useState(0);
  const [selectedCenter, setSelectedCenter] = useState(centerCoord);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  // Sync state
  useEffect(() => {
    if (initialCoordinates.length > 2) {
      setPoints(initialCoordinates);
      try {
        const turfPoints = initialCoordinates.map(p => [p.lng, p.lat]);
        turfPoints.push([initialCoordinates[0].lng, initialCoordinates[0].lat]); 
        const polygon = turf.polygon([turfPoints]);
        const areaSqMeters = turf.area(polygon);
        const areaAcres = (areaSqMeters * 0.000247105).toFixed(2);
        setCalculatedArea(areaAcres);
      } catch(e) {}
    } else {
        setPoints([]);
        setCalculatedArea(0);
    }
  }, [initialCoordinates]);

  useEffect(() => {
    if (centerCoord) {
       setSelectedCenter(centerCoord);
    }
  }, [centerCoord]);

  return (
    <div style={{ height, width: '100%', borderRadius: '1rem', overflow: 'hidden', position: 'relative', border: '1px solid rgba(0,0,0,0.1)' }}>
      <MapContainer 
        center={selectedCenter ? [selectedCenter.lat, selectedCenter.lng] : mapCenter} 
        zoom={selectedCenter ? 16 : 5} 
        style={{ height: '100%', width: '100%' }}
        className="z-0"
      >
        <LayersControl position="bottomleft">
          <LayersControl.BaseLayer checked name="Map View">
            <TileLayer attribution='&copy; OpenStreetMap' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Satellite View">
            <TileLayer attribution='&copy; Esri' url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" />
          </LayersControl.BaseLayer>
        </LayersControl>
        
        {selectedCenter && <SetCenter coord={selectedCenter} />}
        {points && points.length > 0 && <FitBounds data={points} />}

        {/* Center Marker if no polygon yet */}
        {selectedCenter && points.length === 0 && (
          <Marker position={[selectedCenter.lat, selectedCenter.lng]} icon={redMarker} />
        )}

        {/* AI Generated Polygon */}
        {points.length > 2 && (
          <Polygon 
            positions={points.map(c => [c.lat, c.lng])} 
            pathOptions={{ 
               color: '#10b981', 
               fillColor: '#10b981', 
               fillOpacity: isHovered ? 0.7 : 0.4, 
               weight: isHovered ? 4 : 3 
            }}
            eventHandlers={{
               click: () => setIsModalOpen(true),
               mouseover: () => setIsHovered(true),
               mouseout: () => setIsHovered(false)
            }}
          />
        )}
      </MapContainer>
      
      {/* Immersive Field Inspection Modal */}
      <FieldInspectionModal 
         isOpen={isModalOpen} 
         onClose={() => setIsModalOpen(false)} 
         landData={{...landData, polygon_coordinates: points, area_acres: calculatedArea}} 
      />
    </div>
  );
};

export default InteractiveMap;
