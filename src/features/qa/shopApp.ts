// ============================================================
// ShopLite — a small demo web store used as the "application under test"
// in Phase 7 (QA). It runs inside an <iframe> in your browser. Defects can be
// switched on per build (see BUGS), so testers can hunt for them manually and
// automated tests can prove that they catch them.
// Nothing here talks to a server — it is all in-memory, fake data.
// ============================================================
import type { BugId } from '../../types';

export type QaArea = 'login' | 'products' | 'cart' | 'checkout';
export type Severity = 'Critical' | 'High' | 'Medium' | 'Low';

export const AREA_LABELS: Record<QaArea, string> = {
  login: 'Login',
  products: 'Products and search',
  cart: 'Cart and promo code',
  checkout: 'Checkout',
};

export interface BugInfo {
  title: string;
  area: QaArea;
  severity: Severity;
  keywords: string[];
  why: string; // why that severity
  repro: string; // how to reproduce (shown after it is reported)
}

export const BUGS: Record<BugId, BugInfo> = {
  'login-no-error': {
    title: 'Wrong password shows no error message',
    area: 'login',
    severity: 'Medium',
    keywords: ['error', 'message', 'nothing', 'no feedback', 'invalid', 'wrong', 'incorrect', 'no message', 'blank'],
    why: 'Users cannot log in with a wrong password anyway, so no data is at risk — but they get no feedback and will think the site is broken. Usability problem, real impact: Medium.',
    repro: 'Log in with qa@shoplite.test and a wrong password → nothing happens, no "Invalid email or password." message.',
  },
  'search-case': {
    title: 'Search is case-sensitive',
    area: 'products',
    severity: 'Medium',
    keywords: ['case', 'lowercase', 'lower case', 'uppercase', 'upper case', 'capital', 'no products', 'not found', 'no result'],
    why: 'Customers type in lowercase all the time; they will think the product does not exist and leave. Lost sales, but there is a workaround: Medium.',
    repro: 'Search for "mouse" → "No products found", but "Mouse" finds the Wireless Mouse.',
  },
  'oos-addable': {
    title: 'Out-of-stock product can be added to the cart',
    area: 'products',
    severity: 'High',
    keywords: ['out of stock', 'out-of-stock', 'stock', 'webcam', 'unavailable', 'sold out'],
    why: 'Customers can pay for something the store cannot deliver — refunds, complaints, and support tickets. High.',
    repro: 'On Products, the Webcam HD says "Out of stock" but its "Add to cart" button works.',
  },
  'cart-total': {
    title: 'Cart subtotal ignores the quantity',
    area: 'cart',
    severity: 'Critical',
    keywords: ['total', 'subtotal', 'sum', 'computed', 'calculation', 'wrong amount', 'price'],
    why: 'Money is calculated wrong on every multi-quantity order — the store loses revenue on each one. Core business function, no workaround: Critical.',
    repro: 'Add one product, set its quantity to 2, Update cart → line total is correct but Subtotal/Total still show the price of one.',
  },
  'qty-range': {
    title: 'Quantity accepts 0, negative, or more than 10',
    area: 'cart',
    severity: 'High',
    keywords: ['zero', 'negative', 'minus', '-1', ' 0', 'range', 'limit', 'more than 10', 'over 10', '11', 'accepts', 'accepted', 'invalid quantity'],
    why: 'A negative quantity makes the total negative — an order could be placed with a nonsense amount. High.',
    repro: 'In the cart, set a quantity to 0 or -1 (or 11) and click Update cart → it is accepted with no error.',
  },
  'promo-stack': {
    title: 'Promo code can be applied more than once',
    area: 'cart',
    severity: 'High',
    keywords: ['promo', 'save10', 'twice', 'again', 'stack', 'multiple', 'more than once', 'discount', 'repeated'],
    why: 'Anyone who clicks Apply repeatedly gets 20%, 30%, ... off. Direct revenue loss and easy to abuse once people find it: High.',
    repro: 'Apply SAVE10, then click Apply again → the discount becomes 20%.',
  },
  'remove-wrong': {
    title: 'Remove deletes the wrong item',
    area: 'cart',
    severity: 'High',
    keywords: ['remove', 'removed', 'delete', 'deleted', 'wrong item', 'different item', 'first item', 'another item'],
    why: 'Customers end up ordering what they did not want (or losing what they wanted). Wrong orders and returns: High.',
    repro: 'Put 2 different products in the cart and click Remove on the second one → the first one disappears instead.',
  },
  'terms-ignored': {
    title: 'Order can be placed without agreeing to the terms',
    area: 'checkout',
    severity: 'High',
    keywords: ['terms', 'agree', 'conditions', 'checkbox', 'unchecked', 'consent'],
    why: 'A legal/compliance requirement is skipped — the company cannot prove the customer accepted the terms. High.',
    repro: 'Fill in the checkout form correctly but leave "I agree to the terms" unchecked → the order is still placed.',
  },
  'mobile-validation': {
    title: 'Mobile number is not validated',
    area: 'checkout',
    severity: 'Medium',
    keywords: ['mobile', 'phone', 'number', 'digits', 'letters', 'validation', 'invalid', 'format', '09'],
    why: 'The courier may be unable to contact the customer. Data-quality problem, the order still goes through: Medium.',
    repro: 'At checkout enter "123" or "abc" as the mobile number → the order is placed anyway.',
  },
};

export const ALL_BUGS = Object.keys(BUGS) as BugId[];
/** The buggy "release candidate" build used for manual bug hunts. */
export const RC_BUGS: BugId[] = ['login-no-error', 'search-case', 'oos-addable', 'cart-total', 'qty-range', 'promo-stack', 'remove-wrong', 'terms-ignored', 'mobile-validation'];

export const ORIGIN = 'https://shoplite.test';

interface Product {
  id: string;
  name: string;
  price: number;
  stock: boolean;
}
export const PRODUCTS: Product[] = [
  { id: 'p1', name: 'Wireless Mouse', price: 450, stock: true },
  { id: 'p2', name: 'USB-C Hub', price: 1250, stock: true },
  { id: 'p3', name: 'Mechanical Keyboard', price: 2800, stock: true },
  { id: 'p4', name: '24-inch Monitor', price: 7500, stock: true },
  { id: 'p5', name: 'Laptop Stand', price: 899, stock: true },
  { id: 'p6', name: 'HDMI Cable', price: 199, stock: true },
  { id: 'p7', name: 'Webcam HD', price: 1599, stock: false },
];

export const USERS = [
  { email: 'qa@shoplite.test', password: 'Test@123', name: 'QA Tester', locked: false },
  { email: 'locked@shoplite.test', password: 'Test@123', name: 'Locked User', locked: true },
];

export function peso(n: number): string {
  const neg = n < 0;
  const [i, d] = Math.abs(n).toFixed(2).split('.');
  return `${neg ? '-' : ''}₱${i.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${d}`;
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

interface CheckoutForm {
  fullname: string;
  address: string;
  mobile: string;
  payment: string;
  terms: boolean;
}

interface AppState {
  path: string;
  history: string[];
  user: { email: string; name: string } | null;
  cart: { id: string; qty: number }[];
  promoApplied: number; // times SAVE10 was applied
  search: string;
  flash: { text: string; tone: 'info' | 'ok' } | null;
  loginErrors: { email?: string; password?: string; alert?: string };
  loginEmail: string;
  cartError: string;
  promoMsg: { text: string; tone: 'ok' | 'bad' } | null;
  addedMsg: string;
  form: CheckoutForm;
  formErrors: Partial<Record<keyof CheckoutForm, string>>;
  lastOrder: { number: string; total: number; payment: string } | null;
  orderSeq: number;
}

function freshState(): AppState {
  return {
    path: 'about:blank',
    history: [],
    user: null,
    cart: [],
    promoApplied: 0,
    search: '',
    flash: null,
    loginErrors: {},
    loginEmail: '',
    cartError: '',
    promoMsg: null,
    addedMsg: '',
    form: { fullname: '', address: '', mobile: '', payment: '', terms: false },
    formErrors: {},
    lastOrder: null,
    orderSeq: 1001,
  };
}

export const SHOP_CSS = `
*{box-sizing:border-box}
body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:#f6f7fb;color:#1f2433;font-size:15px}
a{color:#4338ca}
header.top{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding:10px 16px;background:#312e81;color:#fff}
header.top a{color:#fff;text-decoration:none;font-weight:600}
header.top nav{display:flex;gap:14px}
.brand{font-size:18px;font-weight:800;letter-spacing:.3px}
.who{display:flex;gap:10px;align-items:center;font-size:13px}
main{padding:16px;max-width:760px;margin:0 auto}
h1{font-size:22px;margin:4px 0 12px}
h2{font-size:16px;margin:0 0 4px}
label{display:block;font-weight:600;font-size:13px;margin:10px 0 4px}
input,select,textarea{width:100%;padding:8px 10px;border:1px solid #c7cbe0;border-radius:8px;font:inherit;background:#fff;color:inherit}
input[type=checkbox]{width:auto}
.inline{display:flex;gap:8px;align-items:center}
.inline label{margin:0;font-weight:500}
button{font:inherit;padding:8px 14px;border-radius:8px;border:0;background:#4f46e5;color:#fff;font-weight:600;cursor:pointer}
button.secondary{background:#e0e3f4;color:#1f2433}
button.link{background:none;color:#4338ca;padding:0;text-decoration:underline}
button:disabled{background:#b9bcd0;cursor:not-allowed}
.card{background:#fff;border:1px solid #e1e4f0;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:6px}
ul.grid{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
.price{font-weight:700;color:#111}
.stock{font-size:12px;color:#047857}
.stock.out{color:#b91c1c}
.field-error{color:#b91c1c;font-size:13px;margin:4px 0 0}
.alert{background:#fee2e2;color:#7f1d1d;border:1px solid #fecaca;padding:10px;border-radius:8px;margin:10px 0}
.status{background:#e0f2fe;color:#0c4a6e;border:1px solid #bae6fd;padding:8px 10px;border-radius:8px;margin:8px 0}
.status.ok{background:#dcfce7;color:#14532d;border-color:#bbf7d0}
.hint{font-size:12px;color:#5b6078;background:#eef0fa;border-radius:8px;padding:8px 10px;margin-bottom:10px}
table{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden}
th,td{padding:8px;border-bottom:1px solid #e9ebf5;text-align:left;font-size:14px}
td input{width:70px}
.totals p{margin:4px 0;text-align:right}
.totals .grand{font-size:18px;font-weight:800}
.row{display:flex;gap:8px;align-items:flex-end;flex-wrap:wrap;margin-top:12px}
.row > div{flex:1;min-width:160px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.blank{padding:40px;text-align:center;color:#8a8fa8}
`;

/**
 * The app renders into a Document it is given (the iframe's), so it can be
 * reset and inspected by the manual-testing tools and the Playwright-style runner.
 */
export class ShopApp {
  private s: AppState = freshState();
  private bugs: Set<BugId>;
  private root: HTMLElement;
  private doc: Document;
  emit: (e: string) => void;
  onNavigate?: (url: string) => void;

  constructor(doc: Document, bugs: BugId[], emit: (e: string) => void) {
    this.doc = doc;
    this.bugs = new Set(bugs);
    this.emit = emit;
    this.root = doc.getElementById('app') as HTMLElement;
    this.root.addEventListener('click', (e) => this.onClick(e));
    this.root.addEventListener('submit', (e) => this.onSubmit(e));
    this.render();
  }

  has(b: BugId) {
    return this.bugs.has(b);
  }
  setBugs(bugs: BugId[]) {
    this.bugs = new Set(bugs);
  }
  /** Fresh session: logged out, empty cart, blank page (like a new browser context). */
  reset(bugs?: BugId[]) {
    if (bugs) this.setBugs(bugs);
    this.s = freshState();
    this.render();
  }
  url(): string {
    return this.s.path === 'about:blank' ? 'about:blank' : ORIGIN + this.s.path;
  }
  /** Navigate to a path like "/login" (or a full https://shoplite.test URL). */
  goto(target: string, push = true) {
    let path = target.trim();
    if (path.startsWith(ORIGIN)) path = path.slice(ORIGIN.length) || '/';
    if (!path.startsWith('/')) path = '/' + path;
    path = path.split('#')[0].split('?')[0].replace(/\/+$/, '') || '/';
    if (push && this.s.path !== 'about:blank') this.s.history.push(this.s.path);
    this.s.flash = null;
    this.s.addedMsg = '';
    this.s.promoMsg = null;
    this.s.cartError = '';
    if (path === '/') path = this.s.user ? '/products' : '/login';
    const needsLogin = ['/products', '/cart', '/checkout', '/order/confirmed'];
    if (needsLogin.includes(path) && !this.s.user) {
      this.s.flash = { text: 'Please log in first.', tone: 'info' };
      this.emit('qa:redirect-login');
      path = '/login';
    }
    if (path === '/login' && this.s.user) path = '/products';
    if (path === '/login') this.s.loginErrors = {};
    if (path === '/checkout') this.s.formErrors = {};
    this.s.path = path;
    this.render();
  }
  back() {
    const prev = this.s.history.pop();
    if (prev) this.goto(prev, false);
  }
  reload() {
    if (this.s.path !== 'about:blank') this.goto(this.s.path, false);
  }

  // ---------------- helpers ----------------
  private product(id: string) {
    return PRODUCTS.find((p) => p.id === id)!;
  }
  private cartCount() {
    return this.s.cart.reduce((a, c) => a + c.qty, 0);
  }
  private subtotal() {
    if (this.has('cart-total')) return this.s.cart.reduce((a, c) => a + this.product(c.id).price, 0);
    return this.s.cart.reduce((a, c) => a + this.product(c.id).price * c.qty, 0);
  }
  private discountRate() {
    return Math.min(1, 0.1 * this.s.promoApplied);
  }
  private totals() {
    const sub = this.subtotal();
    const disc = Math.round(sub * this.discountRate() * 100) / 100;
    return { sub, disc, total: sub - disc };
  }
  private field(name: string): HTMLInputElement | null {
    return this.root.querySelector(`#${name}`);
  }

  // ---------------- events ----------------
  private onClick(e: Event) {
    const t = e.target as HTMLElement;
    const link = t.closest('a[href]') as HTMLAnchorElement | null;
    if (link) {
      const href = link.getAttribute('href') || '';
      if (href.startsWith('/')) {
        e.preventDefault();
        this.goto(href);
      }
      return;
    }
    const btn = t.closest('button') as HTMLButtonElement | null;
    if (!btn || btn.disabled) return;
    const act = btn.dataset.act;
    if (!act) return;
    e.preventDefault();
    if (act === 'logout') {
      this.s.user = null;
      this.s.cart = [];
      this.s.promoApplied = 0;
      this.emit('qa:logout');
      this.goto('/login');
      this.s.flash = { text: 'You have been logged out.', tone: 'info' };
      this.render();
    } else if (act === 'add') this.addToCart(btn.dataset.id!);
    else if (act === 'remove') this.removeItem(btn.dataset.id!);
    else if (act === 'update') this.updateCart();
    else if (act === 'checkout') this.goto('/checkout');
    else if (act === 'forgot') {
      this.s.flash = { text: 'Password reset is not available in this demo.', tone: 'info' };
      this.render();
    } else if (act === 'clear-search') {
      this.s.search = '';
      this.render();
    }
  }

  private onSubmit(e: Event) {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const id = form.getAttribute('data-form');
    if (id === 'login') this.login();
    else if (id === 'search') {
      this.s.search = (this.field('search')?.value ?? '').trim();
      this.s.addedMsg = '';
      this.emit('qa:search');
      const q = this.s.search;
      if (q && this.has('search-case')) {
        const ci = PRODUCTS.some((p) => p.name.toLowerCase().includes(q.toLowerCase()));
        const cs = PRODUCTS.some((p) => p.name.includes(q));
        if (ci && !cs) this.emit('bug:search-case');
      }
      this.render();
    } else if (id === 'promo') this.applyPromo();
    else if (id === 'checkout') this.placeOrder();
  }

  private login() {
    const email = (this.field('email')?.value ?? '').trim();
    const password = this.field('password')?.value ?? '';
    this.s.loginEmail = email;
    const errs: AppState['loginErrors'] = {};
    if (!email) errs.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Enter a valid email address.';
    if (!password) errs.password = 'Password is required.';
    this.s.flash = null;
    if (errs.email || errs.password) {
      this.s.loginErrors = errs;
      this.emit('qa:validation');
      return this.render();
    }
    const u = USERS.find((x) => x.email === email.toLowerCase());
    if (!u || u.password !== password) {
      this.emit('qa:login-fail');
      if (this.has('login-no-error')) {
        this.s.loginErrors = {};
        this.emit('bug:login-no-error');
      } else this.s.loginErrors = { alert: 'Invalid email or password.' };
      return this.render();
    }
    if (u.locked) {
      this.s.loginErrors = { alert: 'This account is locked. Please contact support.' };
      this.emit('qa:login-locked');
      return this.render();
    }
    this.s.user = { email: u.email, name: u.name };
    this.s.loginErrors = {};
    this.emit('qa:login-success');
    this.goto('/products');
  }

  private addToCart(id: string) {
    const p = this.product(id);
    if (!p.stock) {
      if (!this.has('oos-addable')) return;
      this.emit('bug:oos-addable');
    }
    const line = this.s.cart.find((c) => c.id === id);
    if (line) line.qty = Math.min(10, line.qty + 1);
    else this.s.cart.push({ id, qty: 1 });
    this.s.addedMsg = `${p.name} added to cart.`;
    this.emit('qa:add-to-cart');
    this.render();
  }

  private removeItem(id: string) {
    let idx = this.s.cart.findIndex((c) => c.id === id);
    if (this.has('remove-wrong') && idx > 0) {
      idx = 0;
      this.emit('bug:remove-wrong');
    }
    if (idx >= 0) this.s.cart.splice(idx, 1);
    if (!this.s.cart.length) this.s.promoApplied = 0;
    this.emit('qa:remove');
    this.render();
  }

  private updateCart() {
    this.s.cartError = '';
    let bad = false;
    const next = this.s.cart.map((c) => {
      const raw = (this.root.querySelector(`#qty-${c.id}`) as HTMLInputElement | null)?.value ?? String(c.qty);
      const n = Number(raw);
      this.emit(`qa:qty:${raw.trim()}`);
      if (!Number.isInteger(n) || n < 1 || n > 10) {
        if (this.has('qty-range') && Number.isInteger(n)) {
          this.emit('bug:qty-range');
          return { ...c, qty: n };
        }
        bad = true;
        return c;
      }
      return { ...c, qty: n };
    });
    if (bad) this.s.cartError = 'Quantity must be a whole number from 1 to 10.';
    else this.s.cart = next.filter((c) => (this.has('qty-range') ? true : c.qty > 0));
    if (!bad && this.s.cart.some((c) => c.qty > 1) && this.has('cart-total')) this.emit('bug:cart-total');
    this.emit('qa:cart-update');
    this.render();
  }

  private applyPromo() {
    const code = (this.field('promo')?.value ?? '').trim().toUpperCase();
    if (code !== 'SAVE10') {
      this.s.promoMsg = { text: 'Invalid promo code.', tone: 'bad' };
    } else if (this.s.promoApplied > 0 && !this.has('promo-stack')) {
      this.s.promoMsg = { text: 'Promo code already applied.', tone: 'bad' };
    } else {
      if (this.s.promoApplied > 0) this.emit('bug:promo-stack');
      this.s.promoApplied += 1;
      this.s.promoMsg = { text: `Promo code SAVE10 applied: ${Math.round(this.discountRate() * 100)}% off.`, tone: 'ok' };
      this.emit('qa:promo-applied');
    }
    this.render();
  }

  private placeOrder() {
    const v = (id: string) => ((this.root.querySelector(`#${id}`) as HTMLInputElement | null)?.value ?? '').trim();
    const f: CheckoutForm = {
      fullname: v('fullname'),
      address: v('address'),
      mobile: v('mobile'),
      payment: v('payment'),
      terms: !!(this.root.querySelector('#terms') as HTMLInputElement | null)?.checked,
    };
    this.s.form = f;
    const errs: AppState['formErrors'] = {};
    if (!f.fullname) errs.fullname = 'Full name is required.';
    if (!f.address) errs.address = 'Delivery address is required.';
    const mobileOk = /^09\d{9}$/.test(f.mobile);
    if (!f.mobile) errs.mobile = 'Mobile number is required.';
    else if (!mobileOk && !this.has('mobile-validation')) errs.mobile = 'Enter an 11-digit mobile number starting with 09.';
    if (!f.payment) errs.payment = 'Choose a payment method.';
    if (!f.terms && !this.has('terms-ignored')) errs.terms = 'You must agree to the terms and conditions.';
    this.s.formErrors = errs;
    if (Object.keys(errs).length) {
      this.emit('qa:validation');
      return this.render();
    }
    if (!mobileOk) this.emit('bug:mobile-validation');
    if (!f.terms) this.emit('bug:terms-ignored');
    const { total } = this.totals();
    this.s.lastOrder = { number: `SL-${this.s.orderSeq++}`, total, payment: f.payment === 'gcash' ? 'GCash' : 'Cash on delivery' };
    this.s.cart = [];
    this.s.promoApplied = 0;
    this.s.form = { fullname: '', address: '', mobile: '', payment: '', terms: false };
    this.emit('qa:order-placed');
    this.goto('/order/confirmed');
  }

  // ---------------- views ----------------
  private header(): string {
    if (!this.s.user) return `<header class="top"><a class="brand" href="/login">ShopLite</a></header>`;
    return `<header class="top">
      <a class="brand" href="/products">ShopLite</a>
      <nav aria-label="Main"><a href="/products">Products</a><a href="/cart">Cart (${this.cartCount()})</a></nav>
      <div class="who"><span>Hi, ${esc(this.s.user.name)}</span><button class="secondary" data-act="logout">Log out</button></div>
    </header>`;
  }

  private flash(): string {
    return this.s.flash ? `<p class="status" role="status">${esc(this.s.flash.text)}</p>` : '';
  }

  private viewLogin(): string {
    const e = this.s.loginErrors;
    return `<main>
      <h1>Log in to ShopLite</h1>
      ${this.flash()}
      <p class="hint">Test accounts: <b>qa@shoplite.test</b> / <b>Test@123</b> · locked account: locked@shoplite.test</p>
      <form data-form="login" novalidate aria-label="Log in">
        <label for="email">Email</label>
        <input id="email" type="email" autocomplete="off" value="${esc(this.s.loginEmail)}" ${e.email ? 'aria-invalid="true"' : ''}>
        ${e.email ? `<p class="field-error">${e.email}</p>` : ''}
        <label for="password">Password</label>
        <input id="password" type="password" ${e.password ? 'aria-invalid="true"' : ''}>
        ${e.password ? `<p class="field-error">${e.password}</p>` : ''}
        ${e.alert ? `<div class="alert" role="alert">${e.alert}</div>` : ''}
        <div class="row"><button type="submit">Log in</button><button type="button" class="link" data-act="forgot">Forgot password?</button></div>
      </form>
    </main>`;
  }

  private viewProducts(): string {
    const q = this.s.search;
    const list = PRODUCTS.filter((p) => !q || (this.has('search-case') ? p.name.includes(q) : p.name.toLowerCase().includes(q.toLowerCase())));
    const items = list
      .map((p) => {
        const canAdd = p.stock || this.has('oos-addable');
        return `<li class="card">
          <h2>${esc(p.name)}</h2>
          <p class="price">${peso(p.price)}</p>
          <p class="stock ${p.stock ? '' : 'out'}">${p.stock ? 'In stock' : 'Out of stock'}</p>
          <button data-act="add" data-id="${p.id}" ${canAdd ? '' : 'disabled'}>Add to cart</button>
        </li>`;
      })
      .join('');
    return `<main>
      <h1>Products</h1>
      <form data-form="search" role="search" class="row" style="margin-top:0">
        <div><label for="search">Search</label><input id="search" type="search" placeholder="Search products" value="${esc(q)}"></div>
        <button type="submit">Search</button>
        ${q ? '<button type="button" class="secondary" data-act="clear-search">Clear</button>' : ''}
      </form>
      ${this.s.addedMsg ? `<p class="status ok" role="status">${esc(this.s.addedMsg)}</p>` : ''}
      <p>${list.length ? `Showing ${list.length} product${list.length === 1 ? '' : 's'}` : `No products found for "${esc(q)}".`}</p>
      ${list.length ? `<ul class="grid" aria-label="Product list">${items}</ul>` : ''}
    </main>`;
  }

  private viewCart(): string {
    if (!this.s.cart.length)
      return `<main><h1>Your cart</h1><p>Your cart is empty.</p><p><a href="/products">Continue shopping</a></p></main>`;
    const rows = this.s.cart
      .map((c) => {
        const p = this.product(c.id);
        return `<tr>
          <td>${esc(p.name)}</td>
          <td>${peso(p.price)}</td>
          <td><label class="sr" for="qty-${p.id}">Quantity for ${esc(p.name)}</label><input id="qty-${p.id}" type="number" min="1" max="10" value="${c.qty}"></td>
          <td>${peso(p.price * c.qty)}</td>
          <td><button class="secondary" data-act="remove" data-id="${p.id}" aria-label="Remove ${esc(p.name)}">Remove</button></td>
        </tr>`;
      })
      .join('');
    const t = this.totals();
    return `<main>
      <h1>Your cart</h1>
      <table aria-label="Cart items">
        <thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Line total</th><th><span class="sr">Actions</span></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
      ${this.s.cartError ? `<div class="alert" role="alert">${this.s.cartError}</div>` : ''}
      <div class="row"><button class="secondary" data-act="update">Update cart</button></div>
      <form data-form="promo" class="row">
        <div><label for="promo">Promo code</label><input id="promo" placeholder="e.g. SAVE10"></div>
        <button type="submit" class="secondary">Apply</button>
      </form>
      ${this.s.promoMsg ? `<p class="${this.s.promoMsg.tone === 'ok' ? 'status ok' : 'alert'}" role="status">${esc(this.s.promoMsg.text)}</p>` : ''}
      <div class="totals">
        <p data-testid="subtotal">Subtotal: ${peso(t.sub)}</p>
        ${t.disc ? `<p data-testid="discount">Discount: -${peso(t.disc)}</p>` : ''}
        <p class="grand" data-testid="total">Total: ${peso(t.total)}</p>
      </div>
      <div class="row" style="justify-content:flex-end"><button data-act="checkout">Checkout</button></div>
    </main>`;
  }

  private viewCheckout(): string {
    if (!this.s.cart.length) return `<main><h1>Checkout</h1><p>Your cart is empty.</p><p><a href="/products">Continue shopping</a></p></main>`;
    const f = this.s.form;
    const e = this.s.formErrors;
    const err = (k: keyof CheckoutForm) => (e[k] ? `<p class="field-error" id="${k}-error">${e[k]}</p>` : '');
    const inv = (k: keyof CheckoutForm) => (e[k] ? `aria-invalid="true" aria-describedby="${k}-error"` : '');
    const opt = (v: string, label: string) => `<option value="${v}" ${f.payment === v ? 'selected' : ''}>${label}</option>`;
    return `<main>
      <h1>Checkout</h1>
      <form data-form="checkout" novalidate aria-label="Checkout">
        <label for="fullname">Full name</label><input id="fullname" value="${esc(f.fullname)}" ${inv('fullname')}>${err('fullname')}
        <label for="address">Delivery address</label><textarea id="address" rows="2" ${inv('address')}>${esc(f.address)}</textarea>${err('address')}
        <label for="mobile">Mobile number</label><input id="mobile" type="tel" placeholder="09XXXXXXXXX" value="${esc(f.mobile)}" ${inv('mobile')}>${err('mobile')}
        <label for="payment">Payment method</label>
        <select id="payment" ${inv('payment')}>${opt('', 'Choose a payment method')}${opt('cod', 'Cash on delivery')}${opt('gcash', 'GCash')}</select>${err('payment')}
        <div class="inline" style="margin-top:12px"><input type="checkbox" id="terms" ${f.terms ? 'checked' : ''} ${inv('terms')}><label for="terms">I agree to the terms and conditions</label></div>${err('terms')}
        ${Object.keys(e).length ? '<div class="alert" role="alert">Please fix the errors above.</div>' : ''}
        <p class="totals grand" data-testid="checkout-total">Total to pay: ${peso(this.totals().total)}</p>
        <button type="submit">Place order</button>
      </form>
    </main>`;
  }

  private viewConfirmed(): string {
    const o = this.s.lastOrder;
    if (!o) return `<main><h1>No recent order</h1><p><a href="/products">Go to Products</a></p></main>`;
    return `<main>
      <h1>Thank you for your order!</h1>
      <p class="status ok" role="status">Your order has been placed.</p>
      <p data-testid="order-number">Order number: ${o.number}</p>
      <p data-testid="order-total">Total paid: ${peso(o.total)}</p>
      <p>Payment: ${o.payment}</p>
      <p><a href="/products">Continue shopping</a></p>
    </main>`;
  }

  render() {
    const p = this.s.path;
    const titles: Record<string, string> = {
      '/login': 'Log in',
      '/products': 'Products',
      '/cart': 'Cart',
      '/checkout': 'Checkout',
      '/order/confirmed': 'Order confirmed',
    };
    if (p === 'about:blank') {
      this.doc.title = '';
      this.root.innerHTML = '<div class="blank">about:blank — use the address bar, or <code>page.goto(\'/login\')</code> in a test.</div>';
    } else {
      this.doc.title = `${titles[p] ?? 'Page not found'} | ShopLite`;
      const body =
        p === '/login'
          ? this.viewLogin()
          : p === '/products'
            ? this.viewProducts()
            : p === '/cart'
              ? this.viewCart()
              : p === '/checkout'
                ? this.viewCheckout()
                : p === '/order/confirmed'
                  ? this.viewConfirmed()
                  : `<main><h1>Page not found</h1><p>There is no page at ${esc(p)}.</p><p><a href="/products">Go to Products</a></p></main>`;
      this.root.innerHTML = this.header() + body;
    }
    this.onNavigate?.(this.url());
  }
}
