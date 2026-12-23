/**
 * V-SHINE E-Commerce Backend Server
 * Serves static frontend assets from `public/` and exposes REST API endpoints
 * for health checks, JWT authentication, products, orders, contacts, and subscriptions.
 */
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config(); // Load environment variables from .env

const app = express();
const PORT = process.env.PORT || 5000;
// Fallback secret is only for local development; set JWT_SECRET in production .env
const JWT_SECRET = process.env.JWT_SECRET || 'vshine_super_secret_jwt_key_2023';

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public')); // Serve frontend HTML/CSS/JS/images directly

// JWT Middleware: validates "Bearer <token>" on protected routes and attaches req.user
const authenticateJWT = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (authHeader) {
        const token = authHeader.split(' ')[1];
        jwt.verify(token, JWT_SECRET, (err, user) => {
            if (err) return res.status(403).json({ success: false, message: 'Invalid or expired token' });
            req.user = user;
            next();
        });
    } else {
        res.status(401).json({ success: false, message: 'Authorization token required' });
    }
};

// Database Connection
let db;
/**
 * Initializes the shared MySQL connection pool using credentials from .env.
 */
async function connectDB() {
    try {
        db = await mysql.createPool({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASS,
            database: process.env.DB_NAME,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
        console.log('Connected to MySQL Database');
    } catch (err) {
        console.error('Database connection failed:', err);
    }
}
connectDB();

/**
 * Guards route handlers until the MySQL pool has been initialized.
 */
function isDbReady() {
    return !!db;
}

// Routes - Serve index.html for root
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
});

// Health Check API: verifies both Express and active MySQL connectivity
app.get('/api/health', async (req, res) => {
    if (!isDbReady()) {
        return res.status(503).json({ success: false, message: 'Database is not connected' });
    }
    try {
        await db.query('SELECT 1');
        res.json({ success: true, message: 'API and database are healthy' });
    } catch (err) {
        console.error(err);
        res.status(503).json({ success: false, message: 'Database is not reachable' });
    }
});

// ==========================================
// AUTHENTICATION API
// ==========================================

// Register a new user
app.post('/api/auth/register', async (req, res) => {
    if (!isDbReady()) return res.status(503).json({ success: false, message: 'Database is not connected' });

    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
    }

    try {
        // Prevent duplicate accounts using the same email address
        const [existingUsers] = await db.execute('SELECT id FROM users WHERE email = ?', [email]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ success: false, message: 'Email already registered' });
        }

        // Hash password with bcrypt before storing in the database
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await db.execute('INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)', [name, email, hashedPassword]);
        res.status(201).json({ success: true, message: 'User registered successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error during registration' });
    }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
    if (!isDbReady()) return res.status(503).json({ success: false, message: 'Database is not connected' });

    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    try {
        const [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        if (users.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid email or password' });
        }

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password_hash);

        if (!isMatch) {
            return res.status(400).json({ success: false, message: 'Invalid email or password' });
        }

        // Issue a signed JWT carrying basic profile claims for 7 days
        const token = jwt.sign(
            { id: user.id, email: user.email, name: user.name, role: user.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        res.json({ success: true, message: 'Logged in successfully', token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error during login' });
    }
});

// Get Current User Profile (Protected)
app.get('/api/auth/me', authenticateJWT, async (req, res) => {
    res.json({ success: true, user: req.user });
});

// ==========================================
// PUBLIC API
// ==========================================

// Newsletter Subscription
app.post('/api/subscribe', async (req, res) => {
    const { email } = req.body;
    if (!email) {
        return res.status(400).json({ success: false, message: 'Email is required' });
    }
    try {
        await db.execute('INSERT INTO subscriptions (email) VALUES (?)', [email]);
        console.log(`New subscription: ${email}`);
        res.json({ success: true, message: 'Subscribed successfully!' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.json({ success: true, message: 'Already subscribed!' });
        }
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Contact Form Submission
app.post('/api/contact', async (req, res) => {
    const { name, email, subject, message } = req.body;
    if (!name || !email || !message) {
        return res.status(400).json({ success: false, message: 'Missing required fields' });
    }
    try {
        await db.execute(
            'INSERT INTO contacts (name, email, subject, message) VALUES (?, ?, ?, ?)',
            [name, email, subject, message]
        );
        console.log(`New contact message from ${name}: ${subject}`);
        res.json({ success: true, message: 'Message sent successfully!' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Products API
app.get('/api/products', async (req, res) => {
    if (!isDbReady()) {
        return res.status(503).json({ success: false, message: 'Database is not connected' });
    }
    try {
        const [rows] = await db.query('SELECT * FROM products');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Single Product API
app.get('/api/products/:id', async (req, res) => {
    const { id } = req.params;
    if (!isDbReady()) {
        return res.status(503).json({ success: false, message: 'Database is not connected' });
    }
    try {
        const [rows] = await db.execute('SELECT * FROM products WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ success: false, message: 'Server error' });
    }
});

// Orders API: validates cart payload and persists order + line items atomically
app.post('/api/orders', async (req, res) => {
    if (!isDbReady()) {
        return res.status(503).json({ success: false, message: 'Database is not connected' });
    }

    const { customer_name, phone, address_line, city, pin_code, payment_method, items } = req.body;
    if (!address_line || !city || !pin_code || !payment_method || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ success: false, message: 'Invalid order payload' });
    }

    // Coerce numeric fields and discard invalid/zero-quantity line items
    const normalizedItems = items.map((item) => {
        const quantity = Number(item.quantity) || 0;
        const unitPrice = Number(item.unit_price) || Number(item.price) || 0;
        return {
            product_id: item.product_id || item.id || null,
            product_name: item.product_name || item.name || 'Unknown Product',
            quantity,
            unit_price: unitPrice
        };
    }).filter((item) => item.quantity > 0 && item.unit_price >= 0);

    if (normalizedItems.length === 0) {
        return res.status(400).json({ success: false, message: 'Order items are empty or invalid' });
    }

    // Compute authoritative order total server-side and generate human-readable identifiers
    const totalAmount = normalizedItems.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);
    const shippingAddress = `${address_line}, ${city} - ${pin_code}`;
    const generatedOrderNo = `VS${Math.floor(100000 + Math.random() * 900000)}`;
    const generatedTrackingId = `IN${Math.floor(500000000 + Math.random() * 500000000)}IN`;

    // Use a dedicated connection so order header and items succeed or roll back together
    const connection = await db.getConnection();
    try {
        await connection.beginTransaction();

        const [orderResult] = await connection.execute(
            `INSERT INTO orders
            (order_no, customer_name, phone, address_line, city, pin_code, shipping_address, payment_method, total_amount, status, tracking_id)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?)`,
            [
                generatedOrderNo,
                customer_name || null,
                phone || null,
                address_line,
                city,
                pin_code,
                shippingAddress,
                payment_method,
                totalAmount,
                generatedTrackingId
            ]
        );

        const orderId = orderResult.insertId;
        for (const item of normalizedItems) {
            await connection.execute(
                `INSERT INTO order_items (order_id, product_id, product_name, quantity, unit_price, subtotal)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    orderId,
                    item.product_id,
                    item.product_name,
                    item.quantity,
                    item.unit_price,
                    item.quantity * item.unit_price
                ]
            );
        }

        await connection.commit();
        return res.status(201).json({
            success: true,
            message: 'Order placed successfully',
            order: {
                id: orderId,
                order_no: generatedOrderNo,
                tracking_id: generatedTrackingId,
                total_amount: Number(totalAmount.toFixed(2)),
                shipping_address: shippingAddress,
                status: 'confirmed'
            }
        });
    } catch (err) {
        await connection.rollback();
        console.error(err);
        return res.status(500).json({ success: false, message: 'Failed to place order' });
    } finally {
        connection.release();
    }
});

// Order Lookup API: retrieves an order summary and its line items by order_no
app.get('/api/orders/:orderNo', async (req, res) => {
    if (!isDbReady()) {
        return res.status(503).json({ success: false, message: 'Database is not connected' });
    }

    const { orderNo } = req.params;
    try {
        const [orders] = await db.execute(
            `SELECT id, order_no, customer_name, phone, shipping_address, payment_method, total_amount, status, tracking_id, created_at
             FROM orders
             WHERE order_no = ?`,
            [orderNo]
        );

        if (orders.length === 0) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        const order = orders[0];
        const [items] = await db.execute(
            `SELECT product_id, product_name, quantity, unit_price, subtotal
             FROM order_items
             WHERE order_id = ?`,
            [order.id]
        );

        return res.json({
            success: true,
            order: {
                ...order,
                items
            }
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ success: false, message: 'Failed to fetch order' });
    }
});

// Start HTTP server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
