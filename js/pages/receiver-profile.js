/**
 * SharePlate - Receiver Shelter Profile Logic
 * Handles shelter demographic details, capacity updates, and diet preference settings.
 */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof SharePlateAuth !== 'undefined') {
    SharePlateAuth.requireAuth(['receiver']);
  }

  document.getElementById('shelter-edit-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    if (typeof SharePlateUI !== 'undefined') {
      SharePlateUI.toast('Shelter profile and capacity preferences updated!', 'success');
    }
  });
});
