import {
  BASELINE_OLDER_BILLS_COUNT,
  BASELINE_OLDER_BILLS_VALUE,
  INITIAL_CLAIMS,
  INITIAL_COVERAGE_MODULES,
  INITIAL_MERCHANT_PROFILE,
  INITIAL_PURCHASE_BILLS,
} from '../data/seedData.js';
import { EVIDENCE_IMAGES } from '../assets/evidenceImages.js';

const STORAGE_KEY = 'bizkavach_app_state_v1';

export function formatINR(amount) {
  const num = Number(amount) || 0;
  return '₹' + Math.round(num).toLocaleString('en-IN');
}

export function formatCompactLakhs(amount) {
  const num = Number(amount) || 0;
  if (num >= 100000) {
    const lakhs = (num / 100000).toFixed(1).replace(/\.0$/, '');
    return `₹${lakhs} lakh`;
  }
  return formatINR(num);
}

export function parseCurrencyInput(value) {
  if (typeof value === 'number') return value;
  const cleaned = String(value || '').replace(/[^0-9.]/g, '');
  return Number(cleaned) || 0;
}

export function calculateCoverageTotals(modules) {
  const selectedModules = modules.filter((m) => m.selected);
  const totalAnnualPremium = selectedModules.reduce(
    (sum, m) => sum + (Number(m.annualPremium) || 0),
    0
  );
  const stockModule = modules.find((m) => m.id === 'stock');
  const illustrativeStockCover =
    stockModule && stockModule.selected
      ? stockModule.illustrativeStockLimit || stockModule.illustrativeCover
      : 0;

  return {
    selectedCount: selectedModules.length,
    selectedNames: selectedModules.map((m) => m.name),
    totalAnnualPremium,
    illustrativeStockCover,
  };
}

export function calculateInventoryMetrics(bills, illustrativeStockCover) {
  const recentTotal = bills.reduce((sum, b) => sum + (Number(b.total) || 0), 0);
  const recordedStockValue = BASELINE_OLDER_BILLS_VALUE + recentTotal;
  const billsCount = BASELINE_OLDER_BILLS_COUNT + bills.length;
  const latestPurchaseDate = bills.length > 0 ? bills[0].billDate : '12 Dec 2026';
  const potentialGap = Math.max(0, recordedStockValue - illustrativeStockCover);
  const maxBar = Math.max(recordedStockValue, illustrativeStockCover, 1);
  const recordedPercent = Math.round((recordedStockValue / maxBar) * 100);
  const coverPercent = Math.round((illustrativeStockCover / maxBar) * 100);

  return {
    recordedStockValue,
    billsCount,
    latestPurchaseDate,
    illustrativeStockCover,
    potentialGap,
    recordedPercent,
    coverPercent,
  };
}

export function buildRiskAssessment(profile) {
  const stockVal = Number(profile.estimatedStock) || 280000;
  const employees = Number(profile.employees) || 0;

  return {
    summary:
      'Your shop relies on physical stock and electrical equipment. Here are some areas of protection worth considering.',
    explanation:
      'These suggestions are based on your reported stock value, equipment and employee count.',
    risks: [
      {
        id: 'risk-stock',
        title: 'Stock protection',
        priority: stockVal >= 150000 ? 'High' : 'Medium',
        priorityTone: stockVal >= 150000 ? 'error' : 'warning',
        fact: `Your business holds approximately ${formatCompactLakhs(stockVal)} in stock.`,
        recommendation:
          'Consider protection for eligible business stock against covered losses.',
        icon: 'inventory',
      },
      {
        id: 'risk-equipment',
        title: 'Equipment protection',
        priority: 'Medium',
        priorityTone: 'warning',
        fact: `Your ${profile.equipment ? profile.equipment.toLowerCase() : 'shop devices'} are important for daily operations.`,
        recommendation: 'Consider protection for eligible business equipment.',
        icon: 'pos',
      },
      {
        id: 'risk-staff',
        title: 'Staff protection',
        priority: employees > 0 ? 'Medium' : 'Low',
        priorityTone: 'warning',
        fact:
          employees === 1
            ? 'Your business has one employee.'
            : `Your business has ${employees} employees.`,
        recommendation: 'Explore eligible employee-related protection.',
        icon: 'staff',
      },
    ],
  };
}

export function simulateDemoTranscriptExtraction(languageCode, customTranscript) {
  const text = (customTranscript || '').toLowerCase();
  if (!text.trim()) {
    return {
      businessName: INITIAL_MERCHANT_PROFILE.businessName,
      category: INITIAL_MERCHANT_PROFILE.category,
      location: INITIAL_MERCHANT_PROFILE.location,
      estimatedStock: INITIAL_MERCHANT_PROFILE.estimatedStock,
      employees: INITIAL_MERCHANT_PROFILE.employees,
      equipment: INITIAL_MERCHANT_PROFILE.equipment,
      monthlySales: INITIAL_MERCHANT_PROFILE.monthlySales,
    };
  }

  let estimatedStock = 280000;
  const lakhMatch = text.match(/(\d+(?:\.\d+)?)\s*lakh/);
  if (lakhMatch) {
    estimatedStock = Math.round(parseFloat(lakhMatch[1]) * 100000);
  }

  let employees = 1;
  if (text.includes('two helper') || text.includes('2 helper') || text.includes('दो')) {
    employees = 2;
  } else if (text.includes('three') || text.includes('3')) {
    employees = 3;
  }

  return {
    businessName: 'Ramesh General Stores',
    category: text.includes('medical') || text.includes('pharmacy') ? 'Medical Store' : 'Kirana Store',
    location: 'Goa, India',
    estimatedStock,
    employees,
    equipment: '2 Freezers, 1 Billing Machine',
    monthlySales: 350000,
    language: languageCode,
  };
}

export function extractDemoBillFields(fileName = '') {
  const lower = fileName.toLowerCase();
  if (lower.includes('oil')) {
    return {
      supplier: 'Goa Traders',
      billDate: '18 Dec 2026',
      itemName: 'Refined cooking oil',
      quantity: 10,
      unitPrice: 1550,
      total: 15500,
    };
  }
  if (lower.includes('flour') || lower.includes('atta')) {
    return {
      supplier: 'Konkan Agro',
      billDate: '18 Dec 2026',
      itemName: 'Whole wheat flour',
      quantity: 16,
      unitPrice: 820,
      total: 13120,
    };
  }
  return {
    supplier: 'ABC Wholesale',
    billDate: '12 Dec 2026',
    itemName: 'Rice bags',
    quantity: 20,
    unitPrice: 1200,
    total: 24000,
  };
}

export function buildDemoClaimFile({
  merchantProfile,
  coverageModules,
  bills,
  draftInput,
}) {
  const incidentType = draftInput.incidentType || 'Water Damage';
  const description =
    draftInput.description ||
    'Heavy rain entered the shop and damaged some rice bags and other stock.';
  const photos =
    draftInput.photos && draftInput.photos.length > 0
      ? draftInput.photos
      : [
          {
            id: 'photo1',
            label: 'Photo 1',
            title: 'Photo 1 — Shop floor water',
            meta: 'Original damage photo · 18 Dec 2026',
            tag: 'Original photo',
            type: 'photo',
            src: EVIDENCE_IMAGES.damageRiceBags1,
          },
          {
            id: 'photo2',
            label: 'Photo 2',
            title: 'Photo 2 — Damaged rice bags',
            meta: 'Original damage photo · 18 Dec 2026',
            tag: 'Original photo',
            type: 'photo',
            src: EVIDENCE_IMAGES.damageRiceBags2,
          },
        ];

  const primaryBill = bills[0];
  const evidenceFiles = [...photos];
  if (primaryBill) {
    evidenceFiles.push({
      id: primaryBill.id,
      label: primaryBill.billNumber,
      title: `${primaryBill.billNumber} — ${primaryBill.supplier}`,
      meta: `Original purchase bill · ${primaryBill.billDate}`,
      tag: 'Original bill',
      type: 'bill',
      src: primaryBill.imageUrl || EVIDENCE_IMAGES.billAbcWholesale,
      extractedSummary: `${primaryBill.supplier} · ${primaryBill.billDate} · ${primaryBill.itemName} (${primaryBill.quantity} × ${formatINR(primaryBill.unitPrice)}) = ${formatINR(primaryBill.total)}`,
    });
  }

  const isDefaultRiceScenario = description.toLowerCase().includes('rice');
  const aiSummary = isDefaultRiceScenario
    ? `Water entered ${merchantProfile.businessName} during heavy rainfall. The merchant reports damage to rice bags and other stock.`
    : `${incidentType} reported at ${merchantProfile.businessName}. Merchant statement: "${description}"`;

  return {
    id: draftInput.id || 'CLM-1002',
    merchantName: merchantProfile.businessName,
    businessCategory: merchantProfile.category,
    location: merchantProfile.location,
    stockValue: merchantProfile.estimatedStock,
    employeesLabel: `${merchantProfile.employees} helper`,
    equipment: merchantProfile.equipment,
    selectedModules: coverageModules.filter((m) => m.selected).map((m) => m.name),
    incidentType,
    submittedDate: '18 Dec 2026',
    evidenceStatus: primaryBill ? 'Evidence available' : 'Missing invoice',
    status: 'New',
    originalDescription: description,
    aiSummary,
    merchantConfirmedAccuracy: false,
    requestedInfoPrompt:
      'Please upload the purchase bill for the remaining damaged items, if available.',
    activeRequestMessage: '',
    reviewerNotes: [],
    outcomeRecord: null,
    evidenceFiles,
    aiAnalysis: {
      photoObserved: {
        text: `Visible ${incidentType.toLowerCase()} signs and affected stock packaging appear in ${photos[photos.length - 1]?.label || 'Photo 1'}.`,
        merchantText:
          'Visible water exposure and damaged packaging appear in the uploaded photographs.',
        sourceLabel: photos[photos.length - 1]?.label || 'Photo 1',
        jumpId: photos[photos.length - 1]?.id || 'photo1',
      },
      merchantReported: {
        text: isDefaultRiceScenario
          ? 'Merchant reports damage to six rice bags.'
          : `Merchant reports ${incidentType.toLowerCase()} affecting shop inventory.`,
        merchantText: isDefaultRiceScenario
          ? 'The merchant reports that approximately six rice bags were damaged.'
          : `The merchant reports: "${description}"`,
        sourceLabel: 'Merchant voice / text statement',
      },
      documentSupported: {
        text: primaryBill
          ? `Available purchase records include ${primaryBill.itemName.toLowerCase()} under ${primaryBill.billNumber}.`
          : 'No purchase records matched yet.',
        merchantText: primaryBill
          ? `Purchase records for ${primaryBill.itemName.toLowerCase()} were found in the available bill history.`
          : 'Available bill records checked.',
        sourceLabel: primaryBill ? primaryBill.billNumber : 'Inventory Ledger',
        jumpId: primaryBill ? primaryBill.id : undefined,
      },
      unverified: {
        text: isDefaultRiceScenario
          ? 'No matching purchase document was found for six reported rice bags in currently available records.'
          : 'Full itemized loss quantity requires reviewer verification against original bills.',
        hint: 'Additional evidence may help complete the file.',
      },
      suggestedFollowUp:
        'Request the purchase bill for the remaining damaged items, if available.',
    },
    timeline: [
      { key: 'submitted', label: 'Claim submitted', date: '18 Dec 2026', state: 'completed' },
      { key: 'organized', label: 'Evidence organized', date: '18 Dec 2026', state: 'completed' },
      { key: 'sent_for_review', label: 'Sent for review', date: '18 Dec 2026', state: 'completed' },
      { key: 'info_requested', label: 'Additional information requested', date: 'Pending', state: 'pending' },
      { key: 'info_submitted', label: 'Information submitted', date: 'Pending', state: 'pending' },
      { key: 'outcome_recorded', label: 'Review outcome recorded', date: 'Pending', state: 'pending' },
    ],
    updatesHistory: [
      {
        id: `upd-${Date.now()}`,
        actor: `${merchantProfile.ownerName} (Merchant)`,
        date: '18 Dec 2026',
        message: `Submitted claim with ${photos.length} photo(s) and available bill records.`,
      },
    ],
  };
}

export function getInitialState() {
  return {
    merchantProfile: INITIAL_MERCHANT_PROFILE,
    coverageModules: INITIAL_COVERAGE_MODULES,
    coverageSaved: true,
    bills: INITIAL_PURCHASE_BILLS,
    claims: INITIAL_CLAIMS,
    draftLossReport: {
      incidentType: 'Water Damage',
      language: 'en',
      description:
        'Heavy rain entered the shop and damaged some rice bags and other stock.',
      photos: [
        {
          id: 'photo1',
          label: 'Photo 1',
          title: 'Photo 1 — Shop floor water',
          meta: 'Original damage photo · 18 Dec 2026',
          tag: 'Original photo',
          type: 'photo',
          src: EVIDENCE_IMAGES.damageRiceBags1,
        },
        {
          id: 'photo2',
          label: 'Photo 2',
          title: 'Photo 2 — Damaged rice bags',
          meta: 'Original damage photo · 18 Dec 2026',
          tag: 'Original photo',
          type: 'photo',
          src: EVIDENCE_IMAGES.damageRiceBags2,
        },
      ],
    },
    pendingClaimDraft: null,
  };
}

export function loadAppState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getInitialState();
    const parsed = JSON.parse(raw);
    return {
      ...getInitialState(),
      ...parsed,
    };
  } catch {
    return getInitialState();
  }
}

export function saveAppState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function resetAppState() {
  const fresh = getInitialState();
  saveAppState(fresh);
  return fresh;
}
