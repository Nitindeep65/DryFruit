import { NextRequest, NextResponse } from 'next/server';
import { getSettings } from '@/lib/persistence/settings';



export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ success: false, error: 'Email and password are required' }, { status: 400 });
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
