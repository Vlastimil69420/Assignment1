// app/page.tsx
export default function Home() {
  return (
    <section className="page">
      <p className="eyebrow">PRODUCT MANAGEMENT SYSTEM</p>
      <h1>Laptop Manager</h1>
      <p className="description">
        Keep track of every laptop in stock, all in one place.
      </p>

      <div className="card">
        <h2>Welcome</h2>
        <p>
          This app lets you add, view, update and delete laptops. Every laptop
          is saved in a PocketBase database.
        </p>
      </div>

      <div style={{ height: "16px" }} />

      <div className="card">
        <h2>How to use it</h2>
        <p>
          Use Products to see every laptop, Add to create a new one, and Admin
          to see stock statistics.
        </p>
      </div>
    </section>
  );
}
