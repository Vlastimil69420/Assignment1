/** @jest-environment node */
import { test, expect } from '@jest/globals';

// Tests for the Single product page (/product?id=...)
// and the routes it uses: /api/getProduct and /api/deleteProduct

// an id that is the right format but is not in the database
const missingId = "doesnotexist000";

// add a TestBrand product and return what the API sent back
async function addTestProduct() {
  const params = new URLSearchParams({
    brand: "TestBrand",
    model: "Delete Me",
    price: "500",
    description: "A laptop added by the product tests",
  });
  const response = await fetch(`http://localhost:3000/api/addProduct?${params}`);
  return await response.json();
}

// delete a product and return the response
async function deleteProduct(id: string) {
  const params = new URLSearchParams({ id: id });
  return await fetch(`http://localhost:3000/api/deleteProduct?${params}`, {
    method: "DELETE",
  });
}

test('product page loads', async () => {
  // use the id of one of the original Dell laptops
  const allResponse = await fetch('http://localhost:3000/api/getAll');
  const products = await allResponse.json();
  const dell = products.find((product: { brand: string }) => product.brand === "Dell");
  const params = new URLSearchParams({ id: dell.id });

  const response = await fetch(`http://localhost:3000/product?${params}`);
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toMatch("Product");
  expect(html).toMatch("Loading...");
}, 30000);

test('getProduct returns the right product for a real id', async () => {
  const allResponse = await fetch('http://localhost:3000/api/getAll');
  const products = await allResponse.json();

  // pick an original Dell laptop, not a TestBrand one another test might delete
  const first = products.find((product: { brand: string }) => product.brand === "Dell");

  const params = new URLSearchParams({ id: first.id });
  const response = await fetch(`http://localhost:3000/api/getProduct?${params}`);
  const product = await response.json();

  expect(response.status).toBe(200);
  expect(product.id).toBe(first.id);
  expect(product.brand).toBe(first.brand);
  expect(product.model).toBe(first.model);
  expect(product.price).toBe(first.price);
  expect(product.description).toBe(first.description);
}, 30000);

test('getProduct with no id returns 400', async () => {
  const response = await fetch('http://localhost:3000/api/getProduct');
  const data = await response.json();

  expect(response.status).toBe(400);
  expect(data.error).toBe("Product id is required");
}, 30000);

test('getProduct with an id that does not exist returns 404', async () => {
  const params = new URLSearchParams({ id: missingId });
  const response = await fetch(`http://localhost:3000/api/getProduct?${params}`);
  const data = await response.json();

  expect(response.status).toBe(404);
  expect(data.error).toBe("Product not found");
}, 30000);

test('deleting a product works and it can no longer be found', async () => {
  const added = await addTestProduct();

  // delete it, then try to get it again
  const deleteResponse = await deleteProduct(added.id);
  const deleteData = await deleteResponse.json();

  const params = new URLSearchParams({ id: added.id });
  const getResponse = await fetch(`http://localhost:3000/api/getProduct?${params}`);

  expect(added.brand).toBe("TestBrand");
  expect(deleteResponse.status).toBe(200);
  expect(deleteData.message).toBe("Product deleted");
  expect(getResponse.status).toBe(404);
}, 30000);

test('deleting an id that does not exist returns 404', async () => {
  const response = await deleteProduct(missingId);
  const data = await response.json();

  expect(response.status).toBe(404);
  expect(data.error).toBe("Product not found");
}, 30000);

test('deleting with no id returns 400', async () => {
  const response = await fetch('http://localhost:3000/api/deleteProduct', {
    method: "DELETE",
  });
  const data = await response.json();

  expect(response.status).toBe(400);
  expect(data.error).toBe("Product id is required");
}, 30000);
