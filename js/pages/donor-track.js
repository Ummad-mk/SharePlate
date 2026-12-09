/**
 * SharePlate - Donor Delivery Status Tracker Logic
 * Manages 5-step lifecycle stepper, interactive simulation state controls,
 * courier 5-star rating submission, and issue reporting modal.
 */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof SharePlateAuth !== 'undefined') {
    SharePlateAuth.requireAuth(['donor']);
  }

  const params = new URLSearchParams(window.location.search);
  const donationId = params.get('id') || 'food-101';
  const donation = (typeof SharePlateData !== 'undefined')
    ? (SharePlateData.getDonationById(donationId) || SharePlateData.getDonations()[0])
    : null;

  if (donation) {
    const titleEl = document.getElementById('track-title');
    const idEl = document.getElementById('track-id');
    const countEl = document.getElementById('track-countdown');

    if (titleEl) titleEl.textContent = donation.title;
    if (idEl) idEl.textContent = `Tracking ID: ${donation.id.toUpperCase()}`;
    if (countEl) countEl.setAttribute('data-countdown-until', donation.safeUntil);

    setStep(donation.status || 'assigned');
  }

  function setStep(status) {
    if (typeof SharePlateDonations !== 'undefined') {
      SharePlateDonations.updateStepperUI(status);
    }
    const badge = document.getElementById('track-status-badge');
    const ratingBox = document.getElementById('rating-section');

    const labels = {
      available: 'Surplus Posted (Awaiting NGO Claim)',
      claimed: 'Claimed by Shelter (Dispatching Volunteer)',
      assigned: 'Volunteer Assigned & En Route to Kitchen',
      picked_up: 'Food Picked Up • In Transit with Thermal Bags',
      delivered: 'Delivered & Safely Received'
    };

    if (badge) {
      badge.textContent = labels[status] || status;
      if (status === 'delivered') {
        badge.className = 'badge badge-safe';
        if (ratingBox) ratingBox.style.display = 'block';
      } else {
        badge.className = 'badge badge-primary';
        if (ratingBox) ratingBox.style.display = 'none';
      }
    }
  }

  // Step simulation buttons
  document.querySelectorAll('.sim-step-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sim-step-btn').forEach(b => b.classList.remove('btn-green'));
      btn.classList.add('btn-green');
      const step = btn.dataset.step;
      setStep(step);
      if (typeof SharePlateUI !== 'undefined') {
        SharePlateUI.toast(`Status updated to: ${step}`, 'info', 2000);
      }
    });
  });

  // Rating submit
  document.getElementById('submit-rating-btn')?.addEventListener('click', () => {
    if (typeof SharePlateUI !== 'undefined') {
      SharePlateUI.toast('Thank you! 5-star rating recorded for volunteer Hamza Malik.', 'success', 3500);
    }
  });

  // Report modal
  document.getElementById('open-report-btn')?.addEventListener('click', () => {
    if (typeof SharePlateUI !== 'undefined') {
      SharePlateUI.openModal('report-modal');
    }
  });

  document.getElementById('report-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const reason = document.getElementById('report-type')?.value || '';
    const desc = document.getElementById('report-desc')?.value || '';
    if (typeof SharePlateData !== 'undefined') {
      SharePlateData.saveReport({ donationId, reason, desc });
    }
    if (typeof SharePlateUI !== 'undefined') {
      SharePlateUI.closeModal('report-modal');
      SharePlateUI.toast('Report received. An auditor has been notified.', 'warning', 4000);
    }
    e.target.reset();
  });

  if (typeof SharePlateDonations !== 'undefined') {
    SharePlateDonations.startCountdownLoop();
  }
});
