import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import { Pie } from 'react-chartjs-2';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

import './index.css';

const API_BASE_URL = '/api';

function getAuthToken() {
  return localStorage.getItem('jwtToken');
}

function getUser() {
  const userStr = localStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
}

// --- COMPONENTS ---

// Modal Component - Perfectly Centered
const Modal = ({ isOpen, onClose, children, title }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div 
        className="bg-slate-800 border border-slate-700 shadow-2xl p-6 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto" 
        onClick={(e) => e.stopPropagation()}
        style={{
          position: 'relative',
          zIndex: 100000
        }}
      >
        <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-2">
          <h2 className="text-2xl font-bold text-white">{title}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white text-2xl font-bold transition-colors w-8 h-8 flex items-center justify-center rounded hover:bg-slate-700"
          >
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

// Welcome Page - Fixed Alignment
const WelcomePage = ({ onLogin, onSignup }) => {
  return (
    // min-h-screen + flex + items-center + justify-center ensures perfect centering
    <div className="min-h-screen w-full bg-[#0f172a] flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="bg-slate-800/80 backdrop-blur-md border border-slate-700 p-10 rounded-3xl shadow-2xl text-center">
          <div className="text-7xl mb-6 animate-bounce">💰</div>
          <h1 className="text-5xl font-bold mb-4 text-blue-500 tracking-tight drop-shadow-lg">Expense Splitter</h1>
          <p className="text-gray-400 mb-10 text-lg">Split expenses easily with friends</p>
          
          <div className="flex flex-col gap-4">
            <button
              onClick={onLogin}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold rounded-xl transition-all duration-200 transform hover:scale-[1.02] shadow-lg shadow-blue-500/30"
            >
              Login
            </button>
            <button
              onClick={onSignup}
              className="w-full py-4 bg-slate-700 hover:bg-slate-600 text-white text-lg font-bold rounded-xl transition-all duration-200 transform hover:scale-[1.02] border border-slate-600"
            >
              Sign Up
            </button>
          </div>
        </div>
        
        <div className="mt-8 text-center text-gray-500 text-sm">
          © 2025 Expense Splitter App
        </div>
      </div>
    </div>
  );
};

// Login Page - Fixed Alignment & Styles
const LoginPage = ({ onLoginSuccess, onBack }) => {
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, password }),
      });
      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('jwtToken', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onLoginSuccess(data.user);
      } else {
        setError(data.error || 'Login failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0f172a] flex items-center justify-center p-4">
      <div className="max-w-[400px] w-full">
        <div className="bg-slate-800 border border-slate-700 shadow-2xl p-8 rounded-3xl">
          
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2 text-blue-500">Expense Splitter</h1>
            <p className="text-gray-400">Login to your account</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-lg text-sm text-center">
                {error}
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-gray-300 text-sm font-semibold ml-1">User ID</label>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                placeholder="Enter your user ID"
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <label className="block text-gray-300 text-sm font-semibold ml-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                placeholder="Enter your password"
                required
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 mt-4 shadow-lg shadow-blue-600/20"
            >
              {isLoading ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <div className="mt-6 text-center">
             <button
              onClick={onBack}
              className="text-gray-400 hover:text-white text-sm transition-colors"
            >
              Don't have an account? <span className="text-blue-400 font-bold">Sign up</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Signup Page - Fixed Alignment
const SignupPage = ({ onSignupSuccess, onBack }) => {
  const [userId, setUserId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [initialBalance, setInitialBalance] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      const signupData = { userId, name, email, password };
      if (initialBalance && initialBalance.trim() !== '') {
        signupData.initialBalance = parseFloat(initialBalance);
      }

      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signupData),
      });

      const data = await response.json();
      if (response.ok) {
        localStorage.setItem('jwtToken', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        onSignupSuccess(data.user);
      } else {
        setError(data.error || 'Sign up failed');
      }
    } catch (err) {
      setError('Network error. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#0f172a] flex items-center justify-center p-4">
      <div className="max-w-[400px] w-full">
        <div className="bg-slate-800 border border-slate-700 shadow-2xl p-8 rounded-3xl max-h-[90vh] overflow-y-auto custom-scrollbar">
          
          <div className="text-center mb-6">
            <h1 className="text-3xl font-bold mb-2 text-blue-500">Create Account</h1>
            <p className="text-gray-400">Join Expense Splitter today</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-500/10 border border-red-500 text-red-400 px-4 py-3 rounded-lg text-sm text-center">
                {error}
              </div>
            )}

            <div>
              <label className="block text-gray-300 text-xs font-bold uppercase mb-1 ml-1">User ID</label>
              <input
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                placeholder="Unique Username"
                required
              />
            </div>

            <div>
              <label className="block text-gray-300 text-xs font-bold uppercase mb-1 ml-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                placeholder="John Doe"
                required
              />
            </div>

            <div>
              <label className="block text-gray-300 text-xs font-bold uppercase mb-1 ml-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                placeholder="john@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-gray-300 text-xs font-bold uppercase mb-1 ml-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength="6"
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                placeholder="******"
                required
              />
            </div>

            <div>
              <label className="block text-gray-300 text-xs font-bold uppercase mb-1 ml-1">Initial Balance (Optional)</label>
              <input
                type="number"
                step="0.01"
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
                className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
                placeholder="0.00"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-all duration-200 mt-4 shadow-lg shadow-blue-600/20"
            >
              {isLoading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={onBack}
              className="text-gray-400 hover:text-white text-sm transition-colors"
            >
              Already have an account? <span className="text-blue-400 font-bold">Login</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Header
const Header = ({ user, onLogout }) => {
  return (
    <div className="bg-slate-800 border-b border-slate-700 px-6 py-4 shadow-md sticky top-0 z-40">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="text-2xl">💰</span>
          <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">Expense Splitter</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-gray-300 hidden md:block">Hello, <span className="font-semibold text-white">{user?.name || user?.userId || 'User'}</span></span>
          <button
            onClick={onLogout}
            className="bg-red-500/10 border border-red-500 hover:bg-red-500 hover:text-white text-red-500 font-semibold py-2 px-4 rounded-lg transition-all"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

// Navigation Tabs
const NavigationTabs = ({ activeTab, onTabChange }) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'groups', label: 'Groups', icon: '👥' },
    { id: 'expenses', label: 'Expenses', icon: '💵' },
  ];

  return (
    <div className="bg-slate-800 border-b border-slate-700 shadow-sm sticky top-[73px] z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex space-x-4">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`flex items-center px-4 py-4 font-medium text-sm sm:text-base border-b-2 transition-colors focus:outline-none ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-400'
                  : 'border-transparent text-gray-400 hover:text-white hover:border-gray-600'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

// Dashboard
const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const token = getAuthToken();
        if (!token) {
          setError('Not authenticated. Please login again.');
          setIsLoading(false);
          return;
        }

        const res = await fetch(`${API_BASE_URL}/statistics`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
        });

        if (!res.ok) {
           throw new Error(`Failed to fetch stats`);
        }

        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error('Statistics error:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-center">
          <div className="text-4xl mb-4 animate-spin">⏳</div>
          <p className="text-white">Loading statistics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="bg-slate-800 p-8 rounded-2xl text-center border border-slate-700">
          <div className="text-4xl mb-2">❌</div>
          <p className="text-red-300">{error}</p>
        </div>
      </div>
    );
  }

  if (!stats) return null;

  const categoryData =
    stats.expensesByCategory && Object.keys(stats.expensesByCategory).length > 0
      ? {
          labels: Object.keys(stats.expensesByCategory),
          datasets: [
            {
              data: Object.values(stats.expensesByCategory),
              backgroundColor: ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'],
              borderWidth: 0,
            },
          ],
        }
      : null;

  const paymentStatusData = stats.paymentStatus
    ? {
        labels: ['Paid', 'Unpaid'],
        datasets: [
          {
            label: 'Payment Status',
            data: [stats.paymentStatus.paid || 0, stats.paymentStatus.unpaid || 0],
            backgroundColor: ['#10B981', '#EF4444'],
            borderWidth: 0,
          },
        ],
      }
    : null;

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl text-center shadow-lg">
          <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Total Spent</h3>
          <p className="text-4xl font-bold text-white">${(stats.totalSpent || 0).toFixed(2)}</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl text-center shadow-lg">
          <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Total Owed</h3>
          <p className="text-4xl font-bold text-red-400">${(stats.totalOwed || 0).toFixed(2)}</p>
        </div>
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl text-center shadow-lg">
          <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">Net Balance</h3>
          <p className={`text-4xl font-bold ${stats.netBalance >= 0 ? 'text-green-400' : 'text-red-400'}`}>
            ${(stats.netBalance || 0).toFixed(2)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg">
          <h3 className="text-white text-lg font-bold mb-6">Payment Status</h3>
          {paymentStatusData ? (
            <div className="h-64">
              <Pie data={paymentStatusData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#fff' } } } }} />
            </div>
          ) : <p className="text-gray-400 text-center py-10">No data available</p>}
        </div>

        <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg">
          <h3 className="text-white text-lg font-bold mb-6">Expenses by Category</h3>
          {categoryData ? (
            <div className="h-64">
              <Pie data={categoryData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#fff' } } } }} />
            </div>
          ) : <p className="text-gray-400 text-center py-10">No data available</p>}
        </div>
      </div>
    </div>
  );
};

// Groups View
const GroupsView = () => {
  const [groups, setGroups] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [memberCount, setMemberCount] = useState(1);

  useEffect(() => {
    const load = async () => {
      try {
        const token = getAuthToken();
        const res = await fetch(`${API_BASE_URL}/groups/my-groups`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch groups');
        const data = await res.json();
        setGroups(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    try {
      const token = getAuthToken();
      const members = Array.from({ length: memberCount }, (_, i) => `member${i + 1}`);
      
      const res = await fetch(`${API_BASE_URL}/groups`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newGroupName, members }),
      });
      if (!res.ok) throw new Error('Failed to create group');
      const data = await res.json();
      setGroups([...groups, data]);
      setNewGroupName('');
      setMemberCount(1);
      setShowModal(false);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-white">My Groups</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
        >
          + Create Group
        </button>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Create New Group">
        <form onSubmit={handleCreateGroup} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-gray-300 text-sm font-medium">Group Name</label>
            <input
              type="text"
              placeholder="e.g. Trip to Vegas"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="block text-gray-300 text-sm font-medium">Number of Members</label>
            <input
              type="number"
              min="1"
              max="20"
              value={memberCount}
              onChange={(e) => setMemberCount(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              required
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg mt-4">
            Create Group
          </button>
        </form>
      </Modal>

      {isLoading ? (
        <p className="text-white text-center">Loading...</p>
      ) : groups.length === 0 ? (
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-12 text-center">
          <p className="text-gray-400 text-lg">No groups yet. Create one to get started!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {groups.map((g) => (
            <div key={g.id} className="bg-slate-800 border border-slate-700 p-6 rounded-2xl hover:border-blue-500 transition-colors cursor-pointer group">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-blue-500/20 p-3 rounded-xl text-2xl">👥</div>
              </div>
              <h3 className="text-xl font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">{g.name}</h3>
              <p className="text-gray-400">{(g.members || []).length} members</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Expenses View
const ExpensesView = () => {
  const [expenses, setExpenses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [newExpense, setNewExpense] = useState({
    description: '',
    totalAmount: '',
    paidByUserId: '',
    groupId: '',
  });

  useEffect(() => {
    const load = async () => {
      try {
        const token = getAuthToken();
        const res = await fetch(`${API_BASE_URL}/expenses`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Failed to fetch expenses');
        const data = await res.json();
        setExpenses(data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleCreateExpense = async (e) => {
    e.preventDefault();
    try {
      const token = getAuthToken();
      const user = getUser();
      
      const expenseData = {
        description: newExpense.description,
        totalAmount: parseFloat(newExpense.totalAmount),
        paidByUserId: newExpense.paidByUserId || user?.userId,
        groupId: newExpense.groupId || null,
        splits: [],
      };

      const res = await fetch(`${API_BASE_URL}/expenses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(expenseData),
      });
      if (!res.ok) throw new Error('Failed to create expense');
      const data = await res.json();
      setExpenses([...expenses, data]);
      setNewExpense({ description: '', totalAmount: '', paidByUserId: '', groupId: '' });
      setShowModal(false);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-white">All Expenses</h2>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
        >
          + Add Expense
        </button>
      </div>

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Add New Expense">
        <form onSubmit={handleCreateExpense} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-gray-300 text-sm font-medium">Description</label>
            <input
              type="text"
              placeholder="e.g. Dinner at Taco Bell"
              value={newExpense.description}
              onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="block text-gray-300 text-sm font-medium">Amount ($)</label>
            <input
              type="number"
              step="0.01"
              placeholder="0.00"
              value={newExpense.totalAmount}
              onChange={(e) => setNewExpense({ ...newExpense, totalAmount: e.target.value })}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
              required
            />
          </div>
           <div className="space-y-2">
            <label className="block text-gray-300 text-sm font-medium">Group ID (Optional)</label>
            <input
              type="text"
              placeholder="For specific group"
              value={newExpense.groupId}
              onChange={(e) => setNewExpense({ ...newExpense, groupId: e.target.value })}
              className="w-full px-4 py-3 bg-slate-900 border border-slate-700 rounded-lg text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg mt-4">
            Save Expense
          </button>
        </form>
      </Modal>

      {isLoading ? (
        <p className="text-white text-center">Loading...</p>
      ) : expenses.length === 0 ? (
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl p-12 text-center">
          <p className="text-gray-400 text-lg">No expenses recorded yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {expenses.map((e) => (
            <div key={e.id} className="bg-slate-800 border border-slate-700 p-6 rounded-2xl hover:bg-slate-750 transition-colors">
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-white truncate pr-2">{e.description || 'No description'}</h3>
                <span className="bg-green-500/10 text-green-400 px-3 py-1 rounded-full text-sm font-bold">
                  ${(e.totalAmount || 0).toFixed(2)}
                </span>
              </div>
              <div className="text-sm text-gray-400 mt-4 pt-4 border-t border-slate-700 flex justify-between">
                <span>Paid by: <span className="text-white">{e.paidByUserId}</span></span>
                {e.groupId && <span className="bg-blue-500/10 text-blue-400 px-2 rounded text-xs flex items-center">{e.groupId}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// App Component
function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [authView, setAuthView] = useState('welcome');

  useEffect(() => {
    const token = getAuthToken();
    const userData = getUser();
    if (token && userData) {
      setUser(userData);
    }
  }, []);

  const handleLoginSuccess = (userData) => {
    const user = userData || getUser();
    if (user) {
      setUser(user);
      setActiveTab('dashboard');
      setAuthView('welcome');
    }
  };

  const handleSignupSuccess = (userData) => {
    const user = userData || getUser();
    if (user) {
      setUser(user);
      setActiveTab('dashboard');
      setAuthView('welcome');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('jwtToken');
    localStorage.removeItem('user');
    setUser(null);
    setAuthView('welcome');
  };

  if (!user) {
    if (authView === 'login') {
      return <LoginPage onLoginSuccess={handleLoginSuccess} onBack={() => setAuthView('welcome')} />;
    }
    if (authView === 'signup') {
      return <SignupPage onSignupSuccess={handleSignupSuccess} onBack={() => setAuthView('welcome')} />;
    }
    return <WelcomePage onLogin={() => setAuthView('login')} onSignup={() => setAuthView('signup')} />;
  }

  return (
    <div className="min-h-screen bg-[#0f172a] pb-10">
      <Header user={user} onLogout={handleLogout} />
      <NavigationTabs activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="mt-6">
        {activeTab === 'dashboard' && <Dashboard />}
        {activeTab === 'groups' && <GroupsView />}
        {activeTab === 'expenses' && <ExpensesView />}
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);