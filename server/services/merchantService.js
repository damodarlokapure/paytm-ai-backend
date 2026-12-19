import { prisma } from "../config/prisma.js";
import { DEFAULT_MERCHANT_ID } from "../config/constants.js";
import { HttpError } from "../middleware/httpErrors.js";

const merchantSelect = {
  id: true,
  ownerName: true,
  initials: true,
  businessName: true,
  category: true,
  location: true,
  estimatedStockRupees: true,
  employees: true,
  equipment: true,
  monthlySalesRupees: true,
  todaysCollectionsRupees: true,
  todaysPaymentsCount: true,
  language: true,
  voiceTranscript: true,
  profileConfirmed: true,
  createdAt: true,
  updatedAt: true,
};

function toProfile(merchant) {
  return {
    id: merchant.id,
    ownerName: merchant.ownerName,
    initials: merchant.initials,
    businessName: merchant.businessName,
    category: merchant.category,
    location: merchant.location,
    estimatedStock: merchant.estimatedStockRupees,
    employees: merchant.employees,
    equipment: merchant.equipment,
    monthlySales: merchant.monthlySalesRupees,
    todaysCollections: merchant.todaysCollectionsRupees,
    todaysPaymentsCount: merchant.todaysPaymentsCount,
    language: merchant.language,
    voiceTranscript: merchant.voiceTranscript,
    profileConfirmed: merchant.profileConfirmed,
    createdAt: merchant.createdAt,
    updatedAt: merchant.updatedAt,
  };
}

export async function getMerchantProfile() {
  const merchant = await prisma.merchant.findUnique({
    where: { id: DEFAULT_MERCHANT_ID },
    select: merchantSelect,
  });
  if (!merchant) throw new HttpError(404, "Default merchant profile was not found");
  return toProfile(merchant);
}

export async function updateMerchantProfile(input) {
  const existing = await prisma.merchant.findUnique({
    where: { id: DEFAULT_MERCHANT_ID },
    select: { id: true },
  });
  if (!existing) throw new HttpError(404, "Default merchant profile was not found");

  const data = {};
  if (input.businessName !== undefined) data.businessName = input.businessName;
  if (input.category !== undefined) data.category = input.category;
  if (input.location !== undefined) data.location = input.location;
  if (input.estimatedStock !== undefined) data.estimatedStockRupees = input.estimatedStock;
  if (input.employees !== undefined) data.employees = input.employees;
  if (input.equipment !== undefined) data.equipment = input.equipment;
  if (input.monthlySales !== undefined) data.monthlySalesRupees = input.monthlySales;
  if (input.language !== undefined) data.language = input.language;
  if (input.voiceTranscript !== undefined) data.voiceTranscript = input.voiceTranscript;
  if (input.profileConfirmed !== undefined) data.profileConfirmed = input.profileConfirmed;

  const merchant = await prisma.merchant.update({
    where: { id: DEFAULT_MERCHANT_ID },
    data,
    select: merchantSelect,
  });
  return toProfile(merchant);
}
