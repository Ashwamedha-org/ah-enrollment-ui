import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import LoginPage from '../features/auth/LoginPage';
import RequireAuth from '../features/auth/RequireAuth';
import RequireRole from '../features/auth/RequireRole';
import NotFoundPage from '../shared/components/NotFoundPage';
import Spinner from '../shared/components/Spinner';
import AppLayout from '../shared/layout/AppLayout';

// Route-level code splitting: each page is its own JS chunk, downloaded on first visit.
const QuotesPage = lazy(() => import('../features/quotes/QuotesPage'));
const QuoteDetailPage = lazy(() => import('../features/quotes/QuoteDetailPage'));
const QuoteWizardPage = lazy(() => import('../features/quoteWizard/QuoteWizardPage'));
const AdminUsersPage = lazy(() => import('../features/admin/AdminUsersPage'));

/**
 * Route map
 *   /login                public
 *   /                     -> /quotes
 *   /quotes               any signed-in role
 *   /quotes/new           USER | BROKER | ADMIN
 *   /quotes/:quoteId      any signed-in role (server checks ownership)
 *   /admin/users          ADMIN
 */
export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route index element={<Navigate to="/quotes" replace />} />
            <Route path="quotes" element={<QuotesPage />} />
            <Route
              path="quotes/new"
              element={
                <RequireRole roles={['USER', 'BROKER', 'ADMIN']}>
                  <QuoteWizardPage />
                </RequireRole>
              }
            />
            <Route path="quotes/:quoteId" element={<QuoteDetailPage />} />
            <Route
              path="admin/users"
              element={
                <RequireRole roles={['ADMIN']}>
                  <AdminUsersPage />
                </RequireRole>
              }
            />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
