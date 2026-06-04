"use client";

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, Suspense } from 'react';

function ConfirmContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // URLから渡されたデータを受け取る
  const date = searchParams.get('date');
  const time = searchParams.get('time');
  const symptomsStr = searchParams.get('symptoms');
  const symptoms = symptomsStr ? symptomsStr.split(',') : [];
  const name = searchParams.get('name');
  const kana = searchParams.get('kana');
  const phone = searchParams.get('phone');

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleConfirm = async () => {
    setIsSubmitting(true); // 送信中（ローディング）状態にする

    try {
      // バックエンド（API）にデータを送信する
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          date,
          time,
          symptoms,
          name,
          kana,
          phone
        }),
      });

      if (response.ok) {
        // 保存に成功したら完了画面へ
        router.push('/complete');
      } else {
        alert('予約の保存に失敗しました。もう一度お試しください。');
        setIsSubmitting(false);
      }
    } catch (error) {
      alert('通信エラーが発生しました。');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-32">
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-sm">
        
        {/* ヘッダー */}
        <div className="bg-blue-500 p-4 text-white flex items-center sticky top-0 z-10 shadow-sm">
          <button onClick={() => router.back()} className="mr-4 text-white hover:text-blue-100 flex items-center">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
            <span className="ml-1 text-sm font-medium">戻る</span>
          </button>
          <h1 className="font-bold text-lg ml-auto mr-auto pr-14">予約内容の確認</h1>
        </div>

        <div className="p-6 space-y-6">
          <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm font-medium mb-6">
            以下の内容で予約を確定してよろしいですか？
          </div>

          <div className="space-y-6">
            {/* お名前 */}
            <div className="border-b border-gray-100 pb-4">
              <p className="text-sm text-gray-500 mb-1">お名前</p>
              <p className="text-xl font-bold text-gray-800">
                {name || '未入力'}
                {kana && <span className="text-sm text-gray-500 ml-2 font-normal">({kana})</span>}
              </p>
            </div>

            {/* 電話番号 */}
            <div className="border-b border-gray-100 pb-4">
              <p className="text-sm text-gray-500 mb-1">電話番号</p>
              <p className="text-xl font-bold text-gray-800">{phone || '未入力'}</p>
            </div>

            {/* 日にち */}
            <div className="border-b border-gray-100 pb-4">
              <p className="text-sm text-gray-500 mb-1">ご希望の日にち</p>
              <p className="text-xl font-bold text-gray-800">{date || '未選択'}</p>
            </div>

            {/* 時間 */}
            <div className="border-b border-gray-100 pb-4">
              <p className="text-sm text-gray-500 mb-1">ご希望の時間</p>
              <p className="text-xl font-bold text-gray-800">{time || '未選択'}</p>
            </div>

            {/* 症状 */}
            <div className="border-b border-gray-100 pb-4">
              <p className="text-sm text-gray-500 mb-2">気になる症状</p>
              {symptoms.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {symptoms.map(s => (
                    <span key={s} className="bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg text-sm font-bold">
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-lg font-bold text-gray-800">特になし</p>
              )}
            </div>
          </div>
        </div>

        {/* 送信ボタン（画面下部に固定配置） */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)] z-20">
          <div className="max-w-md mx-auto space-y-3">
            <button 
              onClick={handleConfirm}
              disabled={isSubmitting}
              className={`w-full font-bold py-4 px-4 rounded-xl transition-all shadow-sm text-lg ${
                isSubmitting ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              {isSubmitting ? '予約を処理中...' : '予約を確定する'}
            </button>
            <button 
              onClick={() => router.back()}
              className="w-full bg-white border-2 border-gray-200 hover:bg-gray-50 text-gray-700 font-bold py-3 px-4 rounded-xl transition-all"
            >
              内容を修正する
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function Confirm() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">読み込み中...</div>}>
      <ConfirmContent />
    </Suspense>
  );
}
