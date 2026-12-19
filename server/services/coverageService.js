import { prisma } from "../config/prisma.js";
import { DEFAULT_MERCHANT_ID } from "../config/constants.js";
import { HttpError } from "../middleware/httpErrors.js";

function summarizeModules(modules) {
  const selectedModules = modules.filter((module) => module.selected);
  return {
    selectedModuleCount: selectedModules.length,
    illustrativeAnnualPremiumRupees: selectedModules.reduce(
      (total, module) => total + module.illustrativeAnnualPremiumRupees,
      0,
    ),
  };
}

export async function getCoverage() {
  const merchant = await prisma.merchant.findUnique({
    where: { id: DEFAULT_MERCHANT_ID },
    select: {
      id: true,
      coverageSelections: {
        include: { coverageModule: true },
      },
    },
  });
  if (!merchant) throw new HttpError(404, "Default merchant profile was not found");

  const selections = new Map(
    merchant.coverageSelections.map(({ coverageModule, selected }) => [coverageModule.id, selected]),
  );
  const coverageModules = await prisma.coverageModule.findMany({ orderBy: { name: "asc" } });
  const modules = coverageModules.map((module) => ({
    id: module.code,
    name: module.name,
    subtitle: module.subtitle,
    description: module.description,
    illustrativeCoverRupees: module.illustrativeCoverRupees,
    illustrativeStockLimitRupees: module.illustrativeStockLimitRupees,
    illustrativeAnnualPremiumRupees: module.illustrativeAnnualPremiumRupees,
    recommended: module.recommended,
    icon: module.icon,
    isIllustrative: module.isIllustrative,
    selected: selections.get(module.id) ?? false,
  }));

  return { modules, ...summarizeModules(modules) };
}

export async function updateCoverage(selectedModuleIds) {
  const merchant = await prisma.merchant.findUnique({
    where: { id: DEFAULT_MERCHANT_ID },
    select: { id: true },
  });
  if (!merchant) throw new HttpError(404, "Default merchant profile was not found");

  const modules = await prisma.coverageModule.findMany();
  const knownCodes = new Set(modules.map((module) => module.code));
  if (selectedModuleIds.some((code) => !knownCodes.has(code))) {
    const invalidIds = selectedModuleIds.filter((id) => !knownCodes.has(id));
    throw new HttpError(400, "One or more selected coverage module IDs are invalid", { invalidIds });
  }

  const selectedIds = new Set(selectedModuleIds);
  const now = new Date();
  const operations = modules.map((module) => {
    const selected = selectedIds.has(module.code);
    const where = {
      merchantId_coverageModuleId: {
        merchantId: merchant.id,
        coverageModuleId: module.id,
      },
    };
    return prisma.merchantCoverage.upsert({
      where,
      create: {
        merchantId: merchant.id,
        coverageModuleId: module.id,
        selected,
        selectedAt: selected ? now : null,
      },
      update: {
        selected,
        selectedAt: selected ? now : null,
      },
    });
  });

  await prisma.$transaction(operations);
  return getCoverage();
}
