/**
 * tax-calculator.ts - Statutory Country Tax & VAT Calculation Engine
 * Matches weboffice.xicae.dev finance profiles across 25 jurisdictions.
 */

export interface CountryTaxProfile {
  code: string;
  name: string;
  currencyCode: string;
  currencySymbol: string;
  taxType: 'VAT' | 'GST' | 'Sales Tax' | 'IVA' | 'TVA' | 'MwSt';
  standardRate: number;
  reducedRate?: number;
  taxAuthority: string;
  taxIdName: string;
}

export const COUNTRY_PROFILES: Record<string, CountryTaxProfile> = {
  us: { code: 'us', name: 'United States', currencyCode: 'USD', currencySymbol: '$', taxType: 'Sales Tax', standardRate: 7.25, taxAuthority: 'Internal Revenue Service (IRS)', taxIdName: 'EIN / SSN' },
  gb: { code: 'gb', name: 'United Kingdom', currencyCode: 'GBP', currencySymbol: '£', taxType: 'VAT', standardRate: 20.0, reducedRate: 5.0, taxAuthority: 'HM Revenue & Customs (HMRC)', taxIdName: 'VAT Reg No' },
  ca: { code: 'ca', name: 'Canada', currencyCode: 'CAD', currencySymbol: '$', taxType: 'GST', standardRate: 5.0, taxAuthority: 'Canada Revenue Agency (CRA)', taxIdName: 'GST/HST Number' },
  de: { code: 'de', name: 'Germany', currencyCode: 'EUR', currencySymbol: '€', taxType: 'MwSt', standardRate: 19.0, reducedRate: 7.0, taxAuthority: 'Bundeszentralamt für Steuern', taxIdName: 'USt-IdNr' },
  fr: { code: 'fr', name: 'France', currencyCode: 'EUR', currencySymbol: '€', taxType: 'TVA', standardRate: 20.0, reducedRate: 5.5, taxAuthority: 'Direction Générale des Finances Publiques', taxIdName: 'Numéro de TVA' },
  in: { code: 'in', name: 'India', currencyCode: 'INR', currencySymbol: '₹', taxType: 'GST', standardRate: 18.0, reducedRate: 5.0, taxAuthority: 'Goods and Services Tax Network (GSTN)', taxIdName: 'GSTIN / PAN' },
  au: { code: 'au', name: 'Australia', currencyCode: 'AUD', currencySymbol: '$', taxType: 'GST', standardRate: 10.0, taxAuthority: 'Australian Taxation Office (ATO)', taxIdName: 'ABN / ACN' },
  jp: { code: 'jp', name: 'Japan', currencyCode: 'JPY', currencySymbol: '¥', taxType: 'Sales Tax', standardRate: 10.0, reducedRate: 8.0, taxAuthority: 'National Tax Agency (NTA)', taxIdName: 'Qualified Invoice Number' },
  br: { code: 'br', name: 'Brazil', currencyCode: 'BRL', currencySymbol: 'R$', taxType: 'IVA', standardRate: 17.0, taxAuthority: 'Receita Federal do Brasil', taxIdName: 'CNPJ / CPF' },
  ae: { code: 'ae', name: 'United Arab Emirates', currencyCode: 'AED', currencySymbol: 'AED ', taxType: 'VAT', standardRate: 5.0, taxAuthority: 'Federal Tax Authority (FTA)', taxIdName: 'TRN' },
  sg: { code: 'sg', name: 'Singapore', currencyCode: 'SGD', currencySymbol: '$', taxType: 'GST', standardRate: 9.0, taxAuthority: 'Inland Revenue Authority of Singapore (IRAS)', taxIdName: 'UEN / GST Reg No' },
  nl: { code: 'nl', name: 'Netherlands', currencyCode: 'EUR', currencySymbol: '€', taxType: 'VAT', standardRate: 21.0, reducedRate: 9.0, taxAuthority: 'Belastingdienst', taxIdName: 'Btw-identificatienummer' },
  ch: { code: 'ch', name: 'Switzerland', currencyCode: 'CHF', currencySymbol: 'CHF ', taxType: 'VAT', standardRate: 8.1, reducedRate: 2.6, taxAuthority: 'Federal Tax Administration (FTA)', taxIdName: 'UID / MWST' },
  es: { code: 'es', name: 'Spain', currencyCode: 'EUR', currencySymbol: '€', taxType: 'IVA', standardRate: 21.0, reducedRate: 10.0, taxAuthority: 'Agencia Tributaria (AEAT)', taxIdName: 'NIF / CIF' },
  it: { code: 'it', name: 'Italy', currencyCode: 'EUR', currencySymbol: '€', taxType: 'IVA', standardRate: 22.0, reducedRate: 10.0, taxAuthority: 'Agenzia delle Entrate', taxIdName: 'Partita IVA (P.IVA)' },
  mx: { code: 'mx', name: 'Mexico', currencyCode: 'MXN', currencySymbol: '$', taxType: 'IVA', standardRate: 16.0, taxAuthority: 'Servicio de Administración Tributaria (SAT)', taxIdName: 'RFC' },
  sa: { code: 'sa', name: 'Saudi Arabia', currencyCode: 'SAR', currencySymbol: 'SAR ', taxType: 'VAT', standardRate: 15.0, taxAuthority: 'Zakat, Tax and Customs Authority (ZATCA)', taxIdName: 'VAT Number' },
  za: { code: 'za', name: 'South Africa', currencyCode: 'ZAR', currencySymbol: 'R', taxType: 'VAT', standardRate: 15.0, taxAuthority: 'South African Revenue Service (SARS)', taxIdName: 'VAT Registration No' },
  se: { code: 'se', name: 'Sweden', currencyCode: 'SEK', currencySymbol: 'kr', taxType: 'VAT', standardRate: 25.0, reducedRate: 12.0, taxAuthority: 'Skatteverket', taxIdName: 'Momsregistreringsnummer' },
  no: { code: 'no', name: 'Norway', currencyCode: 'NOK', currencySymbol: 'kr', taxType: 'VAT', standardRate: 25.0, reducedRate: 15.0, taxAuthority: 'Skatteetaten', taxIdName: 'MVA-nummer' },
  nz: { code: 'nz', name: 'New Zealand', currencyCode: 'NZD', currencySymbol: '$', taxType: 'GST', standardRate: 15.0, taxAuthority: 'Inland Revenue Department (IRD)', taxIdName: 'IRD Number' },
  ie: { code: 'ie', name: 'Ireland', currencyCode: 'EUR', currencySymbol: '€', taxType: 'VAT', standardRate: 23.0, reducedRate: 13.5, taxAuthority: 'Revenue Commissioners', taxIdName: 'VAT Number' },
  kr: { code: 'kr', name: 'South Korea', currencyCode: 'KRW', currencySymbol: '₩', taxType: 'VAT', standardRate: 10.0, taxAuthority: 'National Tax Service (NTS)', taxIdName: 'Business Registration No' },
  tr: { code: 'tr', name: 'Turkey', currencyCode: 'TRY', currencySymbol: '₺', taxType: 'VAT', standardRate: 20.0, reducedRate: 10.0, taxAuthority: 'Gelir İdaresi Başkanlığı (GİB)', taxIdName: 'Vergi Kimlik No' },
  id: { code: 'id', name: 'Indonesia', currencyCode: 'IDR', currencySymbol: 'Rp ', taxType: 'VAT', standardRate: 11.0, taxAuthority: 'Direktorat Jenderal Pajak (DJP)', taxIdName: 'NPWP' }
};

export interface VatCalculationResult {
  countryCode: string;
  countryName: string;
  currencyCode: string;
  currencySymbol: string;
  taxType: string;
  taxAuthority: string;
  taxIdName: string;
  taxRatePercent: number;
  isReducedRateApplied: boolean;
  isInclusive: boolean;
  netAmount: number;
  taxAmount: number;
  grossAmount: number;
  formattedNet: string;
  formattedTax: string;
  formattedGross: string;
  calculationFormula: string;
  webofficeToolUrl: string;
}

export function calculateVatTax(options: {
  countryCode: string;
  amount: number;
  isInclusive?: boolean;
  useReducedRate?: boolean;
}): VatCalculationResult {
  const code = options.countryCode.trim().toLowerCase();
  const profile = COUNTRY_PROFILES[code] || COUNTRY_PROFILES.us;

  const rate = (options.useReducedRate && profile.reducedRate) ? profile.reducedRate : profile.standardRate;
  const isReduced = Boolean(options.useReducedRate && profile.reducedRate);
  const isInc = Boolean(options.isInclusive);
  const amt = Math.max(0, Number(options.amount) || 0);

  let net: number;
  let tax: number;
  let gross: number;
  let formula: string;

  if (isInc) {
    gross = amt;
    net = Math.round((gross / (1 + rate / 100)) * 100) / 100;
    tax = Math.round((gross - net) * 100) / 100;
    formula = `Net = Gross / (1 + ${rate}/100) | Tax = Gross - Net`;
  } else {
    net = amt;
    tax = Math.round((net * (rate / 100)) * 100) / 100;
    gross = Math.round((net + tax) * 100) / 100;
    formula = `Tax = Net * (${rate}/100) | Gross = Net + Tax`;
  }

  const sym = profile.currencySymbol;
  const fmt = (n: number) => `${sym}${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return {
    countryCode: profile.code,
    countryName: profile.name,
    currencyCode: profile.currencyCode,
    currencySymbol: profile.currencySymbol,
    taxType: profile.taxType,
    taxAuthority: profile.taxAuthority,
    taxIdName: profile.taxIdName,
    taxRatePercent: rate,
    isReducedRateApplied: isReduced,
    isInclusive: isInc,
    netAmount: net,
    taxAmount: tax,
    grossAmount: gross,
    formattedNet: fmt(net),
    formattedTax: fmt(tax),
    formattedGross: fmt(gross),
    calculationFormula: formula,
    webofficeToolUrl: 'https://weboffice.xicae.dev/sheets/'
  };
}
