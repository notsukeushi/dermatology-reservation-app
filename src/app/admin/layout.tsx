import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

// 管理者画面のレイアウト（全ページ共通の枠組み）
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // クッキーからログイン状態を確認
  const cookieStore = await cookies();
  const isAuthenticated = cookieStore.get('admin_auth')?.value === 'true';

  // ログインしていない場合はログイン画面を表示
  if (!isAuthenticated) {
    // サーバーサイドでのリダイレクトの代わりに、クライアントサイドでログイン画面を表示する
    // （Next.jsのApp Routerでの簡単な認証実装のため）
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <p className="mb-4 text-gray-600">管理者画面にアクセスするにはログインが必要です</p>
          <a 
            href="/admin/login" 
            className="bg-blue-500 text-white px-6 py-2 rounded-lg font-bold hover:bg-blue-600 transition-colors"
          >
            ログイン画面へ
          </a>
        </div>
      </div>
    );
  }

  // ログインしている場合は本来の画面（children）を表示
  return <>{children}</>;
}
