"use client";

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

// 予約データの型定義
type Reservation = {
  id: string;
  date: string;
  time: string;
};

export default function Reserve() {
  const router = useRouter();
  
  // ユーザーが選択した情報を保存する「状態（State）」
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [symptoms, setSymptoms] = useState<string[]>([]);
  
  // 既存の予約データを保存する状態
  const [existingReservations, setExistingReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 画面が開かれた時にAPIから既存の予約データを取得する
  useEffect(() => {
    const fetchReservations = async () => {
      try {
        const response = await fetch('/api/reservations');
        const data = await response.json();
        setExistingReservations(data);
      } catch (error) {
        console.error('予約データの取得に失敗しました', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchReservations();
  }, []);

  // 1. 日付データの生成（今日から14日間）
  const generateDates = () => {
    const dates = [];
    const today = new Date();
    const dayNames = ['日', '月', '火', '水', '木', '金', '土'];
    
    for (let i = 0; i < 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      
      // 休診日の判定（実際のクリニックに合わせて設定可能）
      // 例：日曜(0)と木曜(4)を休診日にする
      const isClosed = d.getDay() === 0 || d.getDay() === 4;
      
      // 祝日判定（実運用では祝日APIなどと連携しますが、今回は簡易的に）
      const isHoliday = false; // ここに祝日判定ロジックを入れる

      dates.push({
        dateString: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
        displayDate: `${d.getMonth() + 1}/${d.getDate()}`,
        dayName: dayNames[d.getDay()],
        isClosed: isClosed || isHoliday,
      });
    }
    return dates;
  };
  const dates = generateDates();

  // 2. 時間データと空き状況の動的生成
  const generateTimeSlots = () => {
    const baseTimeSlots = [
      "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
      "14:00", "14:30", "15:00", "15:30", "16:00", "16:30"
    ];

    return baseTimeSlots.map(time => {
      // 選択された日付とこの時間が一致する予約が既に存在するかチェック
      const isBooked = existingReservations.some(
        res => res.date === selectedDate && res.time === time
      );

      return {
        time,
        // 予約が存在していれば false (空きなし)、存在しなければ true (空きあり)
        available: !isBooked
      };
    });
  };

  const timeSlots = generateTimeSlots();

  // 症状の選択/解除を切り替える関数
  const toggleSymptom = (symptom: string) => {
    if (symptoms.includes(symptom)) {
      setSymptoms(symptoms.filter(s => s !== symptom));
    } else {
      setSymptoms([...symptoms, symptom]);
    }
  };

  // 予約ボタンを押した時の処理
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime) return;
    
    // 確認画面へデータを渡すためにURLパラメータを作成
    const params = new URLSearchParams({
      date: selectedDate,
      time: selectedTime,
      symptoms: symptoms.join(',') // 配列をカンマ区切りの文字列に変換
    });

    // お客様情報入力画面へ遷移
    router.push(`/patient-info?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <div className="max-w-md mx-auto bg-white min-h-screen shadow-sm">
        
        {/* ヘッダー */}
        <div className="bg-blue-500 p-4 text-white flex items-center sticky top-0 z-10 shadow-sm">
          <Link href="/" className="mr-4 text-white hover:text-blue-100 flex items-center">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
            <span className="ml-1 text-sm font-medium">トップ</span>
          </Link>
          <h1 className="font-bold text-lg ml-auto mr-auto pr-10">予約日時の選択</h1>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-8">
          
          {/* STEP 1: 日付選択（横スクロール） */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-3 flex items-center">
              <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs mr-2">1</span>
              ご希望の日にち
            </label>
            <div className="flex overflow-x-auto pb-4 gap-2 snap-x -mx-5 px-5 hide-scrollbar">
              {dates.map((d) => (
                <button
                  key={d.dateString}
                  type="button"
                  disabled={d.isClosed}
                  onClick={() => {
                    setSelectedDate(d.dateString);
                    setSelectedTime(""); // 日付が変わったら時間をリセット
                  }}
                  className={`snap-center flex-shrink-0 w-16 h-20 rounded-xl flex flex-col items-center justify-center border-2 transition-all ${
                    d.isClosed
                      ? 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-60'
                      : selectedDate === d.dateString
                        ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-sm'
                        : 'border-gray-100 bg-white text-gray-600 hover:border-blue-200'
                  }`}
                >
                  <span className={`text-xs font-medium ${d.isClosed ? 'text-red-400' : 'text-gray-400'}`}>
                    {d.dayName}
                  </span>
                  <span className={`text-lg font-bold mt-0.5 ${d.isClosed ? 'text-gray-400' : ''}`}>
                    {d.displayDate.split('/')[1]}
                  </span>
                  {d.isClosed && (
                    <span className="text-[10px] text-red-500 font-bold mt-0.5">休診</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* STEP 2: 時間選択（グリッド） */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-3 flex items-center">
              <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs mr-2">2</span>
              ご希望の時間
            </label>
            {isLoading ? (
              <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-500 text-sm border border-gray-100">
                予約状況を確認中...
              </div>
            ) : selectedDate ? (
              <div className="grid grid-cols-3 gap-3">
                {timeSlots.map(({ time, available }) => (
                  <button
                    key={time}
                    type="button"
                    disabled={!available}
                    onClick={() => setSelectedTime(time)}
                    className={`py-3 rounded-xl border-2 text-sm font-bold flex flex-col items-center justify-center transition-all ${
                      !available 
                        ? 'border-gray-100 bg-gray-50 text-gray-400 cursor-not-allowed'
                        : selectedTime === time
                          ? 'border-blue-500 bg-blue-50 text-blue-600 shadow-sm'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-blue-300'
                    }`}
                  >
                    <span>{time}</span>
                    <span className={`text-xs mt-1 ${!available ? 'text-gray-400' : selectedTime === time ? 'text-blue-500' : 'text-green-500'}`}>
                      {!available ? '×' : '◎'}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="bg-gray-50 rounded-xl p-8 text-center text-gray-500 text-sm border border-gray-100">
                先に日にちを選択してください
              </div>
            )}
          </div>

          {/* STEP 3: 症状選択 */}
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-3 flex items-center">
              <span className="bg-blue-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-xs mr-2">3</span>
              気になる症状 <span className="text-gray-400 text-xs font-normal ml-2">複数選択可</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {['ニキビ・吹き出物', '肌荒れ・乾燥', '湿疹・かゆみ', 'アレルギー', 'イボ・タコ', 'その他'].map((symptom) => (
                <label 
                  key={symptom} 
                  className={`flex items-center p-3 border-2 rounded-xl cursor-pointer transition-all ${
                    symptoms.includes(symptom) ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-200'
                  }`}
                >
                  <input 
                    type="checkbox" 
                    className="hidden"
                    checked={symptoms.includes(symptom)}
                    onChange={() => toggleSymptom(symptom)}
                  />
                  <div className={`w-5 h-5 rounded border flex items-center justify-center mr-2 flex-shrink-0 ${
                    symptoms.includes(symptom) ? 'bg-blue-500 border-blue-500' : 'border-gray-300 bg-white'
                  }`}>
                    {symptoms.includes(symptom) && (
                      <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </div>
                  <span className={`text-xs font-bold ${symptoms.includes(symptom) ? 'text-blue-700' : 'text-gray-600'}`}>
                    {symptom}
                  </span>
                </label>
              ))}
            </div>
          </div>

        </form>

        {/* 送信ボタン（画面下部に固定配置） */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)] z-20">
          <div className="max-w-md mx-auto">
            <button 
              onClick={handleSubmit}
              disabled={!selectedDate || !selectedTime}
              className={`w-full font-bold py-4 px-4 rounded-xl transition-all shadow-sm text-lg flex items-center justify-center ${
                !selectedDate || !selectedTime
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-blue-500 hover:bg-blue-600 text-white'
              }`}
            >
              {!selectedDate || !selectedTime ? '日時を選択してください' : '次へ（お客様情報の入力）'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
