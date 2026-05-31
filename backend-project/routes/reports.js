const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/daily', authenticate, async (req, res) => {
  try {
    const today = req.query.date || new Date().toISOString().split('T')[0];

    const [stockIn] = await db.query(
      `SELECT COALESCE(SUM(quantityMoved), 0) AS totalIn
       FROM StockTransaction
       WHERE transactionType = 'Stock In' AND transactionDate = ?`,
      [today]
    );

    const [stockOut] = await db.query(
      `SELECT COALESCE(SUM(quantityMoved), 0) AS totalOut
       FROM StockTransaction
       WHERE transactionType = 'Stock Out' AND transactionDate = ?`,
      [today]
    );

    const [available] = await db.query(
      'SELECT COALESCE(SUM(quantityInStock), 0) AS totalAvailable FROM Product'
    );

    const [transactions] = await db.query(
      `SELECT t.*, p.productName, w.warehouseName
       FROM StockTransaction t
       JOIN Product p ON t.productCode = p.productCode
       JOIN Warehouse w ON t.warehouseCode = w.warehouseCode
       WHERE t.transactionDate = ?
       ORDER BY t.transactionDate DESC`,
      [today]
    );

    res.json({
      date: today,
      totalStockIn: stockIn[0].totalIn,
      totalStockOut: stockOut[0].totalOut,
      totalAvailable: available[0].totalAvailable,
      transactions
    });
  } catch (err) {
    console.error('Error generating daily report:', err);
    res.status(500).json({ error: 'Failed to generate daily report' });
  }
});

router.get('/weekly', authenticate, async (req, res) => {
  try {
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const startDate = req.query.start || weekStart.toISOString().split('T')[0];
    const endDate = req.query.end || today.toISOString().split('T')[0];

    const [stockIn] = await db.query(
      `SELECT COALESCE(SUM(quantityMoved), 0) AS totalIn
       FROM StockTransaction
       WHERE transactionType = 'Stock In' AND transactionDate BETWEEN ? AND ?`,
      [startDate, endDate]
    );

    const [stockOut] = await db.query(
      `SELECT COALESCE(SUM(quantityMoved), 0) AS totalOut
       FROM StockTransaction
       WHERE transactionType = 'Stock Out' AND transactionDate BETWEEN ? AND ?`,
      [startDate, endDate]
    );

    const [available] = await db.query(
      'SELECT COALESCE(SUM(quantityInStock), 0) AS totalAvailable FROM Product'
    );

    const [transactions] = await db.query(
      `SELECT t.*, p.productName, w.warehouseName
       FROM StockTransaction t
       JOIN Product p ON t.productCode = p.productCode
       JOIN Warehouse w ON t.warehouseCode = w.warehouseCode
       WHERE t.transactionDate BETWEEN ? AND ?
       ORDER BY t.transactionDate DESC`,
      [startDate, endDate]
    );

    res.json({
      startDate,
      endDate,
      totalStockIn: stockIn[0].totalIn,
      totalStockOut: stockOut[0].totalOut,
      totalAvailable: available[0].totalAvailable,
      transactions
    });
  } catch (err) {
    console.error('Error generating weekly report:', err);
    res.status(500).json({ error: 'Failed to generate weekly report' });
  }
});

router.get('/monthly', authenticate, async (req, res) => {
  try {
    const today = new Date();
    const year = req.query.year || today.getFullYear();
    const month = req.query.month || String(today.getMonth() + 1).padStart(2, '0');

    const [stockIn] = await db.query(
      `SELECT COALESCE(SUM(quantityMoved), 0) AS totalIn
       FROM StockTransaction
       WHERE transactionType = 'Stock In' AND YEAR(transactionDate) = ? AND MONTH(transactionDate) = ?`,
      [year, month]
    );

    const [stockOut] = await db.query(
      `SELECT COALESCE(SUM(quantityMoved), 0) AS totalOut
       FROM StockTransaction
       WHERE transactionType = 'Stock Out' AND YEAR(transactionDate) = ? AND MONTH(transactionDate) = ?`,
      [year, month]
    );

    const [available] = await db.query(
      'SELECT COALESCE(SUM(quantityInStock), 0) AS totalAvailable FROM Product'
    );

    const [transactions] = await db.query(
      `SELECT t.*, p.productName, w.warehouseName
       FROM StockTransaction t
       JOIN Product p ON t.productCode = p.productCode
       JOIN Warehouse w ON t.warehouseCode = w.warehouseCode
       WHERE YEAR(t.transactionDate) = ? AND MONTH(t.transactionDate) = ?
       ORDER BY t.transactionDate DESC`,
      [year, month]
    );

    res.json({
      year,
      month,
      totalStockIn: stockIn[0].totalIn,
      totalStockOut: stockOut[0].totalOut,
      totalAvailable: available[0].totalAvailable,
      transactions
    });
  } catch (err) {
    console.error('Error generating monthly report:', err);
    res.status(500).json({ error: 'Failed to generate monthly report' });
  }
});

module.exports = router;
