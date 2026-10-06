import dotenv from "dotenv";

dotenv.config();

const isProduction = process.env.NODE_ENV === "production";

if (isProduction && !process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required in production.");
}

if (isProduction && !process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI is required in production.");
}

export const env = {
  nodeEnv: process.env.NODE_ENV || "development",

  port: Number(process.env.PORT || 5000),

  mongoUri:
    process.env.MONGODB_URI ||
    "mongodb://127.0.0.1:27017/carbonchain",

  jwtSecret:
    process.env.JWT_SECRET ||
    "development-only-change-me",

  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "1d",

  corsOrigin:
    process.env.CORS_ORIGIN ||
    "http://localhost:5173",

  adminEmail: process.env.ADMIN_EMAIL,
  adminPassword: process.env.ADMIN_PASSWORD,
  adminName: process.env.ADMIN_NAME || "CarbonChain Admin",

  smtpUser: process.env.SMTP_USER,
  smtpAppPassword: process.env.SMTP_APP_PASSWORD,

  otpExpiryMinutes: 5,
  otpMaxAttempts: 5,
  otpResendCooldownSeconds: 60,

  rpcUrl:
    process.env.RPC_URL ||
    "http://127.0.0.1:8545",

  contractAddress:
    process.env.CONTRACT_ADDRESS,

  chainId:
    Number(process.env.CHAIN_ID || 31337)
};