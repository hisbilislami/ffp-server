import "@better-auth/telemetry";
import "@better-auth/utils";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { prisma } from "./sqlite-helper";
import { bearer } from "better-auth/plugins";
import { expo } from "@better-auth/expo";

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
  ...(process.env.NODE_ENV === "development"
    ? [
        "exp://", // Trust any host of the exp:// scheme
        "exp://**", // Trust all Expo URLs (wildcard matching)
        "exp://192.168.*.*:*/**", // Trust 192.168.x.x IP range with any port and path
      ]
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
  plugins: [bearer(), expo()],
  socialProviders: {
    google: {
      clientId: [
        process.env.GOOGLE_CLIENT_ID as string,
        process.env.GOOGLE_ANDROID_CLIENT_ID as string,
      ],
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["google"],
    },
  },
});
