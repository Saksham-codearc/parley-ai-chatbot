import { useEffect, useRef, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import Sidebar from '../components/Sidebar';
import ChatMessage from '../components/ChatMessage';
import Composer from '../components/Composer';
import SettingsPanel from '../components/SettingsPanel';
import * as authService from '../services/authService';
import * as chatService from '../services/chatService';
import { clearSession, getToken, updateStoredUser } from '../utils/auth';
import { applyTheme, savedTheme } from '../utils/theme';
import { getSocket, resetSocket } from '../utils/socket';

const prompts = [
  'Help me sharpen an idea',
  'Draft a short professional email',
  'Give me a creative writing prompt',
  'Explain something simply'
];

function mergeMessages(current, incoming) {
  const map = new Map(current.map((message) => [String(message._id), message]));
  incoming.forEach((message) => map.set(String(message._id), message));
  return [...map.values()].sort(
    (first, second) => new Date(first.createdAt) - new Date(second.createdAt)
  );
}

export default function ChatPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const activeIdRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace('/login');
      return undefined;
    }

    let alive = true;

    (async () => {
      try {
        const { user: current } = await authService.me();
        if (!alive) return;

        setUser(current);
        applyTheme(current.preferences?.theme || savedTheme());
        updateStoredUser(current);

        const list = await chatService.listConversations();
        if (!alive) return;

        setConversations(list);
        if (list.length) {
          setActiveId(list[0]._id);
          activeIdRef.current = list[0]._id;
        }
      } catch {
        if (!alive) return;
        clearSession();
        router.replace('/login');
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [router]);

  useEffect(() => {
    activeIdRef.current = activeId;
    if (!activeId) {
      setMessages([]);
      setTyping(false);
      return undefined;
    }

    let alive = true;
    const socket = getSocket();
    setMessages([]);
    setLoadingMessages(true);
    socket.emit('conversation:join', activeId);

    chatService
      .getConversation(activeId)
      .then(({ messages: rows }) => {
        if (alive) setMessages((current) => mergeMessages(current, rows));
      })
      .catch((err) => {
        if (alive) setError(err.message);
      })
      .finally(() => {
        if (alive) setLoadingMessages(false);
      });

    return () => {
      alive = false;
      socket.emit('conversation:leave', activeId);
    };
  }, [activeId]);

  useEffect(() => {
    const socket = getSocket();

    const onMessage = (message) => {
      const conversationId = String(message.conversation);

      if (conversationId !== String(activeIdRef.current)) {
        setConversations((current) =>
          current
            .map((conversation) =>
              String(conversation._id) === conversationId
                ? {
                    ...conversation,
                    lastMessage: message.content,
                    updatedAt: message.createdAt
                  }
                : conversation
            )
            .sort((first, second) => new Date(second.updatedAt) - new Date(first.updatedAt))
        );
        return;
      }

      setMessages((current) => mergeMessages(current, [message]));
      if (message.role === 'assistant') setTyping(false);
    };

    const onTyping = (payload) => {
      if (String(payload.conversationId) === String(activeIdRef.current)) {
        setTyping(Boolean(payload.typing));
      }
    };

    const onConversation = (payload) => {
      const { conversationId, ...updates } = payload;
      setConversations((current) =>
        current
          .map((conversation) =>
            String(conversation._id) === String(conversationId)
              ? { ...conversation, ...updates }
              : conversation
          )
          .sort((first, second) => new Date(second.updatedAt) - new Date(first.updatedAt))
      );
    };

    const onError = (payload) => setError(payload.message);
    const onConnect = () => {
      if (activeIdRef.current) socket.emit('conversation:join', activeIdRef.current);
    };

    socket.on('message:new', onMessage);
    socket.on('ai:typing', onTyping);
    socket.on('conversation:updated', onConversation);
    socket.on('chat:error', onError);
    socket.on('connect', onConnect);

    return () => {
      socket.off('message:new', onMessage);
      socket.off('ai:typing', onTyping);
      socket.off('conversation:updated', onConversation);
      socket.off('chat:error', onError);
      socket.off('connect', onConnect);
    };
  }, []);

  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTo({ top: element.scrollHeight, behavior: 'smooth' });
  }, [messages, typing, loadingMessages]);

  const startConversation = async () => {
    setError('');
    const empty = conversations.find(
      (conversation) => conversation.title === 'New conversation' && !conversation.messageCount
    );

    if (empty) {
      setActiveId(empty._id);
      activeIdRef.current = empty._id;
      setSidebarOpen(false);
      return;
    }

    try {
      const conversation = await chatService.createConversation(user?.preferences?.category);
      setConversations((current) => [conversation, ...current]);
      setActiveId(conversation._id);
      activeIdRef.current = conversation._id;
      setMessages([]);
      setSidebarOpen(false);
    } catch (err) {
      setError(err.message);
    }
  };

  const selectConversation = (id) => {
    if (id === activeId) return;
    setError('');
    setActiveId(id);
    activeIdRef.current = id;
  };

  const removeConversation = async (id) => {
    if (!window.confirm('Delete this conversation and its messages?')) return;

    try {
      await chatService.deleteConversation(id);
      const remaining = conversations.filter((conversation) => conversation._id !== id);
      setConversations(remaining);

      if (activeId === id) {
        const next = remaining[0]?._id || null;
        setActiveId(next);
        activeIdRef.current = next;
        setMessages([]);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const send = async () => {
    const content = input.trim();
    if (!content || sending) return;

    setError('');
    setSending(true);
    setInput('');

    try {
      let conversationId = activeId;

      if (!conversationId) {
        const conversation = await chatService.createConversation(user?.preferences?.category);
        conversationId = conversation._id;
        setConversations((current) => [conversation, ...current]);
        setActiveId(conversationId);
        activeIdRef.current = conversationId;
        setMessages([]);
      }

      const socket = getSocket();

      if (socket.connected) {
        socket.timeout(60000).emit(
          'message:send',
          { conversationId, content },
          (timeout, response) => {
            if (timeout) {
              setError('The reply took too long. Please try again.');
              setSending(false);
              setTyping(false);
              return;
            }

            setSending(false);
            if (!response?.ok) {
              setError(response?.error || 'Message could not be sent.');
              return;
            }

            setMessages((current) =>
              mergeMessages(current, [response.userMessage, response.aiMessage])
            );
            setTyping(false);
          }
        );
      } else {
        setTyping(true);
        const response = await chatService.sendMessage(conversationId, content);
        setMessages((current) =>
          mergeMessages(current, [response.userMessage, response.aiMessage])
        );
        setTyping(false);
        setSending(false);
      }
    } catch (err) {
      setError(err.message);
      setTyping(false);
      setSending(false);
    }
  };

  const rate = async (messageId, rating, feedback) => {
    try {
      const updated = await chatService.rateMessage(messageId, rating, feedback);
      setMessages((current) =>
        current.map((message) => (message._id === messageId ? updated : message))
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const savePreferences = async (preferences) => {
    const { user: updated } = await authService.updatePreferences(preferences);
    setUser(updated);
    updateStoredUser(updated);
    applyTheme(updated.preferences.theme);
  };

  const toggleTheme = async () => {
    const next = user?.preferences?.theme === 'midnight' ? 'dawn' : 'midnight';
    applyTheme(next);
    setUser((current) => ({
      ...current,
      preferences: { ...current.preferences, theme: next }
    }));

    try {
      const { user: updated } = await authService.updatePreferences({ theme: next });
      setUser(updated);
      updateStoredUser(updated);
    } catch {
      setError('Theme saved locally. It will sync when the connection returns.');
    }
  };

  const logout = () => {
    clearSession();
    resetSocket();
    router.replace('/login');
  };

  const botName = user?.preferences?.botName || 'Echo';
  const category = user?.preferences?.category || 'casual';
  const theme = user?.preferences?.theme || 'dawn';

  if (loading || !user) {
    return (
      <div className="flex h-[100dvh] items-center justify-center bg-surface">
        <div className="border border-ink bg-panel px-6 py-4 shadow-hard">
          <p className="label">Opening the desk...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>{botName} — Parley</title>
      </Head>

      <div className="flex h-[100dvh] overflow-hidden bg-surface">
        <Sidebar
          conversations={conversations}
          activeId={activeId}
          onSelect={selectConversation}
          onNew={startConversation}
          onDelete={removeConversation}
          user={user}
          onSettings={() => setSettingsOpen(true)}
          onLogout={logout}
          search={search}
          onSearch={setSearch}
          open={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-ink bg-surface/85 px-4 py-3 backdrop-blur">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex h-9 w-9 shrink-0 items-center justify-center border border-ink bg-panel font-mono text-sm lg:hidden"
                aria-label="Open menu"
              >
                ☰
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 shrink-0 bg-ember" />
                  <h1 className="truncate font-display text-xl font-semibold leading-none">{botName}</h1>
                </div>
                <p className="label mt-1">{typing ? 'Composing a reply...' : 'Online / ready'}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="hidden border border-ink bg-panel px-2 py-1 font-mono text-[9px] uppercase tracking-[0.12em] sm:inline">
                {category}
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                className="flex h-9 w-9 items-center justify-center border border-ink bg-panel font-mono text-sm hover:bg-ink hover:text-surface"
                aria-label="Toggle theme"
              >
                {theme === 'midnight' ? '☀' : '☾'}
              </button>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="btn-small bg-panel hover:bg-ink hover:text-surface"
              >
                Settings
              </button>
            </div>
          </header>

          <main ref={scrollRef} className="flex-1 overflow-y-auto">
            <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
              {loadingMessages ? (
                <div className="py-24 text-center">
                  <p className="label">Opening thread...</p>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex min-h-[58vh] flex-col items-center justify-center text-center">
                  <div className="mb-5 flex h-14 w-14 items-center justify-center border border-ink bg-ember text-night shadow-hard">
                    <span className="font-display text-3xl font-black">P</span>
                  </div>
                  <p className="label mb-3">No transmissions yet</p>
                  <h2 className="font-display text-4xl font-semibold leading-none sm:text-5xl">
                    Start with a spark.
                  </h2>
                  <p className="mt-3 max-w-md text-sm leading-6 text-muted">
                    Ask a question, untangle a thought or hand over a draft. {botName} will meet you
                    in the thread.
                  </p>
                  <div className="mt-7 grid w-full max-w-xl gap-2 sm:grid-cols-2">
                    {prompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => setInput(prompt)}
                        className="border border-ink bg-panel px-4 py-3 text-left text-xs leading-5 shadow-hard-sm transition-colors hover:bg-acid hover:text-night"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {messages.map((message, index) => (
                    <ChatMessage
                      key={message._id}
                      message={message}
                      index={index}
                      botName={botName}
                      onRate={rate}
                    />
                  ))}

                  {typing && (
                    <div className="flex animate-rise items-center gap-3">
                      <div className="hidden h-8 w-8 items-center justify-center border border-ink bg-panel font-mono text-[9px] sm:flex">
                        AI
                      </div>
                      <div className="flex items-center gap-2 border border-ink bg-panel px-3 py-2 shadow-hard-sm">
                        <span className="label">Composing</span>
                        <span className="flex items-center gap-1">
                          <span className="h-1.5 w-1.5 animate-blink bg-ink" />
                          <span
                            className="h-1.5 w-1.5 animate-blink bg-ink"
                            style={{ animationDelay: '150ms' }}
                          />
                          <span
                            className="h-1.5 w-1.5 animate-blink bg-ink"
                            style={{ animationDelay: '300ms' }}
                          />
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </main>

          {error && (
            <div className="flex items-center justify-between gap-4 border-t border-ember bg-ember/10 px-4 py-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ember">
                {error}
              </span>
              <button
                type="button"
                onClick={() => setError('')}
                className="font-mono text-xs text-ember"
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}

          <Composer
            value={input}
            onChange={setInput}
            onSend={send}
            disabled={sending}
            sending={sending}
            category={category}
          />
        </div>

        {settingsOpen && (
          <SettingsPanel
            user={user}
            onClose={() => setSettingsOpen(false)}
            onSave={savePreferences}
          />
        )}
      </div>
    </>
  );
}
