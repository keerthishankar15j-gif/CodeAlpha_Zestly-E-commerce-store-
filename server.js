
const express = require('express');
const session = require('express-session');
const bcrypt = require('bcryptjs');
const path = require('path');
const { v4: uuid } = require('uuid');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.use(session({
  secret: 'fieldnote-goods-dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 * 7 } 
}));

const PUBLIC_PREFIXES = ['/login.html', '/register.html', '/css/', '/js/', '/images/', '/api/'];

app.use((req, res, next) => {
  const isPublic = PUBLIC_PREFIXES.some(p => req.path.startsWith(p)) || req.path === '/favicon.ico';
  if (isPublic || req.session.userId) {
    return next();
  }
  return res.redirect('/login.html');
});

app.use(express.static(path.join(__dirname, 'public')));


function requireAuth(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'You must be logged in to do that.' });
  }
  next();
}

function publicUser(user) {
  if (!user) return null;
  const { passwordHash, ...safe } = user;
  return safe;
}

function getCart(req) {
  if (!req.session.cart) req.session.cart = []; 
  return req.session.cart;
}

function cartWithDetails(cart) {
  const products = db.get('products').value();
  return cart
    .map(item => {
      const product = products.find(p => p.id === item.productId);
      if (!product) return null;
      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        sku: product.sku,
        stock: product.stock,
        qty: item.qty,
        lineTotal: Math.round(product.price * item.qty * 100) / 100
      };
    })
    .filter(Boolean);
}


app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are all required.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  const existing = db.get('users').find({ email: email.toLowerCase() }).value();
  if (existing) {
    return res.status(409).json({ error: 'An account with that email already exists.' });
  }
  const user = {
    id: uuid(),
    name,
    email: email.toLowerCase(),
    passwordHash: bcrypt.hashSync(password, 10),
    createdAt: new Date().toISOString()
  };
  db.get('users').push(user).write();
  req.session.userId = user.id;
  res.status(201).json({ user: publicUser(user) });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.get('users').find({ email: (email || '').toLowerCase() }).value();
  if (!user || !bcrypt.compareSync(password || '', user.passwordHash)) {
    return res.status(401).json({ error: 'Email or password is incorrect.' });
  }
  req.session.userId = user.id;
  res.json({ user: publicUser(user) });
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

app.get('/api/auth/me', (req, res) => {
  if (!req.session.userId) return res.json({ user: null });
  const user = db.get('users').find({ id: req.session.userId }).value();
  res.json({ user: publicUser(user) });
});


app.get('/api/products', (req, res) => {
  const { category, q } = req.query;
  let products = db.get('products').value();
  if (category) {
    products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }
  if (q) {
    const needle = q.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(needle) || p.description.toLowerCase().includes(needle)
    );
  }
  res.json({ products });
});

app.get('/api/products/categories', (req, res) => {
  const products = db.get('products').value();
  const categories = [...new Set(products.map(p => p.category))];
  res.json({ categories });
});

app.get('/api/products/:id', (req, res) => {
  const product = db.get('products').find({ id: req.params.id }).value();
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  res.json({ product });
});


app.get('/api/cart', (req, res) => {
  const cart = getCart(req);
  const items = cartWithDetails(cart);
  const subtotal = Math.round(items.reduce((s, i) => s + i.lineTotal, 0) * 100) / 100;
  res.json({ items, subtotal });
});

app.post('/api/cart/add', (req, res) => {
  const { productId, qty } = req.body;
  const quantity = Math.max(1, parseInt(qty, 10) || 1);
  const product = db.get('products').find({ id: productId }).value();
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  const cart = getCart(req);
  const existing = cart.find(i => i.productId === productId);
  const currentQty = existing ? existing.qty : 0;
  if (currentQty + quantity > product.stock) {
    return res.status(400).json({ error: `Only ${product.stock} left in stock.` });
  }
  if (existing) {
    existing.qty += quantity;
  } else {
    cart.push({ productId, qty: quantity });
  }
  req.session.cart = cart;
  res.json({ items: cartWithDetails(cart) });
});

app.post('/api/cart/update', (req, res) => {
  const { productId, qty } = req.body;
  const quantity = parseInt(qty, 10);
  let cart = getCart(req);
  const product = db.get('products').find({ id: productId }).value();
  if (!product) return res.status(404).json({ error: 'Product not found.' });

  if (quantity <= 0) {
    cart = cart.filter(i => i.productId !== productId);
  } else {
    if (quantity > product.stock) {
      return res.status(400).json({ error: `Only ${product.stock} left in stock.` });
    }
    const item = cart.find(i => i.productId === productId);
    if (item) item.qty = quantity;
  }
  req.session.cart = cart;
  res.json({ items: cartWithDetails(cart) });
});

app.post('/api/cart/remove', (req, res) => {
  const { productId } = req.body;
  let cart = getCart(req);
  cart = cart.filter(i => i.productId !== productId);
  req.session.cart = cart;
  res.json({ items: cartWithDetails(cart) });
});

app.post('/api/cart/clear', (req, res) => {
  req.session.cart = [];
  res.json({ items: [] });
});

// ---------- Order routes ----------
app.post('/api/orders', requireAuth, (req, res) => {
  const { shippingAddress } = req.body;
  if (!shippingAddress || !shippingAddress.line1 || !shippingAddress.city) {
    return res.status(400).json({ error: 'A shipping address (at least line 1 and city) is required.' });
  }
  const cart = getCart(req);
  if (cart.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }

  const items = cartWithDetails(cart);
  // Verify stock and decrement
  for (const item of items) {
    const product = db.get('products').find({ id: item.productId }).value();
    if (!product || product.stock < item.qty) {
      return res.status(400).json({ error: `"${item.name}" no longer has enough stock.` });
    }
  }
  items.forEach(item => {
    const product = db.get('products').find({ id: item.productId });
    product.assign({ stock: product.value().stock - item.qty }).write();
  });

  const subtotal = Math.round(items.reduce((s, i) => s + i.lineTotal, 0) * 100) / 100;
  const shipping = subtotal >= 6000 ? 0 : 550; // free shipping over ₹6,000
  const tax = Math.round(subtotal * 0.18 * 100) / 100; // 18% GST
  const total = Math.round((subtotal + shipping + tax) * 100) / 100;

  const order = {
    id: uuid(),
    orderNumber: 'ZL-' + Date.now().toString().slice(-8),
    userId: req.session.userId,
    items,
    subtotal,
    shipping,
    tax,
    total,
    shippingAddress,
    status: 'confirmed',
    createdAt: new Date().toISOString()
  };
  db.get('orders').push(order).write();
  req.session.cart = [];
  res.status(201).json({ order });
});

app.get('/api/orders', requireAuth, (req, res) => {
  const orders = db.get('orders')
    .filter({ userId: req.session.userId })
    .orderBy('createdAt', 'desc')
    .value();
  res.json({ orders });
});

app.get('/api/orders/:id', requireAuth, (req, res) => {
  const order = db.get('orders').find({ id: req.params.id, userId: req.session.userId }).value();
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  res.json({ order });
});

app.listen(PORT, () => {
  console.log(`Zestly running at http://localhost:${PORT}`);
});
