const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Product ORDER BY productName');
    res.json(rows);
  } catch (err) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

router.post('/', authenticate, async (req, res) => {
  try {
    const { productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived } = req.body;

    if (!productCode || !productName || !category || quantityInStock === undefined || !unitPrice || !supplierName || !dateReceived) {
      return res.status(400).json({ error: 'All product fields are required' });
    }

    const [result] = await db.query(
      'INSERT INTO Product (productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [productCode, productName, category, quantityInStock, unitPrice, supplierName, dateReceived]
    );

    res.status(201).json({ message: 'Product added successfully', productCode });
  } catch (err) {
    console.error('Error adding product:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Product code already exists' });
    }
    res.status(500).json({ error: 'Failed to add product' });
  }
});

module.exports = router;
