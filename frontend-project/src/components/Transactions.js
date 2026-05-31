import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [products, setProducts] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [form, setForm] = useState({
    transactionDate: '', quantityMoved: '', transactionType: 'Stock In', productCode: '', warehouseCode: ''
  });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const fetchData = async () => {
    try {
      const [transRes, prodRes, wareRes] = await Promise.all([
        api.get('/transactions'),
        api.get('/products'),
        api.get('/warehouses')
      ]);
      setTransactions(transRes.data);
      setProducts(prodRes.data);
      setWarehouses(wareRes.data);
    } catch (err) {
      console.error('Error fetching data:', err);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm({ transactionDate: today, quantityMoved: '', transactionType: 'Stock In', productCode: '', warehouseCode: '' });
    setEditing(null);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      if (editing) {
        await api.put(`/transactions/${editing}`, form);
        setSuccess('Transaction updated successfully!');
      } else {
        await api.post('/transactions', form);
        setSuccess('Transaction recorded successfully!');
      }
      resetForm();
      setShowForm(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (trans) => {
    setForm({
      transactionDate: trans.transactionDate.split('T')[0],
      quantityMoved: trans.quantityMoved,
      transactionType: trans.transactionType,
      productCode: trans.productCode,
      warehouseCode: trans.warehouseCode
    });
    setEditing(trans.transactionId);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      setSuccess('Transaction deleted successfully!');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">Stock Transactions</h1>
        <button onClick={() => { resetForm(); setShowForm(!showForm); }}
          className="bg-blue-900 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-800 transition-colors">
          {showForm ? 'Cancel' : '+ New Transaction'}
        </button>
      </div>

      {showForm && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-700 mb-4">
            {editing ? 'Edit Transaction' : 'New Transaction'}
          </h2>
          {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4 text-sm">{error}</div>}
          {success && <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4 text-sm">{success}</div>}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Date</label>
              <input type="date" name="transactionDate" value={form.transactionDate} onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quantity Moved</label>
              <input type="number" name="quantityMoved" value={form.quantityMoved} onChange={handleChange} min="1"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Transaction Type</label>
              <select name="transactionType" value={form.transactionType} onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="Stock In">Stock In</option>
                <option value="Stock Out">Stock Out</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
              <select name="productCode" value={form.productCode} onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                <option value="">Select product</option>
                {products.map((p) => (
                  <option key={p.productCode} value={p.productCode}>{p.productName} ({p.productCode})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Warehouse</label>
              <select name="warehouseCode" value={form.warehouseCode} onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" required>
                <option value="">Select warehouse</option>
                {warehouses.map((w) => (
                  <option key={w.warehouseCode} value={w.warehouseCode}>{w.warehouseName} ({w.warehouseCode})</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button type="submit" disabled={loading}
                className="w-full bg-blue-900 text-white py-2 rounded-md font-medium hover:bg-blue-800 transition-colors disabled:opacity-50">
                {loading ? 'Saving...' : editing ? 'Update Transaction' : 'Record Transaction'}
              </button>
            </div>
          </form>
        </div>
      )}

      {success && !showForm && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded text-sm">{success}</div>
      )}

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <h2 className="text-lg font-semibold text-gray-700 p-6 pb-2">Transaction History</h2>
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Warehouse</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {transactions.length === 0 ? (
              <tr><td colSpan="7" className="px-4 py-6 text-center text-gray-400">No transactions found</td></tr>
            ) : (
              transactions.map((t) => (
                <tr key={t.transactionId} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{t.transactionId}</td>
                  <td className="px-4 py-3">{new Date(t.transactionDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{t.productName}</td>
                  <td className="px-4 py-3">{t.warehouseName}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                      t.transactionType === 'Stock In' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>{t.transactionType}</span>
                  </td>
                  <td className="px-4 py-3">{t.quantityMoved}</td>
                  <td className="px-4 py-3 space-x-2">
                    <button onClick={() => handleEdit(t)}
                      className="text-blue-600 hover:text-blue-800 font-medium text-xs">Edit</button>
                    <button onClick={() => handleDelete(t.transactionId)}
                      className="text-red-600 hover:text-red-800 font-medium text-xs">Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Transactions;
