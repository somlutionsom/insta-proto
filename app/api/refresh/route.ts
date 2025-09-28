// app/api/refresh/route.ts
// Notion 데이터 재조회 API 엔드포인트

import { NextRequest, NextResponse } from 'next/server';
import { fetchPosts } from '@/lib/notion';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const dbId = searchParams.get('dbId') || undefined;
    const imageProp = searchParams.get('imageProp') || undefined;
    const dateProp = searchParams.get('dateProp') || undefined;

    // 보안 검증: 민감한 정보가 URL에 노출되지 않도록 체크
    if (dbId && dbId.length > 50) {
      console.warn('[SECURITY] Suspicious dbId parameter length');
    }

    const rows = await fetchPosts(dbId, imageProp, dateProp);
    
    console.log(`[API] Successfully refreshed ${rows.length} posts`);
    
    return NextResponse.json(
      {
        ok: true,
        rows,
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0',
        },
      }
    );
  } catch (error) {
    console.error('[API ERROR] Refresh failed:', error);
    
    // 클라이언트에는 일반적인 에러 메시지만 전송
    const errorMessage = error instanceof Error && error.message.includes('not configured')
      ? error.message  // 설정 관련 에러는 표시
      : 'Failed to refresh data. Please try again.';
    
    return NextResponse.json(
      {
        ok: false,
        error: errorMessage,
      },
      { 
        status: 500,
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        },
      }
    );
  }
}