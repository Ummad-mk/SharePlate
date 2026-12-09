/**
 * SharePlate - Admin Console & Analytics Dashboard Logic
 * Role authentication guard with demo auto-login fallback, live table rendering,
 * city-wide emergency broadcast dispatches, sample donation seeding, and JSON audit logging.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Ensure authenticated admin
  if (typeof SharePlateAuth !== 'undefined') {
    if (!SharePlateAuth.getCurrentUser()) {
      SharePlateAuth.loginAs('admin');
      return;
    }
    if (!SharePlateAuth.requireAuth(['admin'])) return;
  }

  // Initialize UI
  if (typeof SharePlateUI !== 'undefined') {
    SharePlateUI.init();
  }

  // Render Admin Table
  renderAdminTable();

  // Broadcast Alert
  document.getElementById('btn-broadcast-alert')?.addEventListener('click', () => {
    if (typeof SharePlateData !== 'undefined') {
      SharePlateData.addNotification({
        title: '🚨 Urgent Surplus Alert',
        message: 'Banquet Hall surplus posted: 150 hot meals need immediate rescue dispatch.'
      });
    }
    if (typeof SharePlateUI !== 'undefined') {
      SharePlateUI.toast('Broadcast alert dispatched to all nearby shelters & volunteers!', 'success', 3500);
    }
  });

  // Reset Demo State
  document.getElementById('btn-reset-demo')?.addEventListener('click', () => {
    if (typeof SharePlateData !== 'undefined') {
      SharePlateData.resetDemoData();
    }
    if (typeof SharePlateUI !== 'undefined') {
      SharePlateUI.toast('Demo dataset successfully restored to original baseline.', 'info', 3000);
    }
    setTimeout(() => location.reload(), 800);
  });

  document.getElementById('btn-hard-reset')?.addEventListener('click', () => {
    if (confirm('Restore SharePlate platform demo data to fresh initial values?')) {
      if (typeof SharePlateData !== 'undefined') {
        SharePlateData.resetDemoData();
      }
      location.reload();
    }
  });

  // Seed New Donation
  document.getElementById('btn-seed-donation')?.addEventListener('click', () => {
    if (typeof SharePlateData === 'undefined') return;

    const sample = SharePlateData.addDonation({
      title: '50 Fresh Biryani Packs & Salads',
      category: 'Cooked Meals',
      type: 'cooked',
      quantity: '50 servings',
      servingsEstimate: 50,
      donor: {
        name: 'Nishat Banquet & Royal Hall',
        type: 'Wedding Hall',
        rating: 4.95,
        verified: true,
        pfa: 'PFA-LHR-2024-9128'
      },
      address: 'MM Alam Road, Gulberg III, Lahore',
      city: 'Lahore',
      lat: 31.5135 + (Math.random() - 0.5) * 0.01,
      lng: 74.3512 + (Math.random() - 0.5) * 0.01,
      distance: '1.4 km',
      safeUntil: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(),
      foodSafetyVerified: true,
      dietary: ['Halal', 'Insulated Sealed'],
      photo: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80'
    });
    if (typeof SharePlateUI !== 'undefined') {
      SharePlateUI.toast(`Created new surplus listing: "${sample.title}"!`, 'success', 3000);
    }
    renderAdminTable();
  });

  // Export Audit
  document.getElementById('btn-export-audit')?.addEventListener('click', () => {
    if (typeof SharePlateData === 'undefined') return;

    const data = {
      timestamp: new Date().toISOString(),
      donations: SharePlateData.getDonations(),
      claims: SharePlateData.getClaims(),
      tasks: SharePlateData.getTasks(),
      impact: SharePlateData.getImpact()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `shareplate_audit_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    if (typeof SharePlateUI !== 'undefined') {
      SharePlateUI.toast('Platform audit log exported successfully.', 'success', 2500);
    }
  });
});

function renderAdminTable() {
  const tbody = document.getElementById('admin-listings-tbody');
  if (!tbody || typeof SharePlateData === 'undefined') return;

  const donations = SharePlateData.getDonations();
  const totalEl = document.getElementById('admin-active-donations');
  if (totalEl) totalEl.textContent = donations.length + ' Total';

  const impact = SharePlateData.getImpact();
  const mealsEl = document.getElementById('admin-total-meals');
  if (impact && impact.mealsSaved && mealsEl) {
    mealsEl.textContent = impact.mealsSaved.toLocaleString() + '+';
  }

  tbody.innerHTML = donations.map(d => {
    const isClaimed = d.status === 'claimed' || d.status === 'assigned';
    const badgeColor = isClaimed ? '#0284C7' : '#15803D';
    const badgeBg = isClaimed ? '#E0F2FE' : '#DCFCE7';

    return `
      <tr>
        <td>
          <strong style="color:var(--color-primary);">${d.title}</strong>
          <div style="font-size:10px; color:var(--color-text-muted);">${d.id}</div>
        </td>
        <td>
          <div>${d.donor?.name || 'Local Kitchen'}</div>
          <span class="admin-sub-tag" style="background:#FEF3C7; color:#B45309;">Verified PFA</span>
        </td>
        <td style="text-transform:capitalize;">${d.category || 'Cooked Meals'}</td>
        <td><strong>${d.quantity}</strong></td>
        <td>
          <span class="countdown-chip" style="font-size:11px;" data-countdown-until="${d.safeUntil}">…</span>
        </td>
        <td>
          <span class="admin-sub-tag" style="background:${badgeBg}; color:${badgeColor}; font-weight:700;">
            ${String(d.status || 'available').replace('_', ' ').toUpperCase()}
          </span>
        </td>
        <td>
          <button class="btn btn-outline btn-sm admin-audit-btn" onclick="SharePlateUI.toast('Safety audit verified for ${d.id}', 'success', 2000)">
            Audit OK ✓
          </button>
        </td>
      </tr>
    `;
  }).join('');

  if (typeof SharePlateDonations !== 'undefined') {
    SharePlateDonations.startCountdownLoop();
  }
}
