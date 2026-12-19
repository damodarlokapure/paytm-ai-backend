import { prisma } from "../config/prisma.js";
import { DEFAULT_MERCHANT_ID, toPublicFileUrl } from "../config/constants.js";
import { HttpError } from "../middleware/httpErrors.js";

export async function listPurchaseBills() {
  const merchant = await prisma.merchant.findUnique({
    where: { id: DEFAULT_MERCHANT_ID },
    select: { id: true },
  });
  if (!merchant) throw new HttpError(404, "Default merchant profile was not found");

  const bills = await prisma.purchaseBill.findMany({
    where: { merchantId: merchant.id },
    orderBy: [{ purchaseDate: "desc" }, { createdAt: "desc" }],
  });
  return bills.map(toBillResponse);
}

export async function createPurchaseBill(input) {
  const merchant = await prisma.merchant.findUnique({
    where: { id: DEFAULT_MERCHANT_ID },
    select: { id: true },
  });
  if (!merchant) throw new HttpError(404, "Default merchant profile was not found");

  const bill = await prisma.purchaseBill.create({
    data: {
      merchantId: merchant.id,
      billNumber: input.billNumber,
      supplier: input.supplier,
      purchaseDate: input.purchaseDate,
      itemName: input.itemName,
      unitLabel: input.unitLabel,
      quantity: input.quantity,
      unitPriceRupees: input.unitPriceRupees,
      totalRupees: input.totalRupees,
      status: input.status,
      originalFilePath: input.originalFilePath,
      originalFileName: input.originalFileName ?? null,
      originalMimeType: input.originalMimeType ?? null,
      originalFileSizeBytes: input.originalFileSizeBytes ?? null,
    },
  });
  return toBillResponse(bill);
}

function toBillResponse(bill) {
  return {
    id: bill.id,
    billNumber: bill.billNumber,
    supplier: bill.supplier,
    purchaseDate: bill.purchaseDate,
    itemName: bill.itemName,
    unitLabel: bill.unitLabel,
    quantity: bill.quantity,
    unitPriceRupees: bill.unitPriceRupees,
    totalRupees: bill.totalRupees,
    status: bill.status,
    originalFilePath: bill.originalFilePath,
    originalFileName: bill.originalFileName,
    originalMimeType: bill.originalMimeType,
    originalFileSizeBytes: bill.originalFileSizeBytes,
    fileUrl: toPublicFileUrl(bill.originalFilePath),
    createdAt: bill.createdAt,
    updatedAt: bill.updatedAt,
  };
}
