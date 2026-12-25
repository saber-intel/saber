import { createClient, type RedisClientType } from "redis";
import dotenv from "dotenv";

dotenv.config();

const redisUrl = process.env.REDIS_URL;

if (!redisUrl) {
  console.warn("REDIS_URL is not set. Cache reads and writes will be skipped.");
}

const redisClient: RedisClientType | null = redisUrl
  ? createClient({ url: redisUrl })
  : null;

if (redisClient) {
  redisClient.on("error", (err) => console.error("Redis Client Error", err));

  (async () => {
    if (!redisClient.isOpen) {
      try {
        await redisClient.connect();
        console.log("Redis connected successfully");
      } catch (err) {
        console.error("Failed to connect to Redis", err);
      }
    }
  })();
}

export default redisClient;
