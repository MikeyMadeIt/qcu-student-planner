// Shared constants for Admin Inbox / Student Inbox / Support Tickets (ES module).

export const MESSAGE_CATEGORY_LABELS = {
    announcement: 'Announcement',
    update: 'Update',
    reminder: 'Reminder',
    maintenance: 'Maintenance',
    general: 'General',
};

export const MESSAGE_CATEGORY_ICONS = {
    announcement: 'icon-lucide-megaphone',
    update: 'icon-lucide-repeat',
    reminder: 'icon-lucide-alarm-clock',
    maintenance: 'icon-lucide-wrench',
    general: 'icon-lucide-message-square-text',
};

export const REPORT_CATEGORY_LABELS = {
    account: 'Account or Login Issue',
    data: 'Incorrect or Missing Data',
    schedule: 'Schedule or Calendar Issue',
    tasks_grades: 'Tasks or Grades Issue',
    technical: 'Technical Problem',
    feature_request: 'Feature Request',
    other: 'Other',
};

export const TICKET_STATUS_LABELS = {
    open: 'Open',
    in_progress: 'In Progress',
    waiting_user: 'Waiting for User',
    resolved: 'Resolved',
    closed: 'Closed',
};

export function messageCategoryBadge(escHtml, category) {
    const label = MESSAGE_CATEGORY_LABELS[category] || category || 'General';
    return `<span class="status-badge msg-cat-${escHtml(category || 'general')}">${escHtml(label)}</span>`;
}

export function ticketStatusBadge(escHtml, status) {
    const label = TICKET_STATUS_LABELS[status] || status || 'Unknown';
    return `<span class="status-badge ticket-status-${escHtml(status || '')}">${escHtml(label)}</span>`;
}

export function ticketCategoryBadge(escHtml, category) {
    const label = REPORT_CATEGORY_LABELS[category] || category || 'Other';
    return `<span class="status-badge">${escHtml(label)}</span>`;
}

// Shared text/date helpers for inbox, tickets and reports. Invalid dates
// render as an em dash, never the literal string "Invalid Date".
export function escHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function formatDateTime(value) {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleString([], { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function formatShortDate(value) {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export function formatTime(value) {
    if (!value) return '—';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '—';
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}
