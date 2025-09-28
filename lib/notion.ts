// lib/notion.ts
// Notion SDK를 사용한 데이터 조회 및 정규화 유틸리티

import { Client } from '@notionhq/client';
import { QueryDatabaseResponse } from '@notionhq/client/build/src/api-endpoints';

const notion = new Client({
  auth: process.env.NOTION_TOKEN,
});

export interface PostRow {
  id: string; // 고유 키를 위해 추가
  title: string;
  imageUrl: string | null;
  date: string | null;
}

export async function fetchPosts(
  dbId?: string,
  imageProp?: string,
  dateProp?: string
): Promise<PostRow[]> {
  const databaseId = dbId || process.env.NOTION_DB_ID;
  const imagePropertyName = imageProp || process.env.IMAGE_PROP || 'Image';
  const datePropertyName = dateProp || process.env.DATE_PROP || 'Scheduled Date';

  // 디버깅: 환경변수 출력
  console.log('[DEBUG] NOTION_TOKEN:', process.env.NOTION_TOKEN ? 'SET' : 'NOT SET');
  console.log('[DEBUG] NOTION_DB_ID:', process.env.NOTION_DB_ID ? 'SET' : 'NOT SET');
  console.log('[DEBUG] Token length:', process.env.NOTION_TOKEN?.length || 0);
  console.log('[DEBUG] DB ID length:', process.env.NOTION_DB_ID?.length || 0);

  // 데모 모드: 더미 값인 경우에만 목업 데이터 반환
  if (!process.env.NOTION_TOKEN || 
      process.env.NOTION_TOKEN === 'secret_your_actual_notion_token_here' ||
      process.env.NOTION_TOKEN.length < 20) {
    console.log('[DEMO MODE] Using mock data - no real Notion token provided');
    return getMockPosts();
  }

  if (!databaseId || 
      databaseId === 'your_actual_database_id_here' ||
      databaseId.length < 20) {
    console.log('[DEMO MODE] Using mock data - no real database ID provided');
    return getMockPosts();
  }

  // 입력 검증 - Database ID 형식 체크
  if (dbId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(dbId.replace(/-/g, ''))) {
    throw new Error('Invalid database ID format');
  }

  try {
    console.log(`[INFO] Fetching posts from database: ${databaseId}`);
    
    // Notion SDK v2의 올바른 API 사용법
    const response: QueryDatabaseResponse = await notion.databases.query({
      database_id: databaseId,
      sorts: [
        {
          timestamp: 'last_edited_time',
          direction: 'descending',
        },
      ],
    });

    console.log(`[INFO] Retrieved ${response.results.length} pages from Notion`);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows: PostRow[] = response.results
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .filter((page: any): page is any => 'properties' in page)
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .map((page: any) => {
        // Title 추출 - 안전한 타입 체크
        let title = 'Untitled';
        const titleProp = page.properties.Post || page.properties.Name || page.properties.Title;
        if (titleProp?.title?.[0]?.plain_text) {
          title = titleProp.title[0].plain_text;
        } else if (titleProp?.title?.[0]?.text?.content) {
          title = titleProp.title[0].text.content;
        }

        // Image URL 추출 - 타입 안전 처리
        let imageUrl: string | null = null;
        const imageProp = page.properties[imagePropertyName];
        
        // 디버깅: 이미지 속성 정보 출력
        console.log(`[DEBUG] Image property "${imagePropertyName}":`, imageProp);
        
        if (imageProp && 'files' in imageProp && imageProp.files?.[0]) {
          const file = imageProp.files[0];
          console.log(`[DEBUG] Image file:`, file);
          
          if ('file' in file && file.file?.url) {
            imageUrl = file.file.url;
            console.log(`[DEBUG] Found file URL:`, imageUrl);
          } else if ('external' in file && file.external?.url) {
            imageUrl = file.external.url;
            console.log(`[DEBUG] Found external URL:`, imageUrl);
          }
        } else {
          console.log(`[DEBUG] No image found in property "${imagePropertyName}"`);
        }

        // Date 추출 - 타입 안전 처리
        let date: string | null = null;
        const dateProp = page.properties[datePropertyName];
        if (dateProp && 'date' in dateProp && dateProp.date?.start) {
          date = dateProp.date.start;
        }

        return { 
          id: page.id,
          title, 
          imageUrl, 
          date 
        };
      });

    console.log(`[INFO] Successfully processed ${rows.length} posts`);
    return rows;
  } catch (error) {
    console.error('[ERROR] Failed to fetch from Notion:', error);
    
    if (error instanceof Error) {
      // Notion API 에러 분류
      if (error.message.includes('Could not find database')) {
        throw new Error('Database not found. Please check your NOTION_DB_ID.');
      }
      if (error.message.includes('Unauthorized')) {
        throw new Error('Invalid Notion token. Please check your NOTION_TOKEN.');
      }
    }
    
    throw error;
  }
}

// 데모용 목업 데이터 함수
function getMockPosts(): PostRow[] {
  return [
    {
      id: 'demo-1',
      title: '인스타그램 스타일 위젯 데모',
      imageUrl: 'https://picsum.photos/400/400?random=1',
      date: '2024-01-15'
    },
    {
      id: 'demo-2', 
      title: 'Notion과 Next.js 연동 성공!',
      imageUrl: 'https://picsum.photos/400/400?random=2',
      date: '2024-01-14'
    },
    {
      id: 'demo-3',
      title: '반응형 그리드 레이아웃',
      imageUrl: 'https://picsum.photos/400/400?random=3',
      date: '2024-01-13'
    },
    {
      id: 'demo-4',
      title: '이미지 최적화 적용',
      imageUrl: 'https://picsum.photos/400/400?random=4',
      date: '2024-01-12'
    },
    {
      id: 'demo-5',
      title: '접근성과 UX 개선',
      imageUrl: 'https://picsum.photos/400/400?random=5',
      date: '2024-01-11'
    },
    {
      id: 'demo-6',
      title: '타입 안전성 확보',
      imageUrl: 'https://picsum.photos/400/400?random=6',
      date: '2024-01-10'
    }
  ];
}