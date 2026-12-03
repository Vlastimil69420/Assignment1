// lib/redis.ts
// Connection to our Redis Cloud cache
import "server-only";
import { createClient } from "redis";

const redis = createClient({ url: process.env.REDIS_URL });

redis.on("error", (error) => console.error("Redis error:", error));

// connect once, then reuse the same connection
async function connectRedis() {
  if (!redis.isOpen) {
    await redis.connect();
  }
}

export { redis, connectRedis };
