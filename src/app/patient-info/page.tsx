"use client";

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, Suspense, useRef } from 'react';

// ひらがなをカタカナに変換する関数
const toKatakana = (str: string) => {
  return str.replace(/[\u3041-\u3096]/g, function(match) {
    const chr = match.charCodeAt(0) + 0x60;
    return String.fromCharCode(chr);
  });
};

// 全角数字を半角に、各種ハイフンを半角ハイフンに変換する関数
const normalizePhoneNumber = (str: string) => {
  let normalized = str.replace(/[０-９]/g, (s) => String.fromCharCode(s.charCodeAt(0) - 0xFEE0));
  normalized = normalized.replace(/[ー−‐]/g, '-');
  return normalized.replace(/[^\d-]/g, '');
};

// 電話番号が正しい形式（桁数や始まりの番号）かチェックする関数
const isValidPhoneNumber = (phone: string) => {
  const cleanPhone = phone.replace(/-/g, '');
  // 携帯電話・PHS・IP電話 (070, 080, 090, 050等) は11桁
  if (/^0[5789]0/.test(cleanPhone)) {
    return cleanPhone.length === 11;
  }
  // フリーダイヤル (0120は10桁, 0800は11桁)
  if (/^0120/.test(cleanPhone)) return cleanPhone.length === 10;
  if (/^0800/.test(cleanPhone)) return cleanPhone.length === 11;
  // その他の固定電話などは10桁
  return cleanPhone.length === 10 && cleanPhone.startsWith('0');
};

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
  
  // エラーメッセージ用の状態
  const [nameError, setNameError] = useState('');
  const [kanaError, setKanaError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  // 以前の入力値を保持するためのRef
  const prevNameRef = useRef('');
  // IMEコンポジション中かどうかのフラグ
  const isComposingRef = useRef(false);
  // コンポジション中に捕捉したひらがな読み（漢字変換前）
  const lastHiraganaRef = useRef('');
  // compositionendでフリガナ更新済みかどうかのフラグ（onChange重複防止）
  const compositionHandledKanaRef = useRef(false);

  const handleCompositionStart = () => {
    isComposingRef.current = true;
    lastHiraganaRef.current = '';
    compositionHandledKanaRef.current = false;
  };

  // compositionupdate: ひらがなの状態（漢字変換前）を記録する
  const handleCompositionUpdate = (e: React.CompositionEvent<HTMLInputElement>) => {
    if (/^[ぁ-ん\s]+$/.test(e.data)) {
      lastHiraganaRef.current = e.data;
    }
  };

  // compositionend: 記録したひらがな読みをカタカナに変換してフリガナ欄へ反映
  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
    isComposingRef.current = false;
    const reading = lastHiraganaRef.current;
    // e.dataが空（キャンセル）でなく、ひらがな読みがある場合のみ更新
    if (reading && e.data) {
      setKana((prev) => prev + toKatakana(reading));
      compositionHandledKanaRef.current = true;
    }
    lastHiraganaRef.current = '';
  };

  // お名前入力時の処理（フリガナ自動入力）
  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);

    // IMEコンポジション中はcompositionendに任せる
    if (isComposingRef.current) return;

    // compositionendでフリガナ更新済みの場合はスキップ（二重更新防止）
    if (compositionHandledKanaRef.current) {
      compositionHandledKanaRef.current = false;
      prevNameRef.current = newName;
      return;
    }

    const prevName = prevNameRef.current;
    if (newName === '') {
      // 完全に消去された場合はフリガナも消す
      setKana('');
    } else if (newName.length > prevName.length && newName.startsWith(prevName)) {
      const diff = newName.slice(prevName.length);
      // 追加された部分がひらがな・カタカナ・スペースなどの場合のみフリガナに追加
      if (/^[ぁ-んァ-ヶー\s]+$/.test(diff)) {
        setKana((prev) => prev + toKatakana(diff));
      }
    }

    prevNameRef.current = newName;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    let hasError = false;

    // 実用的なバリデーション（入力チェック）
    if (!name.trim()) {
      setNameError('お名前を入力してください');
      hasError = true;
    }
    if (!kana.trim()) {
      setKanaError('フリガナを入力してください');
      hasError = true;
    } else if (!/^[ァ-ヶー\s]+$/.test(kana)) {
      setKanaError('フリガナは全角カタカナで入力してください');
      hasError = true;
    }
    
    // 電話番号の最終チェック
    if (!isValidPhoneNumber(phone)) {
      setPhoneError('正しい電話番号を入力してください（例: 090-1234-5678）');
      hasError = true;
    }

    if (hasError) {
      alert('入力内容に不備があります。赤字のメッセージをご確認ください。');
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
              onChange={(e) => {
                handleNameChange(e);
                if (nameError) setNameError('');
              }}
              onCompositionStart={handleCompositionStart}
              onCompositionUpdate={handleCompositionUpdate}
              onCompositionEnd={handleCompositionEnd}
              onBlur={() => {
                if (!name.trim()) setNameError('お名前を入力してください');
              }}
              placeholder="例：山田 太郎"
              className={`w-full border-2 rounded-xl p-4 focus:outline-none focus:ring-2 transition-all text-lg ${
                nameError 
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-200 bg-red-50' 
                  : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
              }`}
            />
            {nameError ? (
              <p className="text-red-500 text-sm mt-2 font-bold flex items-center mb-6">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                {nameError}
              </p>
            ) : (
              <div className="mb-6"></div>
            )}

            <label className="block text-sm font-bold text-gray-800 mb-2">
              フリガナ（カタカナ） <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded ml-2">必須</span>
            </label>
            <input 
              type="text" 
              required
              value={kana}
              onChange={(e) => {
                setKana(e.target.value);
                if (kanaError) setKanaError('');
              }}
              onBlur={() => {
                if (!kana.trim()) {
                  setKanaError('フリガナを入力してください');
                } else if (!/^[ァ-ヶー\s]+$/.test(kana)) {
                  setKanaError('フリガナは全角カタカナで入力してください');
                }
              }}
              placeholder="例：ヤマダ タロウ"
              className={`w-full border-2 rounded-xl p-4 focus:outline-none focus:ring-2 transition-all text-lg ${
                kanaError 
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-200 bg-red-50' 
                  : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
              }`}
            />
            {kanaError && (
              <p className="text-red-500 text-sm mt-2 font-bold flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                {kanaError}
              </p>
            )}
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
                // 全角数字も許可し、半角に変換してからセットする
                const value = normalizePhoneNumber(e.target.value);
                setPhone(value);
                if (phoneError) setPhoneError('');
              }}
              onBlur={() => {
                if (phone && !isValidPhoneNumber(phone)) {
                  setPhoneError('正しい電話番号を入力してください（例: 090-1234-5678）');
                } else {
                  setPhoneError('');
                }
              }}
              placeholder="例：090-1234-5678"
              className={`w-full border-2 rounded-xl p-4 focus:outline-none focus:ring-2 transition-all text-lg ${
                phoneError 
                  ? 'border-red-500 focus:border-red-500 focus:ring-red-200 bg-red-50' 
                  : 'border-gray-200 focus:border-blue-500 focus:ring-blue-200'
              }`}
            />
            {phoneError ? (
              <p className="text-red-500 text-sm mt-2 font-bold flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                {phoneError}
              </p>
            ) : (
              <p className="text-xs text-gray-500 mt-2">※ハイフンあり・なし どちらでも可</p>
            )}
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

