#!/usr/bin/env node

/**
 * Environment Variable Verification Script
 * Checks if all required environment variables are properly set
 */

const requiredEnvVars = {
  // Firebase Configuration
  'NEXT_PUBLIC_FIREBASE_API_KEY': 'Firebase API Key',
  'NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN': 'Firebase Auth Domain',
  'NEXT_PUBLIC_FIREBASE_PROJECT_ID': 'Firebase Project ID',
  'NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET': 'Firebase Storage Bucket',
  'NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID': 'Firebase Messaging Sender ID',
  'NEXT_PUBLIC_FIREBASE_APP_ID': 'Firebase App ID',
  
  // Database
  'DATABASE_URL': 'PostgreSQL Database URL',
  
  // Razorpay
  'RAZORPAY_KEY_ID': 'Razorpay Key ID',
  'RAZORPAY_KEY_SECRET': 'Razorpay Key Secret',
  'NEXT_PUBLIC_RAZORPAY_KEY_ID': 'Razorpay Public Key ID',

  // Admin panel
  'ADMIN_EMAIL': 'Admin sign-in email',
  'ADMIN_PASSWORD': 'Admin sign-in password (at least 10 characters)',
};

const optionalEnvVars = {
  'RAZORPAY_WEBHOOK_SECRET': 'Lets Razorpay tell the shop about each payment (see /admin/settings)',
  'RECAPTCHA_SECRET_KEY': 'reCAPTCHA Enterprise API Key (for backend verification)',
  'RECAPTCHA_PROJECT_ID': 'reCAPTCHA Project ID',
};

console.log('\n🔍 Checking Environment Variables...\n');

let hasErrors = false;
let hasWarnings = false;

// Check required variables
console.log('📋 Required Variables:');
for (const [key, description] of Object.entries(requiredEnvVars)) {
  const value = process.env[key];
  if (!value || value === '' || value.includes('your-') || value.includes('123456789')) {
    console.log(`  ❌ ${key}: Missing or invalid`);
    console.log(`     Description: ${description}`);
    hasErrors = true;
  } else {
    // Never print the value: these are secrets and terminal output gets shared.
    console.log(`  ✅ ${key}: set`);
  }
}

// Check optional variables
console.log('\n📝 Optional Variables:');
for (const [key, description] of Object.entries(optionalEnvVars)) {
  const value = process.env[key];
  if (!value || value === '' || value.includes('your-')) {
    console.log(`  ⚠️  ${key}: Not set`);
    console.log(`     Description: ${description}`);
    hasWarnings = true;
  } else {
    // Never print the value: these are secrets and terminal output gets shared.
    console.log(`  ✅ ${key}: set`);
  }
}

// Summary
console.log('\n📊 Summary:');
if (hasErrors) {
  console.log('  ❌ Some required environment variables are missing or invalid');
  console.log('  👉 Check your .env.local file and make sure all values are set correctly');
  console.log('  👉 Restart your development server after fixing: npm run dev\n');
  process.exit(1);
} else if (hasWarnings) {
  console.log('  ⚠️  All required variables are set, but some optional ones are missing');
  console.log('  👉 This is OK for basic functionality, but some features may not work\n');
} else {
  console.log('  ✅ All environment variables are properly configured!\n');
}
