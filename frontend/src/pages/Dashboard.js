import React, { useState, useEffect } from 'react';
import API from '../api';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend
} from 'recharts';

const BASES = ['Alpha Base', 'Bravo Base', 'Charlie Base'];
const ASSET_TYPES = ['Vehicle', 'Weapon', 'Ammunition', 'Equipment'];

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [filters, setFilters] = useState({ base: '', assetType: '', startDate: '', endDate: '' });
  const [loading, setLoading] = useState(true);
  const [modalAsset, setModalAsset] = useState(null);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.base) params.base = filters.base;
      if (filters.assetType) params.assetType = filters.assetType;
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      const res = await API.get('/dashboard', { params });
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboard(); }, []);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  // Build chart data grouped by base
  const chartData = data?.assets
    ? BASES.map(base => {
        const baseAssets = data.assets.filter(a => a.base === base);
        const total = baseAssets.reduce((s, a) => s + a.quantity, 0);
        return { base, total };
      })
    : [];

  return (
    <div>
      <div className="page-title">📊 Dashboard</div>

      {/* Filters */}
      <div className="card">
        <div className="filter-bar">
          <div className="form-group">
            <label>Base</label>
            <select name="base" value={filters.base} onChange={handleFilter}>
              <option value="">All Bases</option>
              {BASES.map(b => <option key={b}>{b}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Asset Type</label>
            <select name="assetType" value={filters.assetType} onChange={handleFilter}>
              <option value="">All Types</option>
              {ASSET_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>From Date</label>
            <input type="date" name="startDate" value={filters.startDate} onChange={handleFilter} />
          </div>
          <div className="form-group">
            <label>To Date</label>
            <input type="date" name="endDate" value={filters.endDate} onChange={handleFilter} />
          </div>
          <button className="btn btn-primary" onClick={fetchDashboard}>Apply</button>
          <button className="btn btn-secondary" onClick={() => {
            setFilters({ base: '', assetType: '', startDate: '', endDate: '' });
            setTimeout(fetchDashboard, 100);
          }}>Reset</button>
        </div>
      </div>

      {loading ? (
        <p style={{ color: '#90a4ae' }}>Loading...</p>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="stats-grid">
            <div className="stat-card">
              <h3>{data?.totalAssets ?? 0}</h3>
              <p>Total Asset Units</p>
            </div>
            <div className="stat-card blue">
              <h3>{data?.totalTransfers ?? 0}</h3>
              <p>Total Transfers</p>
            </div>
            <div className="stat-card orange">
              <h3>{data?.totalAssigned ?? 0}</h3>
              <p>Active Assignments</p>
            </div>
            <div className="stat-card red">
              <h3>{data?.totalExpended ?? 0}</h3>
              <p>Units Expended</p>
            </div>
          </div>

          {/* Chart */}
          <div className="card">
            <h2>Asset Distribution by Base</h2>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#263547" />
                <XAxis dataKey="base" stroke="#90a4ae" />
                <YAxis stroke="#90a4ae" />
                <Tooltip contentStyle={{ background: '#1a2535', border: '1px solid #263547', color: '#e0e6f0' }} />
                <Legend />
                <Bar dataKey="total" fill="#4caf50" name="Total Units" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Assets Table */}
          <div className="card">
            <h2>Asset Inventory</h2>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Asset Name</th>
                    <th>Type</th>
                    <th>Base</th>
                    <th>Opening Balance</th>
                    <th>Current Qty</th>
                    <th>Closing Balance</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {data?.assets?.length > 0 ? data.assets.map(a => (
                    <tr key={a._id}>
                      <td>{a.assetName}</td>
                      <td>{a.assetType}</td>
                      <td>{a.base}</td>
                      <td>{a.openingBalance}</td>
                      <td><strong style={{ color: '#4caf50' }}>{a.quantity}</strong></td>
                      <td>{a.closingBalance}</td>
                      <td>
                        <button className="btn btn-secondary" style={{ padding: '4px 12px', fontSize: '0.8rem' }}
                          onClick={() => setModalAsset(a)}>
                          View
                        </button>
                      </td>
                    </tr>
                  )) : (
                    <tr><td colSpan={7} style={{ textAlign: 'center', color: '#546e7a' }}>No assets found</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Activity */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            <div className="card">
              <h2>Recent Transfers</h2>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Asset</th><th>From</th><th>To</th><th>Qty</th></tr></thead>
                  <tbody>
                    {data?.recentTransfers?.length > 0 ? data.recentTransfers.map(t => (
                      <tr key={t._id}>
                        <td>{t.assetName}</td>
                        <td>{t.fromBase}</td>
                        <td>{t.toBase}</td>
                        <td>{t.quantity}</td>
                      </tr>
                    )) : <tr><td colSpan={4} style={{ textAlign: 'center', color: '#546e7a' }}>None</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="card">
              <h2>Recent Assignments</h2>
              <div className="table-wrapper">
                <table>
                  <thead><tr><th>Asset</th><th>Assigned To</th><th>Qty</th><th>Status</th></tr></thead>
                  <tbody>
                    {data?.recentAssignments?.length > 0 ? data.recentAssignments.map(a => (
                      <tr key={a._id}>
                        <td>{a.assetName}</td>
                        <td>{a.assignedTo}</td>
                        <td>{a.quantity}</td>
                        <td><span className={`badge ${a.status}`}>{a.status}</span></td>
                      </tr>
                    )) : <tr><td colSpan={4} style={{ textAlign: 'center', color: '#546e7a' }}>None</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Modal */}
      {modalAsset && (
        <div className="modal-overlay" onClick={() => setModalAsset(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h3>Asset Details</h3>
            <table style={{ width: '100%' }}>
              <tbody>
                {[
                  ['Name', modalAsset.assetName],
                  ['Type', modalAsset.assetType],
                  ['Base', modalAsset.base],
                  ['Opening Balance', modalAsset.openingBalance],
                  ['Current Quantity', modalAsset.quantity],
                  ['Closing Balance', modalAsset.closingBalance],
                  ['Last Updated', new Date(modalAsset.updatedAt).toLocaleString()],
                ].map(([k, v]) => (
                  <tr key={k} style={{ borderBottom: '1px solid #263547' }}>
                    <td style={{ padding: '10px 8px', color: '#90a4ae', width: '45%' }}>{k}</td>
                    <td style={{ padding: '10px 8px', fontWeight: 600 }}>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setModalAsset(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
