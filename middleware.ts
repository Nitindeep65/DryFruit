import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Check if this is an admin route
  if (pathname.startsWith('/admin') || pathname.startsWith('/api/admin')) {
    // Skip checking for the login API route or any other public route if needed,
    // but usually we want to restrict all admin routes.
    
    // Retrieve client IP address
    let ip = (request as any).ip || 
             request.headers.get('x-real-ip') || 
             request.headers.get('x-forwarded-for')?.split(',')[0].trim();

    // Clean IP format (e.g. resolve IPv6 loopback or IPv4-mapped IPv6)
    if (ip === '::1') {
      ip = '127.0.0.1';
    } else if (ip?.startsWith('::ffff:')) {
      ip = ip.substring(7);
    }

    // Get allowed IPs from environment variables (default to the requested IP)
    const allowedIpsEnv = process.env.ALLOWED_ADMIN_IPS || '172.20.10.3';
    const allowedIps = allowedIpsEnv.split(',').map(item => item.trim());

    // Automatically allow local loopback in development mode to prevent developer lockout
    if (process.env.NODE_ENV === 'development') {
      if (!allowedIps.includes('127.0.0.1')) {
        allowedIps.push('127.0.0.1');
      }
    }

    // Block access if IP is not in the allowed list
    if (!ip || !allowedIps.includes(ip)) {
      console.warn(`[Blocked Access] Unauthorized access attempt to ${pathname} from IP: ${ip || 'unknown'}`);

      // Respond based on request type (API vs Page)
      if (pathname.startsWith('/api/')) {
        return new NextResponse(
          JSON.stringify({ 
            success: false, 
            error: 'Access denied: Your IP address is not authorized to access this resource.' 
          }),
          { status: 403, headers: { 'content-type': 'application/json' } }
        );
      }

      // Elegant premium styled HTML response for page requests
      return new NextResponse(
        `<!DOCTYPE html>
        <html lang="en">
          <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>Access Denied | ValleyNuts Admin</title>
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
                background-color: #0f0e0d;
                color: #f5f5f5;
                display: flex;
                height: 100vh;
                align-items: center;
                justify-content: center;
                margin: 0;
                overflow: hidden;
              }
              .container {
                background: linear-gradient(145deg, #1c1917, #171513);
                border: 1px solid #2e2a24;
                padding: 2.5rem;
                border-radius: 16px;
                max-width: 440px;
                width: 90%;
                text-align: center;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.05);
              }
              .icon-container {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 64px;
                height: 64px;
                background-color: rgba(239, 68, 68, 0.1);
                border: 1px solid rgba(239, 68, 68, 0.2);
                border-radius: 50%;
                margin-bottom: 1.5rem;
              }
              .icon {
                color: #ef4444;
                font-size: 32px;
                font-weight: bold;
              }
              h1 {
                font-size: 24px;
                font-weight: 700;
                color: #f5f5f5;
                margin: 0 0 0.75rem 0;
                letter-spacing: -0.025em;
              }
              p {
                color: #a3a3a3;
                font-size: 15px;
                line-height: 1.6;
                margin: 0 0 1.5rem 0;
              }
              .ip-badge {
                display: inline-block;
                font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
                font-size: 14px;
                background-color: #2e2a24;
                color: #ea580c;
                padding: 0.35rem 0.75rem;
                border-radius: 6px;
                border: 1px solid #443e37;
                font-weight: 600;
              }
              .footer {
                margin-top: 2rem;
                font-size: 12px;
                color: #57534e;
                border-top: 1px solid #2e2a24;
                padding-top: 1.25rem;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <div class="icon-container">
                <span class="icon">✕</span>
              </div>
              <h1>Access Restricted</h1>
              <p>The ValleyNuts Admin Panel is restricted to authorized networks only. Your current IP address is not permitted:</p>
              <div class="ip-badge">${ip || 'unknown'}</div>
              <div class="footer">
                If you believe this is an error, please verify your network configuration.
              </div>
            </div>
          </body>
        </html>`,
        { status: 403, headers: { 'content-type': 'text/html' } }
      );
    }
  }

  return NextResponse.next();
}

// Ensure the middleware runs on admin pages and api routes
export const config = {
  matcher: [
    '/admin',
    '/admin/:path*',
    '/api/admin',
    '/api/admin/:path*',
  ],
};
