// app/product/page.tsx
// Single product page, e.g. /product?id=abc123
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

// laptop photos are stored on our Bunny CDN, one per brand
const cdnBrands = ["Dell", "Lenovo", "Acer"];

type Product = {
  id: string;
  brand: string;
  model: string;
  price: number;
  description: string;
};

export default function ProductPage() {
  const [product, setProduct] = useState<Product | null>(null);
  const [message, setMessage] = useState("Loading...");

  const getProduct = async () => {
    // read the id from the page address, e.g. /product?id=abc123
    const id = new URLSearchParams(window.location.search).get("id");

    const res = await fetch(`/api/getProduct?id=${id}`);
    if (res.ok) {
      setProduct(await res.json());
    } else {
      setMessage("Product not found.");
    }
  };

  useEffect(() => {
    getProduct();
  }, []);

  const deleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this laptop?")) {
      return;
    }

    await fetch(`/api/deleteProduct?id=${id}`, {
      method: "DELETE",
    });

    setProduct(null);
    setMessage("The laptop was deleted.");
  };

  // shown while loading, if the product is missing or after it is deleted
  if (!product) {
    return (
      <section className="page">
        <h1>Product</h1>
        <div className="card">
          <p>{message}</p>
          <p>
            <Link href="/products">Back to all products</Link>
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="page">
      <p className="eyebrow">{product.brand.toUpperCase()}</p>
      <h1>{product.model}</h1>
      <p className="description">€{Number(product.price).toFixed(2)}</p>

      {cdnBrands.includes(product.brand) && (
        <Image
          src={`https://tudublinb00176858.b-cdn.net/${product.brand.toLowerCase()}.jpg`}
          width={600}
          height={400}
          alt={`${product.brand} laptop`}
          className="productImage"
        />
      )}

      <div className="card">
        <h2>Details</h2>
        <p>Brand: {product.brand}</p>
        <p>Model: {product.model}</p>
        <p>Price: €{Number(product.price).toFixed(2)}</p>
        <p>Description: {product.description}</p>
      </div>

      <div className="actions">
        <Link href={`/updateProduct?id=${product.id}`} className="button">
          Edit
        </Link>
        <button className="button danger" onClick={() => deleteProduct(product.id)}>
          Delete
        </button>
      </div>

      <p>
        <Link href="/products">Back to all products</Link>
      </p>
    </section>
  );
}
