const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT t.*, p.productName, w.warehouseName
       FROM StockTransaction t
       JOIN Product p ON t.productCode = p.productCode
       JOIN Warehouse w ON t.warehouseCode = w.warehouseCode
       ORDER BY t.transactionDate DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error('Error fetching transactions:', err);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { transactionDate, quantityMoved, transactionType, productCode, warehouseCode } = req.body;

    if (!transactionDate || !quantityMoved || !transactionType || !productCode || !warehouseCode) {
      return res.status(400).json({ error: 'All transaction fields are required' });
    }

    const [result] = await db.query(
      'INSERT INTO StockTransaction (transactionDate, quantityMoved, transactionType, productCode, warehouseCode) VALUES (?, ?, ?, ?, ?)',
      [transactionDate, quantityMoved, transactionType, productCode, warehouseCode]
    );

    if (transactionType === 'Stock In') {
      await db.query('UPDATE Product SET quantityInStock = quantityInStock + ? WHERE productCode = ?', [quantityMoved, productCode]);
    } else {
      await db.query('UPDATE Product SET quantityInStock = quantityInStock - ? WHERE productCode = ?', [quantityMoved, productCode]);
    }

    res.status(201).json({ message: 'Transaction recorded successfully', transactionId: result.insertId });
  } catch (err) {
    console.error('Error adding transaction:', err);
    res.status(500).json({ error: 'Failed to add transaction' });
  }
});

router.put('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { transactionDate, quantityMoved, transactionType, productCode, warehouseCode } = req.body;

    const [existing] = await db.query('SELECT * FROM StockTransaction WHERE transactionId = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const oldTrans = existing[0];
    if (oldTrans.transactionType === 'Stock In') {
      await db.query('UPDATE Product SET quantityInStock = quantityInStock - ? WHERE productCode = ?', [oldTrans.quantityMoved, oldTrans.productCode]);
    } else {
      await db.query('UPDATE Product SET quantityInStock = quantityInStock + ? WHERE productCode = ?', [oldTrans.quantityMoved, oldTrans.productCode]);
    }

    await db.query(
      'UPDATE StockTransaction SET transactionDate = ?, quantityMoved = ?, transactionType = ?, productCode = ?, warehouseCode = ? WHERE transactionId = ?',
      [transactionDate, quantityMoved, transactionType, productCode, warehouseCode, id]
    );

    if (transactionType === 'Stock In') {
      await db.query('UPDATE Product SET quantityInStock = quantityInStock + ? WHERE productCode = ?', [quantityMoved, productCode]);
    } else {
      await db.query('UPDATE Product SET quantityInStock = quantityInStock - ? WHERE productCode = ?', [quantityMoved, productCode]);
    }

    res.json({ message: 'Transaction updated successfully' });
  } catch (err) {
    console.error('Error updating transaction:', err);
    res.status(500).json({ error: 'Failed to update transaction' });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await db.query('SELECT * FROM StockTransaction WHERE transactionId = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Transaction not found' });
    }

    const trans = existing[0];
    if (trans.transactionType === 'Stock In') {
      await db.query('UPDATE Product SET quantityInStock = quantityInStock - ? WHERE productCode = ?', [trans.quantityMoved, trans.productCode]);
    } else {
      await db.query('UPDATE Product SET quantityInStock = quantityInStock + ? WHERE productCode = ?', [trans.quantityMoved, trans.productCode]);
    }

    await db.query('DELETE FROM StockTransaction WHERE transactionId = ?', [id]);
    res.json({ message: 'Transaction deleted successfully' });
  } catch (err) {
    console.error('Error deleting transaction:', err);
    res.status(500).json({ error: 'Failed to delete transaction' });
  }
});

module.exports = router;
