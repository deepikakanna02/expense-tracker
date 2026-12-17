import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../lib/api';
import type { Category } from '../lib/types';
import { EditIcon, PlusIcon, TrashIcon } from '../components/Icons';
import Modal from '../components/Modal';

export default function Categories() {
  const [cats, setCats] = useState<Category[] | null>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [renaming, setRenaming] = useState<Category | null>(null);
  const [newName, setNewName] = useState('');
  const [deleting, setDeleting] = useState<Category | null>(null);

  const load = useCallback(async () => {
    try {
      setCats((await api.get<Category[]>('/categories')).data);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, []);

  useEffect(() => {
    let live = true;
    api
      .get<Category[]>('/categories')
      .then((r) => live && setCats(r.data))
      .catch((err) => live && setError(errorMessage(err)));
    return () => {
      live = false;
    };
  }, []);

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await api.post('/categories', { name });
      setName('');
      setError('');
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const rename = async (e: FormEvent) => {
    e.preventDefault();
    if (!renaming) return;
    try {
      await api.put(`/categories/${renaming.id}`, { name: newName });
      setRenaming(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
      setRenaming(null);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    try {
      await api.delete(`/categories/${deleting.id}`);
      setDeleting(null);
      load();
    } catch (err) {
      setError(errorMessage(err));
      setDeleting(null);
    }
  };

  return (
    <main className="k-main" id="main">
      <div className="k-head">
        <div>
          <p className="k-eyebrow">Organise</p>
          <h1 className="k-h1">
            Your <span className="k-it">categories</span>
          </h1>
          <p className="k-lead">Kosh uses these names to file imported SMS automatically, so keep the defaults if you plan to import.</p>
        </div>
      </div>

      <form className="k-mat k-card" onSubmit={add} style={{ display: 'flex', gap: 10, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <label className="k-field" style={{ flex: '1 1 240px' }}>
          <span>New category</span>
          <input className="k-input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="e.g. Pets" />
        </label>
        <button type="submit" className="k-btn k-btn-primary k-press" disabled={!name.trim()}>
          <PlusIcon /> Add
        </button>
      </form>

      {error && (
        <p className="k-alert k-alert-error" role="alert">
          {error}
        </p>
      )}

      <section className="k-mat" style={{ overflow: 'hidden' }} aria-label="Categories">
        <div className="k-table-wrap">
          <table className="k-table">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col" className="k-num">
                  Transactions
                </th>
                <th scope="col">
                  <span className="k-sr">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {cats?.map((c) => (
                <tr key={c.id}>
                  <th scope="row">
                    <Link to={`/app/transactions?category_id=${c.id}`}>{c.name}</Link>
                  </th>
                  <td className="k-num">{c.transaction_count ?? 0}</td>
                  <td>
                    <span className="k-row-actions">
                      <button
                        type="button"
                        className="k-icon-btn"
                        aria-label={`Rename ${c.name}`}
                        onClick={() => {
                          setRenaming(c);
                          setNewName(c.name);
                        }}
                      >
                        <EditIcon />
                      </button>
                      <button type="button" className="k-icon-btn" aria-label={`Delete ${c.name}`} onClick={() => setDeleting(c)}>
                        <TrashIcon />
                      </button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {cats?.length === 0 && <p className="k-empty">No categories yet.</p>}
      </section>

      {renaming && (
        <Modal title={`Rename ${renaming.name}`} onClose={() => setRenaming(null)}>
          <form onSubmit={rename} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <label className="k-field">
              <span>Name</span>
              <input className="k-input" value={newName} maxLength={40} onChange={(e) => setNewName(e.target.value)} />
            </label>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button type="button" className="k-btn k-btn-ghost k-press" onClick={() => setRenaming(null)}>
                Cancel
              </button>
              <button type="submit" className="k-btn k-btn-primary k-press" disabled={!newName.trim()}>
                Save
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleting && (
        <Modal title={`Delete ${deleting.name}?`} onClose={() => setDeleting(null)}>
          <p style={{ marginTop: 0, lineHeight: 1.55 }}>
            {deleting.transaction_count
              ? `Its ${deleting.transaction_count} transaction${deleting.transaction_count === 1 ? '' : 's'} will be kept and marked uncategorised.`
              : 'It has no transactions.'}
          </p>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button type="button" className="k-btn k-btn-ghost k-press" onClick={() => setDeleting(null)}>
              Keep it
            </button>
            <button type="button" className="k-btn k-btn-danger k-press" onClick={remove}>
              Delete
            </button>
          </div>
        </Modal>
      )}
    </main>
  );
}
