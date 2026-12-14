import { describe, it, expect } from 'vitest';
import { buildEsgCertificatePdf } from '../pdfCertificate.js';

describe('buildEsgCertificatePdf', () => {
  it('generates a valid PDF-1.4 document with donor ESG metrics', () => {
    const pdf = buildEsgCertificatePdf({
      orgName: 'Nishat Banquet & Royal Hall',
      contactName: 'Chef Usman Tariq',
      mealsSaved: 850,
      kgDiverted: 382,
      co2SavedKg: 955,
      issuedAt: 'December 14, 2026',
    });

    expect(pdf.startsWith('%PDF-1.4')).toBe(true);
    expect(pdf).toContain('Nishat Banquet & Royal Hall');
    expect(pdf).toContain('850 servings');
    expect(pdf).toContain('%%EOF');
  });
});
