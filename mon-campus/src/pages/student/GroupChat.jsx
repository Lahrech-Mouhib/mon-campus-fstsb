import { useEffect, useMemo, useRef, useState } from 'react';
import { Send, MessageCircle, Users } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';

export default function GroupChat() {
  const { user, notify } = useApp();
  const groups = store.getGroups();
  const isStudent = user?.role === 'student';
  const [groupeId, setGroupeId] = useState(isStudent ? (user?.groupeId || groups[0]?.id) : (groups[0]?.id || ''));
  const [text, setText] = useState('');
  const listRef = useRef(null);

  const group = store.getGroup(groupeId);
  const messages = useMemo(() => store.getMessages(groupeId), [groupeId, store.getState()]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, groupeId]);

  function onSend(e) {
    e.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    if (!groupeId) { notify('Choisissez un groupe.', 'error'); return; }
    const res = store.sendMessage({ groupeId, author: user, text: clean });
    if (res.error) { notify(res.error, 'error'); return; }
    setText('');
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend(e);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Communication
          </p>
          <h1>Chat du groupe</h1>
          <p>Échangez avec les membres de {group ? <strong>{group.nom}</strong> : 'votre groupe'} en temps réel.</p>
        </div>
        <div className="page-actions">
          {!isStudent && (
            <select className="input" value={groupeId} onChange={(e) => setGroupeId(e.target.value)} style={{ minWidth: 220 }}>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.nom}</option>)}
            </select>
          )}
          {isStudent && group && <span className="pill"><Users size={14} /> {group.nom}</span>}
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <div className="chat-wrap" style={{ height: 'min(660px, calc(100vh - 230px))' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--line)', background: '#fbfdfc', display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ width: 38, height: 38, borderRadius: 12, background: 'var(--green-soft)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <MessageCircle size={18} />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink)' }}>{group?.nom || 'Groupe'}</div>
                <div className="tiny muted">{group ? `${group.filiere} · ${group.niveau}` : 'Sélectionnez un groupe'}</div>
              </div>
            </div>
            <span className="tiny muted">{messages.length} message{messages.length > 1 ? 's' : ''}</span>
          </div>

          <div className="chat-messages" ref={listRef} style={{ background: '#f8fbfa' }}>
            {messages.length === 0 ? (
              <div className="list-empty" style={{ margin: 'auto' }}>
                <div className="list-empty-icon"><MessageCircle size={24} /></div>
                <h4>Aucun message</h4>
                <p>Lancez la discussion avec votre groupe.</p>
              </div>
            ) : messages.map((m) => {
              const mine = m.authorId === user?.id;
              return (
                <div key={m.id} className={`chat-msg ${mine ? 'user' : 'bot'}`} style={{ maxWidth: '82%' }}>
                  {!mine && (
                    <div className="chat-msg-avatar" style={{ background: m.authorRole === 'admin' ? 'var(--amber-soft)' : 'var(--green-soft)', color: m.authorRole === 'admin' ? '#c4871c' : 'var(--green)' }}>
                      {(m.authorName || 'U').split(' ').filter(Boolean).slice(0,2).map(p=>p[0]).join('').toUpperCase()}
                    </div>
                  )}
                  <div style={{ minWidth: 0 }}>
                    {!mine && (
                      <div style={{ fontSize: 11, fontWeight: 700, color: m.authorRole === 'admin' ? '#b07a18' : 'var(--green)', marginBottom: 4, paddingLeft: 4 }}>
                        {m.authorName} {m.authorRole === 'admin' ? '· Admin' : ''}
                      </div>
                    )}
                    <div className="chat-bubble">
                      <p style={{ whiteSpace: 'pre-wrap' }}>{m.text}</p>
                    </div>
                    <div style={{ fontSize: 10, color: '#90a19d', marginTop: 5, padding: '0 4px', textAlign: mine ? 'right' : 'left' }}>
                      {formatMsgTime(m.createdAt)}
                    </div>
                  </div>
                  {mine && (
                    <div className="chat-msg-avatar">{(user?.nom || 'U').slice(0,1).toUpperCase()}</div>
                  )}
                </div>
              );
            })}
          </div>

          <form className="chat-input-bar" onSubmit={onSend}>
            <textarea
              className="input"
              rows={1}
              placeholder={`Écrire un message à ${group?.nom || 'votre groupe'}...`}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              style={{ minHeight: 46, maxHeight: 140 }}
            />
            <button className="btn btn-primary" type="submit" disabled={!text.trim()} aria-label="Envoyer" style={{ minHeight: 46 }}>
              <Send size={16} />
            </button>
          </form>
        </div>
      </div>
      <p className="tiny muted" style={{ marginTop: 12 }}>
        Le chat est lié au groupe. Les étudiants voient le chat de leur groupe. (Démo locale — en production, utiliser un backend temps réel / Firebase.)
      </p>
    </div>
  );
}

function formatMsgTime(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch { return ''; }
}
