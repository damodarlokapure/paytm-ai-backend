import { prisma } from "../config/prisma.js";
import { DEFAULT_MERCHANT_ID } from "../config/constants.js";
import { HttpError } from "../middleware/httpErrors.js";

export async function getInventorySummary() {
  const merchant = await prisma.merchant.findUnique({
    where: { id: DEFAULT_MERCHANT_ID },
    select: {
      id: true,
      openingInventoryBalance: {
        select: { amountRupees: true, historicalBillCount: true, label: true },
      },
      purchaseBills: {
        select: { totalRupees: true },
      },
      coverageSelections: {
        where: { selected: true },
        include: { coverageModule: true },
      },
    },
  });
  if (!merchant) throw new HttpError(404, "Default merchant profile was not found");

  const openingAmount = merchant.openingInventoryBalance?.amountRupees ?? 0;
  const historicalBillCount = merchant.openingInventoryBalance?.historicalBillCount ?? 0;
  const recentBillsValue = merchant.purchaseBills.reduce(
    (total, bill) => total + bill.totalRupees,
    0,
  );
  const recentBillCount = merchant.purchaseBills.length;
  const stockModule = merchant.coverageSelections.find(
    ({ coverageModule }) => coverageModule.code === "stock",
  )?.coverageModule;
  const illustrativeStockCoverageLimitRupees = stockModule
    ? stockModule.illustrativeStockLimitRupees || stockModule.illustrativeCoverRupees
    : 0;
  const totalRecordedStockValueRupees = openingAmount + recentBillsValue;

  return {
    currency: "INR",
    monetaryUnit: "whole rupees",
    openingInventoryBalance: {
      label: merchant.openingInventoryBalance?.label ?? "Opening inventory balance",
      amountRupees: openingAmount,
      historicalBillCount,
    },
    recentPurchaseBills: {
      totalValueRupees: recentBillsValue,
      count: recentBillCount,
    },
    totalRecordedStockValueRupees,
    totalBillCount: historicalBillCount + recentBillCount,
    illustrativeStockCoverageLimitRupees,
    potentialCoverageGapRupees: Math.max(
      0,
      totalRecordedStockValueRupees - illustrativeStockCoverageLimitRupees,
    ),
    coverageLimitIsIllustrative: true,
  };
}
