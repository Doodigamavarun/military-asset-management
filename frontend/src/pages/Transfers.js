import React, { useState, useEffect } from 'react';
import API from '../api';

const BASES = ['Alpha Base', 'Bravo Base', 'Charlie Base'];
const ASSET_TYPES = ['Vehicle', 'Weapon', 'Ammunition', 'Equipment'];

const Transfers = () => {
  const [transfers, setTransfers] = useState([]);
  const [filters, setFilters] = useState({ base: '', assetType: '', startDate: '', endDate: '' });
  const [form, setForm] = useState({ assetName: '', assetType: '', fromBase: '', toBase: '', quantity: '', notes: '' });
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTransfers = async () => {
    try {
      const params = {};
      if (filters.base) params.base = filters.base;
      if (filters.assetType) params.assetType = filters.assetType;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      const res = await API.get('/transfers', { params });
      setTransfers(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchTransfers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.fromBase === form.toBase) { setError('Source and destination bases must differ'); return; }
    setLoading(true);
    setError('');
    try {
      await API.post('/transfers', { ...form, quantity: Number(form.quantity) });
      setShowModal(false);
      setForm({ assetName: '', assetType: '', fromBase: '', toBase: '', quantity: '', notes: '' });
      fetchTransfers();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating transfer');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="page-title">🔄 Transfers</div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Transfer</button>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="form-group">
            <label>Base</label>
            <select value={filters.base} onChange={e => setFilters({ ...filters, base: e.target.value })}>
              <option value="">All Bases</option>
              {BASES.map(b => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Asset Type</label>
            <select value={filters.assetType} onChange={e => setFilters({ ...filters, assetType: e.target.value })}>
              <option value="">All Types</option>
              {ASSET_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>From Date</label>
            <input type="date" value={filters.startDate} onChange={e => setFilters({ ...filters, startDate: e.target.value })} />
          </div>
          <div className="form-group">
            <label>To Date</label>
            <input type="date" value={filters.endDate} onChange={e => setFilters({ ...filters, endDate: e.target.value })} />
          </div>
          <button className="btn btn-primary" onClick={fetchTransfers}>Apply</button>
          <button className="btn btn-secondary" onClick={() => { setFilters({ base: '', assetType: '', startDate: '', endDate: '' }); setTimeout(fetchTransfers, 100); }}>Reset</button>
        </div>
      </div>

      <div className="card">
        <h2>Transfer Records</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Asset</th>
                <th>Type</th>
                <th>From</th>
                <th>To</th>
                <th>Qty</th>
                <th>Transferred By</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {transfers.length > 0 ? transfers.map(t => (
                <tr key={t._id}>
                  <td>{new Date(t.date).toLocaleDateString()}</td>
                  <td>{t.assetName}</td>
                  <td>{t.assetType}</td>
                  <td><span style={{ color: '#ef5350' }}>{t.fromBase}</span></td>
                  <td><span style={{ color: '#4caf50' }}>{t.toBase}</span></td>
                  <td><strong>{t.quantity}</strong></td>
                  <td>{t.transferredBy?.username || '—'}</td>
                  <td>{t.notes || '—'}</td>
                </tr>
              )) : (
                <tr><td colSpan={8} style={{ textAlign: 'center', color: '#546e7a' }}>No transfers found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>Create New Transfer</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label>Asset Name</label>
                  <input required value={form.assetName} onChange={e => setForm({ ...form, assetName: e.target.value })} placeholder="Exact asset name" />
                </div>
                <div className="form-group">
                  <label>Asset Type</label>
                  <select required value={form.assetType} onChange={e => setForm({ ...form, assetType: e.target.value })}>
                    <option value="">Select type</option>
                    {ASSET_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>From Base</label>
                  <select required value={form.fromBase} onChange={e => setForm({ ...form, fromBase: e.target.value })}>
                    <option value="">Select source</option>
                    {BASES.map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>To Base</label>
                  <select required value={form.toBase} onChange={e => setForm({ ...form, toBase: e.target.value })}>
                    <option value="">Select destination</option>
                    {BASES.map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Quantity</label>
                  <input type="number" required min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Notes</label>
                  <textarea rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                </div>
              </div>
              {error && <p className="error-msg">{error}</p>}
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Create Transfer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transfers;
