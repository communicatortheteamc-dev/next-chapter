import {NextResponse,type NextRequest} from 'next/server';
// Passes the requested path to the root layout, which decides whether the public domain shows
// the Coming soon page (see src/lib/coming-soon.ts). Any incoming copy of the header is replaced.
export function proxy(request:NextRequest){
 const headers=new Headers(request.headers);headers.set('x-nc-path',request.nextUrl.pathname);
 return NextResponse.next({request:{headers}});
}
export const config={matcher:['/((?!api/|_next/|.*\\.[a-z0-9]+$).*)']};
