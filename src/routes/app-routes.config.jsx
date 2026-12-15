/**
 * @file src/routes/app-routes.config.jsx
 * @description Central React Router v6 route table mapping all storefront, tool, account, policy, and dynamic category/product URLs.
 * @layer Config
 * @usedBy App.jsx.
 */

import { Route, Routes } from 'react-router-dom';
import { ROUTE_PATHS } from '../constants/route-paths.constant.js';
import { MainLayout } from '../views/layouts/main.layout.jsx';
import { AboutPage } from '../views/pages/about.page.jsx';
import { AccountOrdersPage } from '../views/pages/account-orders.page.jsx';
import { AccountPage } from '../views/pages/account.page.jsx';
import { BrandsPage } from '../views/pages/brands.page.jsx';
import { CarePage } from '../views/pages/care.page.jsx';
import { CartPage } from '../views/pages/cart.page.jsx';
import { CategoriesPage } from '../views/pages/categories.page.jsx';
import { CheckoutPage } from '../views/pages/checkout.page.jsx';
import { ComparePage } from '../views/pages/compare.page.jsx';
import { HardwareTesterPage } from '../views/pages/hardware-tester.page.jsx';
import { HomePage } from '../views/pages/home.page.jsx';
import { NotFoundPage } from '../views/pages/not-found.page.jsx';
import { PaymentsPage } from '../views/pages/payments.page.jsx';
import { PrivacyPage } from '../views/pages/privacy.page.jsx';
import { ProductDetailPage } from '../views/pages/product-detail.page.jsx';
import { ProductListingPage } from '../views/pages/product-listing.page.jsx';
import { ReturnsPage } from '../views/pages/returns.page.jsx';
import { ShippingPage } from '../views/pages/shipping.page.jsx';
import { SupportPage } from '../views/pages/support.page.jsx';
import { TermsPage } from '../views/pages/terms.page.jsx';
import { WarrantyPage } from '../views/pages/warranty.page.jsx';

/**
 * Defines all application routes inside the shared MainLayout shell.
 * @returns {JSX.Element} Router `<Routes>` tree.
 */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route path={ROUTE_PATHS.HOME} element={<HomePage />} />
        <Route path={ROUTE_PATHS.CART} element={<CartPage />} />
        <Route path={ROUTE_PATHS.PRODUCTS} element={<ProductListingPage />} />
        <Route path={ROUTE_PATHS.CATEGORIES} element={<CategoriesPage />} />
        <Route path={ROUTE_PATHS.BRANDS} element={<BrandsPage />} />
        <Route path={ROUTE_PATHS.BRAND_DETAIL} element={<ProductListingPage />} />
        <Route path={ROUTE_PATHS.PRODUCT_FALLBACK} element={<ProductDetailPage />} />

        <Route path={ROUTE_PATHS.COMPARE} element={<ComparePage />} />
        <Route path={ROUTE_PATHS.HARDWARE_TESTER} element={<HardwareTesterPage />} />
        <Route path={ROUTE_PATHS.ACCOUNT} element={<AccountPage />} />
        <Route path={ROUTE_PATHS.ACCOUNT_ORDERS} element={<AccountOrdersPage />} />
        <Route path={ROUTE_PATHS.CHECKOUT} element={<CheckoutPage />} />

        <Route path={ROUTE_PATHS.SUPPORT} element={<SupportPage />} />
        <Route path={ROUTE_PATHS.SHIPPING} element={<ShippingPage />} />
        <Route path={ROUTE_PATHS.RETURNS} element={<ReturnsPage />} />
        <Route path={ROUTE_PATHS.WARRANTY} element={<WarrantyPage />} />
        <Route path={ROUTE_PATHS.PAYMENTS} element={<PaymentsPage />} />
        <Route path={ROUTE_PATHS.CARE} element={<CarePage />} />
        <Route path={ROUTE_PATHS.ABOUT} element={<AboutPage />} />
        <Route path={ROUTE_PATHS.PRIVACY} element={<PrivacyPage />} />
        <Route path={ROUTE_PATHS.TERMS} element={<TermsPage />} />

        {/* Dynamic Category & Canonical Product Detail routes */}
        <Route path={ROUTE_PATHS.CATEGORY_DETAIL} element={<ProductListingPage />} />
        <Route path={ROUTE_PATHS.PRODUCT_DETAIL} element={<ProductDetailPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
