/** @jest-environment node */
import { test, expect } from '@jest/globals';

// Tests for the Admin page (/admin) and the data behind its graphs

test('admin page loads and shows the title', async () => {
  const response = await fetch('http://localhost:3000/admin');
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toMatch("Admin");
  expect(html).toMatch("Loading stock data...");
}, 30000);

test('graph data has 4 Dell, 4 Lenovo and 2 Acer laptops', async () => {
  const response = await fetch('http://localhost:3000/api/getAll');
  const products = await response.json();

  expect(response.status).toBe(200);
  expect(Array.isArray(products)).toBe(true);

  // count the laptops per brand, the same way the admin page does
  const totals: Record<string, number> = {};
  for (const product of products) {
    totals[product.brand] = (totals[product.brand] || 0) + 1;
  }

  expect(totals["Dell"]).toBe(4);
  expect(totals["Lenovo"]).toBe(4);
  expect(totals["Acer"]).toBe(2);
}, 30000);
