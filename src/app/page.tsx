import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-blue-50 flex flex-col items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl shadow-md w-full max-w-sm text-center">
        <div className="w-16 h-16 bg-blue-100 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 22V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16" />
            <path d="M12 8v4" />
            <path d="M10 10h4" />
            <path d="M9 22v-5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v5" />
            <path d="M7 16h2" />
            <path d="M15 16h2" />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          〇〇皮膚科クリニック
        </h1>
        <p className="text-gray-500 text-sm mb-8">
          Web予約システム
        </p>

        <Link 
          href="/reserve" 
          className="block w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-xl transition-colors shadow-sm"
        >
          予約する
        </Link>
      </div>
    </div>
  );
}
