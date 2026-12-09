/**
 * SharePlate - Donor Dashboard Logic
 * Enforces donor role guard, populates active surplus listings,
 * displays countdown safe windows, and connects quick track navigation.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Role Guard
  if (typeof SharePlateAuth !== 'undefined') {
    SharePlateAuth.requireAuth(['donor']);
    const user = SharePlateAuth.getCurrentUser();
    if (user && user.organization) {
      const greetingEl = document.getElementById('donor-greeting');
      if (greetingEl) greetingEl.textContent = `Welcome, ${user.organization}`;
    }
  }

  // Load donor's food posts
  if (typeof SharePlateData !== 'undefined') {
    const donations = SharePlateData.getDonations();
    const container = document.getElementById('donor-listings-grid');

    if (container) {
      container.innerHTML = donations.slice(0, 4).map(item => `
        <div class="card">
          <div class="card-img-wrap">
            <span class="badge ${item.status === 'available' ? 'badge-safe' : 'badge-saffron'} badge-overlay">
              ${item.status === 'available' ? 'Live on Receiver Feed' : 'Matched / En Route'}
            </span>
            ${item.isWeddingSurplus ? '<span class="badge badge-saffron" style="position:absolute;top:8px;right:8px;z-index:2;">💍 Wedding Mode</span>' : ''}
            <img src="${item.photo}" alt="${item.title}" loading="lazy">
          </div>
          <div class="card-body">
            <h3 class="card-title">${item.title}</h3>
            <div class="card-meta">
              <span>📦 ${item.quantity}</span>
              <span>📍 ${item.address}</span>
            </div>
            <div style="margin-top:auto; padding-top:var(--space-xs);">
              <div class="countdown-chip" data-countdown-until="${item.safeUntil}">
                Safe for 2h 15m
              </div>
            </div>
          </div>
          <div class="card-footer">
            <span style="font-size:var(--font-size-xs); color:var(--color-text-secondary);">
              Status: <strong>${item.status}</strong>
            </span>
            <a href="track.html?id=${item.id}" class="btn btn-outline btn-sm">
              Track Delivery &rarr;
            </a>
          </div>
        </div>
      `).join('');

      if (typeof SharePlateDonations !== 'undefined') {
        SharePlateDonations.startCountdownLoop();
      }
    }
  }
});
