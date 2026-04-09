import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Menu, X, LayoutDashboard, Shield, LogOut, LogIn, UserPlus, Sparkles } from 'lucide-react';

const MainLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMobileOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  // Hide navbar on landing page for cleaner hero
  const isLanding = location.pathname === '/';

  return (
    <div className="min-h-screen bg-surface-50 flex flex-col">
      {/* Navbar */}
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${
        isLanding
          ? 'bg-transparent absolute w-full'
          : 'bg-white/80 backdrop-blur-xl border-b border-surface-200 shadow-sm'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 group" onClick={() => setMobileOpen(false)}>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-600 to-primary-400 flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className={`text-lg font-bold tracking-tight ${isLanding ? 'text-white' : 'text-surface-900'}`}>
                Nexus
              </span>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-1">
              {user ? (
                <>
                  <NavLink to="/dashboard" active={isActive('/dashboard')} isLanding={isLanding}>
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </NavLink>
                  {user.role === 'ADMIN' && (
                    <NavLink to="/admin" active={isActive('/admin')} isLanding={isLanding}>
                      <Shield className="w-4 h-4" /> Admin
                    </NavLink>
                  )}
                  <div className="w-px h-6 bg-surface-200 mx-2" />
                  <div className="flex items-center gap-3 ml-1">
                    <div className="text-right">
                      <p className={`text-sm font-medium ${isLanding ? 'text-white' : 'text-surface-800'}`}>
                        {user.name || user.email}
                      </p>
                      <p className={`text-xs ${isLanding ? 'text-white/70' : 'text-surface-500'}`}>
                        {user.role}
                      </p>
                    </div>
                    <button
                      onClick={handleLogout}
                      className="p-2 rounded-lg text-danger-500 hover:bg-danger-500/10 transition-colors"
                      title="Logout"
                    >
                      <LogOut className="w-4 h-4" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <NavLink to="/login" active={isActive('/login')} isLanding={isLanding}>
                    <LogIn className="w-4 h-4" /> Sign In
                  </NavLink>
                  <Link
                    to="/register"
                    className="btn-primary btn-sm ml-2"
                  >
                    <UserPlus className="w-4 h-4" /> Get Started
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Toggle */}
            <button
              className={`md:hidden p-2 rounded-lg transition-colors ${
                isLanding ? 'text-white hover:bg-white/10' : 'text-surface-700 hover:bg-surface-100'
              }`}
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden bg-white border-t border-surface-200 shadow-lg animate-slide-down">
            <div className="px-4 py-3 space-y-1">
              {user ? (
                <>
                  <div className="px-3 py-2 mb-2 border-b border-surface-100">
                    <p className="text-sm font-medium text-surface-800">{user.name || user.email}</p>
                    <p className="text-xs text-surface-500">{user.role}</p>
                  </div>
                  <MobileNavLink to="/dashboard" onClick={() => setMobileOpen(false)}>
                    <LayoutDashboard className="w-4 h-4" /> Dashboard
                  </MobileNavLink>
                  {user.role === 'ADMIN' && (
                    <MobileNavLink to="/admin" onClick={() => setMobileOpen(false)}>
                      <Shield className="w-4 h-4" /> Admin Panel
                    </MobileNavLink>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-danger-500 hover:bg-danger-500/5 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </>
              ) : (
                <>
                  <MobileNavLink to="/login" onClick={() => setMobileOpen(false)}>
                    <LogIn className="w-4 h-4" /> Sign In
                  </MobileNavLink>
                  <MobileNavLink to="/register" onClick={() => setMobileOpen(false)}>
                    <UserPlus className="w-4 h-4" /> Create Account
                  </MobileNavLink>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>
    </div>
  );
};

/* --- Sub-components --- */

const NavLink = ({ to, active, isLanding, children }) => (
  <Link
    to={to}
    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
      active
        ? isLanding
          ? 'bg-white/20 text-white'
          : 'bg-primary-50 text-primary-700'
        : isLanding
          ? 'text-white/80 hover:text-white hover:bg-white/10'
          : 'text-surface-600 hover:text-surface-900 hover:bg-surface-100'
    }`}
  >
    {children}
  </Link>
);

const MobileNavLink = ({ to, onClick, children }) => (
  <Link
    to={to}
    onClick={onClick}
    className="flex items-center gap-2 px-3 py-2 text-sm text-surface-700 hover:bg-surface-50 rounded-lg transition-colors"
  >
    {children}
  </Link>
);

export default MainLayout;
