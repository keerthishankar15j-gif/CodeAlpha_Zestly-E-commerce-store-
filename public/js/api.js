

const api = {
  async get(url) {
    const res = await fetch(url);
    return handle(res);
  },
  async post(url, body) {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    });
    return handle(res);
  }
};

async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Something went wrong.');
    err.status = res.status;
    throw err;
  }
  return data;
}

function money(n) {
  const amount = Number(n);
  const hasPaise = Math.round(amount * 100) % 100 !== 0;
  return '₹' + amount.toLocaleString('en-IN', {
    minimumFractionDigits: hasPaise ? 2 : 0,
    maximumFractionDigits: 2
  });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

async function initHeader() {
  const navAccount = document.getElementById('nav-account');
  const cartCountEl = document.getElementById('cart-count');

  try {
    const { user } = await api.get('/api/auth/me');
    if (navAccount) {
      if (user) {
        navAccount.innerHTML = `
          <a href="/orders.html">Orders</a>
          <a href="#" id="logout-link">Log out (${escapeHtml(user.name.split(' ')[0])})</a>
        `;
        document.getElementById('logout-link').addEventListener('click', async (e) => {
          e.preventDefault();
          await api.post('/api/auth/logout');
          window.location.href = '/';
        });
      } else {
        navAccount.innerHTML = `<a href="/login.html">Log in</a>`;
      }
    }
  } catch (e) {
    
  }

  try {
    const { items } = await api.get('/api/cart');
    const count = items.reduce((s, i) => s + i.qty, 0);
    if (cartCountEl) cartCountEl.textContent = count > 0 ? count : '';
  } catch (e) {
  
  }
}

document.addEventListener('DOMContentLoaded', initHeader);
