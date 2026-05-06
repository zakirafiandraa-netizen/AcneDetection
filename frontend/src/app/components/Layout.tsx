import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { Home, LayoutDashboard, History, Camera, LogOut, Sparkles } from "lucide-react";
import { getCurrentUser, logout } from "../utils/auth";
import { useEffect, useRef } from "react";

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = getCurrentUser();
  const timeoutRef = useRef<number | null>(null);

  const handleLogout = () => {
    logout();
  };

  useEffect(() => {
    const resetTimer = () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
      // 10 minutes in milliseconds
      timeoutRef.current = window.setTimeout(() => {
        handleLogout();
      }, 10 * 60 * 1000);
    };

    // Initialize timer
    resetTimer();

    // Set up event listeners
    const events = ['mousemove', 'keydown', 'scroll', 'click'];
    events.forEach(event => {
      window.addEventListener(event, resetTimer);
    });

    // Cleanup
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
      events.forEach(event => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, []);

  const navItems = [
    { path: "/", icon: Home, label: "Home" },
    { path: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/history", icon: History, label: "History" },
    { path: "/camera", icon: Camera, label: "Scan" },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-purple/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="bg-gradient-to-br from-purple to-lavender p-2.5 rounded-2xl shadow-lg group-hover:shadow-xl transition-shadow">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl tracking-tight text-foreground">ClearSkin AI</h1>
                <p className="text-xs text-muted-foreground">Advanced Acne Detection</p>
              </div>
            </Link>

            <div className="flex items-center gap-6">
              <div className="text-right">
                <p className="text-sm text-foreground">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-muted/30 border border-border transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white/60 backdrop-blur-sm border-b border-purple/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 py-2">
            {navItems.map(({ path, icon: Icon, label }) => {
              const isActive = location.pathname === path;
              return (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-all ${isActive
                    ? "bg-gradient-to-r from-purple to-lavender text-white shadow-md"
                    : "hover:bg-muted/20 text-foreground"
                    }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white/40 border-t border-purple/10 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="text-sm text-muted-foreground">
            ClearSkin AI © 2026 - For educational purposes only. Consult a dermatologist for medical advice.
          </p>
        </div>
      </footer>
    </div>
  );
}
