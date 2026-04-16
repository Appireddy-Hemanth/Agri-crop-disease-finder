// ── User Management Service ──
// Stores registered users + active sessions in localStorage
// Dispatches events for real-time cross-tab sync

const USERS_KEY = 'agrivision-users';
const SESSIONS_KEY = 'agrivision-sessions';
const SCANS_KEY = 'agrivision-scan-history';
const CURRENT_USER_KEY = 'agrivision-current-user';

// ─── Helpers ───
function getAll() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch { return []; }
}

function saveAll(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    window.dispatchEvent(new Event('users-updated'));
}

function getSessions() {
    try { return JSON.parse(localStorage.getItem(SESSIONS_KEY)) || []; }
    catch { return []; }
}

function saveSessions(sessions) {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
    window.dispatchEvent(new Event('users-updated'));
}

function getScans() {
    try { return JSON.parse(localStorage.getItem(SCANS_KEY)) || []; }
    catch { return []; }
}

function saveScans(scans) {
    localStorage.setItem(SCANS_KEY, JSON.stringify(scans));
}

// ─── Registration ───
export function registerUser({ name, email, password, state, language }) {
    const users = getAll();
    // Check for duplicate email
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        return { success: false, error: 'Email already registered' };
    }
    const newUser = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
        name,
        email: email.toLowerCase(),
        password, // NOTE: In production, hash this on a server
        state: state || '',
        language: language || 'en',
        status: 'active', // active | inactive | banned
        role: 'user',
        scans: 0,
        joinDate: new Date().toISOString(),
        lastActive: new Date().toISOString(),
        device: detectDevice(),
    };
    users.push(newUser);
    saveAll(users);
    return { success: true, user: newUser };
}

// ─── Login ───
export function loginUser(email, password) {
    const users = getAll();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return { success: false, error: 'No account found with this email' };
    if (user.password !== password) return { success: false, error: 'Incorrect password' };
    if (user.status === 'banned') return { success: false, error: 'Your account has been banned. Contact admin.' };

    // Update last active + device
    user.lastActive = new Date().toISOString();
    user.device = detectDevice();
    saveAll(users);

    // Create session
    const sessions = getSessions();
    // Remove old session for this user
    const filtered = sessions.filter(s => s.userId !== user.id);
    filtered.push({
        userId: user.id,
        loginTime: new Date().toISOString(),
        device: detectDevice(),
        active: true,
    });
    saveSessions(filtered);

    // Store current logged-in user
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify({
        id: user.id, name: user.name, email: user.email, state: user.state,
    }));

    return { success: true, user };
}

// ─── Logout ───
export function logoutUser() {
    const current = getCurrentUser();
    if (current) {
        const sessions = getSessions().filter(s => s.userId !== current.id);
        saveSessions(sessions);
    }
    localStorage.removeItem(CURRENT_USER_KEY);
}

// ─── Get Current Logged-in User ───
export function getCurrentUser() {
    try { return JSON.parse(localStorage.getItem(CURRENT_USER_KEY)); }
    catch { return null; }
}

// ─── Get All Users (for admin) ───
export function getAllUsers() {
    return getAll().map(u => {
        const sessions = getSessions();
        const session = sessions.find(s => s.userId === u.id && s.active);
        return {
            ...u,
            isOnline: !!session,
            password: undefined, // Never expose password
        };
    });
}

// ─── Update User (admin) ───
export function updateUser(userId, updates) {
    const users = getAll();
    const idx = users.findIndex(u => u.id === userId);
    if (idx === -1) return false;
    // Prevent duplicate email
    if (updates.email && updates.email.toLowerCase() !== users[idx].email.toLowerCase()) {
        if (users.find(u => u.email.toLowerCase() === updates.email.toLowerCase())) {
            return { error: 'Email already in use' };
        }
    }
    users[idx] = { ...users[idx], ...updates };
    saveAll(users);
    return true;
}

// ─── Delete User (admin) ───
export function deleteUser(userId) {
    const users = getAll().filter(u => u.id !== userId);
    saveAll(users);
    // Also remove their session
    const sessions = getSessions().filter(s => s.userId !== userId);
    saveSessions(sessions);
    return true;
}

// ─── Ban / Unban User (admin) ───
export function toggleBanUser(userId) {
    const users = getAll();
    const user = users.find(u => u.id === userId);
    if (!user) return false;
    user.status = user.status === 'banned' ? 'active' : 'banned';
    if (user.status === 'banned') {
        // End their session
        const sessions = getSessions().filter(s => s.userId !== userId);
        saveSessions(sessions);
    }
    saveAll(users);
    return user.status;
}

// ─── Record a scan (called from Upload/Result pages) ───
export function recordScan({ disease, confidence, crop }) {
    const current = getCurrentUser();
    if (!current) return;
    const scans = getScans();
    scans.unshift({
        id: Date.now().toString(36),
        userId: current.id,
        userName: current.name,
        disease,
        confidence,
        crop,
        timestamp: new Date().toISOString(),
    });
    // Keep last 500 scans
    if (scans.length > 500) scans.length = 500;
    saveScans(scans);

    // Update user scan count
    const users = getAll();
    const user = users.find(u => u.id === current.id);
    if (user) {
        user.scans = (user.scans || 0) + 1;
        user.lastActive = new Date().toISOString();
        saveAll(users);
    }
}

// ─── Get all scans (for admin) ───
export function getAllScans() {
    return getScans();
}

// ─── Heartbeat — keep session alive ───
export function heartbeat() {
    const current = getCurrentUser();
    if (!current) return;
    const users = getAll();
    const user = users.find(u => u.id === current.id);
    if (user) {
        user.lastActive = new Date().toISOString();
        saveAll(users);
    }
}

// ─── Device detection ───
function detectDevice() {
    const ua = navigator.userAgent;
    if (/tablet|ipad/i.test(ua)) return 'Tablet';
    if (/mobile|android|iphone/i.test(ua)) return 'Mobile';
    return 'Desktop';
}

export default {
    registerUser, loginUser, logoutUser, getCurrentUser,
    getAllUsers, updateUser, deleteUser, toggleBanUser,
    recordScan, getAllScans, heartbeat,
};
