import { clerkMiddleware } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// Use Clerk's middleware for authentication
export default clerkMiddleware({
  publicRoutes: [
    '/', 
    '/auth/:path*',  // Allow all auth paths for Clerk
    '/courses',
    '/courses/(.*)',
    '/courses/[id]/learn',  // Add specific learn page path
    '/contact',
    '/api/webhook/clerk',
    '/api/webhook/stripe',
    '/api/courses',
    '/api/courses/(.*)',
    '/terms',
    '/privacy'
  ],
  
  afterAuth(auth, req) {
    // Handle route protection based on authentication and user roles
    const url = req.nextUrl;
    
    // If the user is not authenticated and trying to access a protected route
    if (!auth.userId && !auth.isPublicRoute) {
      const signInUrl = new URL('/auth/sign-in', req.url);
      signInUrl.searchParams.set('redirect_url', req.url);
      return NextResponse.redirect(signInUrl);
    }
    
    // If the user is authenticated, check role-based access for certain paths
    if (auth.userId) {
      const userRole = auth.sessionClaims?.metadata?.role || 'student';
      
      // Admin routes protection
      if (url.pathname.startsWith('/admin') && userRole !== 'admin') {
        return NextResponse.redirect(new URL('/', req.url));
      }
      
      // Educator routes protection
      if (url.pathname.startsWith('/educator') && userRole !== 'educator' && userRole !== 'admin') {
        return NextResponse.redirect(new URL('/', req.url));
      }
    }

    return NextResponse.next();
  },
});

export const config = {
  matcher: [
    // Apply to all routes except static files and API webhook routes
    '/((?!_next|api/webhook|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // All API routes except webhooks
    '/api/((?!webhook/).*)' 
  ],
}; 