import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

import Home from "./pages/Home";
import Placements from "./pages/Placements";
import PlacementDetails from "./pages/PlacementDetails";
import Companies from "./pages/Companies";
import CompanyDetails from "./pages/CompanyDetails";
import Experiences from "./pages/Experiences";
import SubmitExperience from "./pages/SubmitExperience";
import Analytics from "./pages/Analytics";
import Compare from "./pages/Compare";

import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManagePlacements from "./pages/admin/ManagePlacements";
import AddCompany from "./pages/admin/AddCompany";
import ReviewRecords from "./pages/admin/ReviewRecords";
import ManageExperiences from "./pages/admin/ManageExperiences";

import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";
import { AuthProvider } from "./context/AuthContext";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Navbar />
                <Home />
                <Footer />
              </>
            }
          />

          <Route
            path="/placements"
            element={
              <>
                <Navbar />
                <Placements />
                <Footer />
              </>
            }
          />

          <Route
            path="/placements/:id"
            element={
              <>
                <Navbar />
                <PlacementDetails />
                <Footer />
              </>
            }
          />

          <Route
            path="/companies"
            element={
              <>
                <Navbar />
                <Companies />
                <Footer />
              </>
            }
          />

          <Route
            path="/companies/:id"
            element={
              <>
                <Navbar />
                <CompanyDetails />
                <Footer />
              </>
            }
          />
          <Route
            path="/analytics"
            element={
              <>
                <Navbar />
                <Analytics />
                <Footer />
              </>
            }
          />

          <Route
            path="/compare"
            element={
              <>
                <Navbar />
                <Compare />
                <Footer />
              </>
            }
          />

          <Route
            path="/experiences"
            element={
              <>
                <Navbar />
                <Experiences />
                <Footer />
              </>
            }
          />

          <Route
            path="/submit-experience"
            element={
              <>
                <Navbar />
                <SubmitExperience />
                <Footer />
              </>
            }
          />

          <Route path="/admin/login" element={<AdminLogin />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />

              <Route path="dashboard" element={<AdminDashboard />} />

              <Route path="placements" element={<ManagePlacements />} />

              <Route path="companies" element={<AddCompany />} />

              <Route path="experiences" element={<ManageExperiences />} />

              <Route path="review" element={<ReviewRecords />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
