/**
 * SharePlate - Donor Post Food Page Logic
 * Handles donor authentication guard, query param pre-activation for Wedding Mode,
 * default safe-until calculations (+4h forward), and initial form binding.
 */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof SharePlateAuth !== 'undefined') {
    SharePlateAuth.requireAuth(['donor']);
  }

  // Check query params for pre-activated wedding mode
  const params = new URLSearchParams(window.location.search);
  if (params.get('mode') === 'wedding') {
    const toggle = document.getElementById('wedding-mode-toggle');
    if (toggle) toggle.checked = true;
  }

  // Default safe-until to +4 hours ahead
  const safeInput = document.getElementById('safe-until-input');
  if (safeInput && !safeInput.value) {
    const d = new Date(Date.now() + 4 * 60 * 60 * 1000);
    safeInput.value = new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  }
});
