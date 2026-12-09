/**
 * SharePlate - Receiver Surplus Food Feed Logic
 * Manages category filtering pills, full-text search, sorting (nearest, urgent, newest),
 * claim confirmation modal with OTP assignment, and map redirect highlight scrolling.
 */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof SharePlateAuth !== 'undefined') {
    SharePlateAuth.requireAuth(['receiver']);
  }

  let activeCategory = 'all';
  let selectedDonationToClaim = null;

  const renderFeed = () => {
    if (typeof SharePlateData === 'undefined') return;

    const donations = SharePlateData.getDonations();
    const searchVal = document.getElementById('feed-search-input')?.value.toLowerCase().trim() || '';
    const sortMode = document.getElementById('feed-sort-select')?.value || 'nearest';

    let filtered = donations.filter(d => {
      // Category match
      if (activeCategory !== 'all' && d.category !== activeCategory) return false;

      // Search match
      if (searchVal) {
        const str = `${d.title} ${d.donor?.name || ''} ${d.address} ${d.category}`.toLowerCase();
        if (!str.includes(searchVal)) return false;
      }
      return true;
    });

    // Sort
    if (sortMode === 'urgent') {
      filtered.sort((a, b) => new Date(a.safeUntil).getTime() - new Date(b.safeUntil).getTime());
    } else if (sortMode === 'nearest') {
      filtered.sort((a, b) => parseFloat(a.distance || 5) - parseFloat(b.distance || 5));
    } else if (sortMode === 'newest') {
      filtered.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
    }

    // Keep the 'All Food (N)' pill count in sync
    const allPill = document.querySelector('#category-pills .filter-pill[data-category="all"]');
    if (allPill) allPill.textContent = `All Food (${donations.length})`;

    const container = document.getElementById('feed-grid');
    if (!container) return;

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1/-1; text-align:center; padding:var(--space-2xl); background:var(--color-surface); border-radius:var(--radius-xl); border:1px solid var(--color-border);">
          <div style="font-size:2.5rem; margin-bottom:8px;">🍲</div>
          <h3 style="font-size:var(--font-size-lg);">No surplus matching this filter</h3>
          <p style="font-size:var(--font-size-sm); color:var(--color-text-secondary); margin-top:4px;">
            Check back shortly! New banquet and restaurant donations are posted throughout the day.
          </p>
        </div>
      `;
      return;
    }

    container.innerHTML = filtered.map(item => {
      return SharePlateDonations.renderDonationCard(item, {
        showClaimBtn: true,
        showTrackBtn: item.status !== 'available',
        trackUrl: '../donor/track.html'
      });
    }).join('');

    // Attach Claim modal triggers
    document.querySelectorAll('.claim-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.donationId;
        const item = SharePlateData.getDonationById(id);
        if (item) {
          selectedDonationToClaim = item;
          const titleEl = document.getElementById('claim-modal-title');
          const qtyEl = document.getElementById('claim-modal-quantity');
          const addrEl = document.getElementById('claim-modal-address');
          const imgEl = document.getElementById('claim-modal-img');

          if (titleEl) titleEl.textContent = item.title;
          if (qtyEl) qtyEl.textContent = item.quantity;
          if (addrEl) addrEl.textContent = item.address;
          if (imgEl) imgEl.src = item.photo;

          if (typeof SharePlateUI !== 'undefined') {
            SharePlateUI.openModal('claim-modal');
          }
        }
      });
    });

    if (typeof SharePlateDonations !== 'undefined') {
      SharePlateDonations.startCountdownLoop();
    }

    // Map popups link here with ?highlight=<id>; scroll to and flag that card
    const highlightId = new URLSearchParams(window.location.search).get('highlight');
    if (highlightId) {
      const card = container.querySelector(`[data-id="${CSS.escape(highlightId)}"]`);
      if (card) {
        card.style.outline = '3px solid var(--color-saffron)';
        card.style.outlineOffset = '2px';
        card.scrollIntoView({ block: 'center' });
      }
    }
  };

  // Filter pills event binding
  document.querySelectorAll('#category-pills .filter-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#category-pills .filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.dataset.category;
      renderFeed();
    });
  });

  // Search & sort events
  document.getElementById('feed-search-input')?.addEventListener('input', renderFeed);
  document.getElementById('feed-sort-select')?.addEventListener('change', renderFeed);

  // Confirm claim modal action
  document.getElementById('confirm-claim-btn')?.addEventListener('click', () => {
    if (!selectedDonationToClaim) return;

    const user = (typeof SharePlateAuth !== 'undefined') ? SharePlateAuth.getCurrentUser() : null;
    const receiverName = user?.organization || 'Community Hope Shelter';
    const claimResult = SharePlateData.claimDonation(selectedDonationToClaim.id, receiverName);

    if (typeof SharePlateUI !== 'undefined') {
      SharePlateUI.closeModal('claim-modal');
    }

    if (claimResult) {
      if (typeof SharePlateUI !== 'undefined') {
        SharePlateUI.toast(`Food reserved successfully! OTP Verification Code: ${claimResult.otpCode}`, 'success', 4000);
      }
      setTimeout(() => {
        window.location.href = 'claims.html';
      }, 1200);
    }
  });

  renderFeed();
});
