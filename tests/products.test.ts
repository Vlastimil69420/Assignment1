/** @jest-environment node */
import { test, expect } from '@jest/globals';

// Tests for the Products list page (/products) and /api/getAll

test('products page loads and shows the title', async () => {
  const response = await fetch('http://localhost:3000/products');
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toMatch("All laptops");
}, 30000);

test('products page shows laptops from the database', async () => {
  const response = await fetch('http://localhost:3000/products');
  const html = await response.text();

  expect(response.status).toBe(200);
  // one Dell, one Lenovo and one Acer model
  expect(html).toMatch("XPS 13");
  expect(html).toMatch("ThinkPad X1 Carbon");
  expect(html).toMatch("Aspire 5");
}, 30000);

test('getAll returns products that all have a brand, model, price and description', async () => {
  const response = await fetch('http://localhost:3000/api/getAll');
  const products = await response.json();

  expect(response.status).toBe(200);
  expect(Array.isArray(products)).toBe(true);
  expect(products.length).toBeGreaterThanOrEqual(10);

  // check every product has all four values
  for (const product of products) {
    expect(typeof product.brand).toBe("string");
    expect(product.brand.length).toBeGreaterThan(0);
    expect(typeof product.model).toBe("string");
    expect(product.model.length).toBeGreaterThan(0);
    expect(typeof product.price).toBe("number");
    expect(product.price).toBeGreaterThan(0);
    expect(typeof product.description).toBe("string");
    expect(product.description.length).toBeGreaterThan(0);
  }
}, 30000);
