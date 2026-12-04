/** @jest-environment node */
import { test, expect } from '@jest/globals';

// Tests for the Update product page (/updateProduct?id=...)
// and the routes it uses: /api/getProduct and /api/updateProduct
// Every test adds its own TestBrand product, updates that one, then deletes it

// an id that is the right format but is not in the database
const missingId = "doesnotexist000";

// the values the test product starts with
const startValues = {
  brand: "TestBrand",
  model: "Before Update",
  price: "1000",
  description: "A laptop added by the update product tests",
};

// valid new values, each test changes only the field it is testing
const validUpdate = {
  brand: "TestBrand",
  model: "After Update",
  price: "1299",
  description: "This laptop was updated by the tests",
};

// add the TestBrand product and return its id
async function addTestProduct() {
  const params = new URLSearchParams(startValues);
  const response = await fetch(`http://localhost:3000/api/addProduct?${params}`);
  const data = await response.json();
  return data.id;
}

// send new values to /api/updateProduct like the form does
async function updateProduct(values: Record<string, string>) {
  const params = new URLSearchParams(values);
  const response = await fetch(`http://localhost:3000/api/updateProduct?${params}`, {
    method: "PUT",
  });
  const data = await response.json();
  return { status: response.status, data: data };
}

// get one product from the database
async function getProduct(id: string) {
  const params = new URLSearchParams({ id: id });
  const response = await fetch(`http://localhost:3000/api/getProduct?${params}`);
  const data = await response.json();
  return { status: response.status, data: data };
}

// delete a product so the database keeps only the original laptops
async function deleteProduct(id: string) {
  const params = new URLSearchParams({ id: id });
  const response = await fetch(`http://localhost:3000/api/deleteProduct?${params}`, {
    method: "DELETE",
  });
  return response.status;
}

// update the test product with values that should be accepted
// the checks happen after the delete so nothing is left behind if one fails
async function checkAccepted(values: Record<string, string>) {
  const id = await addTestProduct();
  const updated = await updateProduct({ id: id, ...values });
  const saved = await getProduct(id);
  const deleteStatus = await deleteProduct(id);

  expect(updated.status).toBe(200);
  expect(updated.data.brand).toBe(values.brand);
  expect(updated.data.model).toBe(values.model);
  expect(updated.data.price).toBe(Number(values.price));
  expect(updated.data.description).toBe(values.description);

  expect(saved.status).toBe(200);
  expect(saved.data.brand).toBe(values.brand);
  expect(saved.data.model).toBe(values.model);
  expect(saved.data.price).toBe(Number(values.price));
  expect(saved.data.description).toBe(values.description);

  expect(deleteStatus).toBe(200);
}

// update the test product with values that should be rejected
// the product must keep its old values
async function checkRejected(values: Record<string, string>, message: string) {
  const id = await addTestProduct();
  const updated = await updateProduct({ id: id, ...values });
  const saved = await getProduct(id);
  const deleteStatus = await deleteProduct(id);

  expect(updated.status).toBe(400);
  expect(updated.data.error).toBe(message);

  expect(saved.status).toBe(200);
  expect(saved.data.brand).toBe(startValues.brand);
  expect(saved.data.model).toBe(startValues.model);
  expect(saved.data.price).toBe(Number(startValues.price));
  expect(saved.data.description).toBe(startValues.description);

  expect(deleteStatus).toBe(200);
}

test('update page loads with all fields and the button', async () => {
  const id = await addTestProduct();
  const params = new URLSearchParams({ id: id });
  const response = await fetch(`http://localhost:3000/updateProduct?${params}`);
  const html = await response.text();
  const deleteStatus = await deleteProduct(id);

  expect(response.status).toBe(200);
  expect(html).toMatch("Brand");
  expect(html).toMatch("Model");
  expect(html).toMatch("Price (€)");
  expect(html).toMatch("Description");
  expect(html).toMatch('id="brand"');
  expect(html).toMatch('id="model"');
  expect(html).toMatch('id="price"');
  expect(html).toMatch('id="description"');
  expect(html).toMatch("Save changes");
  expect(deleteStatus).toBe(200);
}, 30000);

test('valid new values are saved', async () => {
  await checkAccepted(validUpdate);
}, 30000);

test('invalid values are rejected and the product keeps its old values', async () => {
  // empty model and a negative price
  await checkRejected(
    { ...validUpdate, model: "", price: "-5" },
    "Brand, model, price and description are required"
  );
}, 30000);

test('update with no id returns 400', async () => {
  const updated = await updateProduct(validUpdate);

  expect(updated.status).toBe(400);
  expect(updated.data.error).toBe("Product id is required");
}, 30000);

test('update with an id that does not exist returns 404', async () => {
  const updated = await updateProduct({ id: missingId, ...validUpdate });

  expect(updated.status).toBe(404);
  expect(updated.data.error).toBe("Product not found");
}, 30000);

// ----- Different input strings -----

test('normal values are accepted', async () => {
  // like the example Dell, XPS 13, 1299 but with the TestBrand brand
  await checkAccepted({
    brand: "TestBrand",
    model: "XPS 13",
    price: "1299",
    description: "Small and light laptop for students",
  });
}, 30000);

test('an empty field is rejected', async () => {
  await checkRejected(
    { ...validUpdate, brand: "" },
    "Brand, model, price and description are required"
  );
}, 30000);

test('a field with only spaces is rejected', async () => {
  await checkRejected(
    { ...validUpdate, model: "   " },
    "Brand, model, price and description are required"
  );
}, 30000);

test('a very short value is accepted', async () => {
  await checkAccepted({ ...validUpdate, model: "X" });
}, 30000);

test('the longest allowed brand (50 characters) is accepted', async () => {
  // "TestBrand" is 9 characters, add 41 more to make 50
  const brand = "TestBrand" + "B".repeat(41);
  expect(brand.length).toBe(50);

  await checkAccepted({ ...validUpdate, brand: brand });
}, 30000);

test('values that are too long are rejected', async () => {
  // brand with 51 characters
  await checkRejected(
    { ...validUpdate, brand: "TestBrand" + "B".repeat(42) },
    "Brand must be 50 characters or less"
  );

  // model with 101 characters
  await checkRejected(
    { ...validUpdate, model: "M".repeat(101) },
    "Model must be 100 characters or less"
  );

  // description with 1001 characters
  await checkRejected(
    { ...validUpdate, description: "D".repeat(1001) },
    "Description must be 1000 characters or less"
  );
}, 30000);

test('numbers in a text field are accepted', async () => {
  await checkAccepted({ ...validUpdate, model: "12345" });
}, 30000);

test('text in the price is rejected', async () => {
  await checkRejected({ ...validUpdate, price: "abc" }, "Price must be a number");
}, 30000);

test('a price of 0 or a negative price is rejected', async () => {
  await checkRejected({ ...validUpdate, price: "0" }, "Price must be between 0 and 100000");
  await checkRejected({ ...validUpdate, price: "-5" }, "Price must be between 0 and 100000");
}, 30000);

test('a price that is too high is rejected', async () => {
  await checkRejected({ ...validUpdate, price: "100001" }, "Price must be between 0 and 100000");
}, 30000);

test('a decimal price is accepted', async () => {
  await checkAccepted({ ...validUpdate, price: "999.99" });
}, 30000);

test('wildcards are accepted and saved exactly', async () => {
  const wildcards = ["*", "%", "?"];

  for (const value of wildcards) {
    await checkAccepted({
      brand: "TestBrand " + value,
      model: value,
      price: "1299",
      description: value,
    });
  }
}, 30000);

test('strange characters are accepted and saved exactly', async () => {
  const strangeValues = [
    "<script>alert(1)</script>",
    "&=#",
    `"double" and 'single' quotes`,
    "Café",
    "💻 Laptop 🚀",
  ];

  for (const value of strangeValues) {
    await checkAccepted({
      brand: "TestBrand " + value,
      model: value,
      price: "1299",
      description: value,
    });
  }
}, 30000);

test('SQL-like text is accepted and saved as plain text', async () => {
  const value = "'; DROP TABLE products;--";

  await checkAccepted({
    brand: "TestBrand " + value,
    model: value,
    price: "1299",
    description: value,
  });

  // the products table is still there with all its laptops
  const response = await fetch('http://localhost:3000/api/getAll');
  const products = await response.json();
  expect(response.status).toBe(200);
  expect(products.length).toBeGreaterThanOrEqual(10);
}, 30000);
