import { describe, it, expect, vi } from 'vitest';
import { buildEsgCertificatePdf, downloadEsgCertificatePdf } from '../pdfCertificate.js';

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

  it('triggers a DOM-attached blob download and defers URL revocation', () => {
    vi.useFakeTimers();
    const createUrl = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-pdf');
    const revokeUrl = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    downloadEsgCertificatePdf({
      orgName: '  Nishat & Royal Hall!  ',
      contactName: 'Chef Usman Tariq',
      mealsSaved: 420,
      kgDiverted: 189,
      co2SavedKg: 473,
    });

    expect(createUrl).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeUrl).not.toHaveBeenCalled();

    vi.advanceTimersByTime(1000);
    expect(revokeUrl).toHaveBeenCalledWith('blob:mock-pdf');

    vi.restoreAllMocks();
    vi.useRealTimers();
  });
});
