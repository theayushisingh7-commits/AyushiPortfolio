import { useJourneyStore } from '@/state/useJourneyStore';
import { SCENES, type SceneId } from '@/config/scenes.config';

interface PreloadItem {
  url: string;
  type: 'video' | 'audio' | 'image';
  priority: 1 | 2 | 3;
}

const done = new Set<string>();
const inflight = new Set<string>();
let queuedCount = 0;
let finishedCount = 0;

/** Real preload progress 0..1 (videos count as instantly handled). */
export function preloadProgress(): number {
  return queuedCount === 0 ? 0 : Math.min(1, finishedCount / queuedCount);
}

/** True when every enqueued non-video asset has settled. */
export function preloadIdle(): boolean {
  return queuedCount > 0 && finishedCount >= queuedCount && queue.length === 0 && inflight.size === 0;
}

function slowConnection(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
    .connection;
  return !!c?.saveData || c?.effectiveType === '2g' || c?.effectiveType === '3g';
}

export function isSlowConnection(): boolean {
  return typeof navigator !== 'undefined' && slowConnection();
}

/** Fetch + cache a media URL so later <audio>/<img> loads are instant.
 *  Videos are skipped on purpose: buffering whole clips into blobs doubles
 *  memory and decode pressure — <video> tags stream them fine via range requests. */
async function warm(item: PreloadItem): Promise<void> {
  if (done.has(item.url) || inflight.has(item.url)) return;
  if (item.type === 'video') {
    done.add(item.url);
    return;
  }
  inflight.add(item.url);
  try {
    const res = await fetch(item.url, { priority: item.priority === 1 ? 'high' : 'low' } as RequestInit);
    const objUrl = URL.createObjectURL(await res.blob());
    if (item.type === 'audio') {
      const a = new Audio();
      a.preload = 'auto';
      a.src = objUrl;
      a.load();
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
    finishedCount++;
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
      queuedCount++;
      if (it.type === 'video') finishedCount++; // videos stream on demand — count as handled
    }
  }
  void pump();
}

/** Priority 1: everything the station intro + Home need for first paint. */
export function preloadBootAssets() {
  enqueue([
    { url: '/media/posters/station.png', type: 'image', priority: 1 },
    { url: '/media/video/station.mp4', type: 'video', priority: 1 },
    { url: '/media/posters/home.webp', type: 'image', priority: 1 },
    { url: '/media/video/home.mp4', type: 'video', priority: 1 },
    { url: '/media/video/home.webm', type: 'video', priority: 1 },
    { url: '/media/interior/grain.webp', type: 'image', priority: 1 },
    { url: '/media/interior/glass-reflection.webp', type: 'image', priority: 1 },
    // ambience beds are synthesized live (AmbientSynth) — only SFX are files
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
