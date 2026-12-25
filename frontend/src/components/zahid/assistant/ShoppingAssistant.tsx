import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LogOut, RotateCcw, Send, Sparkles, Store as StoreIcon, User, X } from 'lucide-react';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import storeLogoPlaceholder from '../../../assets/placeholders/store-logo.svg';
import { clearAuthToken, getAuthToken } from '../../../services/zahid/api';
import { getMe, loginUser, logoutUser, registerUser } from '../../../services/zahid/authService';
import {
  finishConversation,
  getMessages,
  openConversation,
  sendGuestMessage,
  sendMessage,
} from '../../../services/zahid/conversationService';
import type { AssistantChatMessage, ZahidUser } from '../../../types/zahid';

const WELCOME: AssistantChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: "Hi! Tell me what you're looking for and I'll suggest matching products or stores.",
};

export function ShoppingAssistant() {
  const [open, setOpen] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [user, setUser] = useState<ZahidUser | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [messages, setMessages] = useState<AssistantChatMessage[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const nextIdRef = useRef(1);
  const endRef = useRef<HTMLDivElement | null>(null);

  async function loadConversation() {
    await openConversation('Shopping Assistant');
    const history = await getMessages();
    if (history.length === 0) {
      setMessages([WELCOME]);
      return;
    }
    setMessages(history.map((msg) => ({
      id: String(msg.id),
      role: msg.role,
      content: msg.content,
    })));
  }

  useEffect(() => {
    if (!open || !getAuthToken() || user) return;
    let active = true;

    async function init() {
      try {
        const me = await getMe();
        if (!active) return;
        setUser(me);
        await loadConversation();
      } catch {
        clearAuthToken();
      }
    }

    void init();
    return () => {
      active = false;
    };
  }, [open, user]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [open, messages, loading]);

  async function handleAuthSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      const data = authMode === 'login'
        ? await loginUser(email.trim(), password)
        : await registerUser({ name: name.trim(), email: email.trim(), password });

      setUser(data.user);
      setPassword('');
      setShowAuth(false);
      await loadConversation();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleLogout() {
    try {
      await logoutUser();
    } finally {
      setUser(null);
      setMessages([WELCOME]);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userId = `u-${nextIdRef.current++}`;
    const assistantId = `a-${nextIdRef.current++}`;
    const nextHistory = [...messages, { id: userId, role: 'user' as const, content: text }];

    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      if (user) {
        const data = await sendMessage(text);
        const suggestions = data.suggestions;
        setMessages((prev) => [
          ...prev,
          {
            id: assistantId,
            role: 'assistant',
            content: suggestions?.reply || data.content,
            products: suggestions?.products,
            stores: suggestions?.stores,
          },
        ]);
      } else {
        const result = await sendGuestMessage(text, nextHistory);
        setMessages((prev) => [
          ...prev,
          {
            id: assistantId,
            role: 'assistant',
            content: result.reply,
            products: result.products,
            stores: result.stores,
          },
        ]);
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          content: error instanceof Error ? error.message : 'Could not reach the AI server.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleReset() {
    setMessages([WELCOME]);
    if (!user) return;
    try {
      await finishConversation();
    } catch {
      // Keep local reset even if request fails.
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {open && (
        <section
          aria-label="Nexora shopping assistant"
          className="mb-3 flex h-[min(540px,calc(100vh-6rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-primary px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles size={18} />
              <div>
                <h2 className="text-sm font-bold leading-tight">Nexora Assistant</h2>
                <p className="text-[11px] text-blue-100">{user ? user.name : 'Guest mode'}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => void handleReset()} aria-label="Reset chat" title="Reset chat" className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white">
                <RotateCcw size={16} />
              </button>
              {user ? (
                <button type="button" onClick={() => void handleLogout()} aria-label="Sign out" title="Sign out" className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white">
                  <LogOut size={16} />
                </button>
              ) : (
                <button type="button" onClick={() => setShowAuth((prev) => !prev)} aria-label="Sign in" title="Sign in (optional)" className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white">
                  <User size={16} />
                </button>
              )}
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white">
                <X size={18} />
              </button>
            </div>
          </header>

          {showAuth && !user ? (
            <form onSubmit={handleAuthSubmit} className="flex flex-1 flex-col justify-center gap-3 bg-background p-5">
              <h3 className="text-sm font-bold text-gray-900">
                {authMode === 'login' ? 'Sign in to save history' : 'Create a test account'}
              </h3>
              {authMode === 'register' && (
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Full name"
                  className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-900 outline-none focus:border-primary"
                />
              )}
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Email"
                className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-900 outline-none focus:border-primary"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Password"
                className="h-9 rounded-lg border border-gray-200 bg-white px-3 text-xs text-gray-900 outline-none focus:border-primary"
              />
              {authError && <p className="text-xs font-medium text-rose-600">{authError}</p>}
              <button type="submit" disabled={authLoading} className="h-9 rounded-lg bg-primary text-xs font-bold text-white hover:bg-primary-dark disabled:opacity-50">
                {authLoading ? 'Please wait...' : authMode === 'login' ? 'Sign in' : 'Register'}
              </button>
              <button type="button" onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }} className="text-xs font-semibold text-primary hover:underline">
                {authMode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign in'}
              </button>
              <button type="button" onClick={() => setShowAuth(false)} className="text-xs text-gray-500 hover:underline">
                Continue as guest
              </button>
            </form>
          ) : (
            <>
              <div className="flex-1 space-y-3 overflow-y-auto bg-background p-4">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col gap-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                        msg.role === 'user'
                          ? 'rounded-br-sm bg-primary text-white'
                          : 'rounded-bl-sm border border-gray-200 bg-white text-gray-800'
                      }`}
                    >
                      {msg.content}
                    </div>

                    {msg.stores && msg.stores.length > 0 && (
                      <div className="w-full space-y-1.5">
                        <p className="flex items-center gap-1 text-[10px] font-bold uppercase text-gray-500">
                          <StoreIcon size={12} /> Stores
                        </p>
                        {msg.stores.map((store) => (
                          <Link
                            key={store.id}
                            to={`/store/${store.id}`}
                            className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-2 hover:border-primary"
                          >
                            <img
                              src={store.logo || storeLogoPlaceholder}
                              alt=""
                              onError={(event) => { event.currentTarget.src = storeLogoPlaceholder; }}
                              className="h-9 w-9 rounded-lg object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-gray-900">{store.name}</p>
                              <p className="truncate text-[11px] text-gray-500">{[store.category, store.city].filter(Boolean).join(' · ')}</p>
                              <p className="truncate text-[10px] font-semibold text-primary">{store.reason}</p>
                            </div>
                            <ArrowRight size={14} className="shrink-0 text-gray-400" />
                          </Link>
                        ))}
                      </div>
                    )}

                    {msg.products && msg.products.length > 0 && (
                      <div className="w-full space-y-1.5">
                        <p className="flex items-center gap-1 text-[10px] font-bold uppercase text-gray-500">
                          <Sparkles size={12} /> Products
                        </p>
                        {msg.products.map((product) => (
                          <Link
                            key={product.id}
                            to={`/product/${product.id}`}
                            className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-2 hover:border-primary"
                          >
                            <img
                              src={product.image || productPlaceholder}
                              alt=""
                              onError={(event) => { event.currentTarget.src = productPlaceholder; }}
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-gray-900">{product.name}</p>
                              <p className="truncate text-[11px] text-gray-500">
                                <span className="font-bold text-gray-900">{product.price} Mad</span>
                                {product.storeName ? ` · ${product.storeName}` : ''}
                              </p>
                              <p className="truncate text-[10px] font-semibold text-primary">{product.reason}</p>
                            </div>
                            <ArrowRight size={14} className="shrink-0 text-gray-400" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}

                {loading && (
                  <p className="w-fit rounded-2xl border border-gray-200 bg-white px-3.5 py-2 text-xs text-gray-500">
                    Thinking...
                  </p>
                )}
                <div ref={endRef} />
              </div>

              <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-gray-200 bg-white p-3">
                <input
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Ask for a product or store..."
                  aria-label="Message the shopping assistant"
                  className="h-9 min-w-0 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3 text-xs text-gray-900 outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  aria-label="Send message"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white hover:bg-primary-dark disabled:opacity-40"
                >
                  <Send size={15} />
                </button>
              </form>
            </>
          )}
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="ml-auto flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-bold text-white shadow-lg hover:bg-primary-dark"
      >
        {open ? <X size={18} /> : <Sparkles size={18} />}
        <span className="hidden sm:inline">{open ? 'Close' : 'Ask AI'}</span>
      </button>
    </div>
  );
}
