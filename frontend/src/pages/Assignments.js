import React, { useState, useEffect } from 'react';
import API from '../api';
import { useAuth } from '../context/AuthContext';

const BASES = ['Alpha Base', 'Bravo Base', 'Charlie Base'];
const ASSET_TYPES = ['Vehicle', 'Weapon', 'Ammunition', 'Equipment'];
const STATUSES = ['assigned', 'expended', 'returned'];

const Assignments = () => {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [filters, setFilters] = useState({ base: '', assetType: '', status: '', startDate: '', endDate: '' });
  const [form, setForm] = useState({ assetName: '', assetType: '', base: '', assignedTo: '', quantity: '', status: 'assigned', notes: '' });
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const canCreate = ['Admin', 'Base Commander'].includes(user?.role);

  const fetchAssignments = async () => {
    try {
      const params = {};
      if (filters.base) params.base = filters.base;
      if (filters.assetType) params.assetType = filters.assetType;
      if (filters.status) params.status = filters.status;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      const res = await API.get('/assignments', { params });
      setAssignments(res.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchAssignments(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await API.post('/assignments', { ...form, quantity: Number(form.quantity) });
      setShowModal(false);
      setForm({ assetName: '', assetType: '', base: '', assignedTo: '', quantity: '', status: 'assigned', notes: '' });
      fetchAssignments();
    } catch (err) {
      setError(err.response?.data?.message || 'Error creating assignment');
    } finally { setLoading(false); }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await API.patch(`/assignments/${id}`, { status: newStatus });
      fetchAssignments();
    } catch (err) { console.error(err); }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="page-title">📋 Assignments & Expenditures</div>
        {canCreate && (
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Assignment</button>
        )}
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
            <label>Status</label>
            <select value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
              <option value="">All Statuses</option>
              {STATUSES.map(s => <option key={s}>{s}</option>)}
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
          <button className="btn btn-primary" onClick={fetchAssignments}>Apply</button>
          <button className="btn btn-secondary" onClick={() => { setFilters({ base: '', assetType: '', status: '', startDate: '', endDate: '' }); setTimeout(fetchAssignments, 100); }}>Reset</button>
        </div>
      </div>

      <div className="card">
        <h2>Assignment Records</h2>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Asset</th>
                <th>Type</th>
                <th>Base</th>
                <th>Assigned To</th>
                <th>Qty</th>
                <th>Status</th>
                {canCreate && <th>Update Status</th>}
              </tr>
            </thead>
            <tbody>
              {assignments.length > 0 ? assignments.map(a => (
                <tr key={a._id}>
                  <td>{new Date(a.date).toLocaleDateString()}</td>
                  <td>{a.assetName}</td>
                  <td>{a.assetType}</td>
                  <td>{a.base}</td>
                  <td>{a.assignedTo}</td>
                  <td><strong>{a.quantity}</strong></td>
                  <td><span className={`badge ${a.status}`}>{a.status}</span></td>
                  {canCreate && (
                    <td>
                      <select
                        value={a.status}
                        onChange={e => handleStatusChange(a._id, e.target.value)}
                        style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                      >
                        {STATUSES.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                  )}
                </tr>
              )) : (
                <tr><td colSpan={canCreate ? 8 : 7} style={{ textAlign: 'center', color: '#546e7a' }}>No assignments found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>New Assignment / Expenditure</h3>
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
                  <label>Base</label>
                  <select required value={form.base} onChange={e => setForm({ ...form, base: e.target.value })}>
                    <option value="">Select base</option>
                    {BASES.map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Assigned To</label>
                  <input required value={form.assignedTo} onChange={e => setForm({ ...form, assignedTo: e.target.value })} placeholder="Person or unit name" />
                </div>
                <div className="form-group">
                  <label>Quantity</label>
                  <input type="number" required min="1" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Status</label>
                  <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    {STATUSES.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Notes</label>
                  <textarea rows={2} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                </div>
              </div>
              {error && <p className="error-msg">{error}</p>}
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Create Assignment'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assignments;
