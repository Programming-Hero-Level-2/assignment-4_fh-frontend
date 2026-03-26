import { CuisineListResponse, CuisineStatus } from '@/types/cuisine';
import { buildUrlWithQuery } from '@/utils/url';

type CuisineQueryParams = {
  page: number;
  pageSize: number;
  name: string;
  status: CuisineStatus;
};

export const getCuisines = async ({
  page = 1,
  pageSize = 10,
  name = '',
  status,
}: Partial<CuisineQueryParams>): Promise<CuisineListResponse> => {
  try {
    const url = buildUrlWithQuery(
      `${process.env.NEXT_PUBLIC_BASE_URL}/cuisines`,
      {
        page,
        pageSize,
        name,
        status,
      } as CuisineQueryParams,
    );

    console.log('Constructed URL for fetching cuisines:', url);
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Failed to fetch cuisines');
    }

    const { code, success, data } = await response.json();

    return {
      code,
      success,
      cuisines: data.cuisines,
      pagination: data.pagination,
    };
  } catch (error) {
    console.error('Error fetching cuisines:', error);
    throw error; // Rethrow the error to be handled by the caller
  }
};
