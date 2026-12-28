import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, Send, Sparkles, Store as StoreIcon, X } from 'lucide-react';
import productPlaceholder from '../../../assets/placeholders/product.svg';
import storeLogoPlaceholder from '../../../assets/placeholders/store-logo.svg';
import {
  finishConversation,
  getMessages,
  openConversation,
  sendMessage,
} from '../../../services/zahid/conversationService';
import { useAuthUser } from '../../../services/zahid/useAuthUser';
import type { AssistantChatMessage } from '../../../types/zahid';

const WELCOME: AssistantChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: "Hi! Tell me what you're looking for and I'll suggest matching products or stores.",
};

export function ShoppingAssistant() {
  const { user } = useAuthUser();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<AssistantChatMessage[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const loadedRef = useRef(false);
  const nextIdRef = useRef(1);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open || !user || loadedRef.current) return;
    loadedRef.current = true;
    let active = true;

    openConversation()
      .then(() => getMessages())
      .then((history) => {
        if (!active || history.length === 0) return;
        setMessages(history.map((msg) => ({
          id: String(msg.id),
          role: msg.role,
          content: msg.content,
        })));
      })
      .catch((error: unknown) => {
        if (!active) return;
        loadedRef.current = false;
        setMessages((current) => [...current, {
          id: `load-error-${nextIdRef.current++}`,
          role: 'assistant',
          content: error instanceof Error ? error.message : 'Conversation history could not be loaded.',
        }]);
      });

    return () => { active = false; };
  }, [open, user]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [open, messages, loading]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = input.trim();
    if (!text || loading) return;
    if (!user) {
      setMessages((previous) => [...previous, {
        id: `login-${nextIdRef.current++}`,
        role: 'assistant',
        content: 'Please sign in to use the saved shopping conversation.',
      }]);
      setInput('');
      return;
    }

    const userId = `u-${nextIdRef.current++}`;
    const assistantId = `a-${nextIdRef.current++}`;

    setMessages((prev) => [...prev, { id: userId, role: 'user', content: text }]);
    setInput('');
    setLoading(true);

    try {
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
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: assistantId,
          role: 'assistant',
          content: error instanceof Error ? error.message : 'Could not send message.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleReset() {
    if (!user) {
      setMessages([WELCOME]);
      return;
    }
    if (!window.confirm('Clear the saved conversation history? This cannot be undone.')) return;

    setLoading(true);
    try {
      await finishConversation();
      loadedRef.current = false;
      setMessages([WELCOME]);
    } catch (error) {
      setMessages((previous) => [...previous, {
        id: `clear-error-${nextIdRef.current++}`,
        role: 'assistant',
        content: error instanceof Error ? error.message : 'Conversation history could not be cleared.',
      }]);
    } finally {
      setLoading(false);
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
                {user && <p className="text-[11px] text-blue-100">{user.name}</p>}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button type="button" onClick={() => void handleReset()} aria-label="Clear saved conversation" title="Clear saved conversation" className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white">
                <RotateCcw size={16} />
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white">
                <X size={18} />
              </button>
            </div>
          </header>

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
                          <p className="truncate text-[11px] text-gray-500">{store.city}</p>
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
