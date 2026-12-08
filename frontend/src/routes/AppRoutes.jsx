import { Route, Routes } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout.jsx';
import RootLayout from '../components/layout/RootLayout.jsx';
import ProtectedRoute from '../components/routing/ProtectedRoute.jsx';
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx';
import AdminJobsPage from '../pages/admin/AdminJobsPage.jsx';
import AdminStoresPage from '../pages/admin/AdminStoresPage.jsx';
import AdminUsersPage from '../pages/admin/AdminUsersPage.jsx';
import BuyerDashboardPage from '../pages/buyer/BuyerDashboardPage.jsx';
import ExplorePage from '../pages/ExplorePage.jsx';
import ForbiddenPage from '../pages/ForbiddenPage.jsx';
import HomePage from '../pages/HomePage.jsx';
import JobDetailPage from '../pages/JobDetailPage.jsx';
import JobsPage from '../pages/JobsPage.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import MapPage from '../pages/MapPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';
import SellerDashboardPage from '../pages/seller/SellerDashboardPage.jsx';
import SellerJobFormPage from '../pages/seller/SellerJobFormPage.jsx';
import SellerJobsPage from '../pages/seller/SellerJobsPage.jsx';
import SellerProductsPage from '../pages/seller/SellerProductsPage.jsx';
import SellerStorePage from '../pages/seller/SellerStorePage.jsx';
import { ROLE_ADMIN, ROLE_BUYER, ROLE_SELLER } from '../utils/roles.js';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<HomePage />} />
        <Route path="jelajah" element={<ExplorePage />} />
        <Route path="peta" element={<MapPage />} />
        <Route path="lowongan" element={<JobsPage />} />
        <Route path="lowongan/:slug" element={<JobDetailPage />} />
        <Route path="masuk" element={<LoginPage />} />
        <Route path="daftar" element={<RegisterPage />} />
        <Route path="terlarang" element={<ForbiddenPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route element={<ProtectedRoute roles={[ROLE_SELLER]} />}>
        <Route path="penjual" element={<DashboardLayout />}>
          <Route index element={<SellerDashboardPage />} />
          <Route path="toko" element={<SellerStorePage />} />
          <Route path="produk" element={<SellerProductsPage />} />
          <Route path="lowongan" element={<SellerJobsPage />} />
          <Route path="lowongan/baru" element={<SellerJobFormPage />} />
          <Route path="lowongan/:id/edit" element={<SellerJobFormPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={[ROLE_ADMIN]} />}>
        <Route path="admin" element={<DashboardLayout />}>
          <Route index element={<AdminDashboardPage />} />
          <Route path="pengguna" element={<AdminUsersPage />} />
          <Route path="toko" element={<AdminStoresPage />} />
          <Route path="lowongan" element={<AdminJobsPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={[ROLE_BUYER]} />}>
        <Route path="pembeli" element={<DashboardLayout />}>
          <Route index element={<BuyerDashboardPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
