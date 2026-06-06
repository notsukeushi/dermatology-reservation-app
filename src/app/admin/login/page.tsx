"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ password }),
      });

      if (response.ok) {
        // ログイン成功したら、管理者ダッシュボードを再読み込み（リロード）して表示
        window.location.href = '/admin';
      } else {
        const data = await response.json();
        setError(data.error || 'ログインに失敗しました');
      }
    } catch (err) {
      setError('通信エラーが発生しました');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-800">管理者ログイン</h1>
          <p className="text-gray-500 text-sm mt-2">パスワードを入力してください</p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-500 p-3 rounded-lg text-sm font-bold mb-6 text-center border border-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="パスワード"
              className="w-full border-2 border-gray-200 rounded-xl p-4 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-lg text-center tracking-widest"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !password}
            className={`w-full font-bold py-4 px-4 rounded-xl transition-all shadow-sm text-lg ${
              isLoading || !password
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-gray-800 hover:bg-gray-900 text-white'
            }`}
          >
            {isLoading ? '確認中...' : 'ログイン'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <Link href="/" className="text-sm text-blue-500 hover:underline font-medium">
            ← トップページに戻る
          </Link>
        </div>
      </div>
    </div>
  );
}
