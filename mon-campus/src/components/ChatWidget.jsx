import { useEffect, useRef, useState } from 'react';
import { Bot, Send, X, MessageCircle, Sparkles } from 'lucide-react';
import { useApp } from '../App';
import * as store from '../store';

function renderInline(text) {
  const parts = [];
  let rest = text;
  let key = 0;
  const re = /(\*\*[^*]+\*\*|_[^_]+_)/g;
  let last = 0; let m;
  while ((m = re.exec(rest)) !== null) {
    if (m.index > last) parts.push(<span key={key++}>{rest.slice(last, m.index)}</span>);
    const token = m[0];
    if (token.startsWith('**')) parts.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    else parts.push(<em key={key++}>{token.slice(1, -1)}</em>);
    last = m.index + token.length;
  }
  if (last < rest.length) parts.push(<span key={key++}>{rest.slice(last)}</span>);
  return parts;
}

function Msg({ text }) {
  const lines = text.split('\n');
  return (
    <div>
      {lines.map((line, i) => {
        if (line.trim().startsWith('- ')) return <div key={i} style={{ display: 'flex', gap: 6, margin: '4px 0' }}><span>•</span><span>{renderInline(line.trim().slice(2))}</span></div>;
        if (!line.trim()) return <div key={i} style={{ height: 6 }} />;
        return <p key={i} style={{ margin: 0, marginTop: i > 0 ? 6 : 0 }}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

const SUGGESTIONS = ["Mon prochain examen ?", "Cours aujourd'hui", "Salles libres 14h"];

export default function ChatWidget() {
  const { user } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState(() => ([
    { role: 'bot', text: `Salut ${user?.nom?.split(' ')[0] || ''} 👋 Je suis l'assistant Mon Campus. Comment je peux t'aider ?` }
  ]));
  const listRef = useRef(null);

  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, typing, open]);

  function send(text) {
    const q = (text ?? input).trim();
    if (!q || typing) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setTyping(true);
    setTimeout(() => {
      const answer = store.askAssistant(q, user);
      setMessages((m) => [...m, { role: 'bot', text: answer }]);
      setTyping(false);
    }, 350);
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  }

  return (
    <div className={`chat-widget ${open ? 'open' : ''}`}>
      {open && (
        <div className="chat-widget-panel" role="dialog" aria-label="Assistant Mon Campus">
          <div className="chat-widget-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="chat-widget-header-icon"><Bot size={18} /></div>
              <div>
                <div className="chat-widget-title">Assistant Mon Campus</div>
                <div className="chat-widget-sub"><span className="online-dot" /> En ligne · basé sur vos données</div>
              </div>
            </div>
            <button className="chat-widget-close" onClick={() => setOpen(false)} aria-label="Fermer"><X size={18} /></button>
          </div>

          <div className="chat-widget-messages" ref={listRef}>
            {messages.map((m, i) => (
              <div key={i} className={`cw-msg ${m.role}`}>
                {m.role === 'bot' && <div className="cw-avatar"><Bot size={14} /></div>}
                <div className="cw-bubble"><Msg text={m.text} /></div>
              </div>
            ))}
            {typing && (
              <div className="cw-msg bot">
                <div className="cw-avatar"><Bot size={14} /></div>
                <div className="cw-bubble"><span className="muted">En train d'écrire...</span></div>
              </div>
            )}
          </div>

          {messages.length <= 2 && (
            <div className="chat-widget-suggestions">
              {SUGGESTIONS.map((s) => <button key={s} className="suggestion-chip" onClick={() => send(s)}>{s}</button>)}
            </div>
          )}

          <div className="chat-widget-input">
            <input className="input" placeholder="Posez une question..." value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKeyDown} />
            <button className="btn btn-primary" onClick={() => send()} disabled={!input.trim() || typing} aria-label="Envoyer" style={{ padding: '10px 12px' }}>
              <Send size={15} />
            </button>
          </div>
        </div>
      )}

      <button className="chat-widget-fab" onClick={() => setOpen((v) => !v)} aria-label={open ? "Fermer l'assistant" : "Ouvrir l'assistant"}>
        {open ? <X size={22} /> : <><Bot size={22} /><span className="chat-widget-fab-dot" /></>}
      </button>
    </div>
  );
}
