import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiClient } from '../services/apiClient.js';
import {
  formatDisplayDate,
  mapBillFromApi,
  mapClaimFromApi,
  mapCoverageFromApi,
  mapInventorySummaryFromApi,
  mapMerchantProfileFromApi,
  mapReviewerQueueItemFromApi,
  toBillFormData,
  toClaimEvidenceFormData,
  toMerchantProfileUpdatePayload,
} from '../services/apiMappers.js';
import {
  buildRiskAssessment,
  calculateCoverageTotals,
} from '../services/bizKavachService.js';

const BizKavachContext = createContext(null);

const EMPTY_MERCHANT_PROFILE = {
  id: '',
  ownerName: '',
  initials: '',
  businessName: '',
  category: '',
  location: '',
  estimatedStock: 0,
  employees: 0,
  equipment: '',
  monthlySales: 0,
  todaysCollections: 0,
  todaysPaymentsCount: 0,
  language: 'en',
  voiceTranscript: '',
  profileConfirmed: false,
};

const INITIAL_UI_STATE = {
  merchantProfile: EMPTY_MERCHANT_PROFILE,
  coverageModules: [],
  coverageSaved: true,
  bills: [],
  inventorySummary: null,
  claims: [],
  reviewerQueue: {
    claims: [],
    queueCounts: {},
  },
  draftLossReport: {
    incidentType: 'Water Damage',
    language: 'en',
    description: '',
    photos: [],
    createdClaimId: null,
  },
};

export function BizKavachProvider({ children }) {
  const [state, setState] = useState(INITIAL_UI_STATE);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingCoverage, setIsSavingCoverage] = useState(false);
  const [isSavingBill, setIsSavingBill] = useState(false);
  const [isSubmittingClaim, setIsSubmittingClaim] = useState(false);
  const [isReviewerActing, setIsReviewerActing] = useState(false);

  const loadInitialData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [profileRes, coverageRes, billsRes, inventoryRes, claimsRes] =
        await Promise.all([
          apiClient.getMerchantProfile(),
          apiClient.getCoverage(),
          apiClient.getBills(),
          apiClient.getInventorySummary(),
          apiClient.getMerchantClaims(),
        ]);

      const merchantProfile = mapMerchantProfileFromApi(profileRes);
      const mappedCoverage = mapCoverageFromApi(coverageRes);
      const bills = Array.isArray(billsRes) ? billsRes.map(mapBillFromApi) : [];
      const claims = Array.isArray(claimsRes) ? claimsRes.map(mapClaimFromApi) : [];

      setState((prev) => ({
        ...prev,
        merchantProfile: merchantProfile || EMPTY_MERCHANT_PROFILE,
        coverageModules: mappedCoverage.modules,
        coverageSaved: true,
        bills,
        inventorySummary: inventoryRes,
        claims,
      }));
    } catch (err) {
      setError(err?.message || 'Failed to load data from BizKavach server.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const coverageSummary = useMemo(
    () => calculateCoverageTotals(state.coverageModules),
    [state.coverageModules]
  );

  const inventoryMetrics = useMemo(
    () => mapInventorySummaryFromApi(state.inventorySummary, state.bills),
    [state.inventorySummary, state.bills]
  );

  const riskAssessment = useMemo(
    () => buildRiskAssessment(state.merchantProfile),
    [state.merchantProfile]
  );

  const upsertClaimInState = useCallback((mappedClaim) => {
    if (!mappedClaim) return;
    setState((prev) => {
      const exists = prev.claims.some((c) => c.id === mappedClaim.id);
      return {
        ...prev,
        claims: exists
          ? prev.claims.map((c) => (c.id === mappedClaim.id ? mappedClaim : c))
          : [mappedClaim, ...prev.claims],
      };
    });
  }, []);

  // Temporary unsaved form input / transcript edits stay in React state until confirmed
  const updateMerchantProfile = (updates) => {
    setState((prev) => ({
      ...prev,
      merchantProfile: {
        ...prev.merchantProfile,
        ...updates,
      },
    }));
  };

  const confirmMerchantProfile = async (overrideUpdates = {}) => {
    setIsSavingProfile(true);
    try {
      const mergedProfile = {
        ...state.merchantProfile,
        ...overrideUpdates,
        profileConfirmed: true,
      };
      const updated = await apiClient.updateMerchantProfile(
        toMerchantProfileUpdatePayload(mergedProfile)
      );
      const mapped = mapMerchantProfileFromApi(updated);
      setState((prev) => ({
        ...prev,
        merchantProfile: mapped,
      }));
      return mapped;
    } finally {
      setIsSavingProfile(false);
    }
  };

  const toggleCoverageModule = (moduleId) => {
    setState((prev) => ({
      ...prev,
      coverageSaved: false,
      coverageModules: prev.coverageModules.map((mod) =>
        mod.id === moduleId ? { ...mod, selected: !mod.selected } : mod
      ),
    }));
  };

  const saveCoverageSelection = async () => {
    setIsSavingCoverage(true);
    try {
      const selectedIds = state.coverageModules
        .filter((mod) => mod.selected)
        .map((mod) => mod.id);

      const [updatedCoverage, updatedInventory] = await Promise.all([
        apiClient.updateCoverage(selectedIds),
        apiClient.getInventorySummary(),
      ]);
      const mappedCoverage = mapCoverageFromApi(updatedCoverage);

      setState((prev) => ({
        ...prev,
        coverageModules: mappedCoverage.modules,
        coverageSaved: true,
        inventorySummary: updatedInventory,
      }));
      return mappedCoverage;
    } finally {
      setIsSavingCoverage(false);
    }
  };

  const refreshInventory = useCallback(async () => {
    const [billsRes, inventoryRes] = await Promise.all([
      apiClient.getBills(),
      apiClient.getInventorySummary(),
    ]);
    const bills = Array.isArray(billsRes) ? billsRes.map(mapBillFromApi) : [];
    setState((prev) => ({
      ...prev,
      bills,
      inventorySummary: inventoryRes,
    }));
    return { bills, inventorySummary: inventoryRes };
  }, []);

  const addPurchaseBill = async (billInput) => {
    setIsSavingBill(true);
    try {
      const formData = toBillFormData(billInput);
      const saved = await apiClient.createBill(formData);
      const mapped = mapBillFromApi(saved);
      await refreshInventory();
      return mapped;
    } finally {
      setIsSavingBill(false);
    }
  };

  const updateDraftLossReport = (updates) => {
    setState((prev) => ({
      ...prev,
      draftLossReport: {
        ...prev.draftLossReport,
        ...updates,
      },
    }));
  };

  const resetDraftLossReport = () => {
    setState((prev) => ({
      ...prev,
      draftLossReport: {
        incidentType: 'Water Damage',
        language: prev.merchantProfile.language || 'en',
        description: '',
        photos: [],
        createdClaimId: null,
      },
    }));
  };

  const createClaimDraft = async ({ incidentType, originalDescription }) => {
    const created = await apiClient.createClaim({
      incidentType,
      originalDescription,
    });
    const mapped = mapClaimFromApi(created);
    upsertClaimInState(mapped);
    return mapped;
  };

  const uploadClaimEvidenceFile = async (claimId, evidenceInput) => {
    const formData = toClaimEvidenceFormData(evidenceInput);
    const saved = await apiClient.addClaimEvidence(claimId, formData);
    return saved;
  };

  const fetchClaimById = useCallback(async (claimId) => {
    const claim = await apiClient.getMerchantClaim(claimId);
    const mapped = mapClaimFromApi(claim);
    upsertClaimInState(mapped);
    return mapped;
  }, [upsertClaimInState]);

  const fetchClaimStatus = useCallback(async (claimId) => {
    const [statusData, fullClaim] = await Promise.all([
      apiClient.getClaimStatus(claimId),
      apiClient.getMerchantClaim(claimId),
    ]);
    const mapped = mapClaimFromApi(fullClaim);
    const merged = {
      ...mapped,
      status: statusData.status || mapped.status,
      activeRequestMessage:
        statusData.outstandingInformationRequest ?? mapped.activeRequestMessage,
      timeline: Array.isArray(statusData.timeline)
        ? statusData.timeline.map((step) => ({
            key: step.key,
            label: step.label,
            date: step.displayDate || formatDisplayDate(step.occurredAt, 'Pending'),
            state: step.state,
          }))
        : mapped.timeline,
    };
    upsertClaimInState(merged);
    return merged;
  }, [upsertClaimInState]);

  const updateClaimSummary = (claimId, aiSummary) => {
    setState((prev) => ({
      ...prev,
      claims: prev.claims.map((c) =>
        c.id === claimId ? { ...c, aiSummary } : c
      ),
    }));
  };

  const saveClaimDraft = async (claimId, updates) => {
    const updated = await apiClient.updateClaimDraft(claimId, updates);
    const mapped = mapClaimFromApi(updated);
    upsertClaimInState(mapped);
    return mapped;
  };

  const submitClaim = async (claimId, { aiSummary } = {}) => {
    if (isSubmittingClaim) return null;
    setIsSubmittingClaim(true);
    try {
      const existing = state.claims.find((c) => c.id === claimId);
      if (
        existing &&
        existing.status === 'New' &&
        !existing.merchantConfirmedAccuracy &&
        aiSummary !== undefined &&
        aiSummary.trim()
      ) {
        await apiClient.updateClaimDraft(claimId, { aiSummary: aiSummary.trim() });
      }
      if (!existing?.merchantConfirmedAccuracy) {
        await apiClient.confirmClaim(claimId);
      }
      await apiClient.submitClaim(claimId);
      const refreshed = await fetchClaimById(claimId);
      return refreshed;
    } finally {
      setIsSubmittingClaim(false);
    }
  };

  const submitRequestedDocument = async (claimId, docInfo) => {
    const formData = toClaimEvidenceFormData({
      file: docInfo?.file,
      type: docInfo?.type || 'ADDITIONAL_DOCUMENT',
      label: docInfo?.label || 'Supporting doc',
      title: docInfo?.title || docInfo?.file?.name || 'Requested document',
      tag: 'Requested document',
      extractedSummary: docInfo?.summary,
    });
    await apiClient.submitClaimDocument(claimId, formData);
    return fetchClaimStatus(claimId);
  };

  const fetchReviewerQueue = useCallback(async (statusFilter) => {
    const statusParam =
      statusFilter && statusFilter !== 'all' && statusFilter !== 'overview'
        ? statusFilter
        : undefined;
    const data = await apiClient.getReviewerClaims(statusParam);
    const mapped = {
      claims: Array.isArray(data?.claims)
        ? data.claims.map(mapReviewerQueueItemFromApi)
        : [],
      queueCounts: data?.queueCounts || {},
    };
    setState((prev) => ({
      ...prev,
      reviewerQueue: mapped,
    }));
    return mapped;
  }, []);

  const fetchReviewerClaimById = useCallback(async (claimId) => {
    const claim = await apiClient.getReviewerClaim(claimId);
    const mapped = mapClaimFromApi(claim);
    upsertClaimInState(mapped);
    return mapped;
  }, [upsertClaimInState]);

  const markClaimUnderReview = async (claimId, reviewerName = 'Ananya Sharma') => {
    setIsReviewerActing(true);
    try {
      await apiClient.markClaimUnderReview(claimId, { reviewerName });
      const [detail] = await Promise.all([
        fetchReviewerClaimById(claimId),
        fetchReviewerQueue(),
      ]);
      return detail;
    } finally {
      setIsReviewerActing(false);
    }
  };

  const addReviewerNote = async (claimId, noteText, reviewerName = 'Ananya Sharma') => {
    const trimmed = (noteText || '').trim();
    if (!trimmed) return null;
    setIsReviewerActing(true);
    try {
      await apiClient.addReviewerNote(claimId, {
        reviewerName,
        note: trimmed,
      });
      const [detail] = await Promise.all([
        fetchReviewerClaimById(claimId),
        fetchReviewerQueue(),
      ]);
      return detail;
    } finally {
      setIsReviewerActing(false);
    }
  };

  const sendReviewerInfoRequest = async (
    claimId,
    message,
    reviewerName = 'Ananya Sharma'
  ) => {
    const requestText = (message || '').trim();
    if (!requestText) return null;
    setIsReviewerActing(true);
    try {
      await apiClient.requestClaimInfo(claimId, {
        reviewerName,
        message: requestText,
      });
      const [detail] = await Promise.all([
        fetchReviewerClaimById(claimId),
        fetchReviewerQueue(),
      ]);
      return detail;
    } finally {
      setIsReviewerActing(false);
    }
  };

  const recordReviewOutcome = async (
    claimId,
    outcomeSummary,
    outcomeType = 'FORWARDED_TO_INSURER',
    reviewerName = 'Ananya Sharma'
  ) => {
    const note =
      (outcomeSummary || '').trim() ||
      'Evidence reviewed and packaged for licensed insurer decision.';
    setIsReviewerActing(true);
    try {
      await apiClient.recordReviewerOutcome(claimId, {
        reviewerName,
        outcomeType,
        summary: note,
      });
      const [detail] = await Promise.all([
        fetchReviewerClaimById(claimId),
        fetchReviewerQueue(),
      ]);
      return detail;
    } finally {
      setIsReviewerActing(false);
    }
  };

  const getClaimById = (claimId) => {
    return state.claims.find((c) => c.id === claimId) || null;
  };

  const resetDemo = () => {
    loadInitialData();
  };

  const value = {
    state,
    isLoading,
    error,
    retryLoad: loadInitialData,
    isSavingProfile,
    isSavingCoverage,
    isSavingBill,
    isSubmittingClaim,
    isReviewerActing,
    coverageSummary,
    inventoryMetrics,
    riskAssessment,
    updateMerchantProfile,
    confirmMerchantProfile,
    toggleCoverageModule,
    saveCoverageSelection,
    refreshInventory,
    addPurchaseBill,
    updateDraftLossReport,
    resetDraftLossReport,
    createClaimDraft,
    uploadClaimEvidenceFile,
    fetchClaimById,
    fetchClaimStatus,
    updateClaimSummary,
    saveClaimDraft,
    submitClaim,
    submitRequestedDocument,
    fetchReviewerQueue,
    fetchReviewerClaimById,
    markClaimUnderReview,
    addReviewerNote,
    sendReviewerInfoRequest,
    recordReviewOutcome,
    getClaimById,
    resetDemo,
  };

  return (
    <BizKavachContext.Provider value={value}>
      {children}
    </BizKavachContext.Provider>
  );
}

export function useBizKavachStore() {
  const ctx = useContext(BizKavachContext);
  if (!ctx) {
    throw new Error('useBizKavachStore must be used within BizKavachProvider');
  }
  return ctx;
}
