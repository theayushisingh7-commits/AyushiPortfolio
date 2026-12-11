import { useJourneyStore } from '@/state/useJourneyStore';
import { SCENES, type SceneId } from '@/config/scenes.config';

interface PreloadItem {
  url: string;
  type: 'video' | 'audio' | 'image';
  priority: 1 | 2 | 3;
}

const done = new Set<string>();
const inflight = new Set<string>();

function slowConnection(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
    .connection;
  return !!c?.saveData || c?.effectiveType === '2g' || c?.effectiveType === '3g';
}

export function isSlowConnection(): boolean {
  return typeof navigator !== 'undefined' && slowConnection();
}

/** Fetch + cache a media URL so later <video>/<audio> loads are instant. */
async function warm(item: PreloadItem): Promise<void> {
  if (done.has(item.url) || inflight.has(item.url)) return;
  inflight.add(item.url);
  try {
    const res = await fetch(item.url, { priority: item.priority === 1 ? 'high' : 'low' } as RequestInit);
    const objUrl = URL.createObjectURL(await res.blob());
    if (item.type === 'video' || item.type === 'audio') {
      if (item.type === 'video') {
        const v = document.createElement('video');
        v.preload = 'auto';
        v.muted = true;
        v.src = objUrl;
        v.load();
      } else {
        const a = new Audio();
        a.preload = 'auto';
        a.src = objUrl;
        a.load();
      }
      done.add(item.url);
    } else {
      const img = new Image();
      img.src = objUrl;
      await img.decode().catch(() => undefined);
      done.add(item.url);
    }
  } catch {
    // preload failures are non-fatal
  } finally {
    inflight.delete(item.url);
  }
}

const queue: PreloadItem[] = [];
let pumping = false;

async function pump() {
  if (pumping) return;
  pumping = true;
  // sort by priority, keep order otherwise
  queue.sort((a, b) => a.priority - b.priority);
  const batch = queue.splice(0, 3);
  await Promise.allSettled(batch.map(warm));
  pumping = false;
  if (queue.length) void pump();
}

export function enqueue(items: PreloadItem[]) {
  for (const it of items) {
    if (!done.has(it.url) && !inflight.has(it.url) && !queue.some((q) => q.url === it.url)) {
      queue.push(it);
    }
  }
  void pump();
}

/** Priority 1: everything Home needs for first paint. */
export function preloadBootAssets() {
  enqueue([
    { url: '/media/posters/home.webp', type: 'image', priority: 1 },
    { url: '/media/video/home.mp4', type: 'video', priority: 1 },
    { url: '/media/video/home.webm', type: 'video', priority: 1 },
    { url: '/media/interior/grain.webp', type: 'image', priority: 1 },
    { url: '/media/interior/glass-reflection.webp', type: 'image', priority: 1 },
    { url: '/media/audio/ambience-home.ogg', type: 'audio', priority: 1 },
    { url: '/media/audio/rail-loop.ogg', type: 'audio', priority: 1 },
    { url: '/media/audio/whistle.ogg', type: 'audio', priority: 1 },
  ]);
}

/** Priority 2: next scene media when entering dwell. */
export function preloadNextScene(index: number) {
  const next: SceneId = SCENES[(index + 1) % SCENES.length].id;
  enqueue([
    { url: `/media/posters/${next}.webp`, type: 'image', priority: 2 },
    { url: `/media/video/${next}.mp4`, type: 'video', priority: 2 },
    { url: `/media/video/${next}.webm`, type: 'video', priority: 2 },
    { url: `/media/audio/ambience-${next}.ogg`, type: 'audio', priority: 2 },
  ]);
}

/** Priority 3: all remaining posters when idle. */
export function preloadRemainingPosters() {
  for (const s of SCENES) {
    enqueue([{ url: `/media/posters/${s.id}.webp`, type: 'image', priority: 3 }]);
  }
}

/** Kick off based on current store state; call once after boot and on scene change. */
export function syncPreload() {
  const { sceneIndex, segment, phase } = useJourneyStore.getState();
  void sceneIndex;
  void phase;
  if (segment?.type === 'scene' && segment.progress > 0.15) {
    preloadNextScene(segment.index);
  }
}
