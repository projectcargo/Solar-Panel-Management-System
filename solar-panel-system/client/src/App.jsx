import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";

const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const PanelList = lazy(() => import("./pages/PanelList"));
const PanelForm = lazy(() => import("./pages/PanelForm"));
const BookPanel = lazy(() => import("./pages/BookPanel"));
const BillList = lazy(() => import("./pages/BillList"));
const BillForm = lazy(() => import("./pages/BillForm"));
const BillView = lazy(() => import("./pages/BillView"));
const CatalogAdmin = lazy(() => import("./pages/CatalogAdmin")); // NEW
const CatalogUser = lazy(() => import("./pages/CatalogUser"));   // NEW
const Bookings = lazy(() => import("./pages/Bookings"));         // NEW

const admin = (el) => <ProtectedRoute roles={["admin"]}>{el}</ProtectedRoute>;
const customer = (el) => <ProtectedRoute roles={["customer"]}>{el}</ProtectedRoute>;

function App() {
  return (
    <Suspense fallback={<div className="center-screen">Loading...</div>}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          element={
            <ProtectedRoute>
              <Layout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/panels" element={<PanelList />} />
          <Route path="/panels/new" element={admin(<PanelForm />)} />
          <Route path="/panels/:id/edit" element={admin(<PanelForm />)} />
          <Route path="/book" element={customer(<BookPanel />)} />
          <Route path="/bills" element={<BillList />} />
          <Route path="/bills/new" element={admin(<BillForm />)} />
          <Route path="/bills/:id" element={<BillView />} />

          {/* NEW: panel catalog + bookings */}
          <Route path="/catalog" element={admin(<CatalogAdmin />)} />
          <Route path="/available" element={customer(<CatalogUser />)} />
          <Route path="/bookings" element={<Bookings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;