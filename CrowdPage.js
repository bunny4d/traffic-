import { useState, useEffect } from "react";
import { axiosInstance } from "../App";
import Layout from "../components/Layout";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { toast } from "sonner";
import { Activity, Users, AlertTriangle } from "lucide-react";

const CrowdPage = ({ onLogout }) => {
  const [crowdZones, setCrowdZones] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const response = await axiosInstance.get("/crowd/zones");
      setCrowdZones(response.data);
    } catch (error) {
      toast.error("Failed to fetch crowd data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 7000);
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

  const getDensityColor = (density) => {
    const colors = {
      low: '#10b981',
      medium: '#f59e0b',
      high: '#f97316',
      very_high: '#ef4444'
    };
    return colors[density] || '#94a3b8';
  };

  const getAlertColor = (level) => {
    const colors = {
      normal: '#10b981',
      warning: '#f59e0b',
      critical: '#ef4444'
    };
    return colors[level] || '#94a3b8';
  };

  const totalPeople = crowdZones.reduce((sum, z) => sum + z.people_count, 0);
  const alertZones = crowdZones.filter(z => z.alert_level !== 'normal').length;

  return (
    <Layout onLogout={onLogout}>
      <div className="space-y-6">
        <div className="slide-up-animation">
          <h1 className="text-4xl font-bold" style={{ color: '#f1f5f9' }}>Crowd Management</h1>
          <p className="text-lg mt-2" style={{ color: '#94a3b8' }}>Monitor crowd density across key locations</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card data-testid="total-zones-card" className="glass-card p-6 slide-up-animation">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: '#94a3b8' }}>Monitored Zones</p>
                <p className="text-3xl font-bold mt-2" style={{ color: '#8b5cf6' }}>{crowdZones.length}</p>
              </div>
              <Users size={32} style={{ color: '#8b5cf6' }} />
            </div>
          </Card>

          <Card data-testid="total-people-card" className="glass-card p-6 slide-up-animation" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: '#94a3b8' }}>Total People</p>
                <p className="text-3xl font-bold mt-2" style={{ color: '#0ea5e9' }}>{totalPeople}</p>
              </div>
              <Activity size={32} style={{ color: '#0ea5e9' }} />
            </div>
          </Card>

          <Card data-testid="alert-zones-card" className="glass-card p-6 slide-up-animation" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: '#94a3b8' }}>Alert Zones</p>
                <p className="text-3xl font-bold mt-2" style={{ color: '#ef4444' }}>{alertZones}</p>
              </div>
              <AlertTriangle size={32} style={{ color: '#ef4444' }} />
            </div>
          </Card>
        </div>

        {/* Heat Map */}
        <Card data-testid="crowd-heatmap-card" className="glass-card p-6 slide-up-animation">
          <h2 className="text-xl font-semibold mb-4" style={{ color: '#f1f5f9' }}>Crowd Density Heat Map</h2>
          <div className="relative w-full h-96 rounded-lg overflow-hidden" style={{ background: 'rgba(15, 23, 42, 0.8)' }}>
            {crowdZones.map((zone, idx) => {
              const x = ((zone.lng + 73.9855) * 1000) % 90;
              const y = ((zone.lat - 40.7527) * 1000) % 85;
              const size = Math.max(40, (zone.people_count / 800) * 100);
              return (
                <div
                  key={zone.id}
                  className="absolute rounded-full animate-pulse"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    width: `${size}px`,
                    height: `${size}px`,
                    background: `radial-gradient(circle, ${getDensityColor(zone.density)}80, transparent)`,
                    border: `2px solid ${getDensityColor(zone.density)}`,
                  }}
                  title={`${zone.location}: ${zone.people_count} people`}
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
              <span className="text-sm" style={{ color: '#94a3b8' }}>Very High</span>
            </div>
          </div>
        </Card>

        {/* Crowd Zones List */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {crowdZones.map((zone, idx) => (
            <Card 
              key={zone.id}
              data-testid={`crowd-zone-${idx}`}
              className="glass-card p-6 slide-up-animation"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg" style={{ color: '#f1f5f9' }}>{zone.location}</h3>
                  <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                    {zone.lat.toFixed(4)}, {zone.lng.toFixed(4)}
                  </p>
                </div>
                <Badge 
                  data-testid={`alert-badge-${idx}`}
                  className="capitalize"
                  style={{ 
                    background: `${getAlertColor(zone.alert_level)}20`,
                    color: getAlertColor(zone.alert_level),
                    border: 'none'
                  }}
                >
                  {zone.alert_level}
                </Badge>
              </div>

              {/* Crowd visualization */}
              <div className="flex items-center justify-center my-6">
                <div 
                  className="w-32 h-32 rounded-full flex flex-col items-center justify-center"
                  style={{ 
                    background: `radial-gradient(circle, ${getDensityColor(zone.density)}40, ${getDensityColor(zone.density)}10)`,
                    border: `3px solid ${getDensityColor(zone.density)}`
                  }}
                >
                  <Users size={40} style={{ color: getDensityColor(zone.density) }} />
                  <p className="text-2xl font-bold mt-2" style={{ color: getDensityColor(zone.density) }}>
                    {zone.people_count}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: '#94a3b8' }}>Density Level</span>
                  <Badge 
                    className="capitalize"
                    style={{ 
                      background: `${getDensityColor(zone.density)}20`,
                      color: getDensityColor(zone.density),
                      border: 'none'
                    }}
                  >
                    {zone.density.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="w-full h-2 rounded-full" style={{ background: 'rgba(148, 163, 184, 0.2)' }}>
                  <div 
                    className="h-full rounded-full transition-all duration-500"
                    style={{ 
                      width: `${(zone.people_count / 800) * 100}%`,
                      background: getDensityColor(zone.density)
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

export default CrowdPage;