import Link from 'next/link';
import Brand from './Brand';
import { initials, relativeDate } from '../utils/format';

export default function Sidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  user,
  onSettings,
  onLogout,
  search,
  onSearch,
  open,
  onClose
}) {
  const filtered = conversations.filter((conversation) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return (
      conversation.title.toLowerCase().includes(query) ||
      (conversation.lastMessage || '').toLowerCase().includes(query)
    );
  });

  return (
    <>
      {open && (
        <button
          type="button"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-ink/50 backdrop-blur-sm lg:hidden"
          aria-label="Close menu"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[292px] flex-col border-r border-ink bg-panel transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-ink px-5 py-4">
          <Brand href="/chat" />
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center border border-ink font-mono text-sm lg:hidden"
            aria-label="Close menu"
          >
            ×
          </button>
        </div>

        <div className="space-y-3 p-4">
          <button type="button" onClick={onNew} className="btn-primary w-full">
            <span aria-hidden="true">+</span> New conversation
          </button>
          <input
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search transmissions"
            className="field py-2 text-xs"
          />
        </div>

        <div className="flex items-center justify-between px-4 pb-2">
          <span className="label">Archive</span>
          <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
            {conversations.length} saved
          </span>
        </div>

        <div className="flex-1 space-y-1 overflow-y-auto px-3 pb-3">
          {filtered.length === 0 && (
            <div className="border border-dashed border-ink/30 p-4 text-xs leading-5 text-muted">
              {conversations.length === 0
                ? 'No conversations yet. Start a new one and it will appear here.'
                : 'Nothing matches that search.'}
            </div>
          )}

          {filtered.map((conversation) => {
            const active = conversation._id === activeId;
            return (
              <div
                key={conversation._id}
                className={`group relative border transition-colors ${
                  active
                    ? 'border-ink bg-acid text-night shadow-hard-sm'
                    : 'border-transparent hover:border-ink hover:bg-surface'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    onSelect(conversation._id);
                    onClose();
                  }}
                  className="w-full px-3 py-3 pr-8 text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-[11px] font-bold uppercase tracking-[0.06em]">
                      {conversation.title}
                    </span>
                    <span className="shrink-0 font-mono text-[8px] uppercase tracking-[0.1em] opacity-60">
                      {relativeDate(conversation.updatedAt)}
                    </span>
                  </div>
                  <p className={`mt-1 truncate text-[11px] ${active ? 'text-night/70' : 'text-muted'}`}>
                    {conversation.lastMessage || 'No messages yet'}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    onDelete(conversation._id);
                  }}
                  className={`absolute right-1.5 top-1/2 hidden h-6 w-6 -translate-y-1/2 items-center justify-center border border-ink font-mono text-[10px] group-hover:flex ${
                    active ? 'bg-night text-acid' : 'bg-panel text-ink hover:bg-ember hover:text-night'
                  }`}
                  aria-label={`Delete ${conversation.title}`}
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>

        <div className="border-t border-ink p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center border border-ink bg-ember font-mono text-[10px] font-bold text-night">
              {initials(user.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{user.name}</p>
              <p className="label truncate">{user.role === 'admin' ? 'Admin desk' : 'Member'}</p>
            </div>
          </div>

          <button type="button" onClick={onSettings} className="btn-small w-full bg-surface">
            Personalize
          </button>

          <div className="mt-2 grid grid-cols-2 gap-2">
            {user.role === 'admin' && (
              <Link href="/admin" className="btn-small bg-surface hover:bg-ink hover:text-surface">
                Admin
              </Link>
            )}
            <button
              type="button"
              onClick={onLogout}
              className={`btn-small bg-surface hover:bg-ink hover:text-surface ${
                user.role === 'admin' ? '' : 'col-span-2'
              }`}
            >
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
