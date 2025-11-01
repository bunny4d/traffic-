import { useState, useEffect } from "react";
import { axiosInstance } from "../App";
import Layout from "../components/Layout";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Progress } from "../components/ui/progress";
import { toast } from "sonner";
import { Activity, ParkingSquare, DollarSign } from "lucide-react";

const ParkingPage = ({ onLogout }) => {
  const [parkingZones, setParkingZones] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const response = await axiosInstance.get("/parking/zones");
      setParkingZones(response.data);
    } catch (error) {
      toast.error("Failed to fetch parking data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 8000);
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

  const totalSpots = parkingZones.reduce((sum, z) => sum + z.total_spots, 0);
  const occupiedSpots = parkingZones.reduce((sum, z) => sum + z.occupied_spots, 0);
  const availableSpots = totalSpots - occupiedSpots;
  const occupancyRate = ((occupiedSpots / totalSpots) * 100).toFixed(1);

  const getOccupancyColor = (occupied, total) => {
    const rate = (occupied / total) * 100;
    if (rate < 50) return '#10b981';
    if (rate < 75) return '#f59e0b';
    if (rate < 90) return '#f97316';
    return '#ef4444';
  };

  return (
    <Layout onLogout={onLogout}>
      <div className="space-y-6">
        <div className="slide-up-animation">
          <h1 className="text-4xl font-bold" style={{ color: '#f1f5f9' }}>Smart Parking Management</h1>
          <p className="text-lg mt-2" style={{ color: '#94a3b8' }}>Real-time parking availability across the city</p>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card data-testid="total-spots-card" className="glass-card p-6 slide-up-animation">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: '#94a3b8' }}>Total Spots</p>
                <p className="text-3xl font-bold mt-2" style={{ color: '#8b5cf6' }}>{totalSpots}</p>
              </div>
              <ParkingSquare size={32} style={{ color: '#8b5cf6' }} />
            </div>
          </Card>

          <Card data-testid="available-spots-card" className="glass-card p-6 slide-up-animation" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: '#94a3b8' }}>Available</p>
                <p className="text-3xl font-bold mt-2" style={{ color: '#10b981' }}>{availableSpots}</p>
              </div>
              <Activity size={32} style={{ color: '#10b981' }} />
            </div>
          </Card>

          <Card data-testid="occupied-spots-card" className="glass-card p-6 slide-up-animation" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: '#94a3b8' }}>Occupied</p>
                <p className="text-3xl font-bold mt-2" style={{ color: '#ef4444' }}>{occupiedSpots}</p>
              </div>
              <ParkingSquare size={32} style={{ color: '#ef4444' }} />
            </div>
          </Card>

          <Card data-testid="occupancy-rate-card" className="glass-card p-6 slide-up-animation" style={{ animationDelay: '0.3s' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: '#94a3b8' }}>Occupancy Rate</p>
                <p className="text-3xl font-bold mt-2" style={{ color: '#0ea5e9' }}>{occupancyRate}%</p>
              </div>
              <Activity size={32} style={{ color: '#0ea5e9' }} />
            </div>
          </Card>
        </div>

        {/* Parking Zones */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {parkingZones.map((zone, idx) => {
            const available = zone.total_spots - zone.occupied_spots;
            const occupancyPercent = (zone.occupied_spots / zone.total_spots) * 100;
            const color = getOccupancyColor(zone.occupied_spots, zone.total_spots);
            
            return (
              <Card 
                key={zone.id}
                data-testid={`parking-zone-${idx}`}
                className="glass-card p-6 slide-up-animation"
                style={{ animationDelay: `${idx * 0.05}s` }}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-lg" style={{ color: '#f1f5f9' }}>{zone.name}</h3>
                    <p className="text-sm mt-1" style={{ color: '#64748b' }}>
                      {zone.lat.toFixed(4)}, {zone.lng.toFixed(4)}
                    </p>
                  </div>
                  <Badge 
                    data-testid={`availability-badge-${idx}`}
                    style={{ 
                      background: `${color}20`,
                      color: color,
                      border: 'none'
                    }}
                  >
                    {occupancyPercent < 90 ? 'Available' : 'Full'}
                  </Badge>
                </div>

                {/* Visual representation */}
                <div className="grid grid-cols-10 gap-1 mb-4">
                  {Array.from({ length: Math.min(zone.total_spots, 50) }).map((_, i) => (
                    <div
                      key={i}
                      className="w-full aspect-square rounded"
                      style={{ 
                        background: i < zone.occupied_spots 
                          ? 'rgba(239, 68, 68, 0.6)' 
                          : 'rgba(16, 185, 129, 0.3)'
                      }}
                    />
                  ))}
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm" style={{ color: '#94a3b8' }}>Available</span>
                    <span className="font-semibold" style={{ color: '#10b981' }}>{available} / {zone.total_spots}</span>
                  </div>
                  
                  <div className="w-full h-2 rounded-full" style={{ background: 'rgba(148, 163, 184, 0.2)' }}>
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        width: `${occupancyPercent}%`,
                        background: color
                      }}
                    />
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t" style={{ borderColor: 'rgba(148, 163, 184, 0.1)' }}>
                    <span className="text-sm" style={{ color: '#94a3b8' }}>Pricing</span>
                    <div className="flex items-center">
                      <DollarSign size={14} style={{ color: '#0ea5e9' }} />
                      <span className="font-semibold" style={{ color: '#0ea5e9' }}>{zone.pricing}/hr</span>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </Layout>
  );
};

export default ParkingPage;