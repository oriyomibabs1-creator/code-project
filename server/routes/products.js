const express = require('express');
const router = express.Router();
const db = require('../database');
const multer = require('multer'); 
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: 'uploads/', 
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); 
  }
});
const upload = multer({ storage: storage });

router.post('/add', upload.single('image'), (req, res) => {
  const { producer_id, name, description, price, stock_level } = req.body; 
  const image_url = req.file ? `/uploads/${req.file.filename}` : null; 

  try {
    const insertProduct = db.prepare(`
      INSERT INTO products (producer_id, name, description, price, stock_level, image_url)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    insertProduct.run(producer_id, name, description, price, stock_level, image_url);
    res.json({ message: 'Product added successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add product' });
  }
});

router.get('/all', (req, res) => {
  try {
    const products = db.prepare('SELECT * FROM products WHERE stock_level > 0').all();
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

router.get('/my-products/:id', (req, res) => {
  try {
    const products = db.prepare('SELECT * FROM products WHERE producer_id = ? ORDER BY id DESC').all(req.params.id);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch inventory' });
  }
});

router.delete('/:id', (req, res) => {
  const productId = req.params.id;

  try {
    const product = db.prepare('SELECT image_url FROM products WHERE id = ?').get(productId);

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    db.prepare('DELETE FROM products WHERE id = ?').run(productId);

    if (product.image_url) {
      const filePath = path.join(__dirname, '..', product.image_url);

      fs.unlink(filePath, (err) => {
        if (err) {
          console.error("Note: Could not delete physical image file (it may already be missing):", err.message);
        } else {
          console.log(`Successfully deleted orphaned image: ${product.image_url}`);
        }
      });
    }

    res.json({ message: 'Product and image deleted successfully' });
  } catch (err) {
    console.error("Delete Error:", err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

router.post('/cancel-order/:id', (req, res) => {
  try {
    db.prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?").run(req.params.id);
    res.json({ message: 'Order cancelled' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to cancel order' });
  }
});

router.post('/checkout', (req, res) => {
  const { items, customer_id, usePoints, address } = req.body;

  try {
    let subtotal = 0;
    for (let item of items) {
      const product = db.prepare('SELECT price FROM products WHERE id = ?').get(item.id);
      subtotal += product.price * item.quantity;
    }

    let discount = 0;
    const user = db.prepare('SELECT loyalty_points FROM users WHERE id = ?').get(customer_id);
    let currentPoints = user ? user.loyalty_points : 0;

    if (usePoints && currentPoints >= 50) {
      discount = 5.00;
      currentPoints -= 50; 
    }

    const finalTotal = Math.max(0, subtotal - discount);
    const pointsEarned = Math.floor(finalTotal);
    const newPointsTotal = currentPoints + pointsEarned;

    const orderInsert = db.prepare(`
      INSERT INTO orders (customer_id, subtotal, loyalty_discount, total_amount, status, delivery_address)
      VALUES (?, ?, ?, ?, 'pending', ?)
    `).run(customer_id, subtotal, discount, finalTotal, address);

    const orderId = orderInsert.lastInsertRowid;

    for (let item of items) {
      const product = db.prepare('SELECT price, producer_id FROM products WHERE id = ?').get(item.id);
      
      db.prepare(`
        INSERT INTO order_items (order_id, product_id, producer_id, quantity, unit_price)
        VALUES (?, ?, ?, ?, ?)
      `).run(orderId, item.id, product.producer_id, item.quantity, product.price);

      db.prepare('UPDATE products SET stock_level = stock_level - ? WHERE id = ?')
        .run(item.quantity, item.id);
    }

    db.prepare('UPDATE users SET loyalty_points = ? WHERE id = ?').run(newPointsTotal, customer_id);

    res.json({ message: 'Order placed successfully!', orderId, pointsEarned });
  } catch (err) {
    console.error("Checkout Error:", err);
    res.status(500).json({ error: 'Checkout failed' });
  }
});

router.get('/customer-orders/:id', (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT orders.*, products.name, order_items.quantity
      FROM orders 
      JOIN order_items ON orders.id = order_items.order_id
      JOIN products ON order_items.product_id = products.id
      WHERE orders.customer_id = ? 
      ORDER BY orders.order_date DESC
    `).all(req.params.id);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

router.get('/producer-orders/:id', (req, res) => {
  try {
    const orders = db.prepare(`
      SELECT 
        order_items.id AS id, 
        orders.order_date, 
        order_items.quantity, 
        products.name, 
        users.nickname as customer_name
      FROM order_items
      JOIN orders ON order_items.order_id = orders.id
      JOIN products ON order_items.product_id = products.id
      JOIN users ON orders.customer_id = users.id
      WHERE order_items.producer_id = ? AND orders.status = 'pending'
      ORDER BY orders.order_date DESC
    `).all(req.params.id);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch producer orders' });
  }
});

router.get('/loyalty/:id', (req, res) => {
  try {
    const user = db.prepare('SELECT loyalty_points FROM users WHERE id = ?').get(req.params.id);
    res.json({ loyalty_points: user ? user.loyalty_points : 0 });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch points' });
  }
});

router.get('/farms', (req, res) => {
  try {
    const farms = db.prepare("SELECT id, nickname, email FROM users WHERE user_type = 'producer'").all();
    
    const mappedFarms = farms.map((farm, index) => ({
      ...farm,
      latitude: 52.5862 + (index * 0.02), 
      longitude: -1.9829 + (index * 0.02)
    }));

    res.json(mappedFarms);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch farms for map' });
  }
});

router.delete('/account/:id', (req, res) => {
  const userId = req.params.id;
  try {
    db.prepare('DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE customer_id = ?)').run(userId);
    db.prepare('DELETE FROM orders WHERE customer_id = ?').run(userId);
    db.prepare('DELETE FROM products WHERE producer_id = ?').run(userId);
    db.prepare('DELETE FROM users WHERE id = ?').run(userId);
    
    res.json({ message: 'Account deleted successfully' });
  } catch (err) {
    console.error("Delete Account Error:", err);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

module.exports = router;