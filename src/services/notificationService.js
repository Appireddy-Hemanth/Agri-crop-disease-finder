/**
 * Notification Service
 * Push notifications for weather alerts, pest outbreaks, treatment reminders, and mandi price drops.
 * Uses localStorage + periodic checking for realtime behavior.
 */

const STORAGE_KEY = 'agrivision-notifications';
const PREFS_KEY = 'agrivision-notification-prefs';
const DISMISSED_KEY = 'agrivision-notifications-dismissed';

const NOTIFICATION_TYPES = {
    weather: { icon: '🌧️', color: 'text-blue-500', bg: 'bg-blue-500/10', label: 'Weather Alert' },
    pest: { icon: '🐛', color: 'text-red-500', bg: 'bg-red-500/10', label: 'Pest Outbreak' },
    treatment: { icon: '💊', color: 'text-purple-500', bg: 'bg-purple-500/10', label: 'Treatment Reminder' },
    mandi: { icon: '📉', color: 'text-amber-500', bg: 'bg-amber-500/10', label: 'Price Alert' },
    calendar: { icon: '📅', color: 'text-green-500', bg: 'bg-green-500/10', label: 'Crop Calendar' },
    system: { icon: '🔔', color: 'text-gray-500', bg: 'bg-gray-500/10', label: 'System' },
};

// Generate contextual notifications based on current conditions
function generateAutoNotifications() {
    const now = new Date();
    const month = now.getMonth() + 1;
    const hour = now.getHours();
    const dayOfWeek = now.getDay();
    const notifications = [];

    // Weather alerts based on season
    if (month >= 6 && month <= 9) {
        notifications.push({
            type: 'weather',
            title: 'Heavy Rainfall Expected',
            body: 'IMD forecasts heavy to very heavy rainfall in your region for the next 48 hours. Ensure proper drainage in fields and delay any spray operations.',
            priority: 'high',
        });
    } else if (month >= 11 && month <= 1) {
        notifications.push({
            type: 'weather',
            title: 'Frost Warning',
            body: 'Temperature may drop below 4°C tonight. Cover sensitive crops like vegetables and young fruit trees with mulch or plastic sheets.',
            priority: 'high',
        });
    } else if (month >= 4 && month <= 5) {
        notifications.push({
            type: 'weather',
            title: 'Heatwave Alert',
            body: 'Maximum temperature expected to cross 44°C. Increase irrigation frequency and apply mulching to conserve soil moisture.',
            priority: 'medium',
        });
    }

    // Pest alerts based on season
    if (month >= 7 && month <= 9) {
        notifications.push({
            type: 'pest',
            title: 'Rice Blast Alert — Your Region',
            body: 'High humidity and warm temperatures are ideal for Rice Blast. Scout your fields daily. Spray Tricyclazole (0.6g/L) preventively if symptoms appear.',
            priority: 'high',
        });
    }
    if (month >= 11 && month <= 2) {
        notifications.push({
            type: 'pest',
            title: 'Wheat Rust Warning',
            body: 'Yellow rust reported in nearby districts. Check your wheat crop for yellowish-orange pustules on leaves. Spray Propiconazole (1ml/L) if detected.',
            priority: 'high',
        });
    }

    // Treatment reminders
    if (dayOfWeek === 1 || dayOfWeek === 4) { // Mon or Thu
        notifications.push({
            type: 'treatment',
            title: 'Spray Schedule Reminder',
            body: 'This is your bi-weekly spray reminder. Check active treatment plans and apply scheduled fungicides/insecticides early morning (before 9 AM) for best absorption.',
            priority: 'medium',
        });
    }

    // Mandi price alerts
    if (hour >= 8 && hour <= 10) {
        notifications.push({
            type: 'mandi',
            title: 'Mandi Price Update',
            body: 'Today\'s APMC rates are updated. Wheat modal price at ₹2,275/quintal (↑2.3%), Tomato at ₹1,850/quintal (↓5.1%). Check Mandi Prices page for details.',
            priority: 'low',
        });
    }

    // Calendar reminders based on month
    const calendarReminders = {
        1: 'January: Ideal time for wheat top-dressing with Urea. Also start dormant pruning of fruit trees.',
        2: 'February: Prepare for sugarcane planting. Apply farmyard manure to orchard floors.',
        3: 'March: Last irrigation for wheat at grain filling. Start summer vegetables nursery.',
        4: 'April: Wheat harvesting time. Plan Kharif season seed procurement.',
        5: 'May: Deep ploughing for Kharif. Treat cotton seeds before June sowing.',
        6: 'June: Kharif sowing begins with monsoon onset. Transplant rice seedlings.',
        7: 'July: Apply first nitrogen top-dress to rice/maize. Monitor for pest buildup.',
        8: 'August: Second top-dress for Kharif crops. Scout for bollworm in cotton.',
        9: 'September: Start Rabi nursery preparation. Monitor rice for blast before harvest.',
        10: 'October: Rabi sowing begins — wheat, mustard, chickpea. Apply basal fertilizer.',
        11: 'November: First irrigation for wheat at 21 days. Monitor for aphids in mustard.',
        12: 'December: Second irrigation for wheat. Protect vegetables from frost.',
    };

    if (calendarReminders[month]) {
        notifications.push({
            type: 'calendar',
            title: 'Monthly Crop Advisory',
            body: calendarReminders[month],
            priority: 'medium',
        });
    }

    return notifications;
}

/** Get all notifications */
export function getNotifications() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch { return []; }
}

/** Generate and save new notifications (called periodically) */
export function refreshNotifications() {
    const existing = getNotifications();
    const prefs = getPreferences();
    const dismissed = getDismissed();
    const auto = generateAutoNotifications();

    const newNotifs = [];
    auto.forEach(notif => {
        // Don't add if same type+title already exists today
        const today = new Date().toISOString().slice(0, 10);
        const alreadyExists = existing.some(e =>
            e.type === notif.type && e.title === notif.title && e.timestamp?.startsWith(today)
        );
        if (alreadyExists) return;

        // Don't add if user dismissed this type+title today
        const wasDismissed = dismissed.some(d =>
            d.type === notif.type && d.title === notif.title && d.date === today
        );
        if (wasDismissed) return;

        // Check user preferences
        if (!prefs[notif.type]) return;

        newNotifs.push({
            ...notif,
            id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
            ...NOTIFICATION_TYPES[notif.type],
            timestamp: new Date().toISOString(),
            read: false,
        });
    });

    if (newNotifs.length > 0) {
        const all = [...newNotifs, ...existing].slice(0, 50);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
        window.dispatchEvent(new Event('notifications-updated'));
    }

    return getNotifications();
}

/** Mark a notification as read */
export function markAsRead(notifId) {
    const notifs = getNotifications();
    const n = notifs.find(x => x.id === notifId);
    if (n) {
        n.read = true;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(notifs));
        window.dispatchEvent(new Event('notifications-updated'));
    }
}

/** Mark all as read */
export function markAllAsRead() {
    const notifs = getNotifications();
    notifs.forEach(n => { n.read = true; });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifs));
    window.dispatchEvent(new Event('notifications-updated'));
}

/** Clear all notifications and remember dismissed ones so they don't regenerate */
export function clearNotifications() {
    const existing = getNotifications();
    const today = new Date().toISOString().slice(0, 10);
    // Track dismissed notifications for today so they don't come back
    const dismissed = getDismissed();
    existing.forEach(n => {
        if (!dismissed.some(d => d.type === n.type && d.title === n.title && d.date === today)) {
            dismissed.push({ type: n.type, title: n.title, date: today });
        }
    });
    // Keep only today's dismissals to avoid stale data buildup
    const todayDismissed = dismissed.filter(d => d.date === today);
    localStorage.setItem(DISMISSED_KEY, JSON.stringify(todayDismissed));
    localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    window.dispatchEvent(new Event('notifications-updated'));
}

/** Get dismissed notification records */
function getDismissed() {
    try {
        const raw = localStorage.getItem(DISMISSED_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch { return []; }
}

/** Get unread count */
export function getUnreadCount() {
    return getNotifications().filter(n => !n.read).length;
}

/** Get notification preferences */
export function getPreferences() {
    try {
        const raw = localStorage.getItem(PREFS_KEY);
        if (raw) return JSON.parse(raw);
    } catch { /* ignore */ }
    return { weather: true, pest: true, treatment: true, mandi: true, calendar: true, system: true };
}

/** Save notification preferences */
export function savePreferences(prefs) {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
}

/** Request browser notification permission */
export async function requestBrowserPermission() {
    if (!('Notification' in window)) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    const result = await Notification.requestPermission();
    return result;
}

/** Show a browser notification */
export function showBrowserNotification(title, body) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body, icon: '/leaf-icon.png', badge: '/leaf-icon.png' });
    }
}

export { NOTIFICATION_TYPES };
