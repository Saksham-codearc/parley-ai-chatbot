import { useEffect, useState } from 'react';
import { formatTime } from '../utils/format';

export default function ChatMessage({ message, index, botName, onRate }) {
  const isUser = message.role === 'user';
  const [rated, setRated] = useState(message.rating || 0);
  const [feedback, setFeedback] = useState(message.feedback || '');
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    setRated(message.rating || 0);
    setFeedback(message.feedback || '');
  }, [message.rating, message.feedback]);

  const submitRating = (value) => {
    setRated(value);
    setShowFeedback(value <= 3);
    onRate(message._id, value, feedback);
  };

  const submitFeedback = (event) => {
    event.preventDefault();
    if (!rated) return;
    onRate(message._id, rated, feedback);
    setShowFeedback(false);
  };

  return (
    <article className={`flex animate-rise gap-3 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className="mt-1 hidden h-8 w-8 shrink-0 items-center justify-center border border-ink bg-panel font-mono text-[9px] sm:flex">
        {isUser ? 'YOU' : String(index + 1).padStart(2, '0')}
      </div>

      <div className={`flex min-w-0 max-w-[88%] flex-col sm:max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}>
        <div className="mb-1.5 flex w-full items-center justify-between gap-4">
          <span className="label">{isUser ? 'Outbound' : `${botName} / response`}</span>
          <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em] text-muted">
            {formatTime(message.createdAt)}
          </span>
        </div>

        <div
          className={`whitespace-pre-wrap border border-ink px-4 py-3 text-[13.5px] leading-7 ${
            isUser ? 'bg-ember text-night shadow-hard-sm' : 'bg-panel text-ink shadow-hard-sm'
          }`}
        >
          {message.content}
        </div>

        {!isUser && (
          <div className="mt-2 w-full">
            <div className="flex flex-wrap items-center gap-2">
              <span className="label">Rate</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => submitRating(value)}
                    className={`h-5 w-5 border border-ink font-mono text-[9px] transition-colors ${
                      rated >= value
                        ? 'bg-acid text-night'
                        : 'bg-transparent text-muted hover:bg-panel hover:text-ink'
                    }`}
                    aria-label={`Rate ${value} out of 5`}
                  >
                    {value}
                  </button>
                ))}
              </div>
              {rated > 0 && (
                <button
                  type="button"
                  onClick={() => setShowFeedback((value) => !value)}
                  className="font-mono text-[9px] uppercase tracking-[0.14em] text-muted underline decoration-ember decoration-2 underline-offset-4 hover:text-ink"
                >
                  {showFeedback ? 'Hide note' : 'Add note'}
                </button>
              )}
            </div>

            {showFeedback && (
              <form onSubmit={submitFeedback} className="mt-2 flex max-w-md gap-2">
                <input
                  value={feedback}
                  onChange={(event) => setFeedback(event.target.value)}
                  placeholder="What worked or what missed?"
                  maxLength={500}
                  className="field py-2 text-xs"
                />
                <button type="submit" className="btn-small shrink-0 bg-ink text-surface">
                  Send
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
