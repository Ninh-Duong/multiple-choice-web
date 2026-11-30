const EYE_OPEN = `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/></svg>`;
const EYE_OFF = `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

/**
 * Toggle password input visibility.
 * @param {string} inputId
 * @param {HTMLElement} btn
 */
export function togglePass(inputId, btn) {
    const inp = document.getElementById(inputId);
    if (!inp) return;
    const showText = inp.type === 'password';
    inp.type = showText ? 'text' : 'password';
    btn.innerHTML = showText ? EYE_OFF : EYE_OPEN;
    btn.setAttribute('aria-pressed', String(showText));
    btn.setAttribute('aria-label', showText ? 'Ẩn mật khẩu' : 'Hiện mật khẩu');
}
