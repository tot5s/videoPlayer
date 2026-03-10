// src/types.ts

export interface VideoItem {
  id: string;
  uri: string;
  thumbnail: string;
  title: string;
  author: string;
  likes: number;
  views: number;
  duration: number;
}

const BASE_VIDEOS: VideoItem[] = [
  {
    id: '1',
    uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnail: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/BigBuckBunny.jpg',
    title: '빅 벅 버니 🐰',
    author: '@toss_official',
    likes: 12400,
    views: 98200,
    duration: 596,
  },
  {
    id: '2',
    uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnail: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ElephantsDream.jpg',
    title: '코끼리의 꿈 🐘',
    author: '@toss_picks',
    likes: 8820,
    views: 54100,
    duration: 653,
  },
  {
    id: '3',
    uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerBlazes.jpg',
    title: '불꽃 쇼 🔥',
    author: '@toss_shorts',
    likes: 31500,
    views: 204000,
    duration: 15,
  },
  {
    id: '4',
    uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4',
    thumbnail: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/SubaruOutbackOnStreetAndDirt.jpg',
    title: '오프로드 드라이브 🚗',
    author: '@toss_auto',
    likes: 7200,
    views: 31000,
    duration: 60,
  },
  {
    id: '5',
    uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnail: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/TearsOfSteel.jpg',
    title: '강철의 눈물 ⚔️',
    author: '@toss_film',
    likes: 44100,
    views: 310000,
    duration: 734,
  },
  {
    id: '6',
    uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnail: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerEscapes.jpg',
    title: '더 큰 탈출 🚀',
    author: '@toss_space',
    likes: 18900,
    views: 120000,
    duration: 15,
  },
  {
    id: '7',
    uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnail: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerFun.jpg',
    title: '더 큰 즐거움 🎉',
    author: '@toss_fun',
    likes: 9400,
    views: 67000,
    duration: 15,
  },
  {
    id: '8',
    uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4',
    thumbnail: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerJoyrides.jpg',
    title: '신나는 질주 🏎️',
    author: '@toss_drive',
    likes: 22300,
    views: 155000,
    duration: 15,
  },
  {
    id: '9',
    uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
    thumbnail: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/ForBiggerMeltdowns.jpg',
    title: '대폭발 🌋',
    author: '@toss_epic',
    likes: 5600,
    views: 28000,
    duration: 15,
  },
  {
    id: '10',
    uri: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4',
    thumbnail: 'https://storage.googleapis.com/gtv-videos-bucket/sample/images/VolkswagenGTIReview.jpg',
    title: '폭스바겐 GTI 리뷰 🚙',
    author: '@toss_review',
    likes: 13700,
    views: 89000,
    duration: 396,
  },
];

export function fetchVideos(page: number, pageSize = 10): Promise<VideoItem[]> {
  return new Promise(resolve => {
    setTimeout(() => {
      const offset = (page - 1) * pageSize;
      const items: VideoItem[] = Array.from({ length: pageSize }, (_, i) => {
        const base = BASE_VIDEOS[(offset + i) % BASE_VIDEOS.length];
        return { ...base, id: String(offset + i + 1) };
      });
      resolve(items);
    }, 600);
  });
}

export function formatDuration(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function formatCount(n: number): string {
  return n >= 1000 ? `${(n / 1000).toFixed(1)}k` : String(n);
}
