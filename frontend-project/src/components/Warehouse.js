import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const Warehouse = () => {
  const [warehouses, setWarehouses] = useState([]);
  const [form, setForm] = useState({ warehouseCode: '', warehouseName: '', warehouseLocation: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchWarehouses = async () => {
    try {
      const res = await api.get('/warehouses');
      setWarehouses(res.data);
    } catch (err) {
      console.error('Error fetching warehouses:', err);
    }
  };

  useEffect(() => { fetchWarehouses(); }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await api.post('/warehouses', form);
      setSuccess('Warehouse added successfully!');
      setForm({ warehouseCode: '', warehouseName: '', warehouseLocation: '' });
      fetchWarehouses();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add warehouse');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Warehouse Management</h1>

      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Add New Warehouse</h2>
        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">{error}</div>}
        {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 text-sm">{success}</div>}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Warehouse Code</label>
            <input type="text" name="warehouseCode" value={form.warehouseCode} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Warehouse Name</label>
            <input type="text" name="warehouseName" value={form.warehouseName} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Warehouse Location</label>
            <input type="text" name="warehouseLocation" value={form.warehouseLocation} onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" required />
          </div>
          <div className="flex items-end">
            <button type="submit" disabled={loading}
              className="w-full bg-blue-900 text-white py-2 rounded-md font-medium hover:bg-blue-800 transition-colors disabled:opacity-50">
              {loading ? 'Adding...' : 'Add Warehouse'}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <h2 className="text-lg font-semibold text-gray-700 p-6 pb-2">Warehouse List</h2>
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Location</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {warehouses.length === 0 ? (
              <tr><td colSpan="3" className="px-4 py-6 text-center text-gray-400">No warehouses found</td></tr>
            ) : (
              warehouses.map((w) => (
                <tr key={w.warehouseCode} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{w.warehouseCode}</td>
                  <td className="px-4 py-3">{w.warehouseName}</td>
                  <td className="px-4 py-3">{w.warehouseLocation}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Warehouse;
