
import { Routes, Route, Navigate } from "react-router-dom";

import App from "./App.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import RoleSelection from "./pages/RoleSelection.jsx";
import CustomerAccount from "./pages/CustomerAccount.jsx";

import Dashboard from "./components/dashboard/Dashboard.jsx";
import ProtectedRoute from "./components/auth/ProtectedRoute.jsx";

import MemberCompanies from "./pages/MemberCompanies.jsx";
import CompanyDiscovery from "./pages/CompanyDiscovery.jsx";
import MyMembershipRequests from "./pages/MyMembershipRequests.jsx";
import DiscoverAssociations from "./pages/DiscoverAssociations.jsx";
import IndustrialChallenges from "./pages/IndustrialChallenges.jsx";
import AssociationProposals from "./pages/AssociationProposals.jsx";
import AssociationProfile from "./pages/AssociationProfile.jsx";
import MyProposals from "./pages/MyProposals.jsx";
import DiscoverIndustrialChallenges from "./pages/DiscoverIndustrialChallenges.jsx";

import MarketConnect from "./pages/MarketConnect.jsx";
import CreateListing from "./pages/CreateListing.jsx";
import MyListings from "./pages/MyListings.jsx";
import BusinessProfile from "./pages/BusinessProfile.jsx";
import BusinessEnquiries from "./pages/BusinessEnquiries.jsx";
import MyEnquiries from "./pages/MyEnquiries.jsx";

const BUSINESS_ROLES = ["startup", "business_organization"];
const PROFILE_ROLES = [...BUSINESS_ROLES, "member_company"];
const INDUSTRY_PARTICIPANT_ROLES = ["startup", "member_company"];

const ASSOCIATION_ROLES = ["industrial_association"];

const MARKETPLACE_ROLES = [
  ...BUSINESS_ROLES,
  "customer",
];

function AppRoutes() {
  return (
    <Routes>
      {/* PUBLIC ROUTES */}
      <Route path="/" element={<App />} />
      <Route path="/register" element={<Register />} />

      {/* ROLE SELECTION AND LOGIN */}
      <Route path="/select-role" element={<RoleSelection />} />

      <Route
        path="/login"
        element={<Navigate to="/select-role" replace />}
      />

      <Route path="/login/customer" element={<Login />} />
      <Route path="/login/startup" element={<Login />} />

      <Route
        path="/login/business-organization"
        element={<Login />}
      />

      <Route
        path="/login/industrial-association"
        element={<Login />}
      />

      <Route
        path="/login/member-company"
        element={<Login />}
      />

      {/* ALL AUTHENTICATED USERS */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<Dashboard />} />
      </Route>

      {/* CUSTOMER ACCOUNT */}
      <Route element={<ProtectedRoute allowedRoles={["customer"]} />}>
        <Route path="/account" element={<CustomerAccount />} />
      </Route>

      {/* BUSINESS PROFILE */}
      <Route element={<ProtectedRoute allowedRoles={PROFILE_ROLES} />}>
        <Route path="/my-profile" element={<BusinessProfile />} />
        <Route path="/profile" element={<BusinessProfile />} />
      </Route>

      {/* MODULE 03 - MARKET CONNECT */}
      <Route element={<ProtectedRoute allowedRoles={MARKETPLACE_ROLES} />}>
        <Route path="/market-connect" element={<MarketConnect />} />

      </Route>


      <Route element={<ProtectedRoute allowedRoles={["customer", "business_organization"]} />}>
        <Route path="/market-connect/my-enquiries" element={<MyEnquiries />} />
      </Route>

      {/* BUSINESS MANAGEMENT */}
      <Route element={<ProtectedRoute allowedRoles={BUSINESS_ROLES} />}>
        <Route
          path="/market-connect/create"
          element={<CreateListing />}
        />

        <Route
          path="/market-connect/my-listings"
          element={<MyListings />}
        />

        <Route
          path="/market-connect/enquiries"
          element={<BusinessEnquiries />}
        />
      </Route>

      {/* MODULE 04 - INDUSTRIAL ASSOCIATION */}
      <Route element={<ProtectedRoute allowedRoles={ASSOCIATION_ROLES} />}>
        <Route path="/industry-connect/profile" element={<AssociationProfile />} />
        <Route
          path="/industry-connect/members"
          element={<MemberCompanies />}
        />

        <Route
          path="/industry-connect/discover"
          element={<CompanyDiscovery />}
        />

        <Route
          path="/industry-connect/challenges"
          element={<IndustrialChallenges />}
        />

        <Route
          path="/industry-connect/proposals"
          element={<AssociationProposals />}
        />
      </Route>

      {/* STARTUP AND MEMBER COMPANY INDUSTRY PARTICIPATION */}
      <Route element={<ProtectedRoute allowedRoles={INDUSTRY_PARTICIPANT_ROLES} />}>
        <Route path="/industry-connect/my-proposals" element={<MyProposals />} />
        <Route path="/industry-connect/challenges/discover" element={<DiscoverIndustrialChallenges />} />
      </Route>

      {/* MEMBERSHIP INVITATIONS ARE FOR MEMBER COMPANIES ONLY */}
      <Route element={<ProtectedRoute allowedRoles={["member_company"]} />}>
        <Route path="/industry-connect/my-requests" element={<MyMembershipRequests />} />
        <Route path="/industry-connect/associations" element={<DiscoverAssociations />} />
      </Route>

      {/* 404 PAGE */}
      <Route
        path="*"
        element={
          <div className="flex min-h-screen items-center justify-center bg-slate-50">
            <div className="text-center">
              <h1 className="text-4xl font-bold text-slate-900">
                404
              </h1>

              <p className="mt-2 text-slate-500">
                Page not found.
              </p>
            </div>
          </div>
        }
      />
    </Routes>
  );
}

export default AppRoutes;
