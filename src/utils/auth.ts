import "@better-auth/telemetry";
import "@better-auth/utils";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { prisma } from "./sqlite-helper";
import { bearer } from "better-auth/plugins";

const allowedOrigins = (
  process.env.CORS_ORIGINS ?? "http://localhost:3000,http://localhost:3001"
)
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const trustedOrigins = [
  ...allowedOrigins,
  "ffpmobile://",

  // Temporarily enable while testing with Expo Go / development URLs.
  ...(process.env.EXPO_DEV_ORIGINS === "true"
    ? ["exp://", "exp://**", "exp://192.168.*.*:*/**"]
    : []),
];

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "sqlite",
  }),
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000/auth",
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
  },
  plugins: [bearer()],
});
