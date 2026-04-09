import React, { useState, useEffect } from 'react';
import api from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import {
  Users, Package, CreditCard, DollarSign,
  Shield, BarChart3, Layers, Plus, Trash2, Check, AlertCircle
} from 'lucide-react';

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Product creation form
  const [newProduct, setNewProduct] = useState({ name: '', slug: '', description: '', price: '' });
  const [creatingProduct, setCreatingProduct] = useState(false);

  // Access grant form
  const [grantForm, setGrantForm] = useState({ userId: '', productId: '' });
  const [grantingAccess, setGrantingAccess] = useState(false);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, productsRes, plansRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/users'),
        api.get('/products'),
        api.get('/plans'),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setProducts(productsRes.data);
      setPlans(plansRes.data);
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 4000);
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    setCreatingProduct(true);
    try {
      await api.post('/products', {
        name: newProduct.name,
        slug: newProduct.slug || newProduct.name.toLowerCase().replace(/\s+/g, '-'),
        description: newProduct.description,
        price: newProduct.price ? parseFloat(newProduct.price) : null,
      });
      setNewProduct({ name: '', slug: '', description: '', price: '' });
      showMessage('success', 'Product created successfully!');
      await loadAdminData();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Failed to create product');
    } finally {
      setCreatingProduct(false);
    }
  };

  const handleGrantAccess = async (e) => {
    e.preventDefault();
    if (!grantForm.userId || !grantForm.productId) return;
    setGrantingAccess(true);
    try {
      await api.post(`/users/${grantForm.userId}/access`, { productId: grantForm.productId });
      setGrantForm({ userId: '', productId: '' });
      showMessage('success', 'Access granted successfully!');
      await loadAdminData();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Failed to grant access');
    } finally {
      setGrantingAccess(false);
    }
  };

  const handleRevokeAccess = async (userId, productId) => {
    try {
      await api.delete(`/users/${userId}/access/${productId}`);
      showMessage('success', 'Access revoked.');
      await loadAdminData();
    } catch (err) {
      showMessage('error', err.response?.data?.message || 'Failed to revoke access');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const tabs = [
    { key: 'overview', label: 'Overview', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'users', label: 'Users', icon: <Users className="w-4 h-4" /> },
    { key: 'products', label: 'Products', icon: <Package className="w-4 h-4" /> },
    { key: 'access', label: 'Access', icon: <Shield className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-surface-900 flex items-center gap-2">
          <Shield className="w-7 h-7 text-primary-600" /> Admin Panel
        </h1>
        <p className="text-surface-500 mt-1">Manage users, products, and platform settings.</p>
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

      {/* Tabs */}
      <div className="flex gap-1 border-b border-surface-200 mb-8 overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.key}
            className={`tab-btn flex items-center gap-1.5 whitespace-nowrap ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'overview' && <OverviewTab stats={stats} />}
      {activeTab === 'users' && <UsersTab users={users} />}
      {activeTab === 'products' && (
        <ProductsTab
          products={products}
          newProduct={newProduct}
          setNewProduct={setNewProduct}
          onCreate={handleCreateProduct}
          creating={creatingProduct}
        />
      )}
      {activeTab === 'access' && (
        <AccessTab
          users={users}
          products={products}
          grantForm={grantForm}
          setGrantForm={setGrantForm}
          onGrant={handleGrantAccess}
          onRevoke={handleRevokeAccess}
          granting={grantingAccess}
        />
      )}
    </div>
  );
};

/* ===== Overview Tab ===== */
const OverviewTab = ({ stats }) => {
  const cards = [
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: <Users className="w-5 h-5 text-primary-600" />, bg: 'bg-primary-50' },
    { label: 'Products', value: stats?.totalProducts || 0, icon: <Package className="w-5 h-5 text-accent-600" />, bg: 'bg-accent-500/10' },
    { label: 'Active Subs', value: stats?.activeSubscriptions || 0, icon: <CreditCard className="w-5 h-5 text-blue-600" />, bg: 'bg-blue-50' },
    { label: 'Monthly Revenue', value: `$${stats?.monthlyRevenue || 0}`, icon: <DollarSign className="w-5 h-5 text-amber-600" />, bg: 'bg-amber-50' },
  ];

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, i) => (
        <div key={i} className="stat-card">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.bg}`}>
              {card.icon}
            </div>
            <div>
              <p className="text-sm text-surface-500">{card.label}</p>
              <p className="text-2xl font-bold text-surface-900">{card.value}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

/* ===== Users Tab ===== */
const UsersTab = ({ users }) => (
  <div className="glass-card overflow-hidden">
    <div className="overflow-x-auto">
      <table className="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Subscriptions</th>
            <th>Joined</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id}>
              <td className="font-medium text-surface-900">{user.name || '—'}</td>
              <td>{user.email}</td>
              <td>
                <span className={`badge ${user.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>
                  {user.role}
                </span>
              </td>
              <td>{user.subscriptions?.length || 0}</td>
              <td className="text-xs text-surface-400">{new Date(user.createdAt).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

/* ===== Products Tab ===== */
const ProductsTab = ({ products, newProduct, setNewProduct, onCreate, creating }) => (
  <div className="space-y-8">
    {/* Create Form */}
    <div className="glass-card p-6">
      <h3 className="text-lg font-semibold text-surface-900 mb-4 flex items-center gap-2">
        <Plus className="w-5 h-5 text-primary-500" /> Create New Product
      </h3>
      <form onSubmit={onCreate} className="grid sm:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Product Name"
          value={newProduct.name}
          onChange={e => setNewProduct({ ...newProduct, name: e.target.value })}
          className="input-field"
          required
        />
        <input
          type="text"
          placeholder="Slug (auto-generated if empty)"
          value={newProduct.slug}
          onChange={e => setNewProduct({ ...newProduct, slug: e.target.value })}
          className="input-field"
        />
        <input
          type="text"
          placeholder="Description"
          value={newProduct.description}
          onChange={e => setNewProduct({ ...newProduct, description: e.target.value })}
          className="input-field"
        />
        <input
          type="number"
          step="0.01"
          placeholder="Price (leave empty if sub-only)"
          value={newProduct.price}
          onChange={e => setNewProduct({ ...newProduct, price: e.target.value })}
          className="input-field"
        />
        <div className="sm:col-span-2">
          <button type="submit" disabled={creating} className="btn-primary">
            {creating ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <><Plus className="w-4 h-4" /> Create Product</>
            )}
          </button>
        </div>
      </form>
    </div>

    {/* Products List */}
    <div className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Slug</th>
              <th>Price</th>
              <th>Status</th>
              <th>Created</th>
            </tr>
          </thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td className="font-medium text-surface-900">{p.name}</td>
                <td className="text-xs font-mono text-surface-500">{p.slug}</td>
                <td>{p.price ? `$${p.price}` : '—'}</td>
                <td><span className={`badge ${p.active ? 'badge-active' : 'badge-canceled'}`}>{p.active ? 'Active' : 'Inactive'}</span></td>
                <td className="text-xs text-surface-400">{new Date(p.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </div>
);

/* ===== Access Tab ===== */
const AccessTab = ({ users, products, grantForm, setGrantForm, onGrant, onRevoke, granting }) => {
  // Users who have access entries (from the admin GET /users response — 
  // we'll show a simplified version based on available data)
  const normalUsers = users.filter(u => u.role !== 'ADMIN');

  return (
    <div className="space-y-8">
      {/* Grant Access Form */}
      <div className="glass-card p-6">
        <h3 className="text-lg font-semibold text-surface-900 mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary-500" /> Grant Product Access
        </h3>
        <form onSubmit={onGrant} className="flex flex-col sm:flex-row gap-4">
          <select
            value={grantForm.userId}
            onChange={e => setGrantForm({ ...grantForm, userId: e.target.value })}
            className="input-field"
            required
          >
            <option value="">Select User</option>
            {normalUsers.map(u => (
              <option key={u.id} value={u.id}>{u.name || u.email}</option>
            ))}
          </select>
          <select
            value={grantForm.productId}
            onChange={e => setGrantForm({ ...grantForm, productId: e.target.value })}
            className="input-field"
            required
          >
            <option value="">Select Product</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button type="submit" disabled={granting} className="btn-primary whitespace-nowrap">
            {granting ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <><Check className="w-4 h-4" /> Grant Access</>
            )}
          </button>
        </form>
      </div>

      {/* Users & Access Info */}
      <div className="glass-card overflow-hidden">
        <div className="p-4 border-b border-surface-100">
          <h3 className="text-lg font-semibold text-surface-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-surface-400" /> User Access Overview
          </h3>
          <p className="text-sm text-surface-500 mt-1">
            Manage which users have access to which products.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Subscriptions</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {normalUsers.map(user => (
                <tr key={user.id}>
                  <td>
                    <div>
                      <p className="font-medium text-surface-900">{user.name || '—'}</p>
                      <p className="text-xs text-surface-400">{user.email}</p>
                    </div>
                  </td>
                  <td><span className="badge badge-user">{user.role}</span></td>
                  <td>{user.subscriptions?.filter(s => s.status === 'ACTIVE').length || 0} active</td>
                  <td className="text-xs text-surface-400">{new Date(user.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
              {normalUsers.length === 0 && (
                <tr>
                  <td colSpan="4" className="text-center py-8 text-surface-400">No users found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminPage;
