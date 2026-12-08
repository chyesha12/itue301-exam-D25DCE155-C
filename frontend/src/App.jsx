
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import NavBar from "./components/NavBar";
import ProtectedRoute from "./components/ProtectedRoute";

import LoginPage from "./pages/LoginPage";
import BookParcelPage from "./pages/BookParcelPage";
import MyParcelsPage from "./pages/MyParcelsPage";

const AgentPanel = lazy(() => import("./pages/AgentPanel"));

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <NavBar />

        <Routes>
          <Route path="/" element={<LoginPage />} />

          <Route
            path="/book"
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <BookParcelPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-parcels"
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <MyParcelsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/agent"
            element={
              <ProtectedRoute allowedRoles={["agent"]}>
                <Suspense fallback={<p className="loading">Loading Agent Panel...</p>}>
                  <AgentPanel />
                </Suspense>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<h2 className="page-container">404 - Page Not Found</h2>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
