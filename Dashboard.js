import { useState, useEffect } from "react";
import { axiosInstance } from "../App";
import Layout from "../components/Layout";
import { Card } from "../components/ui/card";
import { toast } from "sonner";
import { 
  Car, 
  TrafficCone, 
  ParkingSquare, 
  Users, 
  Siren, 
  CloudRain,
  Activity,
  TrendingUp
} from "lucide-react";

const Dashboard = ({ onLogout }) => {
  const [stats, setStats] = useState(null);
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [statsRes, weatherRes] = await Promise.all([
        axiosInstance.get("/dashboard/stats"),
        axiosInstance.get("/weather/current")
      ]);
      setStats(statsRes.data);
      setWeather(weatherRes.data);
    } catch (error) {
      toast.error("Failed to fetch dashboard data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000); // Refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const StatCard = ({ icon: Icon, title, value, unit, color, trend }) => (
    <Card data-testid={`stat-card-${title.toLowerCase().replace(/\s+/g, '-')}`} className="glass-card p-6 slide-up-animation">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium" style={{ color: '#94a3b8' }}>{title}</p>
          <div className="flex items-baseline mt-2">
            <p className="text-3xl font-bold" style={{ color }}>
              {value}
            </p>
            {unit && <span className="ml-2 text-sm" style={{ color: '#64748b' }}>{unit}</span>}
          </div>
          {trend && (
            <div className="flex items-center mt-2 text-xs" style={{ color: '#10b981' }}>
              <TrendingUp size={14} className="mr-1" />
              {trend}
            </div>
          )}
        </div>
        <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ background: `${color}20` }}>
          <Icon size={24} style={{ color }} />
        </div>
      </div>
    </Card>
  );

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
        {/* Header */}
        <div className="slide-up-animation">
          <h1 className="text-4xl font-bold" style={{ color: '#f1f5f9' }}>System Dashboard</h1>
          <p className="text-lg mt-2" style={{ color: '#94a3b8' }}>Real-time traffic management overview</p>
        </div>

        {/* Weather Alert */}
        {weather && weather.impact_on_traffic !== "none" && (
          <Card data-testid="weather-alert-card" className="glass-card p-4 border-l-4" style={{ borderLeftColor: '#f59e0b', animationDelay: '0.1s' }}>
            <div className="flex items-center">
              <CloudRain size={24} style={{ color: '#f59e0b' }} className="mr-3" />
              <div>
                <p className="font-semibold" style={{ color: '#f59e0b' }}>Weather Alert</p>
                <p className="text-sm" style={{ color: '#cbd5e1' }}>
                  {weather.condition.charAt(0).toUpperCase() + weather.condition.slice(1)} conditions - {weather.impact_on_traffic} traffic impact. 
                  Visibility: {weather.visibility} km
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            icon={TrafficCone}
            title="Active Intersections"
            value={stats?.total_intersections || 0}
            color="#0ea5e9"
            trend="All operational"
          />
          <StatCard
            icon={Car}
            title="Avg Traffic Speed"
            value={stats?.avg_traffic_speed || 0}
            unit="km/h"
            color="#10b981"
          />
          <StatCard
            icon={ParkingSquare}
            title="Available Parking"
            value={stats?.available_parking || 0}
            unit="spots"
            color="#8b5cf6"
          />
          <StatCard
            icon={Siren}
            title="Active Emergencies"
            value={stats?.active_emergencies || 0}
            color="#ef4444"
          />
        </div>

        {/* Secondary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <StatCard
            icon={Activity}
            title="System Efficiency"
            value={stats?.system_efficiency || 0}
            unit="%"
            color="#06b6d4"
            trend="Optimal performance"
          />
          <StatCard
            icon={Users}
            title="Crowd Alerts"
            value={stats?.crowd_alerts || 0}
            color="#f59e0b"
          />
          <StatCard
            icon={TrafficCone}
            title="AI-Optimized Signals"
            value={stats?.active_signals || 0}
            color="#14b8a6"
          />
        </div>

        {/* System Status */}
        <Card data-testid="system-status-card" className="glass-card p-6">
          <h2 className="text-xl font-semibold mb-4" style={{ color: '#f1f5f9' }}>System Status</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-lg" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
              <div className="w-3 h-3 rounded-full mx-auto mb-2 pulse-animation" style={{ background: '#10b981' }}></div>
              <p className="text-sm font-medium" style={{ color: '#10b981' }}>Traffic System</p>
            </div>
            <div className="text-center p-4 rounded-lg" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
              <div className="w-3 h-3 rounded-full mx-auto mb-2 pulse-animation" style={{ background: '#10b981' }}></div>
              <p className="text-sm font-medium" style={{ color: '#10b981' }}>AI Signals</p>
            </div>
            <div className="text-center p-4 rounded-lg" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
              <div className="w-3 h-3 rounded-full mx-auto mb-2 pulse-animation" style={{ background: '#10b981' }}></div>
              <p className="text-sm font-medium" style={{ color: '#10b981' }}>Parking</p>
            </div>
            <div className="text-center p-4 rounded-lg" style={{ background: 'rgba(16, 185, 129, 0.1)' }}>
              <div className="w-3 h-3 rounded-full mx-auto mb-2 pulse-animation" style={{ background: '#10b981' }}></div>
              <p className="text-sm font-medium" style={{ color: '#10b981' }}>Emergency</p>
            </div>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Dashboard;