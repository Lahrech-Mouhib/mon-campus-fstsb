import { useEffect, useRef, useState } from 'react';
import { Send, Bot, Sparkles } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';

function renderMessage(text) {
  // very small markdown-ish renderer: bold ** **, line breaks, lists starting with - 
  const lines = text.split('\n');
  const blocks = [];
  let list = [];
  const flushList = () => {
    if (list.length) { blocks.push({ type: 'ul', items: list }); list = []; }
  };
  for (const line of lines) {
    if (line.trim().startsWith('- ')) {
      list.push(line.trim().slice(2));
    } else {
      flushList();
      if (line.trim() === '') blocks.push({ type: 'br' });
      else blocks.push({ type: 'p', text: line });
    }
  }
  flushList();
  return blocks;
}

function Inline({ text }) {
  // handle **bold** and _italic_
  const parts = [];
  let rest = text;
  let key = 0;
  const re = /(\*\*[^*]+\*\*|_[^_]+_)/g;
  let last = 0;
  let m;
  while ((m = re.exec(rest)) !== null) {
    if (m.index > last) parts.push(<span key={key++}>{rest.slice(last, m.index)}</span>);
    const token = m[0];
    if (token.startsWith('**')) parts.push(<strong key={key++}>{token.slice(2, -2)}</strong>);
    else parts.push(<em key={key++}>{token.slice(1, -1)}</em>);
    last = m.index + token.length;
  }
  if (last < rest.length) parts.push(<span key={key++}>{rest.slice(last)}</span>);
  return <>{parts}</>;
}

function MessageBody({ text }) {
  const blocks = renderMessage(text);
  return (
    <div>
      {blocks.map((b, i) => {
        if (b.type === 'br') return <div key={i} style={{ height: 6 }} />;
        if (b.type === 'p') return <p key={i}><Inline text={b.text} /></p>;
        if (b.type === 'ul') return <ul key={i}>{b.items.map((it, j) => <li key={j}><Inline text={it} /></li>)}</ul>;
        return null;
      })}
    </div>
  );
}

const SUGGESTIONS = [
  "Quel est mon prochain examen ?",
  "Mes cours aujourd'hui",
  "Quelles salles sont libres à 14h ?",
  "Dernières annonces",
];

export default function Assistant() {
  const { user } = useApp();
  const [messages, setMessages] = useState(() => [
    { role: 'bot', text: `Bonjour ${user?.nom?.split(' ')[0] || ''} 👋 Je suis l'assistant Mon Campus. Posez-moi une question sur vos cours, examens, salles libres ou annonces.` }
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing]);

  function send(text) {
    const q = (text ?? input).trim();
    if (!q || typing) return;
    setInput('');
    setMessages((m) => [...m, { role: 'user', text: q }]);
    setTyping(true);
    // simulate a small delay
    setTimeout(() => {
      const answer = store.askAssistant(q, user);
      setMessages((m) => [...m, { role: 'bot', text: answer }]);
      setTyping(false);
    }, 450);
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Bonus · IA
          </p>
          <h1>Assistant IA</h1>
          <p>Posez vos questions sur l'emploi du temps, les examens, les salles ou les annonces.</p>
        </div>
        <div className="page-actions">
          <span className="pill"><Sparkles size={14} style={{ color: 'var(--amber)' }} /> Réponses basées sur vos données</span>
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="chat-wrap">
          <div className="chat-messages" ref={listRef}>
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.role === 'user' ? 'user' : 'bot'}`}>
                <div className="chat-msg-avatar">
                  {m.role === 'bot' ? <Bot size={18} /> : (user?.nom?.[0] || 'U').toUpperCase()}
                </div>
                <div className="chat-bubble">
                  <MessageBody text={m.text} />
                </div>
              </div>
            ))}
            {typing && (
              <div className="chat-msg bot">
                <div className="chat-msg-avatar"><Bot size={18} /></div>
                <div className="chat-bubble">
                  <span className="muted">En train d'écrire...</span>
                </div>
              </div>
            )}
          </div>

          {messages.length <= 2 && (
            <div className="chat-suggestions">
              {SUGGESTIONS.map((s) => (
                <button key={s} className="suggestion-chip" onClick={() => send(s)}>{s}</button>
              ))}
            </div>
          )}

          <div className="chat-input-bar">
            <textarea
              className="input"
              rows={1}
              placeholder="Posez votre question... (ex: Mon prochain examen ?)"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              style={{ minHeight: 46, maxHeight: 140 }}
            />
            <button className="btn btn-primary" onClick={() => send()} disabled={!input.trim() || typing} aria-label="Envoyer" style={{ minHeight: 46 }}>
              <Send size={16} />
            </button>
          </div>
        </div>
      </div>
      <p className="tiny muted" style={{ marginTop: 12 }}>
        L'assistant utilise les données de votre espace (emploi du temps, examens, annonces, salles). C'est une démo locale — en production, il serait connecté au backend / une API IA.
      </p>
    </div>
  );
}
