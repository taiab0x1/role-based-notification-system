/**
 * Main Application Component
 * 
 * Orchestrates the overall layout and conditional rendering based on user roles.
 * Uses a glassmorphism design system for a premium aesthetic.
 */
import React from 'react';
import { UserProvider, useUser } from './context/UserContext';
import UserSwitcher from './components/UserSwitcher';
import NotificationCenter from './components/NotificationCenter';
import AdminPanel from './components/AdminPanel';
import { Shield, Bell } from 'lucide-react';
import { motion } from 'framer-motion';

const MainApp = () => {
  const { currentUser, loading } = useUser();

  /**
   * Global Loading State
   * Ensures user context is seeded before rendering UI.
   */
  if (loading) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="logo" style={{ fontSize: '3rem' }}>Initializing...</div>
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Top Navigation Bar */}
      <nav className="glass navbar">
        <div className="logo">NotifyPro</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
          <UserSwitcher />
          <NotificationCenter />
        </div>
      </nav>

      {/* Primary Dashboard Content */}
      <main style={{ display: 'grid', gridTemplateColumns: currentUser?.role === 'Admin' ? '1fr 1fr' : '1fr', gap: '2rem' }}>
        {/* User Profile / Greeting Section */}
        <section>
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass card"
          >
            <h1 style={{ marginTop: 0 }}>Welcome back, {currentUser?.name}</h1>
            <p style={{ color: '#94a3b8', fontSize: '1.1rem' }}>
              You are currently viewing the system as a <strong>{currentUser?.role}</strong>. 
              {currentUser?.role === 'Admin' 
                ? " You have full access to broadcast notifications to specific roles or the entire organization."
                : " You will receive notifications specifically targeted to your role or designated for all users."}
            </p>
          </motion.div>
        </section>

        {/* Admin-Only Broadcast Controls */}
        {currentUser?.role === 'Admin' && (
          <section>
            <AdminPanel />
          </section>
        )}
      </main>

      {/* Global Footer */}
      <footer style={{ marginTop: '4rem', textAlign: 'center', color: '#475569', fontSize: '0.9rem' }}>
        &copy; 2026 NotifyPro Role-Based Notification System. Built for excellence.
      </footer>
    </div>
  );
};

function App() {
  return (
    <UserProvider>
      <MainApp />
    </UserProvider>
  );
}

export default App;
