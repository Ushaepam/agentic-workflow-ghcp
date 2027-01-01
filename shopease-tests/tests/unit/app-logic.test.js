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
  const children = [];
  return {
    innerHTML: '',
    value: '',
    customValidity: '',
    className: '',
    children,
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
    append(...nodes) {
      children.push(...nodes);
    },
    replaceChildren(...nodes) {
      children.length = 0;
      children.push(...nodes);
      this.innerHTML = '';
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
      createElement: () => createElement(),
    },
  });

  vm.runInContext(inlineScript[1], context, { filename: 'index.html:inline-script' });
  return { context, elements, categoryButtons, alerts };
}

function renderedProductNames(markup) {
  const names = [];
  function visit(node) {
    if (node.className && node.className.includes('font-bold text-lg') && node.textContent) names.push(node.textContent);
    for (const child of node.children || []) visit(child);
  }
  visit(markup);
  return names;
}

test('initializes the six static products with names', () => {
  const { elements } = startApplication();
  const names = renderedProductNames(elements.productGrid);
  assert.equal(names.length, 6);
  assert.ok(names.includes('Wireless Headphones'));
  assert.ok(names.includes('Ceramic Coffee Mug'));
});

test('search is case-insensitive and combines with the selected category', () => {
  const { context, elements, categoryButtons } = startApplication();
  elements.searchInput.dispatch('input', { target: { value: 'dEsK' } });
  context.event = { target: categoryButtons[3] };
  context.filterProducts('Home');

  assert.deepEqual(renderedProductNames(elements.productGrid), ['Desk LED Lamp']);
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

test('markup-like catalog and cart values render as text', () => {
  const { context, elements } = startApplication();
  vm.runInContext(
    'products[0].name = "<img src=x onerror=alert(1)>"; renderProducts();',
    context
  );
  assert.equal(renderedProductNames(elements.productGrid)[0], '<img src=x onerror=alert(1)>');

  context.addToCart(1);
  vm.runInContext(
    'cart[0].name = "<script>bad()</script>"; updateCartUI();',
    context
  );
  const cartText = [];
  function visit(node) {
    if (node.textContent) cartText.push(node.textContent);
    for (const child of node.children || []) visit(child);
  }
  visit(elements.cartItemsList);
  assert.ok(cartText.includes('<script>bad()</script>'));
});
