export const getAuthHeaders = (accessToken?: string | null): HeadersInit => {
  if (!accessToken) {
    return {
      'Content-Type': 'application/json',
    };
  }

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${accessToken}`,
  };
};
