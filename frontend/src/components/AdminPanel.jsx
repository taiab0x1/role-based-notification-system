import React, { useState } from 'react';
import axios from 'axios';
import { Send, Users, ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * AdminPanel Component
 * Provides a specialized interface for administrators to broadcast notifications.
 * Features include multi-role targeting and real-time feedback.
 */
const AdminPanel = () => {
  // UI State management
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRoles, setTargetRoles] = useState(['all']); // Defaults to broadcasting to everyone
  const [isSending, setIsSending] = useState(false);
  const [success, setSuccess] = useState(false);

  // Available roles defined in the system
  const roles = ["Admin", "Manager", "Editor", "Viewer", "Support"];

  /**
   * Toggles role selection for the target audience.
   * Design Decision: Selecting 'all' clears specific roles to simplify the mental model
   * for the admin. Selecting a specific role automatically removes 'all'.
   */
  const toggleRole = (role) => {
    if (role === 'all') {
      setTargetRoles(['all']);
      return;
    }
    
    // Remove 'all' if we're picking specific roles
    let newRoles = [...targetRoles].filter(r => r !== 'all');
    
    if (newRoles.includes(role)) {
      // Unselect role
      newRoles = newRoles.filter(r => r !== role);
      // Fallback to 'all' if no roles are selected
      if (newRoles.length === 0) newRoles = ['all'];
    } else {
      // Add role to selection
      newRoles.push(role);
    }
    setTargetRoles(newRoles);
  };

  /**
   * Handles notification dispatch to the backend.
   * Communicates with the FastAPI server to broadcast via WebSockets.
   */
  const handleSend = async (e) => {
    e.preventDefault();
    setIsSending(true);
    setSuccess(false);
    
    try {
      // Design Decision: We use a centralized backend endpoint that handles 
      // both database persistence and real-time WebSocket broadcasting.
      await axios.post('http://localhost:8005/notifications', {
        title,
        message,
        target_roles: targetRoles
      });
      
      // Clear form on success
      setTitle('');
      setMessage('');
      setSuccess(true);
      
      // Reset success message after a few seconds
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("Error sending notification:", error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="glass card"
    >
      {/* Header section with brand icon */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
        <ShieldAlert className="role-admin" size={28} />
        <h2 style={{ margin: 0 }}>Admin Broadcast</h2>
      </div>

      <form onSubmit={handleSend}>
        {/* Title Input Field */}
        <div className="input-group">
          <label>Notification Title</label>
          <input 
            type="text" 
            placeholder="System Update, Security Alert, etc." 
            value={title} 
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>

        {/* Message Textarea */}
        <div className="input-group">
          <label>Message Content</label>
          <textarea 
            rows="4" 
            placeholder="Type your message here..." 
            value={message} 
            onChange={(e) => setMessage(e.target.value)}
            required
          />
        </div>

        {/* Audience Selector
            Design Decision: Uses a horizontal scrollable row to keep the interface
            compact while supporting any number of roles.
        */}
        <div className="input-group">
          <label>Target Audience</label>
          <div className="role-selector-container">
            <button 
              type="button"
              className={`btn ${targetRoles.includes('all') ? 'btn-primary' : 'glass'}`}
              style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem', whiteSpace: 'nowrap' }}
              onClick={() => toggleRole('all')}
            >
              All Users
            </button>
            {roles.map(role => (
              <button 
                key={role}
                type="button"
                className={`btn ${targetRoles.includes(role) && !targetRoles.includes('all') ? 'btn-primary' : 'glass'}`}
                style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem', whiteSpace: 'nowrap' }}
                onClick={() => toggleRole(role)}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* Submission Button */}
        <button 
          type="submit" 
          className="btn btn-primary" 
          disabled={isSending || !title || !message}
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
        >
          {isSending ? 'Sending...' : (
            <>
              <Send size={18} /> Dispatch Notification
            </>
          )}
        </button>

        {/* Success feedback animation */}
        {success && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            style={{ color: '#10b981', marginTop: '1rem', textAlign: 'center', fontWeight: 600 }}
          >
            Notification broadcasted successfully!
          </motion.div>
        )}
      </form>
    </motion.div>
  );
};

export default AdminPanel;
