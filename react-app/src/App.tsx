import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from '@/components/layout/Layout'
import HomePage from '@/pages/HomePage'
import SearchPage from '@/pages/SearchPage'
import BlogsPage from '@/pages/BlogsPage'
import BlogDetailPage from '@/pages/BlogDetailPage'
import CategoryPage from '@/pages/CategoryPage'
import CategoryDetailPage from '@/pages/CategoryDetailPage'
import AmphoePage from '@/pages/AmphoePage'
import ListingDetailPage from '@/pages/ListingDetailPage'
import ListingsPage from '@/pages/ListingsPage'
import LatestPage from '@/pages/LatestPage'
import PopularPage from '@/pages/PopularPage'
import { TravelPage, HotelPage, FoodPage } from '@/pages/TravelPage'
import OfficialPage from '@/pages/OfficialPage'
import FeaturedPage from '@/pages/FeaturedPage'
import KeywordsPage from '@/pages/KeywordsPage'
import MapsPage from '@/pages/MapsPage'
import TagPage from '@/pages/TagPage'
import CmsPage from '@/pages/CmsPage'
import AdvertisingPage from '@/pages/AdvertisingPage'
import SavedPage from '@/pages/SavedPage'
import LoginPage from '@/pages/LoginPage'
import RegisterPage from '@/pages/RegisterPage'
import ProfilePage from '@/pages/ProfilePage'
import NotFoundPage from '@/pages/NotFoundPage'

// Admin
import AdminLayout from '@/admin/AdminLayout'
import ProtectedRoute from '@/admin/ProtectedRoute'
import AdminLoginPage from '@/admin/pages/AdminLoginPage'
import AdminDashboardPage from '@/admin/pages/AdminDashboardPage'
import AdminListingsPage from '@/admin/pages/AdminListingsPage'
import AdminBlogsPage from '@/admin/pages/AdminBlogsPage'
import AdminCategoriesPage from '@/admin/pages/AdminCategoriesPage'
import AdminAmphoesPage from '@/admin/pages/AdminAmphoesPage'
import AdminSettingsPage from '@/admin/pages/AdminSettingsPage'
import AdminMembersPage from '@/admin/pages/AdminMembersPage'
import AdminAdPackagesPage from '@/admin/pages/AdminAdPackagesPage'
import AdminAccountsPage from '@/admin/pages/AdminAccountsPage'

export default function App() {
  return (
    <Routes>
      {/* ── Public site ── */}
      <Route element={<Layout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/search/:keyword" element={<SearchPage />} />
        <Route path="/blogs" element={<BlogsPage />} />
        <Route path="/blog/:blog_id" element={<BlogDetailPage />} />
        <Route path="/category" element={<CategoryPage />} />
        <Route path="/category/:cat_slug" element={<CategoryDetailPage />} />
        <Route path="/amphoe/:amphoe_id" element={<AmphoePage />} />
        <Route path="/listing/:slug" element={<ListingDetailPage />} />
        <Route path="/listings" element={<ListingsPage />} />
        <Route path="/latest" element={<LatestPage />} />
        <Route path="/popular" element={<PopularPage />} />
        <Route path="/travel" element={<TravelPage />} />
        <Route path="/hotel" element={<HotelPage />} />
        <Route path="/food" element={<FoodPage />} />
        <Route path="/official" element={<OfficialPage />} />
        <Route path="/featured" element={<FeaturedPage />} />
        <Route path="/keywords" element={<KeywordsPage />} />
        <Route path="/maps" element={<MapsPage />} />
        <Route path="/tags/:tag" element={<TagPage />} />
        <Route path="/page/:page_slug" element={<CmsPage />} />
        <Route path="/advertising" element={<AdvertisingPage />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* ── Admin login (standalone — no sidebar) ── */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* ── Admin panel (with sidebar) ── */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard"   element={<ProtectedRoute perm="dashboard">  <AdminDashboardPage /></ProtectedRoute>} />
        <Route path="listings"    element={<ProtectedRoute perm="listings">   <AdminListingsPage /></ProtectedRoute>} />
        <Route path="blogs"       element={<ProtectedRoute perm="blogs">      <AdminBlogsPage /></ProtectedRoute>} />
        <Route path="categories"  element={<ProtectedRoute perm="categories"> <AdminCategoriesPage /></ProtectedRoute>} />
        <Route path="amphoes"     element={<ProtectedRoute perm="amphoes">    <AdminAmphoesPage /></ProtectedRoute>} />
        <Route path="settings"    element={<ProtectedRoute perm="settings">   <AdminSettingsPage /></ProtectedRoute>} />
        <Route path="members"     element={<ProtectedRoute perm="members">    <AdminMembersPage /></ProtectedRoute>} />
        <Route path="ad-packages" element={<ProtectedRoute perm="ad-packages"><AdminAdPackagesPage /></ProtectedRoute>} />
        <Route path="accounts"    element={<ProtectedRoute perm="accounts">   <AdminAccountsPage /></ProtectedRoute>} />
      </Route>
    </Routes>
  )
}
