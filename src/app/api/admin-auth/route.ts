import { NextResponse } from 'next/server';
import { serialize } from 'cookie';

// 実際の運用では環境変数（.env）に保存すべきですが、今回は練習のため直接書いています
const ADMIN_PASSWORD = "admin";

export async function POST(request: Request) {
  try {
    const { password } = await request.json();

    // パスワードが正しいかチェック
    if (password === ADMIN_PASSWORD) {
      // パスワードが正しければ、クッキー（ブラウザに保存される小さなデータ）を発行する
      // これが「ログインしている証明書」になります
      const cookie = serialize('admin_auth', 'true', {
        httpOnly: true, // JavaScriptから読み取れないようにする（セキュリティ対策）
        secure: process.env.NODE_ENV === 'production', // 本番環境ではHTTPSのみ許可
        sameSite: 'strict', // 同じサイト内でのみ送信
        maxAge: 60 * 60 * 24, // 1日間有効（秒単位）
        path: '/', // サイト全体で有効
      });

      // クッキーをセットして成功を返す
      const response = NextResponse.json({ success: true });
      response.headers.set('Set-Cookie', cookie);
      return response;
    } else {
      // パスワードが間違っている場合
      return NextResponse.json(
        { success: false, error: 'パスワードが間違っています' },
        { status: 401 }
      );
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'エラーが発生しました' },
      { status: 500 }
    );
  }
}

// ログアウト用（DELETEリクエストでクッキーを削除）
export async function DELETE() {
  const cookie = serialize('admin_auth', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: -1, // 過去の時間を指定して即座に削除
    path: '/',
  });

  const response = NextResponse.json({ success: true });
  response.headers.set('Set-Cookie', cookie);
  return response;
}
