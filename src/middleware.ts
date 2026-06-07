import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // 管理者画面のパス（/admin 以下）にアクセスした場合のみチェック
  if (request.nextUrl.pathname.startsWith('/admin')) {
    // ログイン画面へのアクセスはそのまま通す
    if (request.nextUrl.pathname === '/admin/login') {
      return NextResponse.next();
    }

    // クッキーからログイン状態を確認
    const isAuthenticated = request.cookies.get('admin_auth')?.value === 'true';

    // ログインしていない場合はログイン画面にリダイレクト
    if (!isAuthenticated) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: '/admin/:path*',
};