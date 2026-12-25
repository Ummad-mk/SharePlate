function escapePdfText(str) {
  return String(str || '')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, ' ');
}

export function buildEsgCertificatePdf({
  orgName,
  contactName,
  mealsSaved,
  kgDiverted,
  co2SavedKg,
  issuedAt = new Date().toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }),
}) {
  const lines = [
    { font: 'F2', size: 20, x: 56, y: 740, text: 'SHAREPLATE - ESG IMPACT CERTIFICATE' },
    { font: 'F1', size: 11, x: 56, y: 716, text: 'Good food deserves a plate, not a bin. (PFA Food Safety Aligned)' },
    { font: 'F2', size: 13, x: 56, y: 670, text: `Certified Donor: ${orgName}` },
    { font: 'F1', size: 11, x: 56, y: 650, text: `Primary Operations Contact: ${contactName}` },
    { font: 'F1', size: 11, x: 56, y: 632, text: `Certificate Issue Date: ${issuedAt}` },
    { font: 'F2', size: 13, x: 56, y: 590, text: 'Verified Surplus Rescue Summary' },
    { font: 'F1', size: 12, x: 72, y: 566, text: `- Meals Shared & Rescued: ${Number(mealsSaved || 0).toLocaleString()} servings` },
    { font: 'F1', size: 12, x: 72, y: 546, text: `- Food Diverted from Landfill: ${Number(kgDiverted || 0).toLocaleString()} kg` },
    { font: 'F1', size: 12, x: 72, y: 526, text: `- CO2e Emissions Prevented: ${Number(co2SavedKg || 0).toLocaleString()} kg` },
    {
      font: 'F1',
      size: 10,
      x: 56,
      y: 472,
      text: 'This statement summarizes surplus food donations recorded in SharePlate MongoDB Atlas.',
    },
    {
      font: 'F1',
      size: 10,
      x: 56,
      y: 456,
      text: 'Intended for corporate ESG sustainability disclosures and charitable donation records.',
    },
  ];

  const streamOps = [
    'BT',
    ...lines.map(
      (l) => `/${l.font} ${l.size} Tf 1 0 0 1 ${l.x} ${l.y} Tm (${escapePdfText(l.text)}) Tj`
    ),
    'ET',
  ].join('\n');

  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n',
    `4 0 obj\n<< /Length ${streamOps.length} >>\nstream\n${streamOps}\nendstream\nendobj\n`,
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i += 1) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;

  return pdf;
}

export function downloadEsgCertificatePdf(params) {
  const pdfString = buildEsgCertificatePdf(params);
  const blob = new Blob([pdfString], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const slug =
    String(params.orgName || 'shareplate-donor')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'shareplate-donor';
  a.href = url;
  a.download = `${slug}-esg-impact-certificate.pdf`;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
  // Defer revocation so mobile browsers and Firefox finish reading the Blob asynchronously.
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
