export interface CountryInfo {
  code: string;
  iso: string;
  flag: string;
  name: string;
}

export const WORLD_COUNTRIES: CountryInfo[] = [
  { code: '+92', iso: 'PK', flag: '🇵🇰', name: 'Pakistan' },
  { code: '+1', iso: 'US', flag: '🇺🇸', name: 'United States' },
  { code: '+44', iso: 'GB', flag: '🇬🇧', name: 'United Kingdom' },
  { code: '+971', iso: 'AE', flag: '🇦🇪', name: 'United Arab Emirates' },
  { code: '+966', iso: 'SA', flag: '🇸🇦', name: 'Saudi Arabia' },
  { code: '+1', iso: 'CA', flag: '🇨🇦', name: 'Canada' },
  { code: '+49', iso: 'DE', flag: '🇩🇪', name: 'Germany' },
  { code: '+33', iso: 'FR', flag: '🇫🇷', name: 'France' },
  { code: '+61', iso: 'AU', flag: '🇦🇺', name: 'Australia' },
  { code: '+91', iso: 'IN', flag: '🇮🇳', name: 'India' },
  { code: '+81', iso: 'JP', flag: '🇯🇵', name: 'Japan' },
  { code: '+86', iso: 'CN', flag: '🇨🇳', name: 'China' },
  { code: '+90', iso: 'TR', flag: '🇹🇷', name: 'Turkey' },
  { code: '+60', iso: 'MY', flag: '🇲🇾', name: 'Malaysia' },
  { code: '+65', iso: 'SG', flag: '🇸🇬', name: 'Singapore' },
  { code: '+20', iso: 'EG', flag: '🇪🇬', name: 'Egypt' },
  { code: '+974', iso: 'QA', flag: '🇶🇦', name: 'Qatar' },
  { code: '+965', iso: 'KW', flag: '🇰🇼', name: 'Kuwait' },
  { code: '+968', iso: 'OM', flag: '🇴🇲', name: 'Oman' },
  { code: '+973', iso: 'BH', flag: '🇧🇭', name: 'Bahrain' },
];

export function findCountryByIso(isoCode?: string): CountryInfo {
  if (!isoCode) return WORLD_COUNTRIES[0];
  const upper = isoCode.toUpperCase();
  const match = WORLD_COUNTRIES.find((c) => c.iso === upper);
  return match || WORLD_COUNTRIES[0];
}

export function findCountryByQuery(query?: string): CountryInfo {
  if (!query) return WORLD_COUNTRIES[0];
  const q = query.toLowerCase();
  const match = WORLD_COUNTRIES.find(
    (c) => c.name.toLowerCase().includes(q) || c.iso.toLowerCase() === q
  );
  return match || WORLD_COUNTRIES[0];
}
