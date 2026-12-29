import { createBrowserRouter, RouterProvider, Outlet, ScrollRestoration } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Landingpage from "./pages/Landingpage";
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Loginpage";
import Registration from "./pages/Registerpage";
import LoanApplication from "./pages/LoanApplication";
import MyApplications from "./pages/MyApplications";
import ApplicationDetail from "./pages/ApplicationDetail";
import NotFound from "./pages/NotFound";
import LegalPage from "./pages/LegalPage";

function Root() {
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  );
}

const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
  { path: "/", element: <Landingpage /> },
  {
    path: "/admin",
    element: (
      <ProtectedRoute adminOnly>
        <AdminDashboard />
      </ProtectedRoute>
    ),
  },
  {
    path: "/loan-application",
    element: (
      <ProtectedRoute>
        <LoanApplication />
      </ProtectedRoute>
    ),
  },
  {
    path: "/dashboard",
    element: (
      <ProtectedRoute>
        <MyApplications />
      </ProtectedRoute>
    ),
  },
  {
    path: "/my-applications/:id",
    element: (
      <ProtectedRoute>
        <ApplicationDetail />
      </ProtectedRoute>
    ),
  },
  {
    path: "/my-applications",
    element: (
      <ProtectedRoute>
        <MyApplications />
      </ProtectedRoute>
    ),
  },
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Registration /> },
  { path: "/privacy-policy", element: <LegalPage type="privacy" /> },
  { path: "/cookies", element: <LegalPage type="cookies" /> },
  { path: "/terms", element: <LegalPage type="terms" /> },
  { path: "/404", element: <NotFound /> },
  { path: "*", element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  );
}