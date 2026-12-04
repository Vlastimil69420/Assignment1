// app/products/page.tsx
// Products page: shows every laptop in the database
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

export default async function ProductsPage() {
  // get all products from our API
  // no-store so the list is always up to date
  const res = await fetch("http://localhost:3000/api/getAll", { cache: "no-store" });

  if (!res.ok) {
    return (
      <section className="page">
        <h1>Products</h1>
        <div className="card">
          <p className="error">Could not load the products. Is PocketBase running?</p>
        </div>
      </section>
    );
  }

  const data: Product[] = await res.json();

  return (
    <section className="page">
      <p className="eyebrow">PRODUCTS</p>
      <h1>All laptops</h1>
      <p className="description">
        {data.length} laptops in the database. Select one to see its details.
      </p>

      {data.length === 0 && (
        <div className="card">
          <p>
            No products yet. <Link href="/addProduct">Add the first one</Link>.
          </p>
        </div>
      )}

      {data.map((item) => (
        <Link key={item.id} href={`/product?id=${item.id}`} className="card productCard">
          {cdnBrands.includes(item.brand) && (
            <Image
              src={`https://tudublinb00176858.b-cdn.net/${item.brand.toLowerCase()}.jpg`}
              width={600}
              height={400}
              alt={`${item.brand} laptop`}
              className="productImage"
            />
          )}
          <h2>
            {item.brand} {item.model}
          </h2>
          <p>€{Number(item.price).toFixed(2)}</p>
        </Link>
      ))}
    </section>
  );
}
