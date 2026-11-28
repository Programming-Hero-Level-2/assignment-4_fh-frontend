import { ProviderMealsClientView } from '@/components/modules/provider/meals/components/provider-meals-client-view';
import { getProviderMeals } from '@/services/meal';
import { getMealCategories } from '@/services/meal-category';
import { getProvider } from '@/services/provider';
import type { MealCategoryOption } from '@/components/modules/provider/meals/lib/types';
import {
  mealFlagFilterToBoolean,
  normalizeMealFlagFilter,
  normalizeMealStatusFilter,
  parsePositiveNumber,
} from '@/components/modules/provider/meals/lib/query-params';

const PROVIDER_MEALS_PAGE_SIZE = 8;

type ProviderMealsPageProps = {
  searchParams: Promise<Record<string, string | undefined>>;
};

export default async function ProviderMealsPage(props: ProviderMealsPageProps) {
  const searchParams = await props.searchParams;
  const currentPage = parsePositiveNumber(searchParams.page, 1);
  const search = searchParams.search?.trim() || undefined;
  const status = normalizeMealStatusFilter(searchParams.status);
  const vegetarianFilter = normalizeMealFlagFilter(searchParams.isVeg);
  const bestSellerFilter = normalizeMealFlagFilter(searchParams.bestSeller);

  const [data, categoriesResponse, provider] = await Promise.all([
    getProviderMeals({
      page: currentPage,
      pageSize: PROVIDER_MEALS_PAGE_SIZE,
      name: search,
      status: status === 'ALL' ? undefined : status,
      isVegan: mealFlagFilterToBoolean(vegetarianFilter),
      isBestSeller: mealFlagFilterToBoolean(bestSellerFilter),
    }),
    getMealCategories({
      page: 1,
      pageSize: 100,
      status: 'ACTIVE',
    }),
    getProvider(),
  ]);
console.log('Fetched provider meals data:', data);
console.log('Fetched meal categories:', categoriesResponse);
console.log('Fetched provider details:', provider);
// if (!data || data.success === false) {
//   return <div>Error loading meals. Please try again later.</div>;
// }
  const categoryOptions: MealCategoryOption[] =
    categoriesResponse.mealCategories.map((item) => ({
      id: item.id,
      name: item.name,
    }));
  const mealsData = 'meals' in data ? data : null;


  return (
    <ProviderMealsClientView
      meals={mealsData?.meals ?? []}
      pagination={
        mealsData?.pagination ?? {
          totalItems: 0,
          totalPages: 1,
          currentPage: 1,
          next: null,
          prev: null,
        }
      }
      categoryOptions={categoryOptions}
      providerId={provider?.id ?? null}
      searchText={search ?? ''}
    />
  );
}
