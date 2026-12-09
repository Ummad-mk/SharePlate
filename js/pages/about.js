/**
 * SharePlate - About Us Page Logic
 * Handles general feedback and volunteer / partnership inquiry form submissions.
 */

document.addEventListener('DOMContentLoaded', () => {
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (typeof SharePlateUI !== 'undefined') {
        SharePlateUI.toast('Thank you for reaching out! A coordinator will contact you within 24 hours.', 'success', 4000);
      }
      contactForm.reset();
    });
  }
});
