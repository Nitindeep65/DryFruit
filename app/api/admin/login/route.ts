import { NextRequest, NextResponse } from 'next/server';
import { getSettings } from '@/lib/persistence/settings';

const RECAPTCHA_SECRET_KEY = process.env.RECAPTCHA_SECRET_KEY;
const RECAPTCHA_PROJECT_ID = process.env.RECAPTCHA_PROJECT_ID || 'valleynuts';

interface RecaptchaAssessment {
  event: {
    token: string;
    expectedAction: string;
    siteKey: string;
  };
}

interface RecaptchaResponse {
  tokenProperties: {
    valid: boolean;
    invalidReason?: string;
    action: string;
  };
  riskAnalysis: {
    score: number;
    reasons: string[];
  };
}

async function verifyRecaptcha(token: string, expectedAction: string): Promise<{ valid: boolean; score: number; error?: string }> {
  if (!RECAPTCHA_SECRET_KEY) {
    console.warn('[reCAPTCHA] Secret key not configured, skipping verification');
    return { valid: true, score: 1.0 };
  }

  // Validate configuration to prevent common mistakes
  if (RECAPTCHA_PROJECT_ID.startsWith('6L')) {
    console.error(
      `[reCAPTCHA] Configuration Error: RECAPTCHA_PROJECT_ID is set to "${RECAPTCHA_PROJECT_ID}", ` +
      'which looks like a reCAPTCHA Site Key (starts with 6L). It should be your Google Cloud Project ID (e.g., "valleynuts").'
    );
    return { valid: false, score: 0, error: 'reCAPTCHA configuration error: invalid project ID' };
  }

  if (RECAPTCHA_SECRET_KEY.startsWith('6L')) {
    console.error(
      `[reCAPTCHA] Configuration Error: RECAPTCHA_SECRET_KEY is set to "${RECAPTCHA_SECRET_KEY.substring(0, 10)}...", ` +
      'which looks like a legacy reCAPTCHA Secret Key (starts with 6L). For reCAPTCHA Enterprise, ' +
      'it must be a Google Cloud API Key (typically starting with "AIzaSy").'
    );
    return { valid: false, score: 0, error: 'reCAPTCHA configuration error: invalid API key' };
  }

  try {
    const assessmentData: RecaptchaAssessment = {
      event: {
        token,
        expectedAction,
        siteKey: '6LdmlxEtAAAAAK1-NFH_5OG3rpNB2n5aWKPuSQLM',
      },
    };

    const response = await fetch(
      `https://recaptchaenterprise.googleapis.com/v1/projects/${RECAPTCHA_PROJECT_ID}/assessments?key=${RECAPTCHA_SECRET_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(assessmentData),
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('[reCAPTCHA] API error:', errorText);
      return { valid: false, score: 0, error: 'reCAPTCHA verification failed' };
    }

    const result: RecaptchaResponse = await response.json();

    // Check if token is valid
    if (!result.tokenProperties.valid) {
      console.error('[reCAPTCHA] Invalid token:', result.tokenProperties.invalidReason);
      return { valid: false, score: 0, error: 'Invalid reCAPTCHA token' };
    }

    // Check if action matches
    if (result.tokenProperties.action !== expectedAction) {
      console.error('[reCAPTCHA] Action mismatch');
      return { valid: false, score: 0, error: 'Action mismatch' };
    }

    // Return score (0.0 = bot, 1.0 = human)
    return { valid: true, score: result.riskAnalysis.score };
  } catch (error) {
    console.error('[reCAPTCHA] Verification error:', error);
    return { valid: false, score: 0, error: 'reCAPTCHA verification failed' };
  }
}

export async function POST(request: NextRequest) {
  try {
    const { email, password, recaptchaToken } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email and password are required' }, { status: 400 });
    }

    // Verify reCAPTCHA token
    if (recaptchaToken) {
      const recaptchaResult = await verifyRecaptcha(recaptchaToken, 'LOGIN');
      
      if (!recaptchaResult.valid) {
        return NextResponse.json({ 
          success: false, 
          error: recaptchaResult.error || 'reCAPTCHA verification failed' 
        }, { status: 403 });
      }

      // Check risk score (adjust threshold as needed, 0.5 is recommended)
      if (recaptchaResult.score < 0.5) {
        console.warn('[reCAPTCHA] Low score detected:', recaptchaResult.score);
        return NextResponse.json({ 
          success: false, 
          error: 'Suspicious activity detected. Please try again.' 
        }, { status: 403 });
      }

      console.log('[reCAPTCHA] Verification successful, score:', recaptchaResult.score);
    } else if (RECAPTCHA_SECRET_KEY) {
      // If secret key is configured but no token provided, reject the request
      return NextResponse.json({ 
        success: false, 
        error: 'reCAPTCHA verification required' 
      }, { status: 400 });
    }

    // Load admin credentials from settings (falls back to env vars, then defaults)
    const settings = await getSettings();
    const adminEmail = (settings as any).adminEmail || process.env.ADMIN_EMAIL || 'admin@valleynuts.shop';
    const adminPassword = (settings as any).adminPassword || process.env.ADMIN_PASSWORD || 'admin123';

    if (email.toLowerCase() !== adminEmail.toLowerCase() || password !== adminPassword) {
      return NextResponse.json({ success: false, error: 'Invalid email or password' }, { status: 401 });
    }

    // Generate a simple session token (in production use JWT or a proper session library)
    const token = Buffer.from(`${email}:${Date.now()}`).toString('base64');

    return NextResponse.json({ success: true, token, message: 'Login successful' });
  } catch (error) {
    console.error('[Admin Login] error:', error);
    return NextResponse.json({ success: false, error: 'Login failed' }, { status: 500 });
  }
}
