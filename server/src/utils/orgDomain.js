import { User } from '../models/User.js';

export const PUBLIC_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'yahoo.com',
  'yahoo.co.uk',
  'yahoo.pk',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'msn.com',
  'icloud.com',
  'me.com',
  'mac.com',
  'aol.com',
  'proton.me',
  'protonmail.com',
  'zoho.com',
  'yandex.com',
  'mail.com',
  'gmx.com',
  'gmx.net',
  'fastmail.com',
  'tutanota.com',
  'hey.com',
  'qq.com',
  '163.com',
  'rediffmail.com',
  // Internal platform / test fixture domains — never auto-merge into one NGO.
  'shareplate.pk',
  'shareplate.online'
]);

const TWO_PART_TLDS = new Set([
  'org.pk',
  'com.pk',
  'net.pk',
  'edu.pk',
  'gov.pk',
  'co.uk',
  'org.uk',
  'ac.uk',
  'co.in',
  'org.in',
  'com.au',
  'org.au',
  'co.nz'
]);

export function extractCustomOrgDomain(email) {
  const normalized = String(email || '').trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex === -1) return null;
  const domain = normalized.slice(atIndex + 1).trim();
  if (!domain || !domain.includes('.')) return null;
  if (PUBLIC_EMAIL_DOMAINS.has(domain)) return null;
  return domain;
}

export function formatOrgNameFromDomain(domain) {
  const parts = String(domain || '').toLowerCase().split('.').filter(Boolean);
  if (parts.length === 0) return '';
  let baseParts = parts;
  if (parts.length >= 3) {
    const lastTwo = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
    if (TWO_PART_TLDS.has(lastTwo)) {
      baseParts = parts.slice(0, -2);
    } else {
      baseParts = parts.slice(0, -1);
    }
  } else if (parts.length === 2) {
    baseParts = parts.slice(0, 1);
  }
  return baseParts
    .join(' ')
    .split(/[-_.]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export async function resolveOrganizationForEmail({ email, requestedOrgName }) {
  const trimmedOrg = String(requestedOrgName || '').trim();
  const domain = extractCustomOrgDomain(email);
  if (!domain) {
    return {
      orgDomain: '',
      orgName: trimmedOrg,
      existingOrgFound: false,
      inheritedVerified: false
    };
  }

  const existing = await User.findOne({ orgDomain: domain })
    .select('orgName isVerified')
    .lean();

  const resolvedOrgName =
    existing?.orgName || trimmedOrg || formatOrgNameFromDomain(domain);

  return {
    orgDomain: domain,
    orgName: resolvedOrgName,
    existingOrgFound: Boolean(existing),
    inheritedVerified: Boolean(existing?.isVerified)
  };
}
