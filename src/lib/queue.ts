import { Queue } from "bullmq";

function getQueueConnection() {
  const redisUrl = process.env.REDIS_URL;

  if (!redisUrl) {
    return null;
  }

  const parsed = new URL(redisUrl);

  return {
    host: parsed.hostname,
    port: Number(parsed.port || "6379"),
    username: parsed.username || undefined,
    password: parsed.password || undefined,
    tls: parsed.protocol === "rediss:" ? {} : undefined,
  };
}

export function getBackgroundQueue(name: string) {
  const connection = getQueueConnection();

  if (!connection) {
    return null;
  }

  return new Queue(name, { connection });
}
