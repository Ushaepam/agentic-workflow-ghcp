const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const applicationHtml = fs.readFileSync(path.resolve(__dirname, '..', '..', '..', 'index.html'), 'utf8');
const inlineScript = applicationHtml.match(/<script>\s*([\s\S]*?)<\/script>/);

function createElement() {
  const listeners = new Map();
  const classes = new Set();
  let textContent = '';
  return {
    innerHTML: '',
    get textContent() {
      return textContent;
    },
    set textContent(value) {
      textContent = String(value);
    },
    addEventListener(name, callback) {
      listeners.set(name, callback);
    },
    dispatch(name, event) {
      listeners.get(name)(event);
    },
    classList: {
      add(...names) {
        names.forEach(name => classes.add(name));
      },
      remove(...names) {
        names.forEach(name => classes.delete(name));
      },
      toggle(name) {
        if (classes.has(name)) {
          classes.delete(name);
        } else {
          classes.add(name);
        }
      },
    },
  };
}

function startApplication({ storedCart = null, readError = null, writeError = null } = {}) {
  assert.ok(inlineScript, 'The application must include its inline script.');

  const ids = ['productGrid', 'cartCount', 'cartDrawer', 'cartItemsList', 'cartTotal', 'searchInput', 'checkoutModal'];
  const elements = Object.fromEntries(ids.map(id => [id, createElement()]));
  const categoryButtons = ['All', 'Electronics', 'Apparel', 'Home'].map(() => createElement());
  const storage = new Map();
  if (storedCart !== null) {
    storage.set('shopease_cart', storedCart);
  }

  const alerts = [];
  const context = vm.createContext({
    alert: message => alerts.push(message),
    document: {
      getElementById: id => elements[id],
      querySelectorAll: selector => selector === '.category-btn' ? categoryButtons : [],
    },
    localStorage: {
      getItem(key) {
        if (readError) {
          throw readError;
        }
        return storage.has(key) ? storage.get(key) : null;
      },
      setItem(key, value) {
        if (writeError) {
          throw writeError;
        }
        storage.set(key, value);
      },
    },
  });

  vm.runInContext(inlineScript[1], context, { filename: 'index.html:inline-script' });
  return { context, elements, categoryButtons, storage, alerts };
}

function renderedProductNames(markup) {
  return Array.from(markup.matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/g), match => match[1]);
}

test('initializes the six static products with names', () => {
  const { elements } = startApplication();
  assert.equal(renderedProductNames(elements.productGrid.innerHTML).length, 6);
  assert.match(elements.productGrid.innerHTML, /Wireless Headphones/);
  assert.match(elements.productGrid.innerHTML, /Ceramic Coffee Mug/);
});

test('search is case-insensitive and combines with the selected category', () => {
  const { context, elements, categoryButtons } = startApplication();
  elements.searchInput.dispatch('input', { target: { value: 'dEsK' } });
  context.event = { target: categoryButtons[3] };
  context.filterProducts('Home');

  assert.deepEqual(renderedProductNames(elements.productGrid.innerHTML), ['Desk LED Lamp']);
});

test('cart quantity and subtotal update and persist across state changes', () => {
  const { context, elements, storage } = startApplication();
  context.addToCart(1);
  assert.equal(elements.cartCount.textContent, '1');
  assert.equal(elements.cartTotal.textContent, '$79.99');

  context.updateQuantity(1, 1);
  assert.equal(elements.cartCount.textContent, '2');
  assert.equal(elements.cartTotal.textContent, '$159.98');
  assert.equal(JSON.parse(storage.get('shopease_cart'))[0].quantity, 2);

  context.updateQuantity(1, -2);
  assert.equal(elements.cartCount.textContent, '0');
  assert.equal(elements.cartTotal.textContent, '$0.00');
});

test('storage write failure aborts the cart action and reports an error', () => {
  const { context, elements, alerts } = startApplication({
    writeError: new Error('Storage unavailable'),
  });

  assert.doesNotThrow(() => context.addToCart(1));
  assert.equal(elements.cartCount.textContent, '0');
  assert.equal(vm.runInContext('cart.length', context), 0);
  assert.match(alerts.join(' '), /storage|cart|persist/i);
});

test('corrupt saved cart is handled without crashing initialization', () => {
  assert.doesNotThrow(() => startApplication({ storedCart: '{not valid json' }));
});
