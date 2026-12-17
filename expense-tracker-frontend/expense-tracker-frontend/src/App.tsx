import { lazy, Suspense, type ReactNode } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/auth';
import AppShell from './components/AppShell';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Categories from './pages/Categories';
import NotFound from './pages/NotFound';

// Heavier pages load on demand.
const Intro = lazy(() => import('./pages/intro/IntroPage'));
const FirePlanner = lazy(() => import('./pages/FirePlanner'));
const Markets = lazy(() => import('./pages/Markets'));
const SmsImport = lazy(() => import('./pages/SmsImport'));

function RequireAuth({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const location = useLocation();
  if (!token) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  return children;
}

const Loading = () => (
  <div className="k-loading" role="status">
    Loading…
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Intro />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/app"
              element={
                <RequireAuth>
                  <AppShell />
                </RequireAuth>
              }
            >
              <Route index element={<Dashboard />} />
              <Route path="transactions" element={<Transactions />} />
              <Route path="categories" element={<Categories />} />
              <Route path="fire" element={<FirePlanner />} />
              <Route path="markets" element={<Markets />} />
              <Route path="import" element={<SmsImport />} />
            </Route>
            {/* Old URLs */}
            <Route path="/dashboard" element={<Navigate to="/app" replace />} />
            <Route path="/transactions" element={<Navigate to="/app/transactions" replace />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  );
}
