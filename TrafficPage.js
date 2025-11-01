import { useState, useEffect } from "react";
import { axiosInstance } from "../App";
import Layout from "../components/Layout";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { toast } from "sonner";
import { Activity, MapPin } from "lucide-react";

const TrafficPage = ({ onLogout }) => {
  const [trafficData, setTrafficData] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const response = await axiosInstance.get("/traffic/live");
      setTrafficData(response.data);
    } catch (error) {
      toast.error("Failed to fetch traffic data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  const getCongestionColor = (level) => {
    const colors = {
      low: '#10b981',
      medium: '#f59e0b',
      high: '#f97316',
      critical: '#ef4444'
    };
    return colors[level] || '#94a3b8';
  };

  if (loading) {
    return (
      <Layout onLogout={onLogout}>
        <div className="flex items-center justify-center h-full">
          <div className="pulse-animation">
            <Activity size={48} style={{ color: '#0ea5e9' }} />
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout onLogout={onLogout}>
      <div className="space-y-6">
        <div className="slide-up-animation">
          <h1 className="text-4xl font-bold" style={{ color: '#f1f5f9' }}>Real-Time Traffic Detection</h1>
          <p className="text-lg mt-2" style={{ color: '#94a3b8' }}>Live monitoring of traffic flow across all intersections</p>
        </div>

        {/* Map Simulation */}
        <Card data-testid="traffic-map-card" className="glass-card p-6 slide-up-animation">
          <h2 className="text-xl font-semibold mb-4" style={{ color: '#f1f5f9' }}>Traffic Heat Map</h2>
          <div className="relative w-full h-96 rounded-lg overflow-hidden" style={{ background: 'rgba(15, 23, 42, 0.8)' }}>
            {trafficData.map((intersection, idx) => {
              const x = ((intersection.lng + 73.9855) * 1000) % 90;
              const y = ((intersection.lat - 40.7527) * 1000) % 85;
              return (
                <div
                  key={intersection.id}
                  className="absolute w-6 h-6 rounded-full animate-pulse"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    background: getCongestionColor(intersection.congestion_level),
                    boxShadow: `0 0 20px ${getCongestionColor(intersection.congestion_level)}`
                  }}
                  title={intersection.name}
                />
              );
            })}
          </div>
          <div className="flex items-center justify-center gap-6 mt-4">
            <div className="flex items-center">
              <div className="w-4 h-4 rounded-full mr-2" style={{ background: '#10b981' }}></div>
              <span className="text-sm" style={{ color: '#94a3b8' }}>Low</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 rounded-full mr-2" style={{ background: '#f59e0b' }}></div>
              <span className="text-sm" style={{ color: '#94a3b8' }}>Medium</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 rounded-full mr-2" style={{ background: '#f97316' }}></div>
              <span className="text-sm" style={{ color: '#94a3b8' }}>High</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 rounded-full mr-2" style={{ background: '#ef4444' }}></div>
              <span className="text-sm" style={{ color: '#94a3b8' }}>Critical</span>
            </div>
          </div>
        </Card>

        {/* Traffic List */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trafficData.map((intersection, idx) => (
            <Card 
              key={intersection.id} 
              data-testid={`traffic-intersection-${idx}`}
              className="glass-card p-6 slide-up-animation"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg" style={{ color: '#f1f5f9' }}>{intersection.name}</h3>
                  <div className="flex items-center mt-1 text-sm" style={{ color: '#64748b' }}>
                    <MapPin size={14} className="mr-1" />
                    {intersection.lat.toFixed(4)}, {intersection.lng.toFixed(4)}
                  </div>
                </div>
                <Badge 
                  data-testid={`congestion-badge-${idx}`}
                  className="capitalize"
                  style={{ 
                    background: `${getCongestionColor(intersection.congestion_level)}20`,
                    color: getCongestionColor(intersection.congestion_level),
                    border: 'none'
                  }}
                >
                  {intersection.congestion_level}
                </Badge>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: '#94a3b8' }}>Traffic Flow</span>
                  <span className="font-semibold" style={{ color: '#e2e8f0' }}>{intersection.traffic_flow} veh/min</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: '#94a3b8' }}>Avg Speed</span>
                  <span className="font-semibold" style={{ color: '#e2e8f0' }}>{intersection.avg_speed} km/h</span>
                </div>
                <div className="w-full h-2 rounded-full" style={{ background: 'rgba(148, 163, 184, 0.2)' }}>
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${(intersection.traffic_flow / 85) * 100}%`,
                      background: getCongestionColor(intersection.congestion_level)
                    }}
                  />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default TrafficPage;