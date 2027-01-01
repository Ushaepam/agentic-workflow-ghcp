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
    value: '',
    customValidity: '',
    resetCalls: 0,
    reset() {
      this.resetCalls += 1;
    },
    setCustomValidity(message) {
      this.customValidity = message;
    },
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
      contains(name) {
        return classes.has(name);
      },
    },
  };
}

function startApplication() {
  assert.ok(inlineScript, 'The application must include its inline script.');

  const ids = ['productGrid', 'cartCount', 'cartDrawer', 'cartItemsList', 'cartTotal', 'searchInput', 'checkoutModal', 'checkoutForm', 'fullName', 'address'];
  const elements = Object.fromEntries(ids.map(id => [id, createElement()]));
  elements.checkoutForm.reportValidity = () => (
    elements.fullName.value.trim() !== '' &&
    elements.address.value.trim() !== '' &&
    elements.fullName.customValidity === '' &&
    elements.address.customValidity === ''
  );
  elements.cartDrawer.classList.add('hidden');
  elements.checkoutModal.classList.add('hidden');
  const categoryButtons = ['All', 'Electronics', 'Apparel', 'Home'].map(() => createElement());
  const alerts = [];
  const context = vm.createContext({
    alert: message => alerts.push(message),
    document: {
      getElementById: id => elements[id],
      querySelectorAll: selector => selector === '.category-btn' ? categoryButtons : [],
    },
  });

  vm.runInContext(inlineScript[1], context, { filename: 'index.html:inline-script' });
  return { context, elements, categoryButtons, alerts };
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

test('cart quantity and numeric subtotal update in memory', () => {
  const { context, elements } = startApplication();
  context.addToCart(1);
  assert.equal(elements.cartCount.textContent, '1');
  assert.equal(elements.cartTotal.textContent, '79.99');

  context.updateQuantity(1, 1);
  assert.equal(elements.cartCount.textContent, '2');
  assert.equal(elements.cartTotal.textContent, '159.98');

  context.updateQuantity(1, -2);
  assert.equal(elements.cartCount.textContent, '0');
  assert.equal(elements.cartTotal.textContent, '0.00');
});

test('empty-cart checkout abort and successful checkout clear the cart transiently', () => {
  const { context, elements } = startApplication();
  context.openCheckout();
  assert.equal(elements.checkoutModal.classList.contains('hidden'), true);

  context.addToCart(1);
  context.openCheckout();
  assert.equal(elements.checkoutModal.classList.contains('hidden'), false);
  elements.fullName.value = 'Jane Smith';
  elements.address.value = '456 Test Avenue, Test City';
  context.handleCheckout({ preventDefault() {} });
  assert.equal(vm.runInContext('cart.length', context), 0);
  assert.equal(elements.cartCount.textContent, '0');
  assert.equal(elements.checkoutForm.resetCalls, 1);
});

test('whitespace-only checkout fields do not report success or clear the cart', () => {
  const { context, elements, alerts } = startApplication();
  context.addToCart(1);
  context.openCheckout();
  elements.fullName.value = '   ';
  elements.address.value = '456 Test Avenue, Test City';

  context.handleCheckout({ preventDefault() {} });

  assert.equal(alerts.length, 0);
  assert.equal(vm.runInContext('cart.length', context), 1);
  assert.equal(elements.cartCount.textContent, '1');
  assert.equal(elements.checkoutModal.classList.contains('hidden'), false);
  assert.notEqual(elements.fullName.customValidity, '');
});
