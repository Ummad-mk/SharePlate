/**
 * SharePlate - Receiver Food Rescue Map Page Logic
 * Validates receiver role and initializes full-screen interactive Leaflet map
 * with live surplus pins, donor tooltips, and distance markers.
 */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof SharePlateAuth !== 'undefined') {
    SharePlateAuth.requireAuth(['receiver']);
  }

  if (typeof SharePlateMap !== 'undefined') {
    SharePlateMap.init('shareplate-map', { zoom: 12 });
  }
});
