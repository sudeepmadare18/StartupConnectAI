
import api from "./api";

// ==========================================
// ASSOCIATION: CHALLENGE MANAGEMENT
// ==========================================

// Get challenges created by the logged-in association.
export const getMyChallenges = async () => {
  const response = await api.get("/industrial-challenges/my-challenges");
  return response.data;
};

// Create a new industrial challenge.
export const createChallenge = async (data) => {
  const response = await api.post("/industrial-challenges/", data);
  return response.data;
};

// Update an existing challenge.
export const updateChallenge = async (challengeId, data) => {
  const response = await api.put(
    `/industrial-challenges/${challengeId}`,
    data
  );
  return response.data;
};

// Publish a draft challenge.
export const publishChallenge = async (challengeId) => {
  const response = await api.patch(
    `/industrial-challenges/${challengeId}/publish`
  );
  return response.data;
};

// Close a published challenge.
export const closeChallenge = async (challengeId) => {
  const response = await api.patch(
    `/industrial-challenges/${challengeId}/close`
  );
  return response.data;
};

// ==========================================
// BUSINESS: CHALLENGE DISCOVERY
// ==========================================

export const discoverChallenges = async (params = {}) => {
  const response = await api.get("/industrial-challenges/discover", {
    params,
  });
  return response.data;
};

// ==========================================
// BUSINESS: CHALLENGE SUBMISSIONS
// ==========================================

export const submitChallengeSolution = async (data) => {
  const response = await api.post("/challenge-submissions/", data);
  return response.data;
};

export const getMyChallengeSubmissions = async () => {
  const response = await api.get("/challenge-submissions/my-submissions");
  return response.data;
};

// ==========================================
// ASSOCIATION: REVIEW SUBMISSIONS
// ==========================================

export const getAssociationSubmissions = async () => {
  const response = await api.get("/challenge-submissions/association");
  return response.data;
};

export const reviewChallengeSubmission = async (submissionId, data) => {
  const response = await api.patch(
    `/challenge-submissions/${submissionId}/review`,
    data
  );
  return response.data;
};
