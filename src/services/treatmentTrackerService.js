/**
 * Treatment Progress Tracker Service
 * Persists treatment plans, daily logs, photos, and recovery progress in localStorage.
 */

const TREATMENTS_KEY = 'agrivision-treatment-plans';

/**
 * Get all treatment plans
 * @returns {Array} treatment plans
 */
export function getTreatmentPlans() {
    try {
        const raw = localStorage.getItem(TREATMENTS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch { return []; }
}

/**
 * Get a single treatment plan by id
 */
export function getTreatmentPlan(id) {
    return getTreatmentPlans().find(p => p.id === id) || null;
}

/**
 * Create a new treatment plan from a scan result
 */
export function createTreatmentPlan({ crop, disease, severity, treatment, scanId, imageData }) {
    const plans = getTreatmentPlans();

    const plan = {
        id: `tp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        crop,
        disease,
        severity,
        treatment: treatment || null,
        scanId: scanId || null,
        status: 'active', // active | recovered | abandoned
        startDate: new Date().toISOString(),
        endDate: null,
        logs: [],
        photos: imageData ? [{ date: new Date().toISOString(), data: imageData, note: 'Initial scan' }] : [],
        recoveryPercent: 0,
        createdAt: Date.now(),
    };

    plans.unshift(plan);
    localStorage.setItem(TREATMENTS_KEY, JSON.stringify(plans));
    window.dispatchEvent(new Event('treatment-updated'));
    return plan;
}

/**
 * Add a daily log entry to a treatment plan
 */
export function addLog(planId, { note, action, recoveryPercent, photoData }) {
    const plans = getTreatmentPlans();
    const plan = plans.find(p => p.id === planId);
    if (!plan) return null;

    const log = {
        id: `log_${Date.now()}`,
        date: new Date().toISOString(),
        note: note || '',
        action: action || '',
        recoveryPercent: recoveryPercent != null ? recoveryPercent : plan.recoveryPercent,
    };

    plan.logs.push(log);

    if (recoveryPercent != null) {
        plan.recoveryPercent = recoveryPercent;
    }

    if (photoData) {
        plan.photos.push({
            date: new Date().toISOString(),
            data: photoData,
            note: note || 'Progress photo',
        });
    }

    if (recoveryPercent >= 100) {
        plan.status = 'recovered';
        plan.endDate = new Date().toISOString();
    }

    localStorage.setItem(TREATMENTS_KEY, JSON.stringify(plans));
    window.dispatchEvent(new Event('treatment-updated'));
    return plan;
}

/**
 * Update plan status
 */
export function updatePlanStatus(planId, status) {
    const plans = getTreatmentPlans();
    const plan = plans.find(p => p.id === planId);
    if (!plan) return null;

    plan.status = status;
    if (status === 'recovered' || status === 'abandoned') {
        plan.endDate = new Date().toISOString();
    }

    localStorage.setItem(TREATMENTS_KEY, JSON.stringify(plans));
    window.dispatchEvent(new Event('treatment-updated'));
    return plan;
}

/**
 * Delete a treatment plan
 */
export function deleteTreatmentPlan(planId) {
    const plans = getTreatmentPlans().filter(p => p.id !== planId);
    localStorage.setItem(TREATMENTS_KEY, JSON.stringify(plans));
    window.dispatchEvent(new Event('treatment-updated'));
}

/**
 * Get treatment stats
 */
export function getTreatmentStats() {
    const plans = getTreatmentPlans();
    return {
        total: plans.length,
        active: plans.filter(p => p.status === 'active').length,
        recovered: plans.filter(p => p.status === 'recovered').length,
        abandoned: plans.filter(p => p.status === 'abandoned').length,
        avgRecovery: plans.length
            ? Math.round(plans.reduce((sum, p) => sum + p.recoveryPercent, 0) / plans.length)
            : 0,
    };
}
