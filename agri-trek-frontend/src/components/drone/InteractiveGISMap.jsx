import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, FeatureGroup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import * as turf from '@turf/turf';

// Custom Map Component to handle dynamic centering
const MapUpdater = ({ center, bounds }) => {
  const map = useMap();
  useEffect(() => {
    if (bounds) {
      map.fitBounds(bounds, { padding: [50, 50] });
    } else if (center) {
      map.setView(center, map.getZoom());
    }
  }, [center, bounds, map]);
  return null;
};

const InteractiveGISMap = ({ analysisData, onPolygonClick }) => {
  const [mapType, setMapType] = useState('satellite');

  // Default coordinate (Center of India approximately, or a mock farm)
  const defaultCenter = [20.5937, 78.9629]; 
  
  // Create a mock polygon if none is provided, to simulate a farm field
  const farmCoordinates = analysisData?.land_polygon || [
    [20.5937, 78.9629],
    [20.5947, 78.9629],
    [20.5947, 78.9639],
    [20.5937, 78.9639],
  ];

  const bounds = L.latLngBounds(farmCoordinates);

  // Generate heatmap cluster polygons inside the main polygon using turf
  const getClusters = () => {
    try {
      // Create a Turf polygon from our coordinates (needs closed ring: first pt == last pt)
      const closedCoords = [...farmCoordinates, farmCoordinates[0]];
      const turfPoly = turf.polygon([closedCoords.map(c => [c[1], c[0]])]); // Turf uses [lng, lat]
      
      const bbox = turf.bbox(turfPoly);
      const cellSide = 0.05; // km
      const grid = turf.squareGrid(bbox, cellSide, { units: 'kilometers' });
      
      const clusters = [];
      turf.featureEach(grid, function (currentFeature) {
        // Check if grid cell intersects with farm
        if (turf.booleanIntersects(turfPoly, currentFeature)) {
          // Assign random health based on analysis productivity score
          const score = analysisData?.productivity_score || 80;
          const rand = Math.random() * 100;
          let color = '#4EDEA3'; // Green
          if (rand > score && rand < score + 10) color = '#EAB308'; // Yellow
          if (rand >= score + 10) color = '#EF4444'; // Red

          // Convert back to [lat, lng] for Leaflet
          const leafletCoords = currentFeature.geometry.coordinates[0].map(c => [c[1], c[0]]);
          clusters.push({ coords: leafletCoords, color });
        }
      });
      return clusters;
    } catch (e) {
      console.error("Error generating clusters:", e);
      return [];
    }
  };

  const clusters = getClusters();

  return (
    <div className="relative w-full h-full rounded-2xl overflow-hidden border border-white/10 group">
      
      {/* Map Controls Overlay */}
      <div className="absolute top-4 right-4 z-[400] flex flex-col gap-2">
        <button 
          onClick={() => setMapType('satellite')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${mapType === 'satellite' ? 'bg-primary text-secondary' : 'bg-[#1b1c1e]/80 text-white hover:bg-white/10 backdrop-blur-md'}`}
        >
          Satellite
        </button>
        <button 
          onClick={() => setMapType('terrain')}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition-colors ${mapType === 'terrain' ? 'bg-primary text-secondary' : 'bg-[#1b1c1e]/80 text-white hover:bg-white/10 backdrop-blur-md'}`}
        >
          Terrain
        </button>
      </div>

      <MapContainer 
        center={defaultCenter} 
        zoom={16} 
        className="w-full h-full bg-[#0a0a0c]"
        zoomControl={false}
      >
        <MapUpdater bounds={bounds} />
        
        {mapType === 'satellite' ? (
          <TileLayer
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            attribution="Tiles &copy; Esri"
          />
        ) : (
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap"
          />
        )}

        {/* Main Farm Boundary */}
        <Polygon 
          positions={farmCoordinates}
          pathOptions={{ color: '#ffffff', weight: 2, fillOpacity: 0.1, dashArray: '5, 5' }}
          eventHandlers={{
            click: () => onPolygonClick(),
          }}
        />

        {/* AI Clusters Overlay */}
        <FeatureGroup>
          {clusters.map((cluster, i) => (
            <Polygon 
              key={i}
              positions={cluster.coords}
              pathOptions={{ 
                color: cluster.color, 
                fillColor: cluster.color, 
                fillOpacity: 0.4,
                weight: 1 
              }}
              eventHandlers={{
                click: () => onPolygonClick(),
                mouseover: (e) => {
                  e.target.setStyle({ fillOpacity: 0.7 });
                },
                mouseout: (e) => {
                  e.target.setStyle({ fillOpacity: 0.4 });
                }
              }}
            />
          ))}
        </FeatureGroup>

      </MapContainer>
    </div>
  );
};

export default InteractiveGISMap;
