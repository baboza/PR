import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Currently, Firebase auth state is client-side only.
  // In a real enterprise app with Next.js App Router, we would use Firebase Admin SDK
  // or next-firebase-auth-edge to verify the session cookie on the server side here.
  // For Milestone 3, we will set up the foundation and redirect simple paths.
  
  const path = request.nextUrl.pathname;
  
  // Example routing protection logic (Requires setting a session cookie in real implementation)
  const isPublicPath = path === '/login' || path === '/';
  
  // Here we would check request.cookies.get('session')
  const token = request.cookies.get('session')?.value || '';

  if (isPublicPath && token) {
    return NextResponse.redirect(new URL('/dashboard', request.nextUrl));
  }

  if (!isPublicPath && !token) {
    // Return them to login if accessing protected route without session
    // For now, we bypass it since we haven't implemented full server-side sessions yet.
    // return NextResponse.redirect(new URL('/login', request.nextUrl));
  }
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
