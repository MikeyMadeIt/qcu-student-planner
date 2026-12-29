// DOM / text helpers (classic script — exposes globals used by all modules)

// Escapes for both element and quoted-attribute contexts (quotes included).
function escHtml(s) {
    return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

window.escapeHtml = escHtml;

window.escHtml = escHtml;

function debounce(fn, wait = 250) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
}
