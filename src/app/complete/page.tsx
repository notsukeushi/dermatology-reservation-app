import Link from 'next/link';

export default function Complete() {
  return (
    <div className="min-h-screen bg-blue-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm text-center">
        <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
          ✓
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          予約が完了しました
        </h1>
        <p className="text-gray-600 mb-8 text-sm leading-relaxed">
          ご入力いただいた内容で予約を受け付けました。<br />
          当日は気をつけてお越しください。
        </p>

        <Link 
          href="/" 
          className="block w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-bold py-3 px-4 rounded-xl transition-colors"
        >
          トップへ戻る
        </Link>
      </div>
    </div>
  );
}
