import React, { useState, useEffect, useCallback } from 'react';
import { Bell, X, CheckCircle2, Inbox } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useUser } from '../context/UserContext';

/**
 * NotificationCenter Component
 * Manages the fetching, display, and real-time reception of notifications.
 * Uses WebSockets for instant delivery and REST for persistence and status updates.
 */
const NotificationCenter = () => {
  const { currentUser } = useUser();
  const [notifications, setNotifications] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  /**
   * Fetches historical notifications for the current user.
   * Design Decision: Notifications are filtered server-side based on the user's role
   * to ensure data privacy and reduce client-side processing.
   */
  const fetchNotifications = useCallback(async () => {
    if (!currentUser) return;
    try {
      const response = await axios.get(`http://localhost:8005/notifications/${currentUser.id}`);
      setNotifications(response.data);
      setUnreadCount(response.data.filter(n => !n.is_read).length);
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  }, [currentUser]);

  // Initial fetch on mount or when user switches
  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  /**
   * WebSocket Lifecycle Management
   * Establishes a persistent connection for real-time delivery.
   * Design Decision: The backend pushes a 'NEW_NOTIFICATION' type, allowing for 
   * future extensibility (e.g., system alerts, role updates).
   */
  useEffect(() => {
    if (!currentUser) return;

    const ws = new WebSocket(`ws://localhost:8005/ws/${currentUser.id}`);
    
    ws.onmessage = (event) => {
      const message = JSON.parse(event.data);
      if (message.type === 'NEW_NOTIFICATION') {
        // Prepend new notifications to the list for immediate visibility
        setNotifications(prev => [message.data, ...prev]);
        setUnreadCount(prev => prev + 1);
        
        // Design Decision: Trigger native browser notification if permission is granted
        // for an omni-channel user experience.
        if (Notification.permission === "granted") {
          new Notification(message.data.title, { body: message.data.message });
        }
      }
    };

    // Cleanup connection on unmount or user switch to prevent memory leaks
    return () => ws.close();
  }, [currentUser]);

  /**
   * Updates notification status to 'read' in the database.
   */
  const markAsRead = async (id) => {
    try {
      await axios.patch(`http://localhost:8005/notifications/${id}/status/${currentUser.id}`, { is_read: true });
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error marking as read:", error);
    }
  };

  /**
   * Bulk updates all unread notifications.
   * In a high-traffic system, this should be replaced by a bulk API endpoint.
   */
  const markAllAsRead = async () => {
    const unread = notifications.filter(n => !n.is_read);
    for (const n of unread) {
      await markAsRead(n.id);
    }
  };

  return (
    <div className="notif-center">
      {/* Trigger Button with animated unread badge */}
      <button 
        className="glass" 
        style={{ padding: '0.6rem', position: 'relative', border: 'none', cursor: 'pointer', color: 'white' }}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Bell size={24} />
        {unreadCount > 0 && (
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="notif-badge"
          >
            {unreadCount}
          </motion.div>
        )}
      </button>

      {/* Dropdown Panel with Glassmorphism and Framer Motion transitions */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="glass notif-panel dropdown-panel"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0 }}>Notifications</h3>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                {unreadCount > 0 && (
                  <button onClick={markAllAsRead} style={{ background: 'transparent', border: 'none', color: '#6366f1', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <CheckCircle2 size={14} /> Mark all read
                  </button>
                )}
                <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer' }}>
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Empty state handling */}
            {notifications.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '3rem 1rem', color: '#64748b' }}>
                <Inbox size={48} style={{ marginBottom: '1rem', opacity: 0.5 }} />
                <p>No notifications yet</p>
              </div>
            ) : (
              notifications.map((notif) => (
                <motion.div 
                  layout
                  key={notif.id} 
                  className={`notif-item ${!notif.is_read ? 'unread' : ''}`}
                  onClick={() => !notif.is_read && markAsRead(notif.id)}
                >
                  <div className="notif-title">{notif.title}</div>
                  <div className="notif-msg">{notif.message}</div>
                  <div className="notif-time">
                    {new Date(notif.created_at).toLocaleString([], { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
                  </div>
                </motion.div>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default NotificationCenter;
