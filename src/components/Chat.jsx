import { Fragment, useEffect, useId, useRef, useState } from 'react';
import { CHAT_API_URL } from '../../site.config.js';
import { person } from '../data/profile.js';
import './Chat.css';

// Dev talks to the local endpoint in vite.config.js; the built site talks to the worker.
// An empty value means no chat button at all, so a deploy without a worker has no dead UI.
export const CHAT_ENDPOINT = import.meta.env.DEV ? `${import.meta.env.BASE_URL}api/chat` : CHAT_API_URL;

const MAX_CHARS = 1000; // the server trims to the same length
const ERRORS = {
  network: 'Couldn’t reach the assistant. Check your connection and try again.',
  empty: 'No answer came back. Try asking again.',
  generic: 'Something went wrong. Try again in a moment.',
  cut: 'The answer was cut off.',
};

// An error whose message is meant for the visitor.
class ChatError extends Error {}

// A round launcher that opens a floating ask bar. Above the bar sits one of: the latest
// answer, the earlier questions, or a "Thinking…" pill while the first words are on the way.
export default function Chat({ endpoint = CHAT_ENDPOINT }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]); // { role, content, error? }
  const [view, setView] = useState('none'); // the card above the bar: 'none' | 'reply' | 'history'
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [tucked, setTucked] = useState(true); // hidden until we know it covers nothing
  const abortRef = useRef(null);
  const rootRef = useRef(null);
  const launcherRef = useRef(null);
  const inputRef = useRef(null);
  const threadRef = useRef(null);
  const confirmRef = useRef(null);
  const refocusLauncher = useRef(false);
  const panelId = useId();
  const titleId = useId();
  const historyId = useId();
  const historyTitleId = useId();
  const confirmTitleId = useId();

  useEffect(() => () => abortRef.current?.abort(), []);

  // While open: focus the question box; Escape or a click elsewhere on the page closes it.
  useEffect(() => {
    if (!open) {
      if (refocusLauncher.current) launcherRef.current?.focus();
      refocusLauncher.current = false;
      return;
    }
    inputRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape' && !confirmRef.current?.open) close();
    };
    const onDown = (e) => {
      if (rootRef.current?.contains(e.target)) return;
      setOpen(false);
      setView('none');
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  // Keep the launcher off the hero's own buttons and links on the first screen.
  // It fades in once they scroll out from underneath.
  useEffect(() => {
    if (open) return;
    const targets = [...document.querySelectorAll('#hero a, #hero button')];
    const gap = 8;
    let frame = 0;
    const check = () => {
      frame = 0;
      const launcher = launcherRef.current;
      if (!launcher) return;
      const r = launcher.getBoundingClientRect();
      setTucked(
        targets.some((t) => {
          const b = t.getBoundingClientRect();
          return (
            b.width > 0 &&
            b.right > r.left - gap &&
            b.left < r.right + gap &&
            b.bottom > r.top - gap &&
            b.top < r.bottom + gap
          );
        }),
      );
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, [open]);

  // Earlier questions open at the newest exchange, and follow an answer as it streams in.
  useEffect(() => {
    const thread = threadRef.current;
    if (thread) thread.scrollTop = thread.scrollHeight;
  }, [view, messages]);

  // Closing leaves only the launcher; earlier answers stay under "Earlier questions".
  function close() {
    refocusLauncher.current = true;
    setOpen(false);
    setView('none');
  }

  // `history` is what the visitor sees, ending with their question.
  async function run(history) {
    const controller = new AbortController();
    abortRef.current = controller;
    setBusy(true);
    setView('reply');
    setMessages([...history, { role: 'assistant', content: '' }]);
    const payload = history.filter((m) => !m.error && m.content).map(({ role, content }) => ({ role, content }));
    // Ignore anything from a request the visitor has stopped or cleared.
    const update = (patch) => {
      if (controller.signal.aborted) return;
      setMessages((prev) => [...prev.slice(0, -1), { ...prev.at(-1), ...patch }]);
    };

    let answer = '';
    try {
      let res;
      try {
        res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: payload }),
          signal: controller.signal,
        });
      } catch (err) {
        if (err.name === 'AbortError') throw err;
        throw new ChatError(ERRORS.network);
      }
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new ChatError(data?.error || ERRORS.generic);
      }
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        answer += value;
        update({ content: answer });
      }
      if (!answer.trim()) throw new ChatError(ERRORS.empty);
    } catch (err) {
      if (err.name === 'AbortError') {
        // Stopped by the visitor: keep what arrived, or drop the empty answer.
        if (!answer) setMessages((prev) => (prev.at(-1)?.role === 'assistant' && !prev.at(-1).content ? prev.slice(0, -1) : prev));
      } else {
        const error = answer.trim() ? ERRORS.cut : err instanceof ChatError ? err.message : ERRORS.generic;
        update({ content: answer, error });
      }
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setBusy(false);
      }
    }
  }

  function ask(text) {
    const question = text.trim().slice(0, MAX_CHARS);
    if (!question || busy) return;
    setDraft('');
    run([...messages, { role: 'user', content: question }]);
  }

  // Ask the last question again (also the retry after an error).
  function rethink() {
    if (busy || messages.at(-1)?.role !== 'assistant') return;
    run(messages.slice(0, -1));
  }

  function stop() {
    abortRef.current?.abort();
    inputRef.current?.focus();
  }

  function clearAll() {
    abortRef.current?.abort();
    abortRef.current = null;
    setBusy(false);
    setMessages([]);
    setView('none');
    confirmRef.current?.close();
    inputRef.current?.focus();
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      ask(draft);
    }
  }

  const last = messages.at(-1);
  const answer = last?.role === 'assistant' && (last.content || last.error) ? last : null;
  const waiting = busy && last?.role === 'assistant' && !last.content;
  const streaming = busy && !waiting;
  // Read the whole answer out once it has finished arriving.
  const spoken = busy ? '' : answer ? plain(answer.content) + (answer.error ? ` ${answer.error}` : '') : '';

  return (
    <div className="chat" ref={rootRef} data-tucked={tucked && !open ? '' : undefined}>
      {open ? (
        <section className="chat__dock" id={panelId} role="dialog" aria-labelledby={titleId}>
          <h2 id={titleId} className="sr-only">
            Ask my resume
          </h2>
          <p className="sr-only" role="status">
            {waiting ? 'Thinking…' : spoken}
          </p>

          {view === 'history' && messages.length > 0 && (
            <section className="chat__card chat__history" id={historyId} aria-labelledby={historyTitleId}>
              <header className="chat__history-head">
                <h3 id={historyTitleId}>Earlier questions</h3>
                <button
                  className="chat__btn"
                  type="button"
                  aria-label="Clear questions"
                  data-tip="Clear questions"
                  data-tip-end=""
                  onClick={() => confirmRef.current?.showModal()}
                >
                  <Icon name="broom" />
                </button>
              </header>
              <div
                className="chat__thread"
                ref={threadRef}
                role="region"
                aria-labelledby={historyTitleId}
                tabIndex={0}
              >
                <p className="chat__greet">
                  Hi! Ask me about {person.givenName}’s experience, projects, skills or education.
                </p>
                {messages.map((m, i) =>
                  m.role === 'user' ? (
                    <p key={i} className="chat__q">
                      <Icon name="reply" size={14} />
                      <span>
                        <span className="sr-only">You asked: </span>
                        {m.content}
                      </span>
                    </p>
                  ) : m.content || m.error ? (
                    <div key={i} className="chat__a">
                      <Rich text={m.content} />
                      {m.error && <p className="chat__err">{m.error}</p>}
                    </div>
                  ) : null,
                )}
              </div>
            </section>
          )}

          {view === 'reply' && answer && (
            <section className="chat__card chat__reply" aria-label="Latest answer">
              <div className="chat__answer">
                <Rich text={answer.content} />
                {answer.error && <p className="chat__err">{answer.error}</p>}
              </div>
              <button className="chat__btn chat__x" type="button" aria-label="Hide answer" onClick={() => setView('none')}>
                <Icon name="close" />
              </button>
              {!busy && (
                <div className="chat__actions">
                  <button className="chat__chip" type="button" onClick={rethink}>
                    {answer.error ? 'Try again' : 'Rethink this'}
                  </button>
                </div>
              )}
            </section>
          )}

          {waiting && (
            <div className="chat__thinking">
              <span className="chat__dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span aria-hidden="true">Thinking…</span>
              <button className="chat__btn chat__btn--sm" type="button" aria-label="Stop answer" onClick={stop}>
                <Icon name="stop" size={16} />
              </button>
            </div>
          )}

          <form
            className="chat__bar"
            onSubmit={(e) => {
              e.preventDefault();
              ask(draft);
            }}
          >
            {messages.length === 0 && <p className="chat__note">AI answers from my resume. They can be wrong.</p>}
            <div className="chat__row">
              {messages.length > 0 && (
                <button
                  className="chat__btn chat__toggle"
                  type="button"
                  aria-label="Earlier questions"
                  data-tip="Earlier questions"
                  aria-expanded={view === 'history'}
                  aria-controls={view === 'history' ? historyId : undefined}
                  onClick={() => setView((v) => (v === 'history' ? 'none' : 'history'))}
                >
                  <Icon name={view === 'history' ? 'down' : 'up'} />
                </button>
              )}
              <label className="sr-only" htmlFor={`${panelId}-q`}>
                Your question
              </label>
              <textarea
                id={`${panelId}-q`}
                ref={inputRef}
                rows={1}
                maxLength={MAX_CHARS}
                placeholder="Ask about my experience"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={onKeyDown}
              />
              {streaming ? (
                <button className="chat__btn" type="button" onClick={stop} aria-label="Stop answer">
                  <Icon name="stop" size={16} />
                </button>
              ) : (
                <button className="chat__btn chat__send" type="submit" disabled={busy || !draft.trim()} aria-label="Send question">
                  <Icon name="send" />
                </button>
              )}
            </div>
          </form>
        </section>
      ) : (
        <button
          ref={launcherRef}
          className="chat__launcher"
          type="button"
          aria-label="Ask my resume"
          aria-expanded="false"
          onClick={() => setOpen(true)}
        >
          <Icon name="chat" size={22} />
        </button>
      )}

      <dialog
        ref={confirmRef}
        className="chat__confirm"
        aria-labelledby={confirmTitleId}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="chat__confirm-body">
          <h3 id={confirmTitleId}>Clear your questions on this page?</h3>
          <p>The answers go with them, and you can’t get them back.</p>
          <div className="chat__confirm-actions">
            <button className="chat__chip" type="button" onClick={() => confirmRef.current?.close()}>
              Cancel
            </button>
            <button className="chat__danger" type="button" onClick={clearAll}>
              Clear
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}

// Markdown marks and line breaks out, for the screen reader.
function plain(text = '') {
  return text.replace(/[*`#]/g, '').replace(/\s+/g, ' ').trim();
}

const ICONS = {
  chat: 'M15.5 8.5a6 6 0 1 0-9.8 4.6L5 16.5l3.2-1.6 M17.5 17.75a3.5 3.5 0 1 1 3.5-3.5v3.5z',
  close: 'M6 6l12 12M18 6L6 18',
  send: 'M19 5v6a3 3 0 0 1-3 3H6 M10 10l-4 4 4 4',
  stop: 'M8 8h8v8H8z',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  reply: 'M7 20v-6a5 5 0 0 1 5-5h6',
  broom:
    'M19.5 4.5l-6 6 M9 10l5 5 M9 10c-2.4 2.4-4 5.5-4.5 9.5 4-.5 7.1-2.1 9.5-4.5 M8.5 17l1.5-1.5 M11 18.5l1.25-1.25',
};

function Icon({ name, size = 20 }) {
  const filled = name === 'stop';
  return (
    <svg className="chat__svg" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <path
        d={ICONS[name]}
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// A small, safe Markdown subset for answers: paragraphs, "-"/"1." lists, **bold**,
// `code`, [links](https://…), bare URLs and email addresses. Builds React elements,
// never HTML strings, so nothing the model writes can inject markup.
const INLINE =
  /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)|(https?:\/\/[^\s<>()]*[^\s<>().,;:!?'"])|([\w.+-]+@[\w-]+(?:\.[\w-]+)+)/g;

function inline(text) {
  const out = [];
  let at = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > at) out.push(text.slice(at, m.index));
    const [, bold, code, label, href, url, email] = m;
    const k = m.index;
    if (bold) out.push(<strong key={k}>{bold}</strong>);
    else if (code) out.push(<code key={k}>{code}</code>);
    else if (email)
      out.push(
        <a key={k} href={`mailto:${email}`}>
          {email}
        </a>,
      );
    else {
      const link = href ?? url;
      const external = link.startsWith('http');
      out.push(
        <a key={k} href={link} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
          {label ?? url}
        </a>,
      );
    }
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push(text.slice(at));
  return out;
}

const BULLET = /^\s*(?:[-*•]|\d+[.)])\s+/;

function Rich({ text }) {
  const blocks = [];
  for (const line of text.split('\n')) {
    const item = BULLET.test(line);
    const prev = blocks.at(-1);
    if (!line.trim()) blocks.push(null);
    else if (item && prev?.type === 'list') prev.lines.push(line.replace(BULLET, ''));
    else if (item) blocks.push({ type: 'list', ordered: /^\s*\d/.test(line), lines: [line.replace(BULLET, '')] });
    else if (prev?.type === 'p') prev.lines.push(line);
    else blocks.push({ type: 'p', lines: [line] });
  }
  return blocks.filter(Boolean).map((b, i) => {
    if (b.type === 'p') {
      return (
        <p key={i}>
          {b.lines.map((l, j) => (
            <Fragment key={j}>
              {j > 0 && <br />}
              {inline(l.replace(/^#+\s+/, ''))}
            </Fragment>
          ))}
        </p>
      );
    }
    const List = b.ordered ? 'ol' : 'ul';
    return (
      <List key={i}>
        {b.lines.map((l, j) => (
          <li key={j}>{inline(l)}</li>
        ))}
      </List>
    );
  });
}
