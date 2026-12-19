import { EVIDENCE_IMAGES } from '../assets/evidenceImages.js';

export const ONBOARDING_LANGUAGES = [
  {
    code: 'hi',
    label: 'हिंदी',
    sampleTranscript:
      '"मेरी किराना की दुकान है। मेरे पास लगभग ₹2.8 लाख का स्टॉक, एक हेल्पर, दो फ्रीजर और एक बिलिंग मशीन है।"',
  },
  {
    code: 'mr',
    label: 'मराठी',
    sampleTranscript:
      '"माझं किराणा दुकान आहे. दुकानात सुमारे ₹2.8 लाखांचा माल, एक मदतनीस, दोन फ्रीझर आणि एक बिलिंग मशीन आहे."',
  },
  {
    code: 'en',
    label: 'English',
    sampleTranscript:
      '"I run a kirana store. I have around ₹2.8 lakh worth of stock, one helper, two freezers and a billing machine."',
  },
];

export const INITIAL_MERCHANT_PROFILE = {
  ownerName: 'Ramesh',
  initials: 'RG',
  businessName: 'Ramesh General Stores',
  category: 'Kirana Store',
  location: 'Goa, India',
  estimatedStock: 280000,
  employees: 1,
  equipment: '2 Freezers, 1 Billing Machine',
  monthlySales: 350000,
  todaysCollections: 14250,
  todaysPaymentsCount: 18,
  language: 'en',
  voiceTranscript:
    '"I run a kirana store. I have around ₹2.8 lakh worth of stock, one helper, two freezers and a billing machine."',
  profileConfirmed: true,
};

export const INITIAL_COVERAGE_MODULES = [
  {
    id: 'stock',
    name: 'Stock',
    subtitle: 'Goods & grocery inventory',
    description: 'Protection for eligible business stock.',
    illustrativeCover: 250000,
    illustrativeStockLimit: 210000,
    annualPremium: 1850,
    recommended: true,
    selected: true,
    icon: 'inventory',
  },
  {
    id: 'shop',
    name: 'Shop',
    subtitle: 'Shelves, fixtures & fittings',
    description: 'Protection for eligible shop fittings, fixtures and contents.',
    illustrativeCover: 300000,
    annualPremium: 1200,
    recommended: true,
    selected: true,
    icon: 'shop',
  },
  {
    id: 'devices',
    name: 'Devices',
    subtitle: 'Freezers & billing POS',
    description: 'Protection for eligible business equipment and devices.',
    illustrativeCover: 75000,
    annualPremium: 950,
    recommended: true,
    selected: true,
    icon: 'devices',
  },
  {
    id: 'staff',
    name: 'Staff',
    subtitle: 'Helper & staff cover',
    description: 'Explore eligible protection for employees.',
    illustrativeCover: 0,
    annualPremium: 600,
    recommended: false,
    selected: false,
    icon: 'staff',
  },
  {
    id: 'liability',
    name: 'Liability',
    subtitle: 'Third-party liability risks',
    description: 'Explore protection for eligible third-party liability risks.',
    illustrativeCover: 0,
    annualPremium: 500,
    recommended: false,
    selected: false,
    icon: 'liability',
  },
  {
    id: 'interruption',
    name: 'Business Interruption',
    subtitle: 'Interruption-related losses',
    description: 'Explore optional protection against eligible interruption-related losses.',
    illustrativeCover: 0,
    annualPremium: 750,
    recommended: false,
    selected: false,
    icon: 'interruption',
  },
];

// Earlier ledger bills sum to ₹2,16,500 across 8 bills; combined with the 4 recent bills (₹63,500) = ₹2,80,000 across 12 bills
export const BASELINE_OLDER_BILLS_COUNT = 8;
export const BASELINE_OLDER_BILLS_VALUE = 216500;

export const INITIAL_PURCHASE_BILLS = [
  {
    id: 'bill-003',
    billNumber: 'Bill #003',
    supplier: 'ABC Wholesale',
    billDate: '12 Dec 2026',
    itemName: 'Rice bags',
    unitLabel: '20 bags',
    quantity: 20,
    unitPrice: 1200,
    total: 24000,
    status: 'Confirmed',
    imageUrl: EVIDENCE_IMAGES.billAbcWholesale,
  },
  {
    id: 'bill-002',
    billNumber: 'Bill #002',
    supplier: 'Goa Traders',
    billDate: '09 Dec 2026',
    itemName: 'Cooking oil',
    unitLabel: '12 tins',
    quantity: 12,
    unitPrice: 1500,
    total: 18000,
    status: 'Confirmed',
    imageUrl: EVIDENCE_IMAGES.billAbcWholesale,
  },
  {
    id: 'bill-001',
    billNumber: 'Bill #001',
    supplier: 'Konkan Agro',
    billDate: '05 Dec 2026',
    itemName: 'Wheat flour',
    unitLabel: '15 sacks',
    quantity: 15,
    unitPrice: 800,
    total: 12000,
    status: 'Confirmed',
    imageUrl: EVIDENCE_IMAGES.billAbcWholesale,
  },
  {
    id: 'bill-000',
    billNumber: 'Bill #000',
    supplier: 'Sahyadri Dist.',
    billDate: '01 Dec 2026',
    itemName: 'Biscuits and snacks',
    unitLabel: '18 cartons',
    quantity: 18,
    unitPrice: 528,
    total: 9500,
    status: 'Confirmed',
    imageUrl: EVIDENCE_IMAGES.billAbcWholesale,
  },
];

export const INCIDENT_TYPES = [
  { id: 'Water Damage', label: 'Water damage', icon: 'water' },
  { id: 'Fire', label: 'Fire', icon: 'fire' },
  { id: 'Theft', label: 'Theft', icon: 'theft' },
  { id: 'Equipment Damage', label: 'Equipment damage', icon: 'equipment' },
  { id: 'Other', label: 'Other', icon: 'other' },
];

export const INITIAL_CLAIMS = [
  {
    id: 'CLM-1001',
    merchantName: 'Ramesh General Stores',
    businessCategory: 'Kirana Store',
    location: 'Goa, India',
    stockValue: 280000,
    employeesLabel: '1 helper',
    equipment: '2 Freezers, 1 Billing Machine',
    selectedModules: ['Stock', 'Shop', 'Devices'],
    incidentType: 'Water Damage',
    submittedDate: '18 Dec 2026',
    evidenceStatus: 'Evidence available',
    status: 'Under Review',
    originalDescription:
      'Heavy rain entered the shop and damaged some rice bags and other stock.',
    aiSummary:
      'Water entered Ramesh General Stores during heavy rainfall. The merchant reports damage to rice bags and other stock.',
    merchantConfirmedAccuracy: true,
    requestedInfoPrompt:
      'Please upload the purchase bill for the remaining rice bags, if available.',
    activeRequestMessage: '',
    reviewerNotes: [],
    outcomeRecord: null,
    evidenceFiles: [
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
      {
        id: 'bill003',
        label: 'Bill #003',
        title: 'Bill #003 — ABC Wholesale',
        meta: 'Original purchase bill · 12 Dec 2026',
        tag: 'Original bill',
        type: 'bill',
        src: EVIDENCE_IMAGES.billAbcWholesale,
        extractedSummary: 'ABC Wholesale · 12 Dec 2026 · Rice bags (20 × ₹1,200) = ₹24,000',
      },
    ],
    aiAnalysis: {
      photoObserved: {
        text: 'Water exposure and damaged packaging are visible in Photo 2.',
        merchantText:
          'Visible water exposure and damaged packaging appear in the uploaded photographs.',
        sourceLabel: 'Photo 2',
        jumpId: 'photo2',
      },
      merchantReported: {
        text: 'Merchant reports damage to six rice bags.',
        merchantText: 'The merchant reports that approximately six rice bags were damaged.',
        sourceLabel: 'Merchant voice statement',
      },
      documentSupported: {
        text: 'Available purchase records include a rice purchase under Bill #003.',
        merchantText:
          'Purchase records for rice bags were found in the available bill history.',
        sourceLabel: 'Bill #003',
        jumpId: 'bill003',
      },
      unverified: {
        text: 'No matching purchase document was found for six reported rice bags in currently available records.',
        hint: 'Additional evidence may help complete the file.',
      },
      suggestedFollowUp:
        'Request the purchase bill for the remaining rice bags, if available.',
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
        id: 'upd-1',
        actor: 'Ramesh (Merchant)',
        date: '18 Dec 2026',
        message: 'Submitted claim CLM-1001 with 2 photos and Bill #003.',
      },
    ],
  },
  {
    id: 'CLM-1000',
    merchantName: 'Patel Dairy & Provisions',
    businessCategory: 'Grocery Shop',
    location: 'Pune, India',
    stockValue: 195000,
    employeesLabel: '2 helpers',
    equipment: '3 Deep Freezers, 1 POS Terminal',
    selectedModules: ['Stock', 'Devices'],
    incidentType: 'Equipment Damage',
    submittedDate: '17 Dec 2026',
    evidenceStatus: 'Missing invoice',
    status: 'Needs information',
    originalDescription:
      'Power surge damaged the main dairy display freezer compressor overnight.',
    aiSummary:
      'Electrical fluctuation reported at Patel Dairy & Provisions affecting a commercial dairy freezer.',
    merchantConfirmedAccuracy: true,
    requestedInfoPrompt:
      'Please upload the original equipment purchase invoice or technician repair estimate.',
    activeRequestMessage:
      'Please upload the original equipment purchase invoice or technician repair estimate.',
    reviewerNotes: [
      {
        id: 'note-1000',
        actor: 'Ananya Sharma (Reviewer)',
        date: '17 Dec 2026',
        text: 'Awaiting freezer serial invoice from merchant.',
      },
    ],
    outcomeRecord: null,
    evidenceFiles: [
      {
        id: 'photo1',
        label: 'Photo 1',
        title: 'Photo 1 — Freezer unit inspection',
        meta: 'Original damage photo · 17 Dec 2026',
        tag: 'Original photo',
        type: 'photo',
        src: EVIDENCE_IMAGES.damageRiceBags1,
      },
    ],
    aiAnalysis: {
      photoObserved: {
        text: 'Commercial freezer unit visible in Photo 1 with disconnected power assembly.',
        merchantText: 'Equipment unit is visible in uploaded photo.',
        sourceLabel: 'Photo 1',
        jumpId: 'photo1',
      },
      merchantReported: {
        text: 'Merchant reports compressor failure following a voltage spike.',
        merchantText: 'Merchant reported power surge compressor damage.',
        sourceLabel: 'Merchant text description',
      },
      documentSupported: {
        text: 'Stock policy active; Devices module enabled on merchant account.',
        merchantText: 'Devices module is included in active protection preferences.',
        sourceLabel: 'Policy profile',
      },
      unverified: {
        text: 'No freezer purchase invoice or technician inspection bill attached yet.',
        hint: 'Technician estimate or purchase invoice needed.',
      },
      suggestedFollowUp:
        'Request the original equipment invoice or authorized repair estimate.',
    },
    timeline: [
      { key: 'submitted', label: 'Claim submitted', date: '17 Dec 2026', state: 'completed' },
      { key: 'organized', label: 'Evidence organized', date: '17 Dec 2026', state: 'completed' },
      { key: 'sent_for_review', label: 'Sent for review', date: '17 Dec 2026', state: 'completed' },
      { key: 'info_requested', label: 'Additional information requested', date: '17 Dec 2026', state: 'current' },
      { key: 'info_submitted', label: 'Information submitted', date: 'Pending', state: 'pending' },
      { key: 'outcome_recorded', label: 'Review outcome recorded', date: 'Pending', state: 'pending' },
    ],
    updatesHistory: [
      {
        id: 'upd-1000-2',
        actor: 'Reviewer Desk',
        date: '17 Dec 2026',
        message: 'Requested equipment purchase invoice or technician estimate.',
      },
      {
        id: 'upd-1000-1',
        actor: 'Patel Dairy (Merchant)',
        date: '17 Dec 2026',
        message: 'Submitted claim CLM-1000 for freezer compressor damage.',
      },
    ],
  },
  {
    id: 'CLM-0999',
    merchantName: 'Shree Ganesh Kirana',
    businessCategory: 'Kirana Store',
    location: 'Nashik, India',
    stockValue: 320000,
    employeesLabel: '2 helpers',
    equipment: '1 Freezer, 1 Billing Machine',
    selectedModules: ['Stock', 'Shop'],
    incidentType: 'Theft',
    submittedDate: '16 Dec 2026',
    evidenceStatus: 'Evidence available',
    status: 'New',
    originalDescription:
      'Shutter lock was forced open overnight; packed oil tins and cash drawer items missing.',
    aiSummary:
      'Forced entry reported at Shree Ganesh Kirana with missing packaged oil inventory.',
    merchantConfirmedAccuracy: true,
    requestedInfoPrompt: 'Confirm police complaint acknowledgement copy if filed.',
    activeRequestMessage: '',
    reviewerNotes: [],
    outcomeRecord: null,
    evidenceFiles: [
      {
        id: 'photo1',
        label: 'Photo 1',
        title: 'Photo 1 — Damaged shutter lock',
        meta: 'Original damage photo · 16 Dec 2026',
        tag: 'Original photo',
        type: 'photo',
        src: EVIDENCE_IMAGES.damageRiceBags1,
      },
      {
        id: 'bill002',
        label: 'Bill #118',
        title: 'Bill #118 — Wholesale oil stock',
        meta: 'Original purchase bill · 10 Dec 2026',
        tag: 'Original bill',
        type: 'bill',
        src: EVIDENCE_IMAGES.billAbcWholesale,
        extractedSummary: 'Nashik Agro · 10 Dec 2026 · Oil tins (16 × ₹1,450) = ₹23,200',
      },
    ],
    aiAnalysis: {
      photoObserved: {
        text: 'Tampered storefront latch area visible in uploaded Photo 1.',
        merchantText: 'Forced shutter latch visible in Photo 1.',
        sourceLabel: 'Photo 1',
        jumpId: 'photo1',
      },
      merchantReported: {
        text: 'Merchant reports missing packaged oil cartons from front rack.',
        merchantText: 'Merchant reported missing packaged oil cartons.',
        sourceLabel: 'Merchant statement',
      },
      documentSupported: {
        text: 'Purchase invoice Bill #118 confirms recent edible oil inventory.',
        merchantText: 'Bill #118 confirms recent wholesale oil purchase.',
        sourceLabel: 'Bill #118',
        jumpId: 'bill002',
      },
      unverified: {
        text: 'Local police station diary / acknowledgement copy not yet attached.',
        hint: 'Copy of incident report recommended for theft review.',
      },
      suggestedFollowUp: 'Request local incident report acknowledgement if available.',
    },
    timeline: [
      { key: 'submitted', label: 'Claim submitted', date: '16 Dec 2026', state: 'completed' },
      { key: 'organized', label: 'Evidence organized', date: '16 Dec 2026', state: 'completed' },
      { key: 'sent_for_review', label: 'Sent for review', date: 'Pending', state: 'pending' },
      { key: 'info_requested', label: 'Additional information requested', date: 'Pending', state: 'pending' },
      { key: 'info_submitted', label: 'Information submitted', date: 'Pending', state: 'pending' },
      { key: 'outcome_recorded', label: 'Review outcome recorded', date: 'Pending', state: 'pending' },
    ],
    updatesHistory: [
      {
        id: 'upd-0999-1',
        actor: 'Shree Ganesh Kirana',
        date: '16 Dec 2026',
        message: 'Submitted new claim CLM-0999 with shutter photo and Bill #118.',
      },
    ],
  },
  {
    id: 'CLM-0998',
    merchantName: 'Nirmala Super Market',
    businessCategory: 'General Store',
    location: 'Margao, Goa',
    stockValue: 450000,
    employeesLabel: '3 staff',
    equipment: '2 Freezers, 2 Billing POS',
    selectedModules: ['Stock', 'Shop', 'Devices'],
    incidentType: 'Fire',
    submittedDate: '14 Dec 2026',
    evidenceStatus: 'Evidence available',
    status: 'Under Review',
    originalDescription:
      'Short circuit near storage shelf caused smoke and heat damage to dry goods.',
    aiSummary:
      'Minor electrical short-circuit fire near dry-goods shelving at Nirmala Super Market.',
    merchantConfirmedAccuracy: true,
    requestedInfoPrompt: 'Verify fire extinguisher service or electrician report.',
    activeRequestMessage: '',
    reviewerNotes: [],
    outcomeRecord: null,
    evidenceFiles: [
      {
        id: 'photo1',
        label: 'Photo 1',
        title: 'Photo 1 — Shelf smoke damage',
        meta: 'Original damage photo · 14 Dec 2026',
        tag: 'Original photo',
        type: 'photo',
        src: EVIDENCE_IMAGES.damageRiceBags2,
      },
      {
        id: 'bill001',
        label: 'Bill #089',
        title: 'Bill #089 — Dry groceries stock',
        meta: 'Original purchase bill · 08 Dec 2026',
        tag: 'Original bill',
        type: 'bill',
        src: EVIDENCE_IMAGES.billAbcWholesale,
        extractedSummary: 'Goa Wholesale · 08 Dec 2026 · Dry provisions = ₹31,400',
      },
    ],
    aiAnalysis: {
      photoObserved: {
        text: 'Charred packaging and soot marks visible on lower storage shelf.',
        merchantText: 'Heat and smoke marks visible on dry goods packaging.',
        sourceLabel: 'Photo 1',
        jumpId: 'photo1',
      },
      merchantReported: {
        text: 'Merchant reports electrical spark damaged dry grocery shelves.',
        merchantText: 'Merchant reported electrical spark near storage shelf.',
        sourceLabel: 'Merchant statement',
      },
      documentSupported: {
        text: 'Bill #089 supports dry groceries stock value on shelves.',
        merchantText: 'Bill #089 confirms dry grocery purchase.',
        sourceLabel: 'Bill #089',
        jumpId: 'bill001',
      },
      unverified: {
        text: 'Electrician inspection note for wiring fault not yet uploaded.',
        hint: 'Optional electrician report may support review.',
      },
      suggestedFollowUp: 'Confirm if electrician inspection note is available.',
    },
    timeline: [
      { key: 'submitted', label: 'Claim submitted', date: '14 Dec 2026', state: 'completed' },
      { key: 'organized', label: 'Evidence organized', date: '14 Dec 2026', state: 'completed' },
      { key: 'sent_for_review', label: 'Sent for review', date: '14 Dec 2026', state: 'completed' },
      { key: 'info_requested', label: 'Additional information requested', date: 'Pending', state: 'pending' },
      { key: 'info_submitted', label: 'Information submitted', date: 'Pending', state: 'pending' },
      { key: 'outcome_recorded', label: 'Review outcome recorded', date: 'Pending', state: 'pending' },
    ],
    updatesHistory: [
      {
        id: 'upd-0998-1',
        actor: 'Nirmala Super Market',
        date: '14 Dec 2026',
        message: 'Submitted claim CLM-0998 with damage photo and Bill #089.',
      },
    ],
  },
];
