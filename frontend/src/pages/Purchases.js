import React, { useState, useEffect } from 'react';
import API from '../api';

const BASES = ['Alpha Base', 'Bravo Base', 'Charlie Base'];
const ASSET_TYPES = ['Vehicle', 'Weapon', 'Ammunition', 'Equipment'];

const Purchases = () => {
  const [purchases, setPurchases] = useState([]);
  const [filters, setFilters] = useState({ base: '', assetType: '', startDate: '', endDate: '' });
  const [form, setForm] = useState({ assetName: '', assetType: '', base: '', quantity: '', notes: '' });
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchPurchases = async () => {
    try {
      const params = {};
      if (filters.base) params.base = filters.base;
      if (filters.assetType) params.assetType = filters.assetType;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      const res = await API.get('/purchases', { params });
      setPurchases(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchPurchases(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await API.post('/purchases', { ...form, quantity: Number(form.quantity) });
      setShowModal(false);
      setForm({ assetName: '', assetType: '', base: '', quantity: '', notes: '' });
      fetchPurchases();
    } catch (err) {
      setError(err.response?.data?.message || 'Error recording purchase');
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="page-title">🛒 Purchases</div>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Record Purchase</button>
      </div>

      <div className="card">
        <div className="filter-bar">
          <div className="form-group">
            <label>Base</label>
            <select name="base" value={filters.base} onChange={e => setFilters({ ...filters, base: e.target.value })}>
              <option value="">All Bases</option>
              {BASES.map(b => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Asset Type</label>
            <select name="assetType" value={filters.assetType} onChange={e => setFilters({ ...filters, assetType: e.target.value })}>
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
          <button className="btn btn-primary" onClick={fetchPurchases}>Apply</button>
          <button className="btn btn-secondary" onClick={() => { setFilters({ base: '', assetType: '', startDate: '', endDate: '' }); setTimeout(fetchPurchases, 100); }}>Reset</button>
        </div>
      </div>

      <div className="card">
        <h2>Purchase Records</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Asset Name</th>
                <th>Type</th>
                <th>Base</th>
                <th>Quantity</th>
                <th>Purchased By</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {purchases.length > 0 ? purchases.map(p => (
                <tr key={p._id}>
                  <td>{new Date(p.date).toLocaleDateString()}</td>
                  <td>{p.assetName}</td>
                  <td>{p.assetType}</td>
                  <td>{p.base}</td>
                  <td><strong style={{ color: '#4caf50' }}>{p.quantity}</strong></td>
                  <td>{p.purchasedBy?.username || '—'}</td>
                  <td>{p.notes || '—'}</td>
                </tr>
              )) : (
                <tr><td colSpan={7} style={{ textAlign: 'center', color: '#546e7a' }}>No purchases found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>Record New Purchase</h3>
            <form onSubmit={handleSubmit}>
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label>Asset Name</label>
                  <input required value={form.assetName} onChange={e => setForm({ ...form, assetName: e.target.value })} placeholder="e.g. M4 Rifle" />
                </div>
                <div className="form-group">
                  <label>Asset Type</label>
                  <select required value={form.assetType} onChange={e => setForm({ ...form, assetType: e.target.value })}>
                    <option value="">Select type</option>
                    {ASSET_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Base</label>
                  <select required value={form.base} onChange={e => setForm({ ...form, base: e.target.value })}>
                    <option value="">Select base</option>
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
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Record Purchase'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Purchases;
