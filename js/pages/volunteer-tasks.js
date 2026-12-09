/**
 * SharePlate - Volunteer Tasks & Missions Logic
 * Handles volunteer authentication check, live open dispatches listing,
 * mission acceptance, OTP shelter handover verification, and Leaflet route polyline map.
 */

// Sample fallback dispatches when database has no open tasks
const SAMPLE_DISPATCHES = [
  {
    taskId: 'TSK-402',
    title: '40 Fresh Sourdough Loaves & Pastries',
    pickup: 'Jalal Sons Bakery, Main Market Gulberg',
    dropoff: 'SOS Children\'s Village, Ferozepur Road',
    distance: '2.4 km route',
    status: 'available',
    safeUntil: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString()
  },
  {
    taskId: 'TSK-403',
    title: '50 Plates Chicken Dum Biryani & Raita',
    pickup: 'Nishat Banquet, MM Alam Road, Gulberg III',
    dropoff: 'Saylani Welfare Trust, Ferozepur Road',
    distance: '3.1 km route',
    status: 'available',
    safeUntil: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString()
  }
];

document.addEventListener('DOMContentLoaded', () => {
  // 1. Ensure authenticated volunteer
  if (typeof SharePlateAuth !== 'undefined') {
    if (!SharePlateAuth.getCurrentUser()) {
      SharePlateAuth.loginAs('volunteer');
      return;
    }
    if (!SharePlateAuth.requireAuth(['volunteer'])) return;
  }

  // Initialize UI components
  if (typeof SharePlateUI !== 'undefined') {
    SharePlateUI.init();
  }

  // Render Dispatches & Map
  renderVolunteerDispatches();
  initRouteMap();

  // Setup OTP Handover modal
  const otpDialog = document.getElementById('delivery-otp-dialog');
  document.getElementById('btn-open-otp-modal')?.addEventListener('click', () => {
    if (otpDialog) otpDialog.showModal();
  });

  document.getElementById('btn-mark-picked-up')?.addEventListener('click', () => {
    if (typeof SharePlateUI !== 'undefined') {
      SharePlateUI.toast('Food marked as Picked Up! Delivery in progress.', 'success', 3000);
    }
    const btn = document.getElementById('btn-mark-picked-up');
    if (btn) {
      btn.textContent = '✅ Picked Up (In Transit)';
      btn.disabled = true;
    }
  });

  document.getElementById('verify-otp-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = document.getElementById('shelter-otp-input')?.value.trim() || '';
    const issuedOtps = (typeof SharePlateData !== 'undefined')
      ? SharePlateData.getClaims().map(c => String(c.otpCode))
      : [];

    if (/^\d{4}$/.test(code) && (code === '4928' || issuedOtps.includes(code))) {
      if (otpDialog) otpDialog.close();
      if (typeof SharePlateUI !== 'undefined') {
        SharePlateUI.toast('Mission Success! Meals handed over to Edhi Foundation Shelter Home.', 'success', 4000);
      }
      const activeKpi = document.getElementById('kpi-active-tasks');
      if (activeKpi) activeKpi.textContent = '0 Active';

      const container = document.getElementById('active-mission-container');
      if (container) {
        container.innerHTML = `
          <div class="card" style="text-align:center; padding:var(--space-2xl); border-style:dashed;">
            <span style="font-size:42px;">🎉</span>
            <h3 style="margin-top:var(--space-xs);">Mission Completed!</h3>
            <p style="font-size:var(--font-size-sm); color:var(--color-text-secondary); margin-bottom:var(--space-md);">
              All assigned meals have been handed over. Choose a new dispatch from the list to start another rescue mission.
            </p>
            <button class="btn btn-primary btn-sm" onclick="location.reload()">Refresh Dispatches</button>
          </div>
        `;
      }
    } else {
      if (typeof SharePlateUI !== 'undefined') {
        SharePlateUI.toast('Invalid code. Please check with shelter supervisor (Demo: 4928)', 'danger', 3000);
      }
    }
  });
});

function renderVolunteerDispatches() {
  const container = document.getElementById('available-dispatches-list');
  if (!container || typeof SharePlateData === 'undefined') return;

  const tasks = SharePlateData.getTasks();
  const openTasks = tasks.filter(t => t.status === 'available' || t.status === 'Claimed');
  const displayTasks = openTasks.length > 0 ? openTasks : SAMPLE_DISPATCHES;

  container.innerHTML = displayTasks.map(t => `
    <div class="volunteer-mission-card">
      <div class="flex-between" style="margin-bottom:var(--space-xs);">
        <strong style="font-size:14px;">${t.title}</strong>
        <span class="mission-badge-urgent">⏰ Safe for 2-3h</span>
      </div>

      <div style="font-size:12px; color:var(--color-text-secondary); margin-bottom:var(--space-sm);">
        <div>📍 <strong>From:</strong> ${t.pickup}</div>
        <div>🎯 <strong>To:</strong> ${t.dropoff}</div>
        <div style="margin-top:4px; font-weight:600; color:var(--color-primary);">🚗 ${t.distance || '3.2 km'}</div>
      </div>

      <div class="flex-between">
        <span style="font-size:11px; color:var(--color-text-muted);">Verified PFA Donor</span>
        <button class="btn btn-primary btn-sm" onclick="acceptMission('${t.taskId}')">
          Accept Rescue &rarr;
        </button>
      </div>
    </div>
  `).join('');
}

window.acceptMission = function(taskId) {
  if (typeof SharePlateData === 'undefined') return;

  if (!SharePlateData.acceptTask(taskId, 'Hamza Malik')) {
    const sample = SAMPLE_DISPATCHES.find(t => t.taskId === taskId);
    if (!sample) {
      if (typeof SharePlateUI !== 'undefined') {
        SharePlateUI.toast('This dispatch is no longer available.', 'warning', 3000);
      }
      return;
    }
    const tasks = SharePlateData.getTasks();
    tasks.unshift({ ...sample, status: 'assigned', volunteerName: 'Hamza Malik' });
    if (typeof STORAGE_KEYS !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    }
  }
  if (typeof SharePlateUI !== 'undefined') {
    SharePlateUI.toast('Mission Accepted! Opening navigation route...', 'success', 3000);
  }
  setTimeout(() => location.reload(), 1000);
};

function initRouteMap() {
  const mapEl = document.getElementById('active-route');
  if (!mapEl || !window.L) return;

  const map = L.map('active-route', {
    center: [31.4900, 74.3200],
    zoom: 13,
    zoomControl: false
  });

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(map);

  // Pickup Marker (Arfa Tower)
  const pickupIcon = L.divIcon({
    className: 'custom-map-marker',
    html: `<div style="background:#f59e0b;color:#16201B;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,0.3);border:2px solid #fff;">1</div>`,
    iconSize: [28, 28]
  });
  L.marker([31.4755, 74.3420], { icon: pickupIcon }).addTo(map).bindPopup('<b>Pickup</b><br>Arfa Tower Tech Cafeteria');

  // Dropoff Marker (Edhi Home)
  const dropoffIcon = L.divIcon({
    className: 'custom-map-marker',
    html: `<div style="background:#1f5c4a;color:#fff;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;box-shadow:0 2px 6px rgba(0,0,0,0.3);border:2px solid #fff;">2</div>`,
    iconSize: [28, 28]
  });
  L.marker([31.5050, 74.2980], { icon: dropoffIcon }).addTo(map).bindPopup('<b>Dropoff</b><br>Edhi Foundation Shelter Home');

  // Route line
  const routeLine = L.polyline([
    [31.4755, 74.3420],
    [31.4880, 74.3250],
    [31.4980, 74.3120],
    [31.5050, 74.2980]
  ], {
    color: '#1f5c4a',
    weight: 4,
    dashArray: '6, 8',
    opacity: 0.85
  }).addTo(map);

  map.fitBounds(routeLine.getBounds(), { padding: [20, 20] });
}
