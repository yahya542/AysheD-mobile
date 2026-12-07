import React, { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import FinancialLedger from '../screens/FinancialLedger';
import AdminDashboard from '../screens/AdminDashboard';

type UserData = {
  id?: string;
  email?: string;
  role?: string;
  isActive?: boolean;
  createdAt?: string;
} | null;

export default function App() {
  const [user, setUser] = useState<UserData>(null);
  const [showRegister, setShowRegister] = useState(false);

  const handleLogout = () => {
    setUser(null);
  };

  const handleLogin = (userData: UserData) => {
    if (userData) {
      setUser(userData);
    } else {
      console.warn('Data user yang dikirim setelah login kosong!');
    }
  };

  if (!user) {
    if (showRegister) {
      return (
        <SafeAreaProvider>
          <RegisterScreen onBack={() => setShowRegister(false)} onRegister={handleLogin} />
        </SafeAreaProvider>
      );
    }
    return (
      <SafeAreaProvider>
        <LoginScreen onLogin={handleLogin} onRegister={() => setShowRegister(true)} />
      </SafeAreaProvider>
    );
  }

  // Backend returns role "admin"/"superadmin" for admins.
  if (user?.role === 'admin' || user?.role === 'superadmin') {
    return (
      <SafeAreaProvider>
        <AdminDashboard user={user} onLogout={handleLogout} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <FinancialLedger user={user} onLogout={handleLogout} />
    </SafeAreaProvider>
  );
}
