
import api from "./api";

// Discover registered active companies.
export const discoverBusinessProfiles = async (filters = {}) => {
  const params = {};

  if (filters.search?.trim()) {
    params.search = filters.search.trim();
  }

  if (filters.industry?.trim()) {
    params.industry = filters.industry.trim();
  }

  if (filters.business_type?.trim()) {
    params.business_type = filters.business_type.trim();
  }

  if (filters.location?.trim()) {
    params.location = filters.location.trim();
  }

  params.skip = filters.skip ?? 0;
  params.limit = filters.limit ?? 20;

  const response = await api.get("/business-profile/discover", {
    params,
  });

  return response.data;
};
