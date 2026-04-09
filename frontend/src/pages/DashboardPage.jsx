import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  Package, CreditCard, Crown, Layers, ChevronRight,
  Check, X as XIcon, AlertCircle
} from 'lucide-react';

const DashboardPage = () => {
  const { user } = useAuth();
  const [myProducts, setMyProducts] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loadingData, setLoadingData] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    setLoadingData(true);
    try {
      const [productsRes, subsRes, plansRes] = await Promise.all([
        api.get('/products/my-products'),
        api.get('/subscriptions/my'),
        api.get('/plans'),
      ]);
      setMyProducts(productsRes.data);
      setSubscriptions(subsRes.data);
      setPlans(plansRes.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSubscribe = async (planId) => {
    setActionLoading(planId);
    setMessage({ type: '', text: '' });
    try {
      await api.post('/subscriptions', { planId });
      setMessage({ type: 'success', text: 'Subscribed successfully!' });
      await loadDashboard();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to subscribe' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleCancel = async (subId) => {
    setActionLoading(subId);
    setMessage({ type: '', text: '' });
    try {
      await api.delete(`/subscriptions/${subId}`);
      setMessage({ type: 'success', text: 'Subscription canceled.' });
      await loadDashboard();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to cancel' });
    } finally {
      setActionLoading(null);
    }
  };

  if (loadingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const activeSubscriptions = subscriptions.filter(s => s.status === 'ACTIVE');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-surface-900">
          Welcome back, <span className="text-primary-600">{user.name || user.email}</span>
        </h1>
        <p className="text-surface-500 mt-1">Here's what's happening with your account.</p>
      </div>

      {/* Message */}
      {message.text && (
        <div className={`flex items-center gap-2 p-3 mb-6 text-sm rounded-lg border animate-slide-down ${
          message.type === 'success'
            ? 'bg-accent-500/10 text-accent-600 border-accent-500/20'
            : 'bg-danger-500/10 text-danger-600 border-danger-500/20'
        }`}>
          {message.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {message.text}
        </div>
      )}

      {/* Stats Row */}
      <div className="grid sm:grid-cols-3 gap-6 mb-10">
        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
              <Package className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-surface-500">My Products</p>
              <p className="text-2xl font-bold text-surface-900">{myProducts.length}</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-accent-500/10 flex items-center justify-center">
              <CreditCard className="w-5 h-5 text-accent-600" />
            </div>
            <div>
              <p className="text-sm text-surface-500">Active Subscriptions</p>
              <p className="text-2xl font-bold text-surface-900">{activeSubscriptions.length}</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
              <Crown className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm text-surface-500">Account Type</p>
              <p className="text-2xl font-bold text-surface-900 capitalize">{user.role.toLowerCase()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* My Products */}
      <section className="mb-10">
        <h2 className="text-xl font-bold text-surface-900 mb-4 flex items-center gap-2">
          <Layers className="w-5 h-5 text-primary-500" /> My Products
        </h2>
        {myProducts.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <Package className="w-10 h-10 text-surface-300 mx-auto mb-3" />
            <p className="text-surface-500">You don't have access to any products yet.</p>
            <p className="text-sm text-surface-400 mt-1">Subscribe to a plan or contact an admin for access.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {myProducts.map(product => (
              <div key={product.id} className="glass-card p-6">
                <h3 className="text-lg font-semibold text-surface-900 mb-1">{product.name}</h3>
                <p className="text-sm text-surface-500 mb-4">{product.description}</p>
                <div className="flex items-center justify-between">
                  <span className="badge badge-active">Active</span>
                  {product.price && (
                    <span className="text-sm font-semibold text-surface-700">${product.price}/mo</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Active Subscriptions */}
      <section className="mb-10">
        <h2 className="text-xl font-bold text-surface-900 mb-4 flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-accent-500" /> My Subscriptions
        </h2>
        {subscriptions.length === 0 ? (
          <div className="glass-card p-8 text-center">
            <CreditCard className="w-10 h-10 text-surface-300 mx-auto mb-3" />
            <p className="text-surface-500">No subscriptions yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {subscriptions.map(sub => (
              <div key={sub.id} className="glass-card p-5 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    sub.status === 'ACTIVE' ? 'bg-accent-500/10' : 'bg-surface-100'
                  }`}>
                    <CreditCard className={`w-5 h-5 ${
                      sub.status === 'ACTIVE' ? 'text-accent-600' : 'text-surface-400'
                    }`} />
                  </div>
                  <div>
                    <p className="font-semibold text-surface-900">{sub.plan.name}</p>
                    <p className="text-sm text-surface-500">
                      ${sub.plan.price}/{sub.plan.billing === 'YEARLY' ? 'yr' : 'mo'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`badge ${sub.status === 'ACTIVE' ? 'badge-active' : 'badge-canceled'}`}>
                    {sub.status}
                  </span>
                  {sub.status === 'ACTIVE' && (
                    <button
                      onClick={() => handleCancel(sub.id)}
                      disabled={actionLoading === sub.id}
                      className="btn-danger btn-sm"
                    >
                      {actionLoading === sub.id ? (
                        <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <><XIcon className="w-3 h-3" /> Cancel</>
                      )}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Available Plans */}
      <section>
        <h2 className="text-xl font-bold text-surface-900 mb-4 flex items-center gap-2">
          <Crown className="w-5 h-5 text-amber-500" /> Available Plans
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map(plan => {
            const alreadySubscribed = activeSubscriptions.some(s => s.planId === plan.id);
            return (
              <div key={plan.id} className="glass-card p-6">
                <h3 className="text-lg font-semibold text-surface-900 mb-1">{plan.name}</h3>
                <p className="text-sm text-surface-500 mb-4">{plan.description}</p>
                <p className="text-3xl font-extrabold text-surface-900 mb-4">
                  ${plan.price}
                  <span className="text-sm font-normal text-surface-400">
                    /{plan.billing === 'YEARLY' ? 'yr' : 'mo'}
                  </span>
                </p>
                {alreadySubscribed ? (
                  <button disabled className="btn-secondary w-full opacity-60 cursor-not-allowed">
                    <Check className="w-4 h-4" /> Subscribed
                  </button>
                ) : (
                  <button
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={actionLoading === plan.id}
                    className="btn-primary w-full"
                  >
                    {actionLoading === plan.id ? (
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>Subscribe <ChevronRight className="w-4 h-4" /></>
                    )}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default DashboardPage;
