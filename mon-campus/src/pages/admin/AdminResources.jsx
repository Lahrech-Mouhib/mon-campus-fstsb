import { useState } from 'react';
import { Plus, Pencil, Trash2, DoorOpen, Users } from 'lucide-react';
import { useApp } from '../../App';
import * as store from '../../store';
import { Modal } from '../../components/ui';

export default function AdminResources() {
  const { notify } = useApp();
  const rooms = store.getRooms();
  const groups = store.getGroups();

  const [roomModal, setRoomModal] = useState(null); // null or object
  const [groupModal, setGroupModal] = useState(null);

  // Rooms
  function openNewRoom() { setRoomModal({ nom: '', batiment: '', capacite: 30 }); }
  function openEditRoom(r) { setRoomModal({ ...r }); }
  function saveRoom(e) {
    e.preventDefault();
    if (!roomModal.nom.trim() || !roomModal.batiment.trim()) { notify('Nom et bâtiment sont requis.', 'error'); return; }
    store.saveRoom({ ...roomModal, capacite: Number(roomModal.capacite) || 0 });
    notify(roomModal.id ? 'Salle mise à jour.' : 'Salle ajoutée.', 'success');
    setRoomModal(null);
  }
  function removeRoom(id) {
    if (!confirm('Supprimer cette salle ?')) return;
    store.deleteRoom(id);
    notify('Salle supprimée.', 'success');
  }

  // Groups
  function openNewGroup() { setGroupModal({ nom: '', filiere: '', niveau: '' }); }
  function openEditGroup(g) { setGroupModal({ ...g }); }
  function saveGroup(e) {
    e.preventDefault();
    if (!groupModal.nom.trim() || !groupModal.filiere.trim()) { notify('Nom et filière sont requis.', 'error'); return; }
    store.saveGroup({ ...groupModal });
    notify(groupModal.id ? 'Groupe mis à jour.' : 'Groupe ajouté.', 'success');
    setGroupModal(null);
  }
  function removeGroup(id) {
    if (!confirm('Supprimer ce groupe ?')) return;
    store.deleteGroup(id);
    notify('Groupe supprimé.', 'success');
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="tiny" style={{ color: 'var(--green)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>
            Gestion
          </p>
          <h1>Salles & groupes</h1>
          <p>Gérez les salles disponibles et les groupes d'étudiants.</p>
        </div>
      </div>

      <div className="grid-2" style={{ alignItems: 'start' }}>
        <div className="card">
          <div className="card-header">
            <div>
              <h3>Salles</h3>
              <p>{rooms.length} salle{rooms.length > 1 ? 's' : ''} enregistrée{rooms.length > 1 ? 's' : ''}</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={openNewRoom}><Plus size={15} /> Ajouter</button>
          </div>
          <div className="table-wrap">
            <table className="table" style={{ minWidth: 0 }}>
              <thead>
                <tr>
                  <th>Salle</th>
                  <th>Bâtiment</th>
                  <th>Capacité</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rooms.length === 0 ? (
                  <tr><td colSpan={4}><div className="list-empty" style={{ padding: 24 }}><p>Aucune salle.</p></div></td></tr>
                ) : rooms.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--green-soft)', color: 'var(--green)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><DoorOpen size={15} /></span>
                        <span style={{ fontWeight: 600 }}>{r.nom}</span>
                      </div>
                    </td>
                    <td className="muted">{r.batiment}</td>
                    <td>{r.capacite} places</td>
                    <td>
                      <div className="table-actions">
                        <button className="btn-icon" onClick={() => openEditRoom(r)} aria-label="Modifier"><Pencil size={15} /></button>
                        <button className="btn-icon" onClick={() => removeRoom(r.id)} aria-label="Supprimer" style={{ color: '#c45a5a' }}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h3>Groupes</h3>
              <p>{groups.length} groupe{groups.length > 1 ? 's' : ''} enregistré{groups.length > 1 ? 's' : ''}</p>
            </div>
            <button className="btn btn-primary btn-sm" onClick={openNewGroup}><Plus size={15} /> Ajouter</button>
          </div>
          <div className="table-wrap">
            <table className="table" style={{ minWidth: 0 }}>
              <thead>
                <tr>
                  <th>Groupe</th>
                  <th>Filière</th>
                  <th>Niveau</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {groups.length === 0 ? (
                  <tr><td colSpan={4}><div className="list-empty" style={{ padding: 24 }}><p>Aucun groupe.</p></div></td></tr>
                ) : groups.map((g) => (
                  <tr key={g.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span style={{ width: 30, height: 30, borderRadius: 8, background: 'var(--blue-soft)', color: 'var(--blue)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Users size={15} /></span>
                        <span style={{ fontWeight: 600 }}>{g.nom}</span>
                      </div>
                    </td>
                    <td className="muted">{g.filiere}</td>
                    <td><span className="badge badge-gray">{g.niveau}</span></td>
                    <td>
                      <div className="table-actions">
                        <button className="btn-icon" onClick={() => openEditGroup(g)} aria-label="Modifier"><Pencil size={15} /></button>
                        <button className="btn-icon" onClick={() => removeGroup(g.id)} aria-label="Supprimer" style={{ color: '#c45a5a' }}><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {roomModal && (
        <Modal
          title={roomModal.id ? 'Modifier la salle' : 'Ajouter une salle'}
          description="Renseignez les informations de la salle."
          onClose={() => setRoomModal(null)}
          footer={<><button className="btn btn-ghost" onClick={() => setRoomModal(null)}>Annuler</button><button className="btn btn-primary" onClick={saveRoom}>{roomModal.id ? 'Enregistrer' : 'Ajouter'}</button></>}
        >
          <form className="form-grid" onSubmit={saveRoom}>
            <div className="field full">
              <label>Nom de la salle</label>
              <input className="input" value={roomModal.nom} onChange={(e) => setRoomModal({ ...roomModal, nom: e.target.value })} placeholder="Ex. Salle 101" required />
            </div>
            <div className="field">
              <label>Bâtiment</label>
              <input className="input" value={roomModal.batiment} onChange={(e) => setRoomModal({ ...roomModal, batiment: e.target.value })} placeholder="Ex. Bloc B" required />
            </div>
            <div className="field">
              <label>Capacité</label>
              <input className="input" type="number" min="1" value={roomModal.capacite} onChange={(e) => setRoomModal({ ...roomModal, capacite: e.target.value })} placeholder="Ex. 40" />
            </div>
          </form>
        </Modal>
      )}

      {groupModal && (
        <Modal
          title={groupModal.id ? 'Modifier le groupe' : 'Ajouter un groupe'}
          description="Renseignez les informations du groupe."
          onClose={() => setGroupModal(null)}
          footer={<><button className="btn btn-ghost" onClick={() => setGroupModal(null)}>Annuler</button><button className="btn btn-primary" onClick={saveGroup}>{groupModal.id ? 'Enregistrer' : 'Ajouter'}</button></>}
        >
          <form className="form-grid" onSubmit={saveGroup}>
            <div className="field full">
              <label>Nom du groupe</label>
              <input className="input" value={groupModal.nom} onChange={(e) => setGroupModal({ ...groupModal, nom: e.target.value })} placeholder="Ex. L2-INFO" required />
            </div>
            <div className="field">
              <label>Filière</label>
              <input className="input" value={groupModal.filiere} onChange={(e) => setGroupModal({ ...groupModal, filiere: e.target.value })} placeholder="Ex. Informatique" required />
            </div>
            <div className="field">
              <label>Niveau</label>
              <input className="input" value={groupModal.niveau} onChange={(e) => setGroupModal({ ...groupModal, niveau: e.target.value })} placeholder="Ex. L2" required />
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
