/**
 * UserSwitcher Component
 * 
 * Provides a global user context switcher for the application.
 * In this pre-seeded demo environment, it allows seamless switching between 
 * the 6 seeded users (Admin, Manager, Editor, Viewer, Support, Support 2).
 * 
 * Key Features:
 * - Glassmorphism UI consistent with the design system.
 * - Framer Motion animations for dropdown transitions.
 * - Role-based color coding (badges).
 * - Click-outside-to-close behavior via custom hook logic.
 */
import React, { useState, useRef, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { ChevronDown, User, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const UserSwitcher = () => {
  const { users, currentUser, switchUser } = useUser();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  /**
   * Handle clicks outside the dropdown to close it.
   */
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!currentUser) return null;

  return (
    <div className="user-switcher" ref={dropdownRef} style={{ position: 'relative' }}>
      {/* Current User Display (Trigger) */}
      <div 
        className="glass" 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '0.75rem', 
          padding: '0.5rem 1rem', 
          cursor: 'pointer',
          borderRadius: '2rem'
        }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="avatar" style={{ width: '32px', height: '32px', fontSize: '0.8rem', border: 'none', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: 'white' }}>
          {currentUser.name.charAt(0)}
        </div>
        <div style={{ textAlign: 'left' }}>
          <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{currentUser.name}</div>
          <div className={`role-badge role-${currentUser.role.toLowerCase()}`} style={{ fontSize: '0.6rem', padding: '0.1rem 0.4rem' }}>
            {currentUser.role}
          </div>
        </div>
        <ChevronDown size={16} style={{ color: '#94a3b8', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
      </div>

      {/* User Selection Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="glass dropdown-panel"
            style={{ 
              position: 'absolute', 
              top: 'calc(100% + 0.5rem)', 
              right: 0, 
              width: '240px', 
              zIndex: 1001, 
              padding: '0.5rem',
              overflow: 'hidden'
            }}
          >
             {users.map(user => (
               <div 
                 key={user.id} 
                 className={`dropdown-item ${currentUser.id === user.id ? 'active' : ''}`}
                 style={{ 
                   display: 'flex', 
                   alignItems: 'center', 
                   gap: '0.75rem', 
                   padding: '0.75rem', 
                   cursor: 'pointer',
                   borderRadius: '0.5rem',
                   transition: 'all 0.2s',
                 }}
                 onClick={() => {
                   switchUser(user);
                   setIsOpen(false);
                 }}
               >
                 <div className="avatar" style={{ width: '28px', height: '28px', fontSize: '0.7rem', flexShrink: 0 }}>
                   {user.name.charAt(0)}
                 </div>
                 <div style={{ flex: 1 }}>
                   <div className="item-name" style={{ fontWeight: 500, fontSize: '0.85rem' }}>{user.name}</div>
                   <div className="item-role" style={{ fontSize: '0.7rem' }}>{user.role}</div>
                 </div>
                 {currentUser.id === user.id && <Check size={14} style={{ color: '#6366f1' }} />}
               </div>
             ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserSwitcher;
