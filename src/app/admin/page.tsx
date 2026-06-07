"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

// 予約データの型（形）を定義
type Reservation = {
  id: string;
  createdAt: string;
  date: string;
  time: string;
  symptoms: string[];
  name: string;
  kana: string;
  phone: string;
};

export default function AdminDashboard() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // 削除確認モーダル用の状態
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // 画面が開かれた時に一度だけ実行される処理
  useEffect(() => {
    // APIから予約データを取得する
    const fetchReservations = async () => {
      try {
        const response = await fetch('/api/reservations');
        const data = await response.json();
        
        // 日付と時間の順に並び替える（新しい予約が上に来るように）
        const sortedData = data.sort((a: Reservation, b: Reservation) => {
          const dateA = new Date(`${a.date}T${a.time}`);
          const dateB = new Date(`${b.date}T${b.time}`);
          return dateA.getTime() - dateB.getTime();
        });

        setReservations(sortedData);
      } catch (error) {
        console.error('データの取得に失敗しました', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReservations();
  }, []);

  // 削除を確定して実行する処理
  const executeDelete = async () => {
    if (!deletingId) return;
    
    const id = deletingId;
    setDeletingId(null); // モーダルを閉じる

    try {
      // APIに削除のお願いを送る
      const response = await fetch('/api/reservations', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        // 画面のリストからも、今削除した予約を消す
        setReservations(reservations.filter(res => res.id !== id));
        alert('予約をキャンセルしました。');
      } else {
        alert('キャンセルに失敗しました。');
      }
    } catch (error) {
      console.error('エラーが発生しました', error);
      alert('通信エラーが発生しました。');
    }
  };

  // ログアウト処理
  const handleLogout = async () => {
    if (!window.confirm('ログアウトしますか？')) return;

    try {
      await fetch('/api/admin-auth', { method: 'DELETE' });
      // ログアウト後はログイン画面へ
      window.location.href = '/admin/login';
    } catch (error) {
      alert('ログアウトに失敗しました');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        
        {/* ヘッダー */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">予約管理ダッシュボード</h1>
            <p className="text-gray-500 text-sm mt-1">〇〇皮膚科クリニック スタッフ専用</p>
          </div>
          <div className="flex gap-3">
            <Link 
              href="/" 
              className="bg-white border border-gray-300 text-gray-600 px-4 py-2 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors"
            >
              患者用サイトを見る
            </Link>
            <button 
              onClick={handleLogout}
              className="bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-900 text-sm font-medium transition-colors"
            >
              ログアウト
            </button>
          </div>
        </div>

        {/* メインコンテンツ */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          
          {/* テーブルのヘッダー部分 */}
          <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex justify-between items-center">
            <h2 className="font-bold text-gray-700">現在の予約一覧</h2>
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full">
              全 {reservations.length} 件
            </span>
          </div>

          {/* ローディング中 */}
          {isLoading ? (
            <div className="p-12 text-center text-gray-500">
              データを読み込んでいます...
            </div>
          ) : reservations.length === 0 ? (
            // 予約が0件の場合
            <div className="p-12 text-center text-gray-500">
              現在、予約は入っていません。
            </div>
          ) : (
            // 予約一覧の表示（テーブル形式）
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-white border-b border-gray-200 text-sm text-gray-500">
                    <th className="px-6 py-4 font-medium">予約日時</th>
                    <th className="px-6 py-4 font-medium">患者様お名前</th>
                    <th className="px-6 py-4 font-medium">電話番号</th>
                    <th className="px-6 py-4 font-medium">気になる症状</th>
                    <th className="px-6 py-4 font-medium">受付日</th>
                    <th className="px-6 py-4 font-medium text-center">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {reservations.map((res) => (
                    <tr key={res.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-bold text-blue-600 text-lg">
                          {res.date.split('-')[1]}/{res.date.split('-')[2]} <span className="text-gray-800 ml-1">{res.time}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-gray-800">{res.name} 様</div>
                        <div className="text-xs text-gray-500 mt-0.5">{res.kana}</div>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-mono">
                        {res.phone}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {res.symptoms.map(s => (
                            <span key={s} className="bg-pink-50 text-pink-700 text-xs px-2 py-1 rounded border border-pink-100">
                              {s}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-400">
                        {new Date(res.createdAt).toLocaleDateString('ja-JP')}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <button 
                          onClick={() => setDeletingId(res.id)}
                          className="bg-white border border-red-200 text-red-500 hover:bg-red-50 px-3 py-1.5 rounded text-xs font-bold transition-colors"
                        >
                          キャンセル
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 削除確認モーダル */}
        {deletingId && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-lg p-6 max-w-sm w-full">
              <h3 className="text-lg font-bold text-gray-800 mb-2">予約のキャンセル</h3>
              <p className="text-gray-600 mb-6">本当にこの予約をキャンセル（削除）しますか？<br/>この操作は元に戻せません。</p>
              <div className="flex justify-end gap-3">
                <button 
                  onClick={() => setDeletingId(null)}
                  className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  やめる
                </button>
                <button 
                  onClick={executeDelete}
                  className="px-4 py-2 text-white bg-red-500 hover:bg-red-600 rounded-lg font-bold transition-colors"
                >
                  削除する
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
