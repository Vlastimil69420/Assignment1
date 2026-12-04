/** @jest-environment node */
import { test, expect } from '@jest/globals';

// Tests for the Home page (/)

test('home page loads', async () => {
  const response = await fetch('http://localhost:3000/');

  expect(response.status).toBe(200);
}, 30000);

test('home page shows the app name', async () => {
  const response = await fetch('http://localhost:3000/');
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toMatch("Laptop Manager");
}, 30000);

test('home page shows the welcome text', async () => {
  const response = await fetch('http://localhost:3000/');
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toMatch("Welcome");
}, 30000);

test('home page text comes from the Redis cache', async () => {
  const response = await fetch('http://localhost:3000/');
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toMatch("Text loaded from the Redis cache");
}, 30000);
