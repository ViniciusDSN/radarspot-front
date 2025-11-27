import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { AuthProvider, useAuth } from '@/context/AuthContext';

import { Dashboard } from '@/pages/Dashboard';
import { Auth } from '@/pages/Auth';
import { Wallets } from '@/pages/Wallets';
import { WalletDetails } from '@/pages/WalletDetails';
import { Crypto } from '@/pages/Crypto';

function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Outlet /> : <Navigate to="/auth" />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/auth" element={<Auth />} />
          
          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/wallets" element={<Wallets />} />
              <Route path="/wallets/:id" element={<WalletDetails />} />
              <Route path="/crypto" element={<Crypto />} />
            </Route>
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
