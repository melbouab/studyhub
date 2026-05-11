'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/context/AuthContext';
import { messagesApi, usersApi } from '@/lib/api';
import { Message, LeaderboardUser } from '@/types';

export default function MessagesPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [contacts, setContacts] = useState<LeaderboardUser[]>([]);
  const [activeContactId, setActiveContactId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch contacts (using leaderboard as a proxy for all users)
  useEffect(() => {
    if (isAuthenticated) {
      usersApi.getLeaderboard().then(data => {
        // Exclude self from contacts
        setContacts(data.filter(c => c.id !== user?.id));
      }).catch(console.error);
    }
  }, [isAuthenticated, user?.id]);

  // Polling for active conversation
  useEffect(() => {
    if (!activeContactId) return;

    const fetchMessages = () => {
      messagesApi.getConversation(activeContactId)
        .then(setMessages)
        .catch(console.error);
    };

    fetchMessages(); // initial fetch
    const interval = setInterval(fetchMessages, 5000); // Poll every 5 seconds

    return () => clearInterval(interval);
  }, [activeContactId]);

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeContactId) return;

    try {
      const msg = await messagesApi.sendMessage({
        receiverId: activeContactId,
        content: newMessage
      });
      setMessages(prev => [...prev, msg]);
      setNewMessage('');
    } catch (err) {
      console.error('Failed to send message', err);
    }
  };

  if (isLoading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;
  if (!isAuthenticated) return <div style={{ padding: '2rem', textAlign: 'center' }}>Please login to access messages.</div>;

  const activeContact = contacts.find(c => c.id === activeContactId);

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 100px)', backgroundColor: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', margin: '1rem', border: '1px solid #eaeaea' }}>
      
      {/* Left Sidebar: Contacts */}
      <div style={{ width: '300px', borderRight: '1px solid #eee', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '1.2rem', borderBottom: '1px solid #eee', fontWeight: 'bold', fontSize: '1.1rem', backgroundColor: '#fafafa' }}>
          Conversations
        </div>
        <div style={{ overflowY: 'auto', flex: 1 }}>
          {contacts.map(c => (
            <div 
              key={c.id} 
              onClick={() => setActiveContactId(c.id)}
              style={{ 
                padding: '1rem', borderBottom: '1px solid #eee', cursor: 'pointer',
                backgroundColor: activeContactId === c.id ? '#f0f7ff' : 'white',
                display: 'flex', alignItems: 'center', gap: '1rem',
                transition: 'background-color 0.2s'
              }}
            >
              <div style={{ width: '45px', height: '45px', borderRadius: '50%', backgroundColor: '#0066cc', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.1rem' }}>
                {c.firstName[0]}{c.lastName[0]}
              </div>
              <div>
                <div style={{ fontWeight: 'bold', color: '#333' }}>{c.firstName} {c.lastName}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Area: Chat Window */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: '#fdfdfd' }}>
        {activeContactId ? (
          <>
            {/* Chat Header */}
            <div style={{ padding: '1.2rem', backgroundColor: 'white', borderBottom: '1px solid #eee', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '1.1rem' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#0066cc', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.9rem', fontWeight: 'bold' }}>
                {activeContact?.firstName[0]}{activeContact?.lastName[0]}
              </div>
              {activeContact?.firstName} {activeContact?.lastName}
            </div>

            {/* Messages Area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {messages.length === 0 ? (
                <div style={{ textAlign: 'center', color: '#888', marginTop: '3rem', fontSize: '1.1rem' }}>No messages yet. Say hi! 👋</div>
              ) : (
                messages.map(m => {
                  const isMine = m.sender.id === user?.id;
                  return (
                    <div key={m.id} style={{ alignSelf: isMine ? 'flex-end' : 'flex-start', maxWidth: '70%' }}>
                      <div style={{ 
                        backgroundColor: isMine ? '#0066cc' : '#e9ecef', 
                        color: isMine ? 'white' : '#333',
                        padding: '0.8rem 1.2rem', 
                        borderRadius: '18px', 
                        borderBottomRightRadius: isMine ? '4px' : '18px',
                        borderBottomLeftRadius: isMine ? '18px' : '4px',
                        boxShadow: '0 2px 5px rgba(0,0,0,0.05)',
                        fontSize: '0.95rem',
                        lineHeight: '1.4'
                      }}>
                        {m.content}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#999', marginTop: '6px', textAlign: isMine ? 'right' : 'left' }}>
                        {m.createdAt}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} style={{ padding: '1.2rem', backgroundColor: 'white', borderTop: '1px solid #eee', display: 'flex', gap: '1rem' }}>
              <input 
                type="text" 
                placeholder="Type a message..." 
                value={newMessage}
                onChange={e => setNewMessage(e.target.value)}
                style={{ flex: 1, padding: '0.9rem 1.2rem', borderRadius: '24px', border: '1px solid #e1e4e8', outline: 'none', fontSize: '1rem' }}
              />
              <button 
                type="submit" 
                disabled={!newMessage.trim()}
                style={{ padding: '0 1.8rem', backgroundColor: '#0066cc', color: 'white', border: 'none', borderRadius: '24px', fontWeight: 'bold', fontSize: '1rem', cursor: newMessage.trim() ? 'pointer' : 'not-allowed', opacity: newMessage.trim() ? 1 : 0.5, transition: 'opacity 0.2s' }}
              >
                Send
              </button>
            </form>
          </>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#888', fontSize: '1.2rem', backgroundColor: '#fafafa' }}>
            Select a conversation to start chatting
          </div>
        )}
      </div>
    </div>
  );
}
