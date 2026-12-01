// app/updateProduct/page.tsx
// Product Page: lets the user update an existing product. Example: /updateProduct?id=abc123
// Same idea as the Add Product page, but the form starts with the product's current values.
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function UpdateProductPage() {
  // this is the storage location where we put the values the user types in
  const [id, setId] = useState("");
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // When the page loads, get the current values of the product
  const getProduct = async () => {
    // read the id from the page address, e.g. /updateProduct?id=abc123
    const productId = new URLSearchParams(window.location.search).get("id");

    const res = await fetch(`/api/getProduct?id=${productId}`);
    if (res.ok) {
      const product = await res.json();
      setId(product.id);
      setBrand(product.brand);
      setModel(product.model);
      setPrice(String(product.price));
      setDescription(product.description);
    } else {
      setError("Product not found.");
    }
  };

  useEffect(() => {
    getProduct();
  }, []);

  // When the button is pressed, send the new values to the update API page
  async function saveData() {
    setMessage("");
    setError("");

    const params = new URLSearchParams({
      id: id,
      brand: brand,
      model: model,
      price: price,
      description: description,
    });

    const res = await fetch(`/api/updateProduct?${params}`, {
      method: "PUT",
    });
    const data = await res.json();

    if (res.ok) {
      setMessage("Changes saved.");
    } else {
      setError(data.error);
    }
  }

  return (
    <section className="page">
      <p className="eyebrow">UPDATE PRODUCT</p>
      <h1>Update a laptop</h1>
      <p className="description">Change any field, then press Save changes.</p>

      <div className="card form">
        <label htmlFor="brand">Brand</label>
        <input id="brand" value={brand} onChange={(e) => setBrand(e.target.value)} />

        <label htmlFor="model">Model</label>
        <input id="model" value={model} onChange={(e) => setModel(e.target.value)} />

        <label htmlFor="price">Price (€)</label>
        <input id="price" value={price} onChange={(e) => setPrice(e.target.value)} />

        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button className="button" onClick={saveData}>
          Save changes
        </button>

        {message && (
          <p className="success" role="status">
            {message} <Link href={`/product?id=${id}`}>View product</Link>
          </p>
        )}
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
