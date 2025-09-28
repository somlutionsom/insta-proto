// app/page.tsx
// 메인 페이지 - 서버사이드 초기 데이터 로드

import Grid from '@/app/components/Grid';
import { fetchPosts } from '@/lib/notion';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Home() {
  let rows: Awaited<ReturnType<typeof fetchPosts>> = [];
  let error: string | null = null;

  try {
    rows = await fetchPosts();
    console.log(`[Page] Initial load: ${rows.length} posts`);
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to load data';
    console.error('[Page] Initial fetch error:', err);
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center max-w-md mx-auto px-6">
          <div className="text-6xl mb-6">⚠️</div>
          <h1 className="text-xl font-semibold text-gray-900 mb-4">
            설정 오류
          </h1>
          <p className="text-red-600 mb-4 p-4 bg-red-50 rounded-lg border border-red-200">
            {error}
          </p>
          <div className="text-left bg-gray-100 p-4 rounded-lg text-sm">
            <h2 className="font-semibold mb-2">해결 방법:</h2>
            <ol className="list-decimal list-inside space-y-1 text-gray-700">
              <li>.env.local 파일을 생성하세요</li>
              <li>NOTION_TOKEN을 설정하세요</li>
              <li>NOTION_DB_ID를 설정하세요</li>
              <li>서버를 재시작하세요</li>
            </ol>
          </div>
          <div className="mt-6">
            <a 
              href="/api/refresh" 
              className="inline-flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              다시 시도
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-white">
      <header className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold text-gray-900">
            📸 Notion Instagram Widget
          </h1>
          <p className="text-gray-600 mt-2">
            Notion 데이터베이스의 이미지를 Instagram 스타일 그리드로 표시
          </p>
        </div>
      </header>
      <Grid initial={rows} />
    </main>
  );
}