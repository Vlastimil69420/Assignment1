// app/page.tsx
// Home page: all the text on this page comes from the Redis cache
import { redis, connectRedis } from "@/lib/redis";

// read from Redis on every visit instead of building the page once
export const dynamic = "force-dynamic";

// the home page text, saved into Redis the first time the page loads
const homepageText: Record<string, string> = {
  "homepage:eyebrow": "PRODUCT MANAGEMENT SYSTEM",
  "homepage:title": "Laptop Manager",
  "homepage:description": "Keep track of every laptop in stock, all in one place.",
  "homepage:welcomeTitle": "Welcome",
  "homepage:welcomeText":
    "This app lets you add, view, update and delete laptops. Every laptop is saved in a PocketBase database.",
  "homepage:howTitle": "How to use it",
  "homepage:howText":
    "Use Products to see every laptop, Add to create a new one, and Admin to see stock statistics.",
  "homepage:note": "Text loaded from the Redis cache",
};

// get one piece of text from Redis
async function getText(key: string) {
  let value = await redis.get(key);

  // not in the cache yet, so save it into Redis
  if (value === null) {
    value = homepageText[key];
    await redis.set(key, value);
  }

  return value;
}

export default async function Home() {
  await connectRedis();

  const eyebrow = await getText("homepage:eyebrow");
  const title = await getText("homepage:title");
  const description = await getText("homepage:description");
  const welcomeTitle = await getText("homepage:welcomeTitle");
  const welcomeText = await getText("homepage:welcomeText");
  const howTitle = await getText("homepage:howTitle");
  const howText = await getText("homepage:howText");
  const note = await getText("homepage:note");

  console.log("Home page text loaded from Redis");

  return (
    <section className="page">
      <p className="eyebrow">{eyebrow}</p>
      <h1>{title}</h1>
      <p className="description">{description}</p>

      <div className="card">
        <h2>{welcomeTitle}</h2>
        <p>{welcomeText}</p>
      </div>

      <div style={{ height: "16px" }} />

      <div className="card">
        <h2>{howTitle}</h2>
        <p>{howText}</p>
      </div>

      <p className="note">{note}</p>
    </section>
  );
}
