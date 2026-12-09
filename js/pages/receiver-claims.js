/**
 * SharePlate - Receiver Claims Management Logic
 * Displays active and past meal reservations, reveals shelter pickup OTPs,
 * and allows shelters to confirm handover with persistent state.
 */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof SharePlateAuth !== 'undefined') {
    SharePlateAuth.requireAuth(['receiver']);
  }

  if (typeof SharePlateData === 'undefined') return;

  const claims = SharePlateData.getClaims();
  const wrap = document.getElementById('claims-list-wrap');
  if (!wrap) return;

  if (claims.length === 0) {
    wrap.innerHTML = `
      <div class="card" style="text-align:center; padding:var(--space-2xl);">
        <div style="font-size:2.5rem; margin-bottom:8px;">📦</div>
        <h3 style="font-size:var(--font-size-lg);">No active food claims right now</h3>
        <p style="font-size:var(--font-size-sm); color:var(--color-text-secondary); margin-bottom:var(--space-md);">
          Browse the surplus feed to reserve hot cooked meals or bakery goods for your residents.
        </p>
        <a href="feed.html" class="btn btn-primary btn-md">Go to Surplus Feed</a>
      </div>
    `;
    return;
  }

  // Older/seeded claims only store donationId; fill missing details from donation
  claims.forEach(claim => {
    const d = SharePlateData.getDonationById(claim.donationId);
    if (d) {
      claim.title = claim.title || d.title;
      claim.donor = claim.donor || (d.donor && d.donor.name);
      claim.address = claim.address || d.address;
    }
  });

  const isReceived = c => /received/i.test(c.status || '');

  wrap.innerHTML = claims.map(claim => `
    <div class="card" style="padding:var(--space-lg);">
      <div class="flex-between" style="flex-wrap:wrap; gap:var(--space-xs); border-bottom:1px solid var(--color-border); padding-bottom:var(--space-sm); margin-bottom:var(--space-md);">
        <div>
          <span class="badge badge-primary">Claim ${claim.claimId}</span>
          <h3 style="font-size:var(--font-size-lg); margin-top:4px;">${claim.title || 'Surplus Food Package'}</h3>
          <div style="font-size:var(--font-size-xs); color:var(--color-text-secondary);">
            Donor: <strong>${claim.donor || 'Partner Kitchen'}</strong> • 📍 ${claim.address || 'Pickup Point'}
          </div>
        </div>
        <div style="text-align:right;">
          <span style="font-size:11px; color:var(--color-text-muted); display:block;">Verification OTP</span>
          <div style="font-family:var(--font-heading); font-size:1.6rem; font-weight:800; color:var(--color-primary); letter-spacing:2px;">
            ${claim.otpCode || '4928'}
          </div>
        </div>
      </div>

      <div class="flex-between" style="flex-wrap:wrap; gap:var(--space-sm);">
        <div style="font-size:var(--font-size-xs); color:var(--color-text-secondary);">
          Claimed: ${new Date(claim.claimedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Status: <strong class="claim-status" style="color:var(--color-primary);">${claim.status}</strong>
        </div>

        <div class="flex-center" style="gap:var(--space-xs);">
          <a href="../donor/track.html?id=${claim.donationId}" class="btn btn-outline btn-sm">
            🚚 Track Dispatch
          </a>
          <button class="btn btn-green btn-sm confirm-recv-btn" data-id="${claim.claimId}" ${isReceived(claim) ? 'disabled' : ''}>
            ${isReceived(claim) ? 'Received &amp; Nourished!' : '✓ Confirm Handover'}
          </button>
        </div>
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.confirm-recv-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.textContent = 'Received & Nourished!';
      btn.disabled = true;
      // Persist so status survives a reload
      const updated = SharePlateData.updateClaim(btn.dataset.id, { status: 'Received', receivedAt: new Date().toISOString() });
      const statusEl = btn.closest('.card')?.querySelector('.claim-status');
      if (updated && statusEl) statusEl.textContent = updated.status;
      if (typeof SharePlateUI !== 'undefined') {
        SharePlateUI.toast('Meal reception confirmed! Thank you for nourishing your community.', 'success', 4000);
      }
    });
  });
});
