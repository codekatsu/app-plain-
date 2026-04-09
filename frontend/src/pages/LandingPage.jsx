import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Sparkles, ArrowRight, Zap, BarChart3, Shield, Globe,
  Check, ChevronRight
} from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);

  useEffect(() => {
    api.get('/plans').then(r => setPlans(r.data)).catch(() => {});
  }, []);

  return (
    <div className="overflow-hidden">
      {/* ===== Hero Section ===== */}
      <section className="relative min-h-[90vh] flex items-center bg-gradient-hero overflow-hidden">
        {/* Decorative blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-white/5 blur-3xl" />
          <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-white/5 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-white/[0.03] blur-3xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur border border-white/20 text-white/90 text-sm font-medium mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4" />
            Premium Cloud Platform
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-tight tracking-tight mb-6 animate-fade-in-up">
            Build, Scale &<br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-primary-200 to-accent-400">
              Automate Everything
            </span>
          </h1>

          <p className="max-w-2xl mx-auto text-lg sm:text-xl text-white/75 mb-10 animate-fade-in-up stagger-1">
            The all-in-one SaaS platform for modern teams. Manage products,
            analytics, and automation tools — all from a single dashboard.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-in-up stagger-2">
            {user ? (
              <Link to="/dashboard" className="btn-primary text-base px-8 py-3.5">
                Go to Dashboard <ArrowRight className="w-5 h-5" />
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn-primary text-base px-8 py-3.5 bg-white !text-primary-700 hover:!text-primary-800" style={{ background: 'white', color: '#4c1d95' }}>
                  Get Started Free <ArrowRight className="w-5 h-5" />
                </Link>
                <Link to="/login" className="inline-flex items-center gap-2 px-8 py-3.5 text-base font-semibold text-white border-2 border-white/30 rounded-xl hover:bg-white/10 transition-all">
                  Sign In
                </Link>
              </>
            )}
          </div>

          {/* Trust indicators */}
          <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-white/50 text-sm animate-fade-in-up stagger-3">
            <span className="flex items-center gap-1.5"><Check className="w-4 h-4" /> Free 14-day trial</span>
            <span className="flex items-center gap-1.5"><Check className="w-4 h-4" /> No credit card required</span>
            <span className="flex items-center gap-1.5"><Check className="w-4 h-4" /> Cancel anytime</span>
          </div>
        </div>
      </section>

      {/* ===== Features Section ===== */}
      <section className="py-24 bg-gradient-mesh">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-surface-900 mb-4">
              Everything you need to grow
            </h2>
            <p className="text-lg text-surface-500 max-w-2xl mx-auto">
              Powerful tools designed for modern teams. No complexity, just results.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={i} className={`glass-card p-6 animate-fade-in-up stagger-${i + 1}`}>
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${f.iconBg}`}>
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold text-surface-900 mb-2">{f.title}</h3>
                <p className="text-sm text-surface-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Pricing Section ===== */}
      {plans.length > 0 && (
        <section id="pricing" className="py-24 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl sm:text-4xl font-bold text-surface-900 mb-4">
                Simple, transparent pricing
              </h2>
              <p className="text-lg text-surface-500 max-w-2xl mx-auto">
                Choose the plan that fits your team. Upgrade or downgrade anytime.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {plans.map((plan, i) => {
                const isPopular = i === 1;
                return (
                  <div
                    key={plan.id}
                    className={`relative rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 ${
                      isPopular
                        ? 'bg-gradient-hero text-white shadow-xl shadow-primary-500/20 scale-[1.03]'
                        : 'bg-white border border-surface-200 shadow-sm hover:shadow-lg'
                    }`}
                  >
                    {isPopular && (
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-accent-500 text-white text-xs font-bold rounded-full uppercase tracking-wider">
                        Most Popular
                      </div>
                    )}
                    <h3 className={`text-xl font-bold mb-2 ${isPopular ? 'text-white' : 'text-surface-900'}`}>
                      {plan.name}
                    </h3>
                    <p className={`text-sm mb-6 ${isPopular ? 'text-white/70' : 'text-surface-500'}`}>
                      {plan.description}
                    </p>
                    <div className="mb-6">
                      <span className={`text-4xl font-extrabold ${isPopular ? 'text-white' : 'text-surface-900'}`}>
                        ${plan.price}
                      </span>
                      <span className={`text-sm ${isPopular ? 'text-white/60' : 'text-surface-400'}`}>
                        /{plan.billing === 'YEARLY' ? 'yr' : 'mo'}
                      </span>
                    </div>
                    <Link
                      to={user ? '/dashboard' : '/register'}
                      className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-semibold text-sm transition-all ${
                        isPopular
                          ? 'bg-white text-primary-700 hover:bg-white/90'
                          : 'btn-primary'
                      }`}
                    >
                      Get Started <ChevronRight className="w-4 h-4" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ===== Footer ===== */}
      <footer className="bg-surface-900 text-surface-200 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <span className="text-lg font-bold text-white">Nexus</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-surface-400">
              <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
              <Link to="/login" className="hover:text-white transition-colors">Sign In</Link>
              <Link to="/register" className="hover:text-white transition-colors">Get Started</Link>
            </div>
            <p className="text-sm text-surface-500">
              &copy; {new Date().getFullYear()} Nexus. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

/* --- Feature data --- */
const features = [
  {
    icon: <Zap className="w-6 h-6 text-primary-600" />,
    iconBg: 'bg-primary-50',
    title: 'Lightning Fast',
    desc: 'Optimized infrastructure that scales with your needs automatically.',
  },
  {
    icon: <BarChart3 className="w-6 h-6 text-accent-500" />,
    iconBg: 'bg-emerald-50',
    title: 'Advanced Analytics',
    desc: 'Real-time metrics and insights to make data-driven decisions.',
  },
  {
    icon: <Shield className="w-6 h-6 text-blue-600" />,
    iconBg: 'bg-blue-50',
    title: 'Enterprise Security',
    desc: 'Bank-grade encryption and role-based access to keep data safe.',
  },
  {
    icon: <Globe className="w-6 h-6 text-amber-600" />,
    iconBg: 'bg-amber-50',
    title: 'Global Scale',
    desc: 'Deploy worldwide with automatic CDN and edge computing.',
  },
];

export default LandingPage;
