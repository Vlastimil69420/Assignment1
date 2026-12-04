// app/admin/page.tsx
// Admin page: counts how many laptops each brand has and shows two graphs
"use client";
import { useEffect, useState } from "react";
import Script from "next/script";

// Chart and Chartist come from the CDN scripts below, so TypeScript does not know them
declare const Chart: new (canvas: HTMLCanvasElement, config: object) => unknown;
declare const Chartist: { Line: new (selector: string, data: object, options: object) => unknown };

type Product = {
  id: string;
  brand: string;
};

type BrandCounts = {
  labels: string[];
  counts: number[];
};

export default function AdminPage() {
  const [data, setData] = useState<BrandCounts | null>(null);
  const [message, setMessage] = useState("Loading stock data...");

  useEffect(() => {
    // get every product from the database
    fetch("/api/getAll")
      .then((res) => res.json())
      .then((products: Product[]) => {
        if (!Array.isArray(products)) {
          setMessage("Could not load the products. Is PocketBase running?");
          return;
        }

        // count how many laptops each brand has
        const totals: Record<string, number> = {};
        for (const product of products) {
          totals[product.brand] = (totals[product.brand] || 0) + 1;
        }

        const labels = Object.keys(totals).sort();
        const counts = labels.map((brand) => totals[brand]);

        setData({ labels, counts });
        console.log("Returned data");
        console.log({ labels, counts });
      });
  }, []);

  // bar graph with Chart.js
  function go(d: BrandCounts) {
    const ctx = document.getElementById("myChart") as HTMLCanvasElement;

    new Chart(ctx, {
      type: "bar",
      data: {
        labels: d.labels,
        datasets: [
          {
            label: "Laptops in stock",
            data: d.counts,
            borderWidth: 1,
          },
        ],
      },
      options: {
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 },
          },
        },
      },
    });
  }

  // line graph with Chartist
  function drawLine(d: BrandCounts) {
    new Chartist.Line(
      ".ct-chart",
      {
        labels: d.labels,
        series: [d.counts],
      },
      {
        low: 0,
        axisY: { onlyInteger: true },
      }
    );
  }

  if (!data) {
    return (
      <section className="page">
        <h1>Admin</h1>
        <div className="card">
          <p>{message}</p>
        </div>
      </section>
    );
  }

  return (
    <section className="page">
      <p className="eyebrow">STOCK STATISTICS</p>
      <h1>Admin</h1>
      <p className="description">How many laptops of each brand are in stock.</p>

      <div className="card">
        <h2>Bar graph (Chart.js)</h2>
        <Script
          src="https://cdn.jsdelivr.net/npm/chart.js"
          strategy="lazyOnload"
          onReady={() => go(data)}
        />
        <div>
          <canvas id="myChart" aria-label="Bar graph of laptops in stock per brand"></canvas>
        </div>
      </div>

      <div style={{ height: "16px" }} />

      <div className="card">
        <h2>Line graph (Chartist)</h2>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/npm/chartist@0.11.4/dist/chartist.min.css"
        />
        <Script
          src="https://cdn.jsdelivr.net/npm/chartist@0.11.4/dist/chartist.min.js"
          strategy="lazyOnload"
          onReady={() => drawLine(data)}
        />
        <div className="ct-chart ct-perfect-fourth" aria-label="Line graph of laptops in stock per brand"></div>
      </div>
    </section>
  );
}
