import React, { useState, useEffect } from 'react';
import api from '../api/axios';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard');
        setData(res.data);
      } catch (err) {
        console.error('Error fetching dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="text-center text-gray-500 py-12">Loading dashboard...</div>;
  }

  const cards = [
    { label: 'Total Products', value: data.totalProducts, color: 'bg-blue-500' },
    { label: 'Total Warehouses', value: data.totalWarehouses, color: 'bg-green-500' },
    { label: 'Total Transactions', value: data.totalTransactions, color: 'bg-purple-500' },
    { label: 'Stock Available', value: data.totalStockAvailable, color: 'bg-orange-500' },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div key={card.label} className="bg-white rounded-lg shadow p-6 flex items-center space-x-4">
            <div className={`${card.color} w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl font-bold`}>
              {card.value}
            </div>
            <div>
              <p className="text-sm text-gray-500">{card.label}</p>
              <p className="text-2xl font-bold text-gray-800">{card.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow overflow-x-auto">
        <h2 className="text-lg font-semibold text-gray-700 p-6 pb-2">Recent Transactions</h2>
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600">
            <tr>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Warehouse</th>
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Qty</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {data.recentTransactions.length === 0 ? (
              <tr><td colSpan="5" className="px-4 py-6 text-center text-gray-400">No transactions yet</td></tr>
            ) : (
              data.recentTransactions.map((t) => (
                <tr key={t.transactionId} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{new Date(t.transactionDate).toLocaleDateString()}</td>
                  <td className="px-4 py-3">{t.productName}</td>
                  <td className="px-4 py-3">{t.warehouseName}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      t.transactionType === 'Stock In' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {t.transactionType}
                    </span>
                  </td>
                  <td className="px-4 py-3">{t.quantityMoved}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Dashboard;
