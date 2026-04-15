import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css'; 

function LocalFarmMap() {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    const fetchFarms = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/products/farms');
        setFarms(res.data);
      } catch (err) {
        console.error("Error fetching map data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchFarms();
  }, []);

  useEffect(() => {
    if (loading || !mapContainerRef.current) return;

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
    }

    const map = L.map(mapContainerRef.current).setView([52.5862, -1.9829], 11);
    mapInstanceRef.current = map; 

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);

    farms.forEach(farm => {
      const marker = L.circleMarker([farm.latitude, farm.longitude], {
        color: '#15803d',
        fillColor: '#22c55e',
        fillOpacity: 0.8,
        radius: 12
      }).addTo(map);

      marker.bindPopup(`
        <div style="text-align: center; font-family: sans-serif;">
          <h3 style="font-weight: 900; color: #15803d; font-size: 16px; margin: 0 0 4px 0;">
            ${farm.nickname || farm.email}
          </h3>
          <p style="font-size: 12px; color: #666; margin: 0;">Verified Local Producer 🌾</p>
        </div>
      `);
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [farms, loading]);

  if (loading) return <div className="text-center py-20 font-bold text-gray-500">Loading Map...</div>;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border mb-10">
      <h2 className="text-2xl font-bold text-gray-800 mb-2">📍 Local Farm Map</h2>
      <p className="text-gray-600 mb-6">Discover the producers growing your food right in your neighborhood.</p>
      
      <div className="h-[500px] w-full rounded-xl overflow-hidden border-2 border-green-200 shadow-inner z-0 relative">
        <div ref={mapContainerRef} style={{ height: "100%", width: "100%" }}></div>
      </div>
    </div>
  );
}

export default LocalFarmMap;