import { useState, useEffect } from "react";
import { axiosInstance } from "../App";
import Layout from "../components/Layout";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { toast } from "sonner";
import { Activity, Siren, Ambulance, Clock, MapPin, CloudRain } from "lucide-react";

const EmergencyPage = ({ onLogout }) => {
  const [emergencyRoutes, setEmergencyRoutes] = useState([]);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [routesRes, weatherRes] = await Promise.all([
        axiosInstance.get("/emergency/routes"),
        axiosInstance.get("/weather/current")
      ]);
      setEmergencyRoutes(routesRes.data);
      setWeather(weatherRes.data);
    } catch (error) {
      toast.error("Failed to fetch emergency data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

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

  const getVehicleIcon = (type) => {
    switch (type) {
      case 'ambulance':
        return <Ambulance size={32} />;
      case 'fire_truck':
        return <Siren size={32} />;
      case 'police':
        return <Siren size={32} />;
      default:
        return <Siren size={32} />;
    }
  };

  const getVehicleColor = (type) => {
    const colors = {
      ambulance: '#ef4444',
      fire_truck: '#f97316',
      police: '#3b82f6'
    };
    return colors[type] || '#94a3b8';
  };

  return (
    <Layout onLogout={onLogout}>
      <div className="space-y-6">
        <div className="slide-up-animation">
          <h1 className="text-4xl font-bold" style={{ color: '#f1f5f9' }}>Emergency Routing</h1>
          <p className="text-lg mt-2" style={{ color: '#94a3b8' }}>Priority route management for emergency vehicles</p>
        </div>

        {/* Weather Impact */}
        {weather && (
          <Card data-testid="weather-impact-card" className="glass-card p-6 slide-up-animation">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h2 className="text-xl font-semibold mb-2" style={{ color: '#f1f5f9' }}>Weather Conditions</h2>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div>
                    <p className="text-xs" style={{ color: '#64748b' }}>Condition</p>
                    <p className="text-lg font-semibold capitalize" style={{ color: '#e2e8f0' }}>{weather.condition}</p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: '#64748b' }}>Temperature</p>
                    <p className="text-lg font-semibold" style={{ color: '#e2e8f0' }}>{weather.temperature}°C</p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: '#64748b' }}>Visibility</p>
                    <p className="text-lg font-semibold" style={{ color: '#e2e8f0' }}>{weather.visibility} km</p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: '#64748b' }}>Wind Speed</p>
                    <p className="text-lg font-semibold" style={{ color: '#e2e8f0' }}>{weather.wind_speed} km/h</p>
                  </div>
                  <div>
                    <p className="text-xs" style={{ color: '#64748b' }}>Traffic Impact</p>
                    <Badge 
                      data-testid="traffic-impact-badge"
                      className="capitalize mt-1"
                      style={{ 
                        background: weather.impact_on_traffic === 'none' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)',
                        color: weather.impact_on_traffic === 'none' ? '#10b981' : '#f59e0b',
                        border: 'none'
                      }}
                    >
                      {weather.impact_on_traffic}
                    </Badge>
                  </div>
                </div>
              </div>
              <CloudRain size={48} style={{ color: '#0ea5e9' }} className="ml-4" />
            </div>
          </Card>
        )}

        {/* Active Emergencies Status */}
        <Card data-testid="emergency-status-card" className="glass-card p-6 slide-up-animation">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold" style={{ color: '#f1f5f9' }}>Active Emergency Routes</h2>
              <p className="text-sm mt-1" style={{ color: '#94a3b8' }}>Currently dispatched vehicles</p>
            </div>
            <div className="flex items-center">
              <span className="text-4xl font-bold mr-2" style={{ color: '#ef4444' }}>
                {emergencyRoutes.length}
              </span>
              <Siren size={40} style={{ color: '#ef4444' }} className="pulse-animation" />
            </div>
          </div>
        </Card>

        {/* Emergency Routes */}
        {emergencyRoutes.length > 0 ? (
          <div className="space-y-6">
            {emergencyRoutes.map((route, idx) => (
              <Card 
                key={route.id}
                data-testid={`emergency-route-${idx}`}
                className="glass-card p-6 slide-up-animation"
                style={{ 
                  animationDelay: `${idx * 0.1}s`,
                  borderLeft: `4px solid ${getVehicleColor(route.vehicle_type)}`
                }}
              >
                <div className="flex items-start gap-6">
                  {/* Vehicle Icon */}
                  <div 
                    className="w-20 h-20 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: `${getVehicleColor(route.vehicle_type)}20` }}
                  >
                    <div style={{ color: getVehicleColor(route.vehicle_type) }}>
                      {getVehicleIcon(route.vehicle_type)}
                    </div>
                  </div>

                  {/* Route Details */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-xl font-semibold capitalize" style={{ color: '#f1f5f9' }}>
                          {route.vehicle_type.replace('_', ' ')}
                        </h3>
                        <p className="text-sm mt-1" style={{ color: '#64748b' }}>ID: {route.id.substring(0, 8)}</p>
                      </div>
                      <Badge 
                        data-testid={`route-status-badge-${idx}`}
                        className="capitalize"
                        style={{ 
                          background: route.status === 'active' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                          color: route.status === 'active' ? '#ef4444' : '#10b981',
                          border: 'none'
                        }}
                      >
                        {route.status}
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div className="flex items-start">
                        <MapPin size={18} style={{ color: '#10b981' }} className="mr-2 mt-1 flex-shrink-0" />
                        <div>
                          <p className="text-xs" style={{ color: '#64748b' }}>Origin</p>
                          <p className="font-medium" style={{ color: '#e2e8f0' }}>{route.origin}</p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <MapPin size={18} style={{ color: '#ef4444' }} className="mr-2 mt-1 flex-shrink-0" />
                        <div>
                          <p className="text-xs" style={{ color: '#64748b' }}>Destination</p>
                          <p className="font-medium" style={{ color: '#e2e8f0' }}>{route.destination}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="flex items-center">
                        <Clock size={18} style={{ color: '#0ea5e9' }} className="mr-2" />
                        <div>
                          <p className="text-xs" style={{ color: '#64748b' }}>ETA</p>
                          <p className="text-lg font-bold" style={{ color: '#0ea5e9' }}>{route.eta_minutes} min</p>
                        </div>
                      </div>
                      <div className="flex-1">
                        <p className="text-xs mb-2" style={{ color: '#64748b' }}>Cleared Intersections</p>
                        <div className="flex flex-wrap gap-2">
                          {route.cleared_intersections.map((intersection, i) => (
                            <Badge 
                              key={i}
                              data-testid={`cleared-intersection-${idx}-${i}`}
                              style={{ 
                                background: 'rgba(16, 185, 129, 0.2)',
                                color: '#10b981',
                                border: 'none'
                              }}
                            >
                              {intersection}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card data-testid="no-emergencies-card" className="glass-card p-12 text-center">
            <Activity size={64} style={{ color: '#10b981' }} className="mx-auto mb-4" />
            <h3 className="text-2xl font-semibold mb-2" style={{ color: '#f1f5f9' }}>All Clear</h3>
            <p style={{ color: '#94a3b8' }}>No active emergency routes at the moment</p>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default EmergencyPage;