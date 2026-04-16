import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion'; // eslint-disable-line no-unused-vars
import { useNavigate, Navigate } from 'react-router-dom';
import {
    Shield, Users, Activity, BarChart3, Settings, LogOut, Search,
    Trash2, Ban, CheckCircle, Eye, Download, X, Clock,
    Smartphone, Monitor, Globe, AlertTriangle, TrendingUp, Leaf,
    UserCheck, FileText, Database, Cpu, HardDrive,
    Edit3, Save, Wifi, RefreshCw, Key, Bot, Loader, XCircle
} from 'lucide-react';
import { getAllUsers, getAllScans, updateUser, deleteUser, toggleBanUser } from '../services/userService';
import { checkBackendStatus } from '../api';

// ─── Time ago helper ───
function timeAgo(iso) {
    if (!iso) return 'Never';
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}

export default function AdminDashboard() {
    const navigate = useNavigate();

    // ─── State (all hooks MUST be before any conditional return) ───
    const [activeTab, setActiveTab] = useState('overview');
    const [users, setUsers] = useState(() => getAllUsers());
    const [scans, setScans] = useState(() => getAllScans());
    const [searchQuery, setSearchQuery] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [showUserModal, setShowUserModal] = useState(null);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
    const [showEditModal, setShowEditModal] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [editError, setEditError] = useState('');
    const [refreshKey, setRefreshKey] = useState(0);
    const [siteSettings, setSiteSettings] = useState({
        maintenance: false,
        registrationOpen: true,
        maxScansPerDay: 50,
        apiRateLimit: 100,
        motd: 'Welcome to AgriVision AI! Upload crop images to detect diseases.',
    });
    const [editingMotd, setEditingMotd] = useState(false);
    const [tempMotd, setTempMotd] = useState(siteSettings.motd);

    // ─── Backend Status State ───
    const [backendStatus, setBackendStatus] = useState(null);
    const [keyTesting, setKeyTesting] = useState(false);
    const [keyStatus, setKeyStatus] = useState('unknown');

    const handleAdminTestBackend = async () => {
        setKeyTesting(true);
        setKeyStatus('testing');
        const result = await checkBackendStatus();
        setBackendStatus(result);
        setKeyTesting(false);
        if (result.connected && result.hasApiKey) {
            setKeyStatus('connected');
        } else if (result.connected) {
            setKeyStatus('partial');
        } else {
            setKeyStatus('failed');
        }
    };

    // ─── Load real data ───
    const loadData = useCallback(() => {
        setUsers(getAllUsers());
        setScans(getAllScans());
    }, []);

    // ─── Auth check (computed, no hooks) ───
    const adminRaw = localStorage.getItem('agrivision-admin');
    let isAuthed = false;
    if (adminRaw) {
        try { isAuthed = !!JSON.parse(adminRaw).loggedIn; }
        catch { /* invalid */ }
    }

    // Initial load + real-time polling every 3 seconds
    useEffect(() => {
        if (!isAuthed) return;
        const interval = setInterval(loadData, 3000);
        const onStorage = (e) => {
            if (e.key && (e.key.startsWith('agrivision-users') || e.key.startsWith('agrivision-sessions') || e.key.startsWith('agrivision-scan'))) {
                loadData();
            }
        };
        const onUsersUpdated = () => loadData();
        window.addEventListener('storage', onStorage);
        window.addEventListener('users-updated', onUsersUpdated);
        return () => {
            clearInterval(interval);
            window.removeEventListener('storage', onStorage);
            window.removeEventListener('users-updated', onUsersUpdated);
        };
    }, [loadData, refreshKey, isAuthed]);

    // ─── Auth guard (after all hooks) ───
    if (!isAuthed) return <Navigate to="/admin" replace />;

    // ─── Handlers ───
    const handleLogout = () => {
        localStorage.removeItem('agrivision-admin');
        navigate('/admin');
    };

    const handleBan = (userId) => {
        toggleBanUser(userId);
        loadData();
    };

    const handleDelete = (userId) => {
        deleteUser(userId);
        setShowDeleteConfirm(null);
        setShowUserModal(null);
        loadData();
    };

    const handleEditOpen = (user) => {
        setEditForm({ name: user.name, email: user.email, state: user.state || '', status: user.status, role: user.role || 'user' });
        setEditError('');
        setShowEditModal(user);
        setShowUserModal(null);
    };

    const handleEditSave = () => {
        setEditError('');
        if (!editForm.name.trim()) { setEditError('Name is required'); return; }
        if (!editForm.email.trim()) { setEditError('Email is required'); return; }
        const result = updateUser(showEditModal.id, {
            name: editForm.name.trim(),
            email: editForm.email.trim(),
            state: editForm.state,
            status: editForm.status,
            role: editForm.role,
        });
        if (result && result.error) { setEditError(result.error); return; }
        setShowEditModal(null);
        loadData();
    };

    const handleExportCSV = () => {
        const headers = ['ID', 'Name', 'Email', 'State', 'Status', 'Scans', 'Device', 'Joined', 'Last Active'];
        const rows = users.map(u => [u.id, u.name, u.email, u.state, u.status, u.scans, u.device, new Date(u.joinDate).toLocaleString(), timeAgo(u.lastActive)]);
        const csv = [headers.join(','), ...rows.map(r => r.map(c => `"${c}"`).join(','))].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `agrivision-users-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
    };

    // ─── Computed stats ───
    const filteredUsers = users.filter(u => {
        const q = searchQuery.toLowerCase();
        const matchesSearch = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || (u.state || '').toLowerCase().includes(q);
        const matchesFilter = filterStatus === 'all' || (filterStatus === 'online' ? u.isOnline : u.status === filterStatus);
        return matchesSearch && matchesFilter;
    });

    const stats = {
        totalUsers: users.length,
        onlineUsers: users.filter(u => u.isOnline).length,
        totalScans: scans.length,
        bannedUsers: users.filter(u => u.status === 'banned').length,
        activeToday: users.filter(u => u.isOnline || (u.lastActive && u.lastActive.slice(0, 10) === new Date().toISOString().slice(0, 10))).length,
        avgScans: users.length ? (users.reduce((a, u) => a + (u.scans || 0), 0) / users.length).toFixed(1) : '0',
    };

    const tabs = [
        { key: 'overview', label: 'Overview', icon: BarChart3 },
        { key: 'users', label: 'Users', icon: Users },
        { key: 'scans', label: 'Scan Logs', icon: Activity },
        { key: 'apikeys', label: 'API Keys', icon: Key },
        { key: 'settings', label: 'Site Settings', icon: Settings },
    ];

    const inputCls = "w-full px-3 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white outline-none focus:border-orange-500/50 placeholder:text-gray-600";

    return (
        <div className="min-h-screen bg-gray-950 text-white">
            {/* Top Bar */}
            <header className="sticky top-0 z-40 bg-gray-900/90 backdrop-blur-xl border-b border-white/5 px-4 sm:px-6 py-3">
                <div className="flex items-center justify-between max-w-[1600px] mx-auto">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                            <Shield size={18} className="text-white" />
                        </div>
                        <div>
                            <h1 className="text-sm font-bold">AgriVision Admin</h1>
                            <p className="text-[10px] text-gray-500">Real-time Control Panel</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => { setRefreshKey(k => k + 1); loadData(); }} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors" title="Refresh">
                            <RefreshCw size={14} />
                        </button>
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20">
                            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                            <span className="text-xs text-green-400">{stats.onlineUsers} online</span>
                        </div>
                        <span className="text-xs text-gray-500 hidden sm:block">{stats.totalUsers} total users</span>
                        <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-colors text-xs">
                            <LogOut size={14} /> Logout
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-[1600px] mx-auto p-4 sm:p-6">
                {/* Tabs */}
                <div className="flex gap-1 mb-6 overflow-x-auto pb-2 scrollbar-hide">
                    {tabs.map(tab => (
                        <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all duration-200 ${activeTab === tab.key
                                ? 'bg-gradient-to-r from-red-500/20 to-orange-500/20 text-orange-400 border border-orange-500/20'
                                : 'text-gray-400 hover:text-gray-200 hover:bg-white/5'}`}>
                            <tab.icon size={16} /> {tab.label}
                        </button>
                    ))}
                </div>

                {/* ═══════════════════ OVERVIEW TAB ═══════════════════ */}
                {activeTab === 'overview' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                        {/* Stats Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                            {[
                                { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'from-blue-500/20 to-blue-600/10', iconColor: 'text-blue-400' },
                                { label: 'Online Now', value: stats.onlineUsers, icon: Wifi, color: 'from-green-500/20 to-green-600/10', iconColor: 'text-green-400' },
                                { label: 'Active Today', value: stats.activeToday, icon: UserCheck, color: 'from-emerald-500/20 to-emerald-600/10', iconColor: 'text-emerald-400' },
                                { label: 'Total Scans', value: stats.totalScans, icon: Activity, color: 'from-purple-500/20 to-purple-600/10', iconColor: 'text-purple-400' },
                                { label: 'Avg Scans/User', value: stats.avgScans, icon: TrendingUp, color: 'from-orange-500/20 to-orange-600/10', iconColor: 'text-orange-400' },
                                { label: 'Banned', value: stats.bannedUsers, icon: Ban, color: 'from-red-500/20 to-red-600/10', iconColor: 'text-red-400' },
                            ].map((stat, i) => (
                                <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                                    className="bg-gray-900/80 border border-white/5 rounded-2xl p-4">
                                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
                                        <stat.icon size={18} className={stat.iconColor} />
                                    </div>
                                    <p className="text-2xl font-bold">{stat.value}</p>
                                    <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
                                </motion.div>
                            ))}
                        </div>

                        {/* Currently Online Users */}
                        <div className="bg-gray-900/80 border border-white/5 rounded-2xl p-5">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-semibold flex items-center gap-2">
                                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                                    Currently Online Users
                                </h3>
                                <span className="text-xs text-gray-500">Auto-refreshes every 3s</span>
                            </div>
                            {users.filter(u => u.isOnline).length === 0 ? (
                                <p className="text-sm text-gray-500 text-center py-6">No users online right now</p>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                                    {users.filter(u => u.isOnline).map(user => (
                                        <div key={user.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors cursor-pointer"
                                            onClick={() => setShowUserModal(user)}>
                                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-sm font-bold flex-shrink-0">
                                                {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="text-sm font-medium truncate">{user.name}</p>
                                                <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Recent Users */}
                        <div className="bg-gray-900/80 border border-white/5 rounded-2xl p-5">
                            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                                <Users size={16} className="text-blue-400" /> Recent Registrations
                            </h3>
                            {users.length === 0 ? (
                                <p className="text-sm text-gray-500 text-center py-6">No users registered yet. Users will appear here in real-time as they sign up.</p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-xs text-gray-500 border-b border-white/5">
                                                <th className="text-left py-2 px-3">User</th>
                                                <th className="text-left py-2 px-3 hidden sm:table-cell">State</th>
                                                <th className="text-left py-2 px-3">Status</th>
                                                <th className="text-left py-2 px-3 hidden md:table-cell">Joined</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {users.slice(0, 10).map(user => (
                                                <tr key={user.id} className="border-b border-white/5 hover:bg-white/5 transition-colors cursor-pointer" onClick={() => setShowUserModal(user)}>
                                                    <td className="py-2.5 px-3">
                                                        <div className="flex items-center gap-2">
                                                            <div className="relative">
                                                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                                                    {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                                                </div>
                                                                {user.isOnline && <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-green-400 border-2 border-gray-900" />}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="text-sm font-medium truncate">{user.name}</p>
                                                                <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-2.5 px-3 text-gray-400 text-xs hidden sm:table-cell">{user.state || '\u2014'}</td>
                                                    <td className="py-2.5 px-3">
                                                        <span className={`px-2 py-0.5 rounded-full text-xs ${user.status === 'active' ? 'bg-green-500/10 text-green-400' : user.status === 'banned' ? 'bg-red-500/10 text-red-400' : 'bg-gray-500/10 text-gray-400'}`}>
                                                            {user.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-2.5 px-3 text-gray-500 text-xs hidden md:table-cell">{timeAgo(user.joinDate)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* System Health */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            {[
                                { label: 'API Status', status: keyStatus === 'connected' ? 'Operational' : 'Check Backend', icon: Cpu, ok: keyStatus === 'connected', action: () => setActiveTab('apikeys') },
                                { label: 'Database', status: `${(JSON.stringify(localStorage).length / 1024).toFixed(1)} KB used`, icon: Database, ok: true, action: () => { alert(`📦 localStorage Usage\n\nTotal keys: ${localStorage.length}\nEstimated size: ${(JSON.stringify(localStorage).length / 1024).toFixed(1)} KB\nUsers: ${users.length}\nScans: ${scans.length}`); } },
                                { label: 'Users DB', status: `${users.length} records`, icon: HardDrive, ok: true, action: () => setActiveTab('users') },
                                { label: 'AI Model', status: keyStatus === 'connected' ? 'Gemini Active' : 'Check Backend', icon: Leaf, ok: keyStatus === 'connected', action: () => setActiveTab('apikeys') },
                            ].map((item, i) => (
                                <div key={i} onClick={item.action}
                                    className="bg-gray-900/80 border border-white/5 rounded-2xl p-4 flex items-center gap-3 cursor-pointer hover:bg-white/5 hover:border-white/10 transition-all active:scale-[0.98]">
                                    <div className={`w-10 h-10 rounded-xl ${item.ok ? 'bg-green-500/10' : 'bg-red-500/10'} flex items-center justify-center`}>
                                        <item.icon size={18} className={item.ok ? 'text-green-400' : 'text-red-400'} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">{item.label}</p>
                                        <p className={`text-xs ${item.ok ? 'text-green-400' : 'text-red-400'}`}>{item.status}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* ═══════════════════ USERS TAB ═══════════════════ */}
                {activeTab === 'users' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                        {/* Search & Filter */}
                        <div className="flex flex-col sm:flex-row gap-3">
                            <div className="flex-1 relative">
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search users by name, email, state..." className={`pl-10 pr-4 py-2.5 rounded-xl ${inputCls}`} />
                            </div>
                            <div className="flex gap-2 flex-wrap">
                                {['all', 'online', 'active', 'inactive', 'banned'].map(f => (
                                    <button key={f} onClick={() => setFilterStatus(f)}
                                        className={`px-3 py-2 rounded-xl text-xs font-medium capitalize transition-all ${filterStatus === f
                                            ? 'bg-orange-500/20 text-orange-400 border border-orange-500/20'
                                            : 'bg-gray-900 text-gray-400 border border-white/5 hover:bg-white/5'}`}>
                                        {f} {f === 'all' ? `(${users.length})` : f === 'online' ? `(${stats.onlineUsers})` : f === 'banned' ? `(${stats.bannedUsers})` : ''}
                                    </button>
                                ))}
                            </div>
                            <button onClick={handleExportCSV} className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-400 hover:text-white transition-colors whitespace-nowrap">
                                <Download size={14} /> Export CSV
                            </button>
                        </div>

                        {/* Users Table */}
                        <div className="bg-gray-900/80 border border-white/5 rounded-2xl overflow-hidden">
                            {filteredUsers.length === 0 ? (
                                <div className="text-center py-16">
                                    <Users size={40} className="text-gray-700 mx-auto mb-3" />
                                    <p className="text-gray-500 text-sm">{users.length === 0 ? 'No users registered yet. Users will appear here in real-time.' : 'No users match your filter.'}</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-xs text-gray-500 border-b border-white/5 bg-white/[0.02]">
                                                <th className="text-left py-3 px-4">User</th>
                                                <th className="text-left py-3 px-4 hidden sm:table-cell">State</th>
                                                <th className="text-left py-3 px-4 hidden lg:table-cell">Device</th>
                                                <th className="text-left py-3 px-4">Status</th>
                                                <th className="text-left py-3 px-4 hidden sm:table-cell">Scans</th>
                                                <th className="text-left py-3 px-4 hidden md:table-cell">Last Active</th>
                                                <th className="text-right py-3 px-4">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredUsers.map(user => (
                                                <tr key={user.id} className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center gap-3">
                                                            <div className="relative">
                                                                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                                                    {user.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                                                </div>
                                                                {user.isOnline && <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-green-400 border-2 border-gray-900" />}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="font-medium text-sm truncate">{user.name}</p>
                                                                <p className="text-xs text-gray-500 truncate">{user.email}</p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 px-4 text-gray-400 text-xs hidden sm:table-cell">{user.state || '\u2014'}</td>
                                                    <td className="py-3 px-4 hidden lg:table-cell">
                                                        {user.device === 'Mobile' ? <Smartphone size={14} className="text-gray-500" /> :
                                                            user.device === 'Tablet' ? <Globe size={14} className="text-gray-500" /> :
                                                                <Monitor size={14} className="text-gray-500" />}
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${user.status === 'active' ? 'bg-green-500/10 text-green-400' :
                                                            user.status === 'banned' ? 'bg-red-500/10 text-red-400' : 'bg-gray-500/10 text-gray-400'}`}>
                                                            {user.status === 'active' && <CheckCircle size={10} />}
                                                            {user.status === 'banned' && <Ban size={10} />}
                                                            {user.status === 'inactive' && <Clock size={10} />}
                                                            {user.status}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4 text-gray-400 text-xs hidden sm:table-cell">{user.scans || 0}</td>
                                                    <td className="py-3 px-4 hidden md:table-cell">
                                                        <span className={`text-xs ${user.isOnline ? 'text-green-400' : 'text-gray-500'}`}>
                                                            {user.isOnline ? 'Online now' : timeAgo(user.lastActive)}
                                                        </span>
                                                    </td>
                                                    <td className="py-3 px-4">
                                                        <div className="flex items-center justify-end gap-1">
                                                            <button onClick={() => setShowUserModal(user)} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-blue-400 transition-colors" title="View">
                                                                <Eye size={14} />
                                                            </button>
                                                            <button onClick={() => handleEditOpen(user)} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-orange-400 transition-colors" title="Edit">
                                                                <Edit3 size={14} />
                                                            </button>
                                                            <button onClick={() => handleBan(user.id)} className={`p-1.5 rounded-lg hover:bg-white/10 transition-colors ${user.status === 'banned' ? 'text-green-400' : 'text-gray-400 hover:text-orange-400'}`} title={user.status === 'banned' ? 'Unban' : 'Ban'}>
                                                                {user.status === 'banned' ? <CheckCircle size={14} /> : <Ban size={14} />}
                                                            </button>
                                                            <button onClick={() => setShowDeleteConfirm(user)} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-red-400 transition-colors" title="Delete">
                                                                <Trash2 size={14} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}

                {/* ═══════════════════ SCANS TAB ═══════════════════ */}
                {activeTab === 'scans' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-semibold">All Scan Logs ({scans.length})</h3>
                        </div>
                        <div className="bg-gray-900/80 border border-white/5 rounded-2xl overflow-hidden">
                            {scans.length === 0 ? (
                                <div className="text-center py-16">
                                    <Activity size={40} className="text-gray-700 mx-auto mb-3" />
                                    <p className="text-gray-500 text-sm">No scans recorded yet. Scan data will appear here in real-time.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="text-xs text-gray-500 border-b border-white/5 bg-white/[0.02]">
                                                <th className="text-left py-3 px-4">User</th>
                                                <th className="text-left py-3 px-4">Disease</th>
                                                <th className="text-left py-3 px-4">Confidence</th>
                                                <th className="text-left py-3 px-4 hidden sm:table-cell">Crop</th>
                                                <th className="text-left py-3 px-4">Time</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {scans.map(scan => (
                                                <tr key={scan.id} className="border-b border-white/5 hover:bg-white/[0.03] transition-colors">
                                                    <td className="py-2.5 px-4 text-gray-300">{scan.userName || scan.user || '\u2014'}</td>
                                                    <td className="py-2.5 px-4">
                                                        <span className={`px-2 py-0.5 rounded-full text-xs ${scan.disease === 'Healthy' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                                                            {scan.disease || '\u2014'}
                                                        </span>
                                                    </td>
                                                    <td className="py-2.5 px-4">
                                                        <div className="flex items-center gap-2">
                                                            <div className="w-16 h-1.5 rounded-full bg-white/10">
                                                                <div className="h-full rounded-full bg-gradient-to-r from-orange-500 to-green-500" style={{ width: `${scan.confidence || 0}%` }} />
                                                            </div>
                                                            <span className="text-xs text-gray-400">{scan.confidence || 0}%</span>
                                                        </div>
                                                    </td>
                                                    <td className="py-2.5 px-4 text-gray-400 text-xs hidden sm:table-cell">{scan.crop || '\u2014'}</td>
                                                    <td className="py-2.5 px-4 text-gray-500 text-xs">{timeAgo(scan.timestamp)}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}

                {/* ═══════════════════ API KEYS TAB ═══════════════════ */}
                {activeTab === 'apikeys' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                        <div className="bg-gray-900/80 border border-white/5 rounded-2xl p-6">
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h3 className="text-base font-semibold flex items-center gap-2">
                                        <Key size={18} className="text-orange-400" /> Backend AI Status
                                    </h3>
                                    <p className="text-xs text-gray-500 mt-1">
                                        API keys are stored securely on the backend server — never exposed to the browser.
                                    </p>
                                </div>
                                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium ${
                                    keyStatus === 'connected' ? 'text-green-400 bg-green-500/10' :
                                    keyStatus === 'failed' ? 'text-red-400 bg-red-500/10' :
                                    keyStatus === 'partial' ? 'text-amber-400 bg-amber-500/10' :
                                    keyStatus === 'testing' ? 'text-yellow-400 bg-yellow-500/10' :
                                    'text-gray-400 bg-gray-500/10'
                                }`}>
                                    {keyStatus === 'connected' && <><CheckCircle size={14} /> Connected</>}
                                    {keyStatus === 'failed' && <><XCircle size={14} /> Offline</>}
                                    {keyStatus === 'partial' && <><AlertTriangle size={14} /> No API Key</>}
                                    {keyStatus === 'testing' && <><Loader size={14} className="animate-spin" /> Testing...</>}
                                    {keyStatus === 'unknown' && <><Bot size={14} /> Not tested</>}
                                </div>
                            </div>

                            {/* Backend Status */}
                            {backendStatus ? (
                                <div className={`p-5 rounded-xl border mb-6 ${backendStatus.connected && backendStatus.hasApiKey ? 'bg-green-500/5 border-green-500/20' : 'bg-orange-500/5 border-orange-500/20'}`}>
                                    <div className="space-y-2 text-sm">
                                        <div className="flex items-center gap-2">
                                            <span className="text-gray-400">Server:</span>
                                            <span className={backendStatus.connected ? 'text-green-400' : 'text-red-400'}>
                                                {backendStatus.connected ? '✅ Online' : '❌ Offline'}
                                            </span>
                                        </div>
                                        {backendStatus.connected && (
                                            <>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-gray-400">API Keys:</span>
                                                    <span className={backendStatus.hasApiKey ? 'text-green-400' : 'text-red-400'}>
                                                        {backendStatus.hasApiKey ? `${backendStatus.keyCount} loaded` : 'None configured'}
                                                    </span>
                                                </div>
                                                {backendStatus.model && (
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-gray-400">Active Model:</span>
                                                        <span className="text-blue-400">{backendStatus.model}</span>
                                                    </div>
                                                )}
                                            </>
                                        )}
                                    </div>
                                </div>
                            ) : (
                                <div className="text-center py-8 mb-6 rounded-xl bg-white/[0.02] border border-dashed border-white/10">
                                    <Bot size={32} className="text-gray-700 mx-auto mb-3" />
                                    <p className="text-sm text-gray-500">Click &quot;Test Backend&quot; to check the server status</p>
                                </div>
                            )}

                            <button onClick={handleAdminTestBackend} disabled={keyTesting}
                                className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border border-white/10 transition-all ${keyTesting ? 'opacity-50 cursor-not-allowed text-gray-500' : 'text-gray-300 hover:bg-white/5'}`}>
                                {keyTesting ? <Loader size={14} className="animate-spin" /> : <Bot size={14} />}
                                {keyTesting ? 'Testing...' : 'Test Backend'}
                            </button>
                        </div>

                        {/* Instructions Card */}
                        <div className="bg-gray-900/80 border border-white/5 rounded-2xl p-5">
                            <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
                                <Leaf size={16} className="text-green-400" /> Server Configuration
                            </h3>
                            <ol className="text-xs text-gray-400 space-y-2 list-decimal list-inside">
                                <li>Get API key(s) from <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer" className="text-orange-400 underline">aistudio.google.com/apikey</a></li>
                                <li>Set <code className="bg-white/5 px-1 py-0.5 rounded">GEMINI_API_KEY</code> in <code className="bg-white/5 px-1 py-0.5 rounded">server/.env</code></li>
                                <li>For multiple keys, use <code className="bg-white/5 px-1 py-0.5 rounded">GEMINI_API_KEYS=key1,key2,key3</code></li>
                                <li>Restart the backend: <code className="bg-white/5 px-1 py-0.5 rounded">npm run dev:server</code></li>
                            </ol>
                            <div className="mt-3 p-3 rounded-lg bg-green-500/5 border border-green-500/10">
                                <p className="text-xs text-green-400">
                                    <strong>🔒 Security:</strong> API keys are stored only on the server. They are never sent to the browser.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* ═══════════════════ SETTINGS TAB ═══════════════════ */}
                {activeTab === 'settings' && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {/* Maintenance Mode */}
                            <div className="bg-gray-900/80 border border-white/5 rounded-2xl p-5">
                                <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                                    <AlertTriangle size={16} className="text-orange-400" /> Maintenance Mode
                                </h3>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-300">Take the site offline for maintenance</p>
                                        <p className="text-xs text-gray-500 mt-1">Users will see a maintenance page</p>
                                    </div>
                                    <button onClick={() => setSiteSettings(s => ({ ...s, maintenance: !s.maintenance }))}
                                        className={`relative w-12 h-6 rounded-full transition-colors ${siteSettings.maintenance ? 'bg-red-500' : 'bg-gray-700'}`}>
                                        <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all ${siteSettings.maintenance ? 'left-6' : 'left-0.5'}`} />
                                    </button>
                                </div>
                            </div>

                            {/* Registration */}
                            <div className="bg-gray-900/80 border border-white/5 rounded-2xl p-5">
                                <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                                    <Users size={16} className="text-blue-400" /> User Registration
                                </h3>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-gray-300">Allow new user registrations</p>
                                        <p className="text-xs text-gray-500 mt-1">Toggle to open/close signups</p>
                                    </div>
                                    <button onClick={() => setSiteSettings(s => ({ ...s, registrationOpen: !s.registrationOpen }))}
                                        className={`relative w-12 h-6 rounded-full transition-colors ${siteSettings.registrationOpen ? 'bg-green-500' : 'bg-gray-700'}`}>
                                        <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-md transition-all ${siteSettings.registrationOpen ? 'left-6' : 'left-0.5'}`} />
                                    </button>
                                </div>
                            </div>

                            {/* Rate Limits */}
                            <div className="bg-gray-900/80 border border-white/5 rounded-2xl p-5">
                                <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                                    <Activity size={16} className="text-purple-400" /> Rate Limits
                                </h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-1">Max Scans Per Day (per user)</label>
                                        <input type="number" value={siteSettings.maxScansPerDay}
                                            onChange={(e) => setSiteSettings(s => ({ ...s, maxScansPerDay: Number(e.target.value) }))}
                                            className={inputCls} />
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-1">API Rate Limit (req/min)</label>
                                        <input type="number" value={siteSettings.apiRateLimit}
                                            onChange={(e) => setSiteSettings(s => ({ ...s, apiRateLimit: Number(e.target.value) }))}
                                            className={inputCls} />
                                    </div>
                                </div>
                            </div>

                            {/* MOTD */}
                            <div className="bg-gray-900/80 border border-white/5 rounded-2xl p-5">
                                <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
                                    <FileText size={16} className="text-green-400" /> Message of the Day
                                </h3>
                                {editingMotd ? (
                                    <div className="space-y-3">
                                        <textarea value={tempMotd} onChange={(e) => setTempMotd(e.target.value)} rows={3}
                                            className={`${inputCls} resize-none`} />
                                        <div className="flex gap-2">
                                            <button onClick={() => { setSiteSettings(s => ({ ...s, motd: tempMotd })); setEditingMotd(false); }}
                                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-500/20 text-green-400 text-xs hover:bg-green-500/30 transition-colors">
                                                <Save size={12} /> Save
                                            </button>
                                            <button onClick={() => { setTempMotd(siteSettings.motd); setEditingMotd(false); }}
                                                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/5 text-gray-400 text-xs hover:bg-white/10 transition-colors">
                                                <X size={12} /> Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex items-start justify-between gap-3">
                                        <p className="text-sm text-gray-300 leading-relaxed">{siteSettings.motd}</p>
                                        <button onClick={() => setEditingMotd(true)} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white flex-shrink-0">
                                            <Edit3 size={14} />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Danger Zone */}
                        <div className="bg-red-500/5 border border-red-500/10 rounded-2xl p-5">
                            <h3 className="text-sm font-semibold text-red-400 mb-4 flex items-center gap-2">
                                <AlertTriangle size={16} /> Danger Zone
                            </h3>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <button onClick={() => {
                                    if (!window.confirm('⚠️ Are you sure you want to delete ALL scan history? This cannot be undone.')) return;
                                    localStorage.removeItem('agrivision-scan-history');
                                    loadData();
                                    alert('✅ All scan data has been cleared.');
                                }}
                                    className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-colors">
                                    Clear All Scan Data
                                </button>
                                <button onClick={() => {
                                    if (!window.confirm('⚠️ Are you sure you want to reset ALL users and sessions? This cannot be undone.')) return;
                                    localStorage.removeItem('agrivision-users');
                                    localStorage.removeItem('agrivision-sessions');
                                    loadData();
                                    alert('✅ All users and sessions have been reset.');
                                }}
                                    className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-colors">
                                    Reset All Users
                                </button>
                                <button onClick={() => {
                                    if (!window.confirm('⚠️ Are you sure you want to purge all cached data? The page will reload.')) return;
                                    if ('caches' in window) {
                                        caches.keys().then(ks => {
                                            Promise.all(ks.map(k => caches.delete(k))).then(() => {
                                                if ('serviceWorker' in navigator) {
                                                    navigator.serviceWorker.getRegistrations().then(regs => {
                                                        regs.forEach(r => r.unregister());
                                                    });
                                                }
                                                alert('✅ Cache purged & service worker unregistered. Page will reload.');
                                                window.location.reload(true);
                                            });
                                        });
                                    } else {
                                        alert('Cache API not available in this browser.');
                                    }
                                }}
                                    className="px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium hover:bg-red-500/20 transition-colors">
                                    Purge Cache
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </div>

            {/* ═══════════════════ USER DETAIL MODAL ═══════════════════ */}
            <AnimatePresence>
                {showUserModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                        onClick={() => setShowUserModal(null)}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-gray-900 border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="text-sm font-semibold">User Details</h3>
                                <button onClick={() => setShowUserModal(null)} className="p-1 rounded-lg hover:bg-white/10 text-gray-400"><X size={16} /></button>
                            </div>
                            <div className="flex items-center gap-4 mb-5">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-lg font-bold">
                                    {showUserModal.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                                </div>
                                <div>
                                    <p className="font-semibold">{showUserModal.name}</p>
                                    <p className="text-xs text-gray-400">{showUserModal.email}</p>
                                    {showUserModal.isOnline && <span className="text-xs text-green-400 flex items-center gap-1 mt-0.5"><div className="w-1.5 h-1.5 rounded-full bg-green-400" /> Online now</span>}
                                </div>
                            </div>
                            <div className="space-y-3 mb-5">
                                {[
                                    { label: 'State', value: showUserModal.state || '\u2014' },
                                    { label: 'Device', value: showUserModal.device || '\u2014' },
                                    { label: 'Total Scans', value: showUserModal.scans || 0 },
                                    { label: 'Joined', value: showUserModal.joinDate ? new Date(showUserModal.joinDate).toLocaleDateString('en-IN') : '\u2014' },
                                    { label: 'Last Active', value: showUserModal.isOnline ? 'Online now' : timeAgo(showUserModal.lastActive) },
                                    { label: 'Status', value: showUserModal.status },
                                ].map(item => (
                                    <div key={item.label} className="flex items-center justify-between py-2 border-b border-white/5">
                                        <span className="text-xs text-gray-500">{item.label}</span>
                                        <span className={`text-sm ${item.label === 'Status' ? (item.value === 'active' ? 'text-green-400' : item.value === 'banned' ? 'text-red-400' : 'text-gray-400') : 'text-gray-200'}`}>
                                            {item.value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => handleEditOpen(showUserModal)}
                                    className="flex-1 py-2 rounded-xl text-xs font-medium bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 transition-colors">
                                    Edit User
                                </button>
                                <button onClick={() => { handleBan(showUserModal.id); setShowUserModal(null); }}
                                    className={`flex-1 py-2 rounded-xl text-xs font-medium ${showUserModal.status === 'banned'
                                        ? 'bg-green-500/10 text-green-400 hover:bg-green-500/20' : 'bg-orange-500/10 text-orange-400 hover:bg-orange-500/20'} transition-colors`}>
                                    {showUserModal.status === 'banned' ? 'Unban User' : 'Ban User'}
                                </button>
                                <button onClick={() => { setShowDeleteConfirm(showUserModal); setShowUserModal(null); }}
                                    className="flex-1 py-2 rounded-xl text-xs font-medium bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors">
                                    Delete
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ═══════════════════ EDIT USER MODAL ═══════════════════ */}
            <AnimatePresence>
                {showEditModal && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                        onClick={() => setShowEditModal(null)}>
                        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-gray-900 border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
                            <div className="flex items-center justify-between mb-5">
                                <h3 className="text-sm font-semibold">Edit User</h3>
                                <button onClick={() => setShowEditModal(null)} className="p-1 rounded-lg hover:bg-white/10 text-gray-400"><X size={16} /></button>
                            </div>
                            {editError && (
                                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20 mb-4">
                                    <AlertTriangle size={14} className="text-red-400" />
                                    <span className="text-xs text-red-300">{editError}</span>
                                </div>
                            )}
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs text-gray-400 block mb-1">Name</label>
                                    <input type="text" value={editForm.name || ''} onChange={(e) => setEditForm(f => ({ ...f, name: e.target.value }))} className={inputCls} />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400 block mb-1">Email</label>
                                    <input type="email" value={editForm.email || ''} onChange={(e) => setEditForm(f => ({ ...f, email: e.target.value }))} className={inputCls} />
                                </div>
                                <div>
                                    <label className="text-xs text-gray-400 block mb-1">State</label>
                                    <input type="text" value={editForm.state || ''} onChange={(e) => setEditForm(f => ({ ...f, state: e.target.value }))} className={inputCls} placeholder="e.g. Andhra Pradesh" />
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-1">Status</label>
                                        <select value={editForm.status || 'active'} onChange={(e) => setEditForm(f => ({ ...f, status: e.target.value }))}
                                            className={`${inputCls} appearance-none cursor-pointer`}>
                                            <option value="active" className="bg-gray-900">Active</option>
                                            <option value="inactive" className="bg-gray-900">Inactive</option>
                                            <option value="banned" className="bg-gray-900">Banned</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="text-xs text-gray-400 block mb-1">Role</label>
                                        <select value={editForm.role || 'user'} onChange={(e) => setEditForm(f => ({ ...f, role: e.target.value }))}
                                            className={`${inputCls} appearance-none cursor-pointer`}>
                                            <option value="user" className="bg-gray-900">User</option>
                                            <option value="admin" className="bg-gray-900">Admin</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                            <div className="flex gap-2 mt-6">
                                <button onClick={() => setShowEditModal(null)}
                                    className="flex-1 py-2.5 rounded-xl text-xs font-medium bg-white/5 text-gray-400 hover:bg-white/10 transition-colors">
                                    Cancel
                                </button>
                                <button onClick={handleEditSave}
                                    className="flex-1 py-2.5 rounded-xl text-xs font-medium bg-gradient-to-r from-orange-500 to-red-500 text-white hover:opacity-90 transition-colors flex items-center justify-center gap-1">
                                    <Save size={14} /> Save Changes
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* ═══════════════════ DELETE CONFIRM MODAL ═══════════════════ */}
            <AnimatePresence>
                {showDeleteConfirm && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                        onClick={() => setShowDeleteConfirm(null)}>
                        <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-gray-900 border border-red-500/20 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
                            <div className="text-center">
                                <div className="w-12 h-12 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-3">
                                    <Trash2 size={20} className="text-red-400" />
                                </div>
                                <h3 className="text-sm font-semibold mb-1">Delete User</h3>
                                <p className="text-xs text-gray-400 mb-5">
                                    Are you sure you want to permanently delete <strong className="text-white">{showDeleteConfirm.name}</strong> ({showDeleteConfirm.email})? This cannot be undone.
                                </p>
                                <div className="flex gap-2">
                                    <button onClick={() => setShowDeleteConfirm(null)}
                                        className="flex-1 py-2.5 rounded-xl text-xs font-medium bg-white/5 text-gray-400 hover:bg-white/10 transition-colors">
                                        Cancel
                                    </button>
                                    <button onClick={() => handleDelete(showDeleteConfirm.id)}
                                        className="flex-1 py-2.5 rounded-xl text-xs font-medium bg-red-500 text-white hover:bg-red-600 transition-colors">
                                        Delete Permanently
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
