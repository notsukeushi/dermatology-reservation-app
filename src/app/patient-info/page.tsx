"use client";

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, Suspense, useRef } from 'react';
import * as wanakana from 'wanakana';

function PatientInfoContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 前の画面から渡されたデータ
  const date = searchParams.get('date') || '';
  const time = searchParams.get('time') || '';
  const symptoms = searchParams.get('symptoms') || '';

  // この画面で入力するデータ
  const [name, setName] = useState('');
  const [kana, setKana] = useState('');
  const [phone, setPhone] = useState('');
  
  // フリガナ自動入力のための状態
  const [isComposing, setIsComposing] = useState(false);
  const previousNameRef = useRef('');

  // 漢字入力からフリガナを推測する処理
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);

    // IME（日本語入力）で変換中の場合は処理しない
    if (isComposing) return;

    // 入力された文字の差分（新しく打たれた文字）を取得
    const diff = newName.replace(previousNameRef.current, '');
    
    // 新しく打たれた文字がひらがな・カタカナ・ローマ字の場合、カタカナに変換してフリガナ欄に追加
    if (diff && !wanakana.isKanji(diff)) {
      const katakana = wanakana.toKatakana(diff);
      setKana(prev => prev + katakana);
    }
    
    previousNameRef.current = newName;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // 実用的なバリデーション（入力チェック）
    if (!name.trim()) {
      alert('お名前を入力してください');
      return;
    }
    if (!kana.trim() || !/^[ァ-ヶー\s]+$/.test(kana)) {
      alert('フリガナは全角カタカナで入力してください');
      return;
    }
    if (!phone.replace(/-/g, '').match(/^0\d{9,10}$/)) {
      alert('正しい電話番号を入力してください');
      return;
    }

    // 全てのデータをまとめて確認画面へ渡す
    const params = new URLSearchParams({
      date,
      time,
      symptoms,
      name,
      kana,
      phone
    });

    router.push(`/confirm?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-sm">
        
        {/* ヘッダー */}
        <div className="bg-blue-500 p-4 text-white flex items-center sticky top-0 z-10 shadow-sm">
          <button onClick={() => router.back()} className="mr-4 text-white hover:text-blue-100 flex items-center">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
            <span className="ml-1 text-sm font-medium">戻る</span>
          </button>
          <h1 className="font-bold text-lg ml-auto mr-auto pr-14">お客様情報の入力</h1>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          
          {/* お名前入力 */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              お名前（漢字） <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded ml-2">必須</span>
            </label>
            <input 
              type="text" 
              required
              value={name}
              onChange={handleNameChange}
              onCompositionStart={() => setIsComposing(true)}
              onCompositionEnd={(e) => {
                setIsComposing(false);
                // 変換確定時にも差分をチェックしてフリガナに追加
                const newName = (e.target as HTMLInputElement).value;
                const diff = newName.replace(previousNameRef.current, '');
                if (diff && !wanakana.isKanji(diff)) {
                  const katakana = wanakana.toKatakana(diff);
                  setKana(prev => prev + katakana);
                }
                previousNameRef.current = newName;
              }}
              placeholder="例：山田 太郎"
              className="w-full border-2 border-gray-200 rounded-xl p-4 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-lg mb-6"
            />

            <label className="block text-sm font-bold text-gray-800 mb-2">
              フリガナ（カタカナ） <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded ml-2">必須</span>
            </label>
            <input 
              type="text" 
              required
              value={kana}
              onChange={(e) => setKana(e.target.value)}
              placeholder="例：ヤマダ タロウ"
              className="w-full border-2 border-gray-200 rounded-xl p-4 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-lg"
            />
          </div>

          {/* 電話番号入力 */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2">
              電話番号 <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded ml-2">必須</span>
            </label>
            <input 
              type="tel" 
              required
              value={phone}
              onChange={(e) => {
                // 数字とハイフン以外を入力できないようにする（実用的なバリデーション）
                const value = e.target.value.replace(/[^\d-]/g, '');
                setPhone(value);
              }}
              placeholder="例：090-1234-5678"
              className="w-full border-2 border-gray-200 rounded-xl p-4 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all text-lg"
            />
            <p className="text-xs text-gray-500 mt-2">※ハイフンあり・なし どちらでも可</p>
          </div>

        </form>

        {/* 送信ボタン（画面下部に固定配置） */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)] z-20">
          <div className="max-w-md mx-auto">
            <button 
              onClick={handleSubmit}
              disabled={!name || !kana || !phone}
              className={`w-full font-bold py-4 px-4 rounded-xl transition-all shadow-sm text-lg flex items-center justify-center ${
                !name || !kana || !phone
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              確認画面へ進む
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function PatientInfo() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">読み込み中...</div>}>
      <PatientInfoContent />
    </Suspense>
  );
}
