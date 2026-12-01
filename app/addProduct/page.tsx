// app/addProduct/page.tsx
// Add Product Page: a form for adding new products (same idea as the Sending text guide).
"use client";
import { useState } from "react";
import Link from "next/link";

export default function AddProductPage() {
  // this is the storage location where we put the values the user types in
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  // messages shown after the button is pressed
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [newId, setNewId] = useState("");

  // When the button is pressed, this sends the values to the backend API page.
  async function saveData() {
    setMessage("");
    setError("");

    const params = new URLSearchParams({
      brand: brand,
      model: model,
      price: price,
      description: description,
    });

    const res = await fetch(`/api/addProduct?${params}`, {
      method: "GET",
    });
    const data = await res.json();

    if (res.ok) {
      setMessage(`${data.brand} ${data.model} was added.`);
      setNewId(data.id);
      // empty the form for the next product
      setBrand("");
      setModel("");
      setPrice("");
      setDescription("");
    } else {
      setError(data.error);
    }
  }

  return (
    <section className="page">
      <p className="eyebrow">NEW PRODUCT</p>
      <h1>Add a laptop</h1>
      <p className="description">Fill in every field, then press Add product.</p>

      <div className="card form">
        <label htmlFor="brand">Brand</label>
        <input
          id="brand"
          placeholder="e.g. Dell"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
        />

        <label htmlFor="model">Model</label>
        <input
          id="model"
          placeholder="e.g. XPS 13"
          value={model}
          onChange={(e) => setModel(e.target.value)}
        />

        <label htmlFor="price">Price (€)</label>
        <input
          id="price"
          placeholder="e.g. 1299"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
        />

        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          placeholder="A short description of the laptop"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <button className="button" onClick={saveData}>
          Add product
        </button>

        {message && (
          <p className="success" role="status">
            {message} <Link href={`/product?id=${newId}`}>View it</Link>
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
