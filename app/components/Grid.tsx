// app/components/Grid.tsx
// 클라이언트 사이드 그리드 컴포넌트 with Refresh 기능

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { PostRow } from '@/lib/notion';

interface GridProps {
  initial: PostRow[];
}

export default function Grid({ initial }: GridProps) {
  const [rows, setRows] = useState<PostRow[]>(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRefresh = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const res = await fetch('/api/refresh', {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache',
        },
      });
      
      const data = await res.json();
      
      if (data.ok) {
        setRows(data.rows);
        console.log('[Client] Data refreshed successfully');
      } else {
        setError(data.error || 'Refresh failed');
        console.error('[Client] Refresh failed:', data.error);
      }
    } catch (error) {
      const errorMessage = '네트워크 오류가 발생했습니다. 다시 시도해 주세요.';
      setError(errorMessage);
      console.error('[Client] Refresh error:', error);
    } finally {
      setLoading(false);
    }
  };

  // 에러 상태 UI
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
        <p className="text-red-500 mb-4">⚠️ {error}</p>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {loading ? '재시도 중...' : '다시 시도'}
        </button>
      </div>
    );
  }

  // 빈 상태 UI
  if (rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] text-gray-500 text-center">
        <div className="text-6xl mb-4">📷</div>
        <p className="text-lg mb-2">표시할 이미지가 없습니다</p>
        <p className="text-sm mb-6 text-gray-400">
          Notion 데이터베이스에 이미지와 날짜를 추가해 주세요
        </p>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          {loading ? (
            <span className="flex items-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              새로고침 중...
            </span>
          ) : '새로고침'}
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-semibold text-gray-800">
          총 {rows.length}개의 게시물
        </h2>
        <button
          onClick={handleRefresh}
          disabled={loading}
          className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          aria-label="데이터 새로고침"
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              새로고침 중...
            </>
          ) : (
            <>
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              새로고침
            </>
          )}
        </button>
      </div>
      
      {/* 반응형 그리드: 모바일 1열, 태블릿 2열, 데스크톱 3열 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {rows.map((row) => (
          <div
            key={row.id}
            className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
          >
            {row.imageUrl ? (
              <Image
                src={row.imageUrl}
                alt={row.title || '이미지'}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                loading="lazy"
                onError={(e) => {
                  console.error('[Image] Load failed:', row.imageUrl);
                  // 이미지 로드 실패 시 대체 UI로 전환
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const parent = target.parentElement;
                  if (parent) {
                    parent.innerHTML = `
                      <div class="flex flex-col items-center justify-center w-full h-full text-gray-400 bg-gray-200">
                        <svg class="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                        </svg>
                        <span class="text-sm">이미지를 불러올 수 없음</span>
                      </div>
                    `;
                  }
                }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center w-full h-full text-gray-400 bg-gray-200">
                <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-sm">이미지 없음</span>
              </div>
            )}
            
            {/* 제목과 날짜 오버레이 */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200">
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <h3 className="text-white font-medium text-sm mb-1 line-clamp-2">
                  {row.title}
                </h3>
                {row.date && (
                  <p className="text-white/80 text-xs">
                    {new Date(row.date).toLocaleDateString('ko-KR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                )}
              </div>
            </div>

            {/* 날짜 배지 (항상 표시) */}
            {row.date && (
              <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs backdrop-blur-sm">
                {new Date(row.date).toLocaleDateString('ko-KR', {
                  month: 'short',
                  day: 'numeric',
                })}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}