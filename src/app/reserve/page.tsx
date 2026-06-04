"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Reserve() {
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // ここで本当はサーバーにデータを送りますが、今回は練習なので完了画面に移動するだけです
    router.push('/complete');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-sm mx-auto bg-white rounded-2xl shadow-sm overflow-hidden">
        {/* ヘッダー */}
        <div className="bg-blue-500 p-4 text-white flex items-center">
          <Link href="/" className="mr-4 text-white hover:text-blue-100">
            ← 戻る
          </Link>
          <h1 className="font-bold">予約情報の入力</h1>
        </div>

        {/* フォーム */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* 日付選択 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              希望日 <span className="text-red-500">*</span>
            </label>
            <input 
              type="date" 
              required
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* 時間選択 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              希望時間 <span className="text-red-500">*</span>
            </label>
            <select 
              required
              className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
            >
              <option value="">選択してください</option>
              <option value="09:00">09:00 - 10:00</option>
              <option value="10:00">10:00 - 11:00</option>
              <option value="11:00">11:00 - 12:00</option>
              <option value="14:00">14:00 - 15:00</option>
              <option value="15:00">15:00 - 16:00</option>
              <option value="16:00">16:00 - 17:00</option>
            </select>
          </div>

          {/* 症状選択 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              主な症状（複数選択可）
            </label>
            <div className="space-y-2">
              {['ニキビ・吹き出物', '肌荒れ・乾燥', '湿疹・かゆみ', 'アレルギー', 'その他'].map((symptom) => (
                <label key={symptom} className="flex items-center p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer">
                  <input type="checkbox" className="w-5 h-5 text-blue-500 rounded border-gray-300 focus:ring-blue-500" />
                  <span className="ml-3 text-gray-700">{symptom}</span>
                </label>
              ))}
            </div>
          </div>

          {/* 送信ボタン */}
          <div className="pt-4">
            <button 
              type="submit"
              className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-sm"
            >
              予約を確定する
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
