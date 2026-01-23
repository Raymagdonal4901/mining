import React, { useState, useEffect } from 'react';
import { AuthPage } from './components/AuthPage';
import { AdminDashboard } from './components/AdminDashboard';
import { PlayerDashboard } from './components/PlayerDashboard';
import { User } from './types';
import { MockDB } from './services/db'; // Keep for types if needed, or remove later
import { api, initAuth } from './services/api';

const App: React.FC = () => {
  // --- Auth State ---
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize: Check for session via API
  useEffect(() => {
    const init = async () => {
      try {
        const user = await initAuth();
        if (user) {
          setUser(user);
        }
      } catch (error) {
        console.error('Auth initialization failed:', error);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, []);

  const handleLogin = (u: User) => {
    setUser(u);
  };

  const handleLogout = async () => {
    await api.logout();
    setUser(null);
  };

  // --- Render ---

  if (isLoading) {
    return (
      <div className="min-h-screen bg-stone-950 flex items-center justify-center">
        <div className="text-yellow-500 font-display animate-pulse text-xl">Initializing System...</div>
      </div>
    );
  }

  // 1. Not Logged In -> Auth Page
  if (!user) {
    return <AuthPage onLogin={handleLogin} />;
  }

  // 2. Logged In as Admin -> Back End
  if (user.role === 'ADMIN') {
    return <AdminDashboard currentUser={user} onLogout={handleLogout} />;
  }

  // 3. Logged In as User -> Front End
  return <PlayerDashboard initialUser={user} onLogout={handleLogout} />;
};

export default App;