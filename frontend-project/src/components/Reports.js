import React, { useState } from 'react';
import api from '../api/axios';

const Reports = () => {
  const [reportType, setReportType] = useState('daily');
  const [reportData, setReportData] = useState(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [weekStart, setWeekStart] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay());
    return d.toISOString().split('T')[0];
  });
  const [weekEnd, setWeekEnd] = useState(new Date().toISOString().split('T')[0]);
  const [monthYear, setMonthYear] = useState(new Date().toISOString().slice(0, 7));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchReport = async () => {
    setLoading(true);
    setError('');
    setReportData(null);
    try {
      let res;
      switch (reportType) {
        case 'daily':
          res = await api.get(`/reports/daily?date=${date}`);
          break;
        case 'weekly':
          res = await api.get(`/reports/weekly?start=${weekStart}&end=${weekEnd}`);
          break;
        case 'monthly': {
          const [y, m] = monthYear.split('-');
          res = await api.get(`/reports/monthly?year=${y}&month=${m}`);
          break;
        }
        default:
          return;
      }
      setReportData(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  const renderDateInputs = () => {
    switch (reportType) {
      case 'daily':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        );
      case 'weekly':
        return (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
              <input type="date" value={weekStart} onChange={(e) => setWeekStart(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
              <input type="date" value={weekEnd} onChange={(e) => setWeekEnd(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
            </div>
          </>
        );
      case 'monthly':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
            <input type="month" value={monthYear} onChange={(e) => setMonthYear(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" />
          </div>
        );
      default:
        return null;
    }
  };

  const getReportTitle = () => {
    if (!reportData) return '';
    switch (reportType) {
      case 'daily': return `Daily Report - ${reportData.date}`;
      case 'weekly': return `Weekly Report (${reportData.startDate} to ${reportData.endDate})`;
      case 'monthly': return `Monthly Report - ${reportData.month}/${reportData.year}`;
      default: return '';
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Inventory Reports</h1>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Report Type</label>
            <select value={reportType} onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="daily">Daily Report</option>
              <option value="weekly">Weekly Report</option>
              <option value="monthly">Monthly Report</option>
            </select>
          </div>
          {renderDateInputs()}
          <div className="flex items-end">
            <button onClick={fetchReport} disabled={loading}
              className="w-full bg-blue-900 text-white py-2 rounded-md font-medium hover:bg-blue-800 transition-colors disabled:opacity-50">
              {loading ? 'Generating...' : 'Generate Report'}
            </button>
          </div>
        </div>
      </div>

      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded text-sm">{error}</div>}

      {reportData && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
              <p className="text-sm text-green-600 font-medium">Stock In</p>
              <p className="text-3xl font-bold text-green-800 mt-1">{reportData.totalStockIn}</p>
              <p className="text-xs text-green-500 mt-1">units received</p>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
              <p className="text-sm text-red-600 font-medium">Stock Out</p>
              <p className="text-3xl font-bold text-red-800 mt-1">{reportData.totalStockOut}</p>
              <p className="text-xs text-red-500 mt-1">units dispatched</p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 text-center">
              <p className="text-sm text-blue-600 font-medium">Available Stock</p>
              <p className="text-3xl font-bold text-blue-800 mt-1">{reportData.totalAvailable}</p>
              <p className="text-xs text-blue-500 mt-1">current inventory</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <h2 className="text-lg font-semibold text-gray-700 p-6 pb-2">{getReportTitle()}</h2>
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-gray-600">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Warehouse</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Quantity</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {reportData.transactions.length === 0 ? (
                  <tr><td colSpan="5" className="px-4 py-6 text-center text-gray-400">No transactions in this period</td></tr>
                ) : (
                  reportData.transactions.map((t) => (
                    <tr key={t.transactionId} className="hover:bg-gray-50">
                      <td className="px-4 py-3">{new Date(t.transactionDate).toLocaleDateString()}</td>
                      <td className="px-4 py-3">{t.productName}</td>
                      <td className="px-4 py-3">{t.warehouseName}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                          t.transactionType === 'Stock In' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>{t.transactionType}</span>
                      </td>
                      <td className="px-4 py-3">{t.quantityMoved}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default Reports;
