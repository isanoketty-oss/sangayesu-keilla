const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Warehouse ORDER BY warehouseName');
    res.json(rows);
  } catch (err) {
    console.error('Error fetching warehouses:', err);
    res.status(500).json({ error: 'Failed to fetch warehouses' });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { warehouseCode, warehouseName, warehouseLocation } = req.body;

    if (!warehouseCode || !warehouseName || !warehouseLocation) {
      return res.status(400).json({ error: 'All warehouse fields are required' });
    }

    const [result] = await db.query(
      'INSERT INTO Warehouse (warehouseCode, warehouseName, warehouseLocation) VALUES (?, ?, ?)',
      [warehouseCode, warehouseName, warehouseLocation]
    );

    res.status(201).json({ message: 'Warehouse added successfully', warehouseCode });
  } catch (err) {
    console.error('Error adding warehouse:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Warehouse code already exists' });
    }
    res.status(500).json({ error: 'Failed to add warehouse' });
  }
});

module.exports = router;
