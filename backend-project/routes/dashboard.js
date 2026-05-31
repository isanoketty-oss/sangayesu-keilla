const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [productCount] = await db.query('SELECT COUNT(*) AS count FROM Product');
    const [warehouseCount] = await db.query('SELECT COUNT(*) AS count FROM Warehouse');
    const [transactionCount] = await db.query('SELECT COUNT(*) AS count FROM StockTransaction');
    const [totalStock] = await db.query('SELECT COALESCE(SUM(quantityInStock), 0) AS total FROM Product');
    const [recentTransactions] = await db.query(
      `SELECT t.*, p.productName, w.warehouseName
       FROM StockTransaction t
       JOIN Product p ON t.productCode = p.productCode
       JOIN Warehouse w ON t.warehouseCode = w.warehouseCode
       ORDER BY t.transactionDate DESC, t.transactionId DESC
       LIMIT 5`
    );

    res.json({
      totalProducts: productCount[0].count,
      totalWarehouses: warehouseCount[0].count,
      totalTransactions: transactionCount[0].count,
      totalStockAvailable: totalStock[0].total,
      recentTransactions
    });
  } catch (err) {
    console.error('Error fetching dashboard data:', err);
    res.status(500).json({ error: 'Failed to fetch dashboard data' });
  }
});

module.exports = router;
