export const MEAL_STATUS_FILTERS = ['ALL', 'AVAILABLE', 'UNAVAILABLE'] as const;

export type MealStatusFilter = (typeof MEAL_STATUS_FILTERS)[number];

export const MEAL_FLAG_FILTERS = ['ALL', 'YES', 'NO'] as const;

export type MealFlagFilter = (typeof MEAL_FLAG_FILTERS)[number];

export function parsePositiveNumber(
  value: string | undefined,
  fallback: number,
) {
  const parsed = Number(value);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return Math.floor(parsed);
}

export function normalizeMealStatusFilter(
  value: string | undefined,
): MealStatusFilter {
  if (value === 'AVAILABLE' || value === 'UNAVAILABLE' || value === 'ALL') {
    return value;
  }

  return 'ALL';
}

export function normalizeMealFlagFilter(
  value: string | undefined,
): MealFlagFilter {
  if (value === 'YES' || value === 'NO' || value === 'ALL') {
    return value;
  }

  return 'ALL';
}

export function mealFlagFilterToBoolean(
  value: MealFlagFilter,
): boolean | undefined {
  if (value === 'YES') {
    return true;
  }

  if (value === 'NO') {
    return false;
  }

  return undefined;
}
