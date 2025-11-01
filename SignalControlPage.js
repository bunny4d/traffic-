import { useState, useEffect } from "react";
import { axiosInstance } from "../App";
import Layout from "../components/Layout";
import { Card } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { toast } from "sonner";
import { Activity, Lightbulb, TrendingUp } from "lucide-react";

const SignalControlPage = ({ onLogout }) => {
  const [signals, setSignals] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const response = await axiosInstance.get("/signals/status");
      setSignals(response.data);
    } catch (error) {
      toast.error("Failed to fetch signal data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 3000);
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

  const avgEfficiency = signals.length > 0 
    ? (signals.reduce((sum, s) => sum + s.efficiency_score, 0) / signals.length).toFixed(1)
    : 0;

  return (
    <Layout onLogout={onLogout}>
      <div className="space-y-6">
        <div className="slide-up-animation">
          <h1 className="text-4xl font-bold" style={{ color: '#f1f5f9' }}>AI Signal Control</h1>
          <p className="text-lg mt-2" style={{ color: '#94a3b8' }}>Intelligent traffic light management system</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card data-testid="total-signals-card" className="glass-card p-6 slide-up-animation">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: '#94a3b8' }}>Total Signals</p>
                <p className="text-3xl font-bold mt-2" style={{ color: '#0ea5e9' }}>{signals.length}</p>
              </div>
              <Lightbulb size={32} style={{ color: '#0ea5e9' }} />
            </div>
          </Card>

          <Card data-testid="ai-optimized-card" className="glass-card p-6 slide-up-animation" style={{ animationDelay: '0.1s' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: '#94a3b8' }}>AI Optimized</p>
                <p className="text-3xl font-bold mt-2" style={{ color: '#10b981' }}>{signals.filter(s => s.ai_optimized).length}</p>
              </div>
              <TrendingUp size={32} style={{ color: '#10b981' }} />
            </div>
          </Card>

          <Card data-testid="avg-efficiency-card" className="glass-card p-6 slide-up-animation" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm" style={{ color: '#94a3b8' }}>Avg Efficiency</p>
                <p className="text-3xl font-bold mt-2" style={{ color: '#06b6d4' }}>{avgEfficiency}%</p>
              </div>
              <Activity size={32} style={{ color: '#06b6d4' }} />
            </div>
          </Card>
        </div>

        {/* Signals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {signals.map((signal, idx) => (
            <Card 
              key={signal.id}
              data-testid={`signal-control-${idx}`}
              className="glass-card p-6 slide-up-animation"
              style={{ animationDelay: `${idx * 0.05}s` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-lg" style={{ color: '#f1f5f9' }}>{signal.intersection_name}</h3>
                  <p className="text-sm mt-1" style={{ color: '#64748b' }}>ID: {signal.intersection_id.substring(0, 8)}</p>
                </div>
                {signal.ai_optimized && (
                  <Badge 
                    data-testid={`ai-badge-${idx}`}
                    style={{ 
                      background: 'rgba(16, 185, 129, 0.1)',
                      color: '#10b981',
                      border: 'none'
                    }}
                  >
                    AI Optimized
                  </Badge>
                )}
              </div>

              {/* Signal Visualization */}
              <div className="flex items-center justify-center gap-8 my-6">
                <div className="text-center">
                  <div 
                    className={`w-16 h-16 rounded-full flex items-center justify-center mb-2 ${
                      signal.current_phase === 'north-south' ? 'pulse-animation' : ''
                    }`}
                    style={{ 
                      background: signal.current_phase === 'north-south' 
                        ? '#10b981' 
                        : 'rgba(148, 163, 184, 0.2)'
                    }}
                  >
                    <div className="text-2xl">↕</div>
                  </div>
                  <p className="text-xs" style={{ color: '#94a3b8' }}>North-South</p>
                </div>

                <div className="text-center">
                  <div 
                    className={`w-16 h-16 rounded-full flex items-center justify-center mb-2 ${
                      signal.current_phase === 'east-west' ? 'pulse-animation' : ''
                    }`}
                    style={{ 
                      background: signal.current_phase === 'east-west' 
                        ? '#10b981' 
                        : 'rgba(148, 163, 184, 0.2)'
                    }}
                  >
                    <div className="text-2xl">↔</div>
                  </div>
                  <p className="text-xs" style={{ color: '#94a3b8' }}>East-West</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: '#94a3b8' }}>Current Phase</span>
                  <span className="font-semibold capitalize" style={{ color: '#e2e8f0' }}>
                    {signal.current_phase.replace('-', ' ')}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: '#94a3b8' }}>Time Remaining</span>
                  <span className="font-semibold" style={{ color: '#0ea5e9' }}>{signal.time_remaining}s</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm" style={{ color: '#94a3b8' }}>Efficiency Score</span>
                  <span className="font-semibold" style={{ color: '#10b981' }}>{signal.efficiency_score}%</span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full" style={{ background: 'rgba(148, 163, 184, 0.2)' }}>
                  <div 
                    className="h-full rounded-full transition-all duration-1000"
                    style={{ 
                      width: `${(signal.time_remaining / 60) * 100}%`,
                      background: 'linear-gradient(90deg, #0ea5e9 0%, #06b6d4 100%)'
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

export default SignalControlPage;