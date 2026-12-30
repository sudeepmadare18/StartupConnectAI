
import api from "./api";

// Get all member companies belonging to the logged-in association.
export const getMemberCompanies = async () => {
  const response = await api.get("/member-companies/");
  return response.data;
};

// Add an existing business profile as an association member.
export const addMemberCompany = async (data) => {
  const response = await api.post("/member-companies/", data);
  return response.data;
};

// Get a specific membership record.
export const getMemberCompany = async (memberId) => {
  const response = await api.get(`/member-companies/${memberId}`);
  return response.data;
};

// Update membership status and notes.
export const updateMemberCompany = async (memberId, data) => {
  const response = await api.patch(
    `/member-companies/${memberId}`,
    data
  );
  return response.data;
};

// Get membership requests received by the logged-in business.
export const getMyMembershipRequests = async () => {
  const response = await api.get("/member-companies/my-requests");
  return response.data;
};

// Accept or decline a membership request.
export const respondToMembershipRequest = async (
  memberId,
  companyResponse
) => {
  const response = await api.patch(
    `/member-companies/my-requests/${memberId}/response`,
    {
      company_response: companyResponse,
    }
  );

  return response.data;
};

// Submit a company-initiated membership request to a verified association.
export const requestAssociationMembership = async (associationId) => {
  const response = await api.post(`/member-companies/request/${associationId}`);
  return response.data;
};
