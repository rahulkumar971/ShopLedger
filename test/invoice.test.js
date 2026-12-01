var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function figures(order) {
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(order.items, order.coupon)
  };
}

test('CURRENT BEHAVIOUR: #1001 mixed 5% and 12% items without a coupon', function () {
  var result = figures({
    id: 1001,
    coupon: '',
    items: [
      { name: 'Rice', price: 100, qty: 2, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 250, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  });

  assert.deepEqual(result.invoice, {
    subtotal: 450, discount: 0, tax: 40, cgst: 20, sgst: 20, total: 490,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 2, price: 100, gstPercent: 5, line: 200, lineTax: 10 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 250, gstPercent: 12, line: 250, lineTax: 30 }
    ]
  });
  assert.equal(result.checkout.total, 490);
});

test('CURRENT BEHAVIOUR: #1002 SAVE10 applies the discount before tax', function () {
  var result = figures({
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 200, qty: 2, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 300, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  });

  assert.deepEqual(result.invoice, {
    subtotal: 700, discount: 70, tax: 50.4, cgst: 25.2, sgst: 25.2, total: 680.4,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 2, price: 200, gstPercent: 5, line: 400, lineTax: 18 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 300, gstPercent: 12, line: 300, lineTax: 32.4 }
    ]
  });
  assert.equal(result.checkout.tax, 50.4);
  assert.equal(result.checkout.total, 680.4);
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 observes the ₹150 cap on a ₹2,240 invoice', function () {
  var result = figures({
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 1240, qty: 1, hsn: '0405', gstRate: 12 }
    ]
  });

  assert.deepEqual(result.invoice, {
    subtotal: 2240, discount: 150, tax: 185.49, cgst: 92.75, sgst: 92.74, total: 2275.49,
    rows: [
      { name: 'Rice', sku: '-', hsn: '1006', qty: 1, price: 1000, gstPercent: 5, line: 1000, lineTax: 46.65 },
      { name: 'Ghee', sku: '-', hsn: '0405', qty: 1, price: 1240, gstPercent: 12, line: 1240, lineTax: 138.84 }
    ]
  });
  assert.equal(result.checkout.discount, 150);
  assert.equal(result.checkout.total, 2275.49);
});

test('CURRENT BEHAVIOUR: #1008 all-18% items without a coupon', function () {
  var result = figures({
    id: 1008,
    coupon: '',
    items: [
      { name: 'Tea', price: 200, qty: 1, hsn: '0902', gstRate: 18 },
      { name: 'Coffee', price: 150, qty: 2, hsn: '0901', gstRate: 18 }
    ]
  });

  assert.deepEqual(result.invoice, {
    subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590,
    rows: [
      { name: 'Tea', sku: '-', hsn: '0902', qty: 1, price: 200, gstPercent: 18, line: 200, lineTax: 36 },
      { name: 'Coffee', sku: '-', hsn: '0901', qty: 2, price: 150, gstPercent: 18, line: 300, lineTax: 54 }
    ]
  });
  assert.equal(result.checkout.total, 590);
});

test('invoice matches checkout for #1004 HSN GST and capped SAVE10 discount', function () {
  var order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', price: 1120, qty: 2, hsn: '1508' }
    ]
  };
  var checkout = pricing.computeTotals(order.items, order.coupon);

  assert.deepEqual(invoice.computeInvoiceFigures(order), {
    subtotal: checkout.subtotal,
    discount: checkout.discount,
    tax: checkout.tax,
    cgst: checkout.cgst,
    sgst: checkout.sgst,
    total: checkout.total,
    rows: [
      {
        name: 'Cold-Pressed Groundnut Oil 5L', sku: 'OIL-002', hsn: '1508',
        qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5
      }
    ]
  });
});
