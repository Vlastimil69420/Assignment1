/** @jest-environment node */
import { test, expect } from '@jest/globals';

// Tests for the Add product page (/addProduct) and /api/addProduct

// valid values, each test changes only the field it is testing
const validProduct = {
  brand: "TestBrand",
  model: "Test Model",
  price: "1299",
  description: "A laptop added by the add product tests",
};

// send the values to /api/addProduct like the form does
async function addProduct(values: Record<string, string>) {
  const params = new URLSearchParams(values);
  const response = await fetch(`http://localhost:3000/api/addProduct?${params}`);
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

// add a product that should be accepted, read it back, then delete it
// the checks happen after the delete so nothing is left behind if one fails
async function checkAccepted(values: Record<string, string>) {
  const added = await addProduct(values);
  const saved = await getProduct(added.data.id);
  const deleteStatus = await deleteProduct(added.data.id);

  expect(added.status).toBe(201);
  expect(added.data.brand).toBe(values.brand);
  expect(added.data.model).toBe(values.model);
  expect(added.data.price).toBe(Number(values.price));
  expect(added.data.description).toBe(values.description);

  expect(saved.status).toBe(200);
  expect(saved.data.brand).toBe(values.brand);
  expect(saved.data.model).toBe(values.model);
  expect(saved.data.price).toBe(Number(values.price));
  expect(saved.data.description).toBe(values.description);

  expect(deleteStatus).toBe(200);
}

// add a product that should be rejected and check the error message
async function checkRejected(values: Record<string, string>, message: string) {
  const added = await addProduct(values);

  // if it was saved by mistake, delete it again
  if (added.status === 201) {
    await deleteProduct(added.data.id);
  }

  expect(added.status).toBe(400);
  expect(added.data.error).toBe(message);
}

test('add product page loads with all fields and the button', async () => {
  const response = await fetch('http://localhost:3000/addProduct');
  const html = await response.text();

  expect(response.status).toBe(200);
  expect(html).toMatch("Brand");
  expect(html).toMatch("Model");
  expect(html).toMatch("Price (€)");
  expect(html).toMatch("Description");
  expect(html).toMatch('id="brand"');
  expect(html).toMatch('id="model"');
  expect(html).toMatch('id="price"');
  expect(html).toMatch('id="description"');
  expect(html).toMatch("Add product");
}, 30000);

test('all four fields can be submitted and the same values come back', async () => {
  const added = await addProduct(validProduct);
  const deleteStatus = await deleteProduct(added.data.id);

  expect(added.status).toBe(201);
  expect(added.data.brand).toBe("TestBrand");
  expect(added.data.model).toBe("Test Model");
  expect(added.data.price).toBe(1299);
  expect(added.data.description).toBe("A laptop added by the add product tests");
  expect(deleteStatus).toBe(200);
}, 30000);

test('the new product exists in the database afterwards', async () => {
  const added = await addProduct(validProduct);
  const saved = await getProduct(added.data.id);
  const deleteStatus = await deleteProduct(added.data.id);

  expect(added.status).toBe(201);
  expect(saved.status).toBe(200);
  expect(saved.data.id).toBe(added.data.id);
  expect(saved.data.brand).toBe("TestBrand");
  expect(saved.data.model).toBe("Test Model");
  expect(saved.data.price).toBe(1299);
  expect(saved.data.description).toBe("A laptop added by the add product tests");
  expect(deleteStatus).toBe(200);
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
    { ...validProduct, brand: "" },
    "Brand, model, price and description are required"
  );
}, 30000);

test('a field with only spaces is rejected', async () => {
  await checkRejected(
    { ...validProduct, model: "   " },
    "Brand, model, price and description are required"
  );
}, 30000);

test('a very short value is accepted', async () => {
  await checkAccepted({ ...validProduct, model: "X" });
}, 30000);

test('the longest allowed brand (50 characters) is accepted', async () => {
  // "TestBrand" is 9 characters, add 41 more to make 50
  const brand = "TestBrand" + "B".repeat(41);
  expect(brand.length).toBe(50);

  await checkAccepted({ ...validProduct, brand: brand });
}, 30000);

test('values that are too long are rejected', async () => {
  // brand with 51 characters
  await checkRejected(
    { ...validProduct, brand: "TestBrand" + "B".repeat(42) },
    "Brand must be 50 characters or less"
  );

  // model with 101 characters
  await checkRejected(
    { ...validProduct, model: "M".repeat(101) },
    "Model must be 100 characters or less"
  );

  // description with 1001 characters
  await checkRejected(
    { ...validProduct, description: "D".repeat(1001) },
    "Description must be 1000 characters or less"
  );
}, 30000);

test('numbers in a text field are accepted', async () => {
  await checkAccepted({ ...validProduct, model: "12345" });
}, 30000);

test('text in the price is rejected', async () => {
  await checkRejected({ ...validProduct, price: "abc" }, "Price must be a number");
}, 30000);

test('a price of 0 or a negative price is rejected', async () => {
  await checkRejected({ ...validProduct, price: "0" }, "Price must be between 0 and 100000");
  await checkRejected({ ...validProduct, price: "-5" }, "Price must be between 0 and 100000");
}, 30000);

test('a price that is too high is rejected', async () => {
  await checkRejected({ ...validProduct, price: "100001" }, "Price must be between 0 and 100000");
}, 30000);

test('a decimal price is accepted', async () => {
  await checkAccepted({ ...validProduct, price: "999.99" });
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
