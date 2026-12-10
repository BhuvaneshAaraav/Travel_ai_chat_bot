'use client';

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  ArrowUp, Compass, MapPin, Plane, Plus, MessageCircle, Bookmark, Settings2,
  Globe2, Sparkles, Menu, X, PanelLeftClose, Send, Mountain, Waves,
  Landmark, Wallet, Clock3, Sun, ChevronDown, Copy, Check, MoreHorizontal
} from 'lucide-react';

type Message = { id: string; role: 'user' | 'assistant'; content: string };
type Conversation = { id: string; title: string; messages: Message[]; updatedAt: number };

const suggestions = [
  { icon: <Compass size={18} />, label: 'Plan a trip', prompt: 'Plan a 5-day trip to Kerala for two people. Suggest a balanced itinerary and an estimated budget.' },
  { icon: <Wallet size={18} />, label: 'Travel on a budget', prompt: 'Suggest beautiful places in South India for a 3-day trip under ₹8,000.' },
  { icon: <Mountain size={18} />, label: 'Find destinations', prompt: 'I love mountains, scenic train journeys and peaceful places. Recommend 5 destinations in India.' },
  { icon: <Waves size={18} />, label: 'Weekend escape', prompt: 'Suggest a relaxing weekend getaway from Mysuru with places to visit and approximate travel costs.' },
];

const starterMessages: Message[] = [];
const makeId = () => Math.random().toString(36).slice(2, 10);

export default function ChatApp() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState('');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [copiedId, setCopiedId] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('roamly-conversations');
      if (saved) {
        const parsed = JSON.parse(saved) as Conversation[];
        if (Array.isArray(parsed) && parsed.length) {
          setConversations(parsed);
          setActiveId(parsed[0].id);
          setHydrated(true);
          return;
        }
      }
    } catch { /* ignore invalid local cache */ }
    const first: Conversation = { id: makeId(), title: 'New journey', messages: starterMessages, updatedAt: Date.now() };
    setConversations([first]); setActiveId(first.id); setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem('roamly-conversations', JSON.stringify(conversations));
  }, [conversations, hydrated]);

  const active = conversations.find(c => c.id === activeId) || conversations[0];
  const messages = active?.messages || [];

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  function newChat() {
    const chat: Conversation = { id: makeId(), title: 'New journey', messages: [], updatedAt: Date.now() };
    setConversations(prev => [chat, ...prev]); setActiveId(chat.id); setSidebarOpen(false); setInput('');
  }

  function updateMessages(id: string, next: Message[]) {
    setConversations(prev => prev.map(c => c.id === id ? { ...c, messages: next, updatedAt: Date.now(), title: c.messages.length ? c.title : (next[0]?.content.slice(0, 34) || 'New journey') } : c));
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading || !active) return;
    const userMessage: Message = { id: makeId(), role: 'user', content: trimmed };
    const next = [...messages, userMessage];
    updateMessages(active.id, next); setInput(''); setLoading(true);
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next.map(({ role, content }) => ({ role, content })) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Unable to get a response.');
      updateMessages(active.id, [...next, { id: makeId(), role: 'assistant', content: data.answer }]);
    } catch (error) {
      updateMessages(active.id, [...next, { id: makeId(), role: 'assistant', content: `**I hit a little turbulence.**\n\n${error instanceof Error ? error.message : 'Please try again.'}` }]);
    } finally { setLoading(false); textareaRef.current?.focus(); }
  }

  function handleSubmit(e: FormEvent) { e.preventDefault(); void sendMessage(input); }
  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void sendMessage(input); } }
  async function copyMessage(message: Message) {
    await navigator.clipboard.writeText(message.content); setCopiedId(message.id); setTimeout(() => setCopiedId(''), 1400);
  }

  if (!hydrated || !active) return <div className="loading-screen"><div className="brand-mark"><Plane size={22}/></div><span>Preparing your next adventure…</span></div>;

  return (
    <main className="app-shell">
      {sidebarOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setSidebarOpen(false)} />}
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-top">
          <a className="brand" href="#" onClick={e => e.preventDefault()}><span className="brand-mark"><Plane size={20} strokeWidth={2.5}/></span><span>roamly<span className="brand-dot">.</span></span></a>
          <button className="icon-button sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar"><X size={18}/></button>
        </div>
        <button className="new-chat" onClick={newChat}><Plus size={18}/> <span>New conversation</span><span className="shortcut">⌘ K</span></button>
        <div className="sidebar-section"><div className="section-label">YOUR SPACE</div>
          <button className="nav-item active"><MessageCircle size={17}/><span>AI travel chat</span></button>
          <button className="nav-item" onClick={() => alert('Saved trips are coming soon.')}><Bookmark size={17}/><span>Saved journeys</span><span className="soon-tag">SOON</span></button>
          <button className="nav-item" onClick={() => alert('Destination discovery is coming soon.')}><Globe2 size={17}/><span>Explore destinations</span></button>
        </div>
        <div className="history-section"><div className="section-label">RECENT CHATS</div>
          {conversations.length === 0 ? <p className="empty-history">Your conversations will appear here.</p> : conversations.slice(0, 8).map(chat => <button key={chat.id} className={`history-item ${chat.id === activeId ? 'history-active' : ''}`} onClick={() => { setActiveId(chat.id); setSidebarOpen(false); }}><MessageCircle size={15}/><span>{chat.title}</span></button>)}
        </div>
        <div className="sidebar-bottom">
          <div className="sidebar-tip"><div className="tip-icon"><Sparkles size={16}/></div><div><strong>A world of ideas</strong><p>Tell Roamly what kind of trip you dream about.</p></div></div>
          <div className="profile-row"><div className="avatar">R</div><div className="profile-copy"><strong>Travel explorer</strong><span>Personal workspace</span></div><button className="icon-button" aria-label="Settings" onClick={() => alert('Settings are coming soon.')}><Settings2 size={17}/></button></div>
        </div>
      </aside>

      <section className="main-panel">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-button menu-toggle" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={20}/></button><div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>AI travel chat</strong></div></div>
          <div className="topbar-right"><span className="online-indicator"/><span className="online-label">Your travel companion</span><div className="top-avatar">R</div></div>
        </header>

        <div className={`chat-scroll ${messages.length ? 'has-messages' : ''}`}>
          {messages.length === 0 ? (
            <div className="welcome-wrap">
              <div className="eyebrow"><span className="eyebrow-spark"><Sparkles size={13}/></span> YOUR PERSONAL AI TRAVEL COMPANION</div>
              <h1>Where will your<br/><span>curiosity</span> take you?</h1>
              <p className="welcome-subtitle">Dream it. Plan it. Go live it. Tell me what you have in mind, and let’s make your next journey unforgettable.</p>
              <div className="prompt-label">A LITTLE INSPIRATION TO GET STARTED</div>
              <div className="suggestion-grid">{suggestions.map((item, i) => <button className="suggestion-card" key={item.label} onClick={() => void sendMessage(item.prompt)}><span className={`suggestion-icon suggestion-${i}`}>{item.icon}</span><span className="suggestion-text"><strong>{item.label}</strong><small>{item.prompt.length > 76 ? item.prompt.slice(0, 73) + '…' : item.prompt}</small></span><ArrowUp className="suggestion-arrow" size={16}/></button>)}</div>
              <div className="trust-row"><span><MapPin size={14}/> 190+ countries to explore</span><i/><span><Sparkles size={14}/> Powered by Gemini</span><i/><span><Globe2 size={14}/> Made for curious minds</span></div>
            </div>
          ) : (
            <div className="message-list">
              <div className="conversation-heading"><div><div className="eyebrow"><Sparkles size={13}/> LET’S PLAN SOMETHING GREAT</div><h2>{active.title === 'New journey' ? 'Your next adventure' : active.title}</h2></div><span className="chat-date"><Clock3 size={13}/> Just now</span></div>
              {messages.map(message => <article className={`message-row ${message.role}`} key={message.id}><div className={`message-avatar ${message.role === 'assistant' ? 'roamly-avatar' : 'user-avatar'}`}>{message.role === 'assistant' ? <Plane size={16}/> : 'Y'}</div><div className="message-content"><div className="message-meta"><strong>{message.role === 'assistant' ? 'Roamly' : 'You'}</strong><span>{message.role === 'assistant' ? 'AI travel companion' : 'Just now'}</span></div><div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{message.content}</ReactMarkdown></div>{message.role === 'assistant' && <button className="copy-button" onClick={() => void copyMessage(message)}>{copiedId === message.id ? <Check size={13}/> : <Copy size={13}/>} {copiedId === message.id ? 'Copied' : 'Copy response'}</button>}</div></article>)}
              {loading && <div className="message-row assistant"><div className="message-avatar roamly-avatar"><Plane size={16}/></div><div className="typing-wrap"><div className="message-meta"><strong>Roamly</strong><span>Finding your way…</span></div><div className="typing-indicator"><i/><i/><i/></div></div></div>}
              <div ref={bottomRef}/>
            </div>
          )}
        </div>

        <div className="composer-area"><form className="composer" onSubmit={handleSubmit}><textarea ref={textareaRef} rows={1} value={input} onChange={e => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 140) + 'px'; }} onKeyDown={handleKeyDown} placeholder="Ask me anything about your next trip…" disabled={loading} aria-label="Message Roamly"/><div className="composer-bottom"><div className="composer-hint"><Sparkles size={13}/><span>Travel ideas, itineraries, budgets & more</span></div><button className="send-button" type="submit" disabled={!input.trim() || loading} aria-label="Send message">{loading ? <span className="send-spinner"/> : <ArrowUp size={19}/>}</button></div></form><p className="disclaimer">Roamly can make mistakes. Verify important travel details before you go.</p></div>
      </section>
    </main>
  );
}
