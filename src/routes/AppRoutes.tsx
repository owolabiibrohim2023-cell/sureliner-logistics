import { Navigate, Route, Routes } from 'react-router-dom';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { ProtectedRoute } from '@/components/common/ProtectedRoute';

// Public pages
import { HomePage } from '@/pages/public/HomePage';
import { AboutPage } from '@/pages/public/AboutPage';
import { ServicesPage } from '@/pages/public/ServicesPage';
import { ServiceDetailPage } from '@/pages/public/ServiceDetailPage';
import { TrackingPage } from '@/pages/public/TrackingPage';
import { ContactPage } from '@/pages/public/ContactPage';
import { FAQPage } from '@/pages/public/FAQPage';
import { PrivacyPolicyPage } from '@/pages/public/PrivacyPolicyPage';
import { TermsPage } from '@/pages/public/TermsPage';
import { TermsAndConditionsPage } from '@/pages/public/TermsAndConditionsPage';
import { BookingPage } from '@/pages/public/BookingPage';
import { PaymentPage } from '@/pages/public/PaymentPage';
import { HowItWorksPage } from '@/pages/public/HowItWorksPage';
import { ImportExportPage } from '@/pages/public/ImportExportPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';

// Auth pages
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage';
import { VerifyEmailPage } from '@/pages/auth/VerifyEmailPage';

// Customer dashboard
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { CustomerOverview } from '@/pages/customer/CustomerOverview';
import { MyShipments } from '@/pages/customer/MyShipments';
import { CustomerTrack } from '@/pages/customer/CustomerTrack';
import { CustomerPayments } from '@/pages/customer/CustomerPayments';
import { CustomerInvoices } from '@/pages/customer/CustomerInvoices';
import { CustomerNotifications } from '@/pages/customer/CustomerNotifications';
import { CustomerProfile } from '@/pages/customer/CustomerProfile';
import { CustomerSettings } from '@/pages/customer/CustomerSettings';
import { CustomerBookShipment } from '@/pages/customer/CustomerBookShipment';

// Admin dashboard
import { AdminLayout } from '@/components/layout/AdminLayout';
import { AdminOverview } from '@/pages/admin/AdminOverview';
import { AdminShipments } from '@/pages/admin/AdminShipments';
import { AdminShipmentDetail } from '@/pages/admin/AdminShipmentDetail';
import { AdminCustomers } from '@/pages/admin/AdminCustomers';
import { AdminPayments } from '@/pages/admin/AdminPayments';
import { AdminInvoices } from '@/pages/admin/AdminInvoices';
import { AdminNotifications } from '@/pages/admin/AdminNotifications';
import { AdminServices } from '@/pages/admin/AdminServices';
import { AdminPricing } from '@/pages/admin/AdminPricing';
import { AdminContent } from '@/pages/admin/AdminContent';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/services/:slug" element={<ServiceDetailPage />} />
        <Route path="/track" element={<TrackingPage />} />
        <Route path="/track-shipment" element={<TrackingPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/import-export" element={<ImportExportPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/faq" element={<FAQPage />} />
        <Route path="/privacy" element={<PrivacyPolicyPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditionsPage />} />
        <Route path="/book" element={<BookingPage />} />
        <Route path="/pay" element={<PaymentPage />} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />

        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Customer dashboard */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<CustomerOverview />} />
        <Route path="book" element={<CustomerBookShipment />} />
        <Route path="shipments" element={<MyShipments />} />
        <Route path="track" element={<CustomerTrack />} />
        <Route path="payments" element={<CustomerPayments />} />
        <Route path="invoices" element={<CustomerInvoices />} />
        <Route path="notifications" element={<CustomerNotifications />} />
        <Route path="profile" element={<CustomerProfile />} />
        <Route path="settings" element={<CustomerSettings />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>

      {/* Admin dashboard */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requireAdmin>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="shipments" element={<AdminShipments />} />
        <Route path="shipments/:id" element={<AdminShipmentDetail />} />
        <Route path="customers" element={<AdminCustomers />} />
        <Route path="payments" element={<AdminPayments />} />
        <Route path="invoices" element={<AdminInvoices />} />
        <Route path="notifications" element={<AdminNotifications />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="pricing" element={<AdminPricing />} />
        <Route path="content" element={<AdminContent />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  );
}
