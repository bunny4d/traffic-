import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "./ui/button";
import { 
  LayoutDashboard, 
  Car, 
  TrafficCone, 
  ParkingSquare, 
  Users, 
  Siren,
  LogOut,
  Menu,
  X
} from "lucide-react";

const Layout = ({ children, onLogout }) => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const username = localStorage.getItem("username") || "User";

  const navItems = [
    { path: "/", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/traffic", icon: Car, label: "Traffic Detection" },
    { path: "/signals", icon: TrafficCone, label: "Signal Control" },
    { path: "/parking", icon: ParkingSquare, label: "Smart Parking" },
    { path: "/crowd", icon: Users, label: "Crowd Management" },
    { path: "/emergency", icon: Siren, label: "Emergency Routing" },
  ];

  return (
    <div className="flex h-screen" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' }}>
      {/* Sidebar */}
      <aside 
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        style={{ background: 'rgba(15, 23, 42, 0.8)', backdropFilter: 'blur(16px)' }}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="p-6 border-b" style={{ borderColor: 'rgba(148, 163, 184, 0.1)' }}>
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold" style={{ color: '#0ea5e9' }}>TrafficSim</h2>
              <button 
                className="lg:hidden"
                onClick={() => setSidebarOpen(false)}
              >
                <X size={24} style={{ color: '#94a3b8' }} />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-4 space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  onClick={() => setSidebarOpen(false)}
                  className="flex items-center px-4 py-3 rounded-lg transition-colors"
                  style={{
                    background: isActive ? 'rgba(14, 165, 233, 0.1)' : 'transparent',
                    color: isActive ? '#0ea5e9' : '#94a3b8',
                  }}
                >
                  <Icon size={20} className="mr-3" />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* User section */}
          <div className="p-4 border-t" style={{ borderColor: 'rgba(148, 163, 184, 0.1)' }}>
            <div className="flex items-center mb-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center mr-3" style={{ background: 'linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)' }}>
                <span className="text-white font-semibold">{username.charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <p className="font-medium" style={{ color: '#e2e8f0' }}>{username}</p>
                <p className="text-xs" style={{ color: '#64748b' }}>Administrator</p>
              </div>
            </div>
            <Button
              data-testid="logout-button"
              onClick={onLogout}
              variant="outline"
              className="w-full"
              style={{ borderColor: 'rgba(148, 163, 184, 0.2)', color: '#94a3b8' }}
            >
              <LogOut size={16} className="mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="glass-card p-4 flex items-center justify-between">
          <button
            className="lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={24} style={{ color: '#94a3b8' }} />
          </button>
          <div className="flex-1"></div>
          <div className="text-sm" style={{ color: '#64748b' }}>
            {new Date().toLocaleString()}
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;