import fs from 'node:fs';
import path from 'node:path';

const envPath = path.resolve(process.cwd(), '.env');
if (fs.existsSync(envPath) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(envPath);
  } catch {
    // ignore if env already loaded
  }
}

export const config = {
  port: Number(process.env.PORT || 3001),
  nodeEnv: process.env.NODE_ENV || 'development',
  siteUrl: (process.env.SITE_URL || 'http://localhost:5173').replace(/\/+$/, ''),
  corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  databasePath: path.resolve(process.cwd(), process.env.DATABASE_PATH || './data/aviketh.db'),
  razorpayKeyId: (process.env.RAZORPAY_KEY_ID || '').trim(),
  razorpayKeySecret: (process.env.RAZORPAY_KEY_SECRET || '').trim(),
  razorpayWebhookSecret: (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim(),
  whatsappNumber: (process.env.WHATSAPP_NUMBER || '919959815132').replace(/\D/g, ''),
};

export function isRazorpayConfigured(): boolean {
  return Boolean(config.razorpayKeyId && config.razorpayKeySecret);
}

export function isRazorpayTestMode(): boolean {
  return config.razorpayKeyId.startsWith('rzp_test_');
}
