export function formatDisplayDate(value, fallback = 'Pending') {
  if (!value) return fallback;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function toIsoDateString(value) {
  if (!value || typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;

  const parsed = new Date(`${trimmed} UTC`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

export function toBillFormData(billInput) {
  const formData = new FormData();
  if (billInput.file instanceof File) {
    formData.append('file', billInput.file);
  }

  const demoRef = `DEMO-BILL-${Date.now().toString().slice(-6)}`;
  const billNumber = (billInput.billNumber || '').trim() || demoRef;

  formData.append('billNumber', billNumber);
  formData.append('supplier', (billInput.supplier || '').trim());
  formData.append('itemName', (billInput.itemName || '').trim());
  formData.append('quantity', String(Number(billInput.quantity) || 1));
  formData.append(
    'unitPriceRupees',
    String(Math.max(0, Math.round(Number(billInput.unitPrice) || 0))),
  );
  formData.append(
    'totalRupees',
    String(Math.max(0, Math.round(Number(billInput.total) || 0))),
  );

  const unitLabel = (billInput.unitLabel || '').trim() || `${Number(billInput.quantity) || 1} units`;
  formData.append('unitLabel', unitLabel);

  const purchaseDateIso = toIsoDateString(billInput.billDate || billInput.purchaseDate);
  if (purchaseDateIso) {
    formData.append('purchaseDate', purchaseDateIso);
  }

  return formData;
}

export function mapMerchantProfileFromApi(profile) {
  if (!profile) return null;
  return {
    id: profile.id,
    ownerName: profile.ownerName,
    initials: profile.initials || 'RG',
    businessName: profile.businessName,
    category: profile.category,
    location: profile.location,
    estimatedStock: Number(profile.estimatedStock) || 0,
    employees: Number(profile.employees) || 0,
    equipment: profile.equipment || '',
    monthlySales: Number(profile.monthlySales) || 0,
    todaysCollections: Number(profile.todaysCollections) || 0,
    todaysPaymentsCount: Number(profile.todaysPaymentsCount) || 0,
    language: profile.language || 'en',
    voiceTranscript: profile.voiceTranscript || '',
    profileConfirmed: Boolean(profile.profileConfirmed),
  };
}

export function toMerchantProfileUpdatePayload(profile) {
  return {
    businessName: profile.businessName,
    category: profile.category,
    location: profile.location,
    estimatedStock: Math.max(0, Math.round(Number(profile.estimatedStock) || 0)),
    employees: Math.max(0, Math.round(Number(profile.employees) || 0)),
    equipment: profile.equipment || '',
    monthlySales: Math.max(0, Math.round(Number(profile.monthlySales) || 0)),
    language: profile.language || 'en',
    voiceTranscript: profile.voiceTranscript ?? '',
    profileConfirmed: Boolean(profile.profileConfirmed),
  };
}

export function mapCoverageModuleFromApi(mod) {
  return {
    id: mod.id,
    name: mod.name,
    subtitle: mod.subtitle,
    description: mod.description,
    illustrativeCover: Number(mod.illustrativeCoverRupees) || 0,
    illustrativeStockLimit: mod.illustrativeStockLimitRupees ?? undefined,
    annualPremium: Number(mod.illustrativeAnnualPremiumRupees) || 0,
    recommended: Boolean(mod.recommended),
    icon: mod.icon,
    isIllustrative: Boolean(mod.isIllustrative),
    selected: Boolean(mod.selected),
  };
}

export function mapCoverageFromApi(coverageData) {
  const modules = Array.isArray(coverageData?.modules)
    ? coverageData.modules.map(mapCoverageModuleFromApi)
    : [];
  return {
    modules,
    selectedCount: Number(coverageData?.selectedModuleCount) || 0,
    totalAnnualPremium: Number(coverageData?.illustrativeAnnualPremiumRupees) || 0,
  };
}

export function mapBillFromApi(bill) {
  return {
    id: bill.id,
    billNumber: bill.billNumber,
    supplier: bill.supplier,
    billDate: formatDisplayDate(bill.purchaseDate, 'Recent'),
    purchaseDate: bill.purchaseDate,
    itemName: bill.itemName,
    unitLabel: bill.unitLabel || `${bill.quantity} units`,
    quantity: Number(bill.quantity) || 1,
    unitPrice: Number(bill.unitPriceRupees) || 0,
    total: Number(bill.totalRupees) || 0,
    status: bill.status || 'Confirmed',
    imageUrl: bill.fileUrl || bill.originalFilePath || null,
    fileUrl: bill.fileUrl || null,
    originalFilePath: bill.originalFilePath || null,
    originalFileName: bill.originalFileName || null,
    originalMimeType: bill.originalMimeType || null,
    originalFileSizeBytes: bill.originalFileSizeBytes ?? null,
  };
}

export function mapInventorySummaryFromApi(summary, bills = []) {
  const recordedStockValue = Number(summary?.totalRecordedStockValueRupees) || 0;
  const illustrativeStockCover = Number(summary?.illustrativeStockCoverageLimitRupees) || 0;
  const potentialGap = Number(summary?.potentialCoverageGapRupees) || 0;
  const billsCount = Number(summary?.totalBillCount) || 0;
  const maxBar = Math.max(recordedStockValue, illustrativeStockCover, 1);

  return {
    recordedStockValue,
    billsCount,
    latestPurchaseDate: bills[0]?.billDate || 'No bills yet',
    illustrativeStockCover,
    potentialGap,
    recordedPercent: Math.round((recordedStockValue / maxBar) * 100),
    coverPercent: Math.round((illustrativeStockCover / maxBar) * 100),
    openingInventoryBalance: summary?.openingInventoryBalance || null,
    recentPurchaseBills: summary?.recentPurchaseBills || null,
  };
}

function mapEvidenceTypeFromApi(type) {
  if (type === 'PHOTO') return 'photo';
  if (type === 'PURCHASE_BILL') return 'bill';
  return 'document';
}

export function mapEvidenceFromApi(ev) {
  return {
    id: ev.id,
    externalId: ev.externalId || null,
    label: ev.label || ev.title,
    title: ev.title,
    meta: ev.meta || '',
    description: ev.description || '',
    tag: ev.tag || '',
    type: mapEvidenceTypeFromApi(ev.type),
    apiType: ev.type,
    src: ev.fileUrl || ev.originalFilePath,
    fileUrl: ev.fileUrl || null,
    originalFilePath: ev.originalFilePath,
    originalFileName: ev.originalFileName || null,
    originalMimeType: ev.originalMimeType || null,
    originalFileSizeBytes: ev.originalFileSizeBytes ?? null,
    extractedSummary: ev.extractedSummary || null,
    purchaseBillId: ev.purchaseBillId || null,
  };
}

function mapAnalysisFromApi(claim) {
  const latest = Array.isArray(claim.analyses) ? claim.analyses[0] : null;
  if (!latest) return null;

  const refJumpByCategory = new Map();
  for (const ref of latest.evidenceRefs || []) {
    if (!refJumpByCategory.has(ref.category) && ref.claimEvidenceId) {
      refJumpByCategory.set(ref.category, ref.claimEvidenceId);
    }
  }

  return {
    isSimulated: !latest.modelName,
    modelName: latest.modelName || null,
    photoObserved: {
      text: latest.photoObservedText || '',
      merchantText: latest.photoObservedMerchantText || '',
      sourceLabel: latest.photoObservedSourceLabel || '',
      jumpId: refJumpByCategory.get('PHOTO_OBSERVED'),
    },
    merchantReported: {
      text: latest.merchantReportedText || '',
      merchantText: latest.merchantReportedMerchantText || '',
      sourceLabel: latest.merchantReportedSourceLabel || '',
      jumpId: refJumpByCategory.get('MERCHANT_REPORTED'),
    },
    documentSupported: {
      text: latest.documentSupportedText || '',
      merchantText: latest.documentSupportedMerchantText || '',
      sourceLabel: latest.documentSupportedSourceLabel || '',
      jumpId: refJumpByCategory.get('DOCUMENT_SUPPORTED'),
    },
    unverified: {
      text: latest.unverifiedText || '',
      sourceLabel: latest.unverifiedSourceLabel || '',
      hint: latest.unverifiedHint || '',
      jumpId: refJumpByCategory.get('UNVERIFIED'),
    },
    suggestedFollowUp: latest.suggestedFollowUp || '',
  };
}

export function toClaimEvidenceFormData({
  file,
  type = 'PHOTO',
  title,
  label,
  meta,
  tag,
  extractedSummary,
  purchaseBillId,
}) {
  const formData = new FormData();
  if (file instanceof File) {
    formData.append('file', file);
  }
  formData.append('type', type);
  formData.append('title', (title || file?.name || 'Evidence file').trim());
  if (label) formData.append('label', label.trim());
  if (meta) formData.append('meta', meta.trim());
  if (tag) formData.append('tag', tag.trim());
  if (extractedSummary) formData.append('extractedSummary', extractedSummary.trim());
  if (purchaseBillId) formData.append('purchaseBillId', purchaseBillId);
  return formData;
}

export function mapReviewerQueueItemFromApi(claim) {
  if (!claim) return null;
  return {
    id: claim.id,
    claimNumber: claim.claimNumber || claim.id,
    merchantName: claim.merchantNameSnapshot || '',
    businessCategory: claim.businessCategorySnapshot || '',
    location: claim.locationSnapshot || '',
    incidentType: claim.incidentType,
    submittedDate: formatDisplayDate(claim.submittedAt || claim.createdAt, 'Draft'),
    submittedAt: claim.submittedAt,
    status: claim.status,
    evidenceStatus: claim.evidenceStatus || 'No evidence',
    aiSummary: claim.aiSummary || '',
    merchantConfirmedAccuracy: Boolean(claim.merchantConfirmedAccuracy),
    activeRequestMessage: claim.activeRequestMessage || '',
    evidenceCount: claim._count?.evidence ?? 0,
  };
}

export function mapClaimFromApi(claim) {
  if (!claim) return null;
  let selectedModules = [];
  if (claim.selectedCoverageSnapshotJson) {
    try {
      const parsed = JSON.parse(claim.selectedCoverageSnapshotJson);
      if (Array.isArray(parsed)) selectedModules = parsed;
    } catch {
      selectedModules = [];
    }
  }

  return {
    id: claim.id,
    claimNumber: claim.claimNumber || claim.id,
    merchantName: claim.merchantNameSnapshot || claim.merchant?.businessName || '',
    businessCategory: claim.businessCategorySnapshot || claim.merchant?.category || '',
    location: claim.locationSnapshot || claim.merchant?.location || '',
    stockValue: Number(claim.stockValueRupees) || 0,
    employeesLabel: claim.employeesLabel || '',
    equipment: claim.equipmentSnapshot || '',
    selectedModules,
    incidentType: claim.incidentType,
    submittedDate: formatDisplayDate(claim.submittedAt || claim.createdAt, 'Draft'),
    submittedAt: claim.submittedAt,
    evidenceStatus: claim.evidenceStatus || 'No evidence',
    status: claim.status,
    originalDescription: claim.originalDescription || '',
    aiSummary: claim.aiSummary || '',
    merchantConfirmedAccuracy: Boolean(claim.merchantConfirmedAccuracy),
    requestedInfoPrompt: claim.requestedInfoPrompt || '',
    activeRequestMessage: claim.activeRequestMessage || '',
    evidenceFiles: Array.isArray(claim.evidence)
      ? claim.evidence.map(mapEvidenceFromApi)
      : [],
    aiAnalysis: mapAnalysisFromApi(claim),
    timeline: Array.isArray(claim.timeline)
      ? claim.timeline.map((step) => ({
          key: step.key,
          label: step.label,
          date: step.displayDate || formatDisplayDate(step.occurredAt, 'Pending'),
          state: step.state,
        }))
      : [],
    reviewerNotes: Array.isArray(claim.reviewerNotes)
      ? claim.reviewerNotes.map((n) => ({
          id: n.id,
          actor: n.actor,
          date: n.displayDate || formatDisplayDate(n.createdAt),
          text: n.note,
        }))
      : [],
    updatesHistory: Array.isArray(claim.updates)
      ? claim.updates.map((u) => ({
          id: u.id,
          actor: u.actor,
          date: u.displayDate || formatDisplayDate(u.createdAt),
          message: u.message,
        }))
      : [],
    outcomeRecord: claim.reviewOutcome
      ? {
          date: formatDisplayDate(claim.reviewOutcome.recordedAt),
          summary: claim.reviewOutcome.summary,
          reviewer: claim.reviewOutcome.reviewerName,
          outcomeType: claim.reviewOutcome.outcomeType,
        }
      : null,
  };
}
