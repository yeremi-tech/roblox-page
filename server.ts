import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const USERNAME_REGEX = /^[a-zA-Z0-9_]{1,24}$/;
const USER_ID_REGEX = /^\d{1,15}$/;
const ALLOWED_IMAGE_HOSTS = new Set(['tr.rbxcdn.com', 't0.rbxcdn.com', 't1.rbxcdn.com', 't2.rbxcdn.com', 't3.rbxcdn.com', 't4.rbxcdn.com', 't5.rbxcdn.com', 't6.rbxcdn.com', 't7.rbxcdn.com']);

interface RobloxUserSummary {
  id: number;
  name: string;
  displayName: string;
  hasVerifiedBadge: boolean;
}

interface RobloxUserDetails extends RobloxUserSummary {
  description: string;
  created: string;
  isBanned: boolean;
}

interface RobloxGameRaw {
  id: number;
  name: string;
  description?: string | null;
  placeVisits?: number;
  rootPlace?: { id: number };
}

function sanitizeImageUrl(url: unknown): string | null {
  if (typeof url !== 'string' || !url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:') return null;
    if (ALLOWED_IMAGE_HOSTS.has(parsed.hostname) || parsed.hostname.endsWith('.rbxcdn.com')) {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

async function fetchRobloxJson<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: T | null }> {
  const response = await fetch(url, {
    ...init,
    signal: AbortSignal.timeout(8000),
    headers: {
      Accept: 'application/json',
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    return { ok: false, status: response.status, data: null };
  }

  const data = (await response.json()) as T;
  return { ok: true, status: response.status, data };
}

async function getAvatarHeadshots(userIds: number[], size: '150x150' | '420x420' = '150x150'): Promise<Record<number, string>> {
  const uniqueIds = Array.from(new Set(userIds.filter((id) => Number.isInteger(id) && id > 0))).slice(0, 25);
  if (uniqueIds.length === 0) return {};

  const params = new URLSearchParams({
    userIds: uniqueIds.join(','),
    size,
    format: 'Png',
    isCircular: 'false',
  });

  const res = await fetchRobloxJson<{ data?: Array<{ targetId: number; state: string; imageUrl?: string }> }>(
    `https://thumbnails.roblox.com/v1/users/avatar-headshot?${params.toString()}`,
  );

  const map: Record<number, string> = {};
  for (const item of res.data?.data ?? []) {
    const safeUrl = sanitizeImageUrl(item.imageUrl);
    if (safeUrl) {
      map[item.targetId] = safeUrl;
    }
  }
  return map;
}

async function getGameThumbnails(universeIds: number[]): Promise<Record<number, string>> {
  const uniqueIds = Array.from(new Set(universeIds.filter((id) => Number.isInteger(id) && id > 0))).slice(0, 15);
  if (uniqueIds.length === 0) return {};

  const params = new URLSearchParams({
    universeIds: uniqueIds.join(','),
    size: '768x432',
    format: 'Png',
    isCircular: 'false',
  });

  const res = await fetchRobloxJson<{
    data?: Array<{ universeId: number; thumbnails?: Array<{ state: string; imageUrl?: string }> }>;
  }>(`https://thumbnails.roblox.com/v1/games/multiget/thumbnails?${params.toString()}`);

  const map: Record<number, string> = {};
  for (const item of res.data?.data ?? []) {
    const thumb = item.thumbnails?.find((t) => t.state === 'Completed') ?? item.thumbnails?.[0];
    const safeUrl = sanitizeImageUrl(thumb?.imageUrl);
    if (safeUrl) {
      map[item.universeId] = safeUrl;
    }
  }
  return map;
}

async function getGameVotes(universeIds: number[]): Promise<Record<number, number>> {
  const uniqueIds = Array.from(new Set(universeIds.filter((id) => Number.isInteger(id) && id > 0))).slice(0, 15);
  if (uniqueIds.length === 0) return {};

  const params = new URLSearchParams({ universeIds: uniqueIds.join(',') });
  const res = await fetchRobloxJson<{ data?: Array<{ id: number; upVotes: number; downVotes: number }> }>(
    `https://games.roblox.com/v1/games/votes?${params.toString()}`,
  );

  const map: Record<number, number> = {};
  for (const item of res.data?.data ?? []) {
    const total = item.upVotes + item.downVotes;
    map[item.id] = total > 0 ? Math.round((item.upVotes / total) * 100) : 0;
  }
  return map;
}

interface CatalogItemDetail {
  id: number;
  name: string;
  price: number | null;
  isOffSale: boolean;
  taxonomyName: string | null;
}

const catalogCache = new Map<number, CatalogItemDetail>();
const profileCache = new Map<number, { expiresAt: number; payload: unknown }>();
let cachedCatalogCsrf: string | null = null;

async function getCatalogItemDetails(assetIds: number[]): Promise<Record<number, CatalogItemDetail>> {
  const uniqueIds = Array.from(new Set(assetIds.filter((id) => Number.isInteger(id) && id > 0))).slice(0, 30);
  const result: Record<number, CatalogItemDetail> = {};
  const missing: number[] = [];

  for (const id of uniqueIds) {
    const hit = catalogCache.get(id);
    if (hit) {
      result[id] = hit;
    } else {
      missing.push(id);
    }
  }

  if (missing.length === 0) return result;

  const body = JSON.stringify({
    items: missing.map((id) => ({ itemType: 'Asset', id })),
  });

  const postCatalog = (csrf: string | null) =>
    fetch('https://catalog.roblox.com/v1/catalog/items/details', {
      method: 'POST',
      signal: AbortSignal.timeout(8000),
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(csrf ? { 'x-csrf-token': csrf } : {}),
      },
      body,
    });

  try {
    let res = await postCatalog(cachedCatalogCsrf);
    if (res.status === 403) {
      const freshCsrf = res.headers.get('x-csrf-token');
      if (freshCsrf) {
        cachedCatalogCsrf = freshCsrf;
        res = await postCatalog(freshCsrf);
      }
    }

    if (!res.ok) return result;

    const json = (await res.json()) as {
      data?: Array<{
        id: number;
        name?: string;
        price?: number | null;
        lowestPrice?: number | null;
        isOffSale?: boolean;
        taxonomy?: Array<{ taxonomyName?: string }>;
      }>;
    };

    for (const item of json.data ?? []) {
      const numericPrice =
        typeof item.price === 'number'
          ? item.price
          : typeof item.lowestPrice === 'number'
            ? item.lowestPrice
            : null;
      const detail: CatalogItemDetail = {
        id: item.id,
        name: item.name ?? `Artículo ${item.id}`,
        price: numericPrice,
        isOffSale: Boolean(item.isOffSale),
        taxonomyName: item.taxonomy?.[0]?.taxonomyName ?? null,
      };
      if (catalogCache.size > 500) {
        catalogCache.clear();
      }
      catalogCache.set(item.id, detail);
      result[item.id] = detail;
    }
  } catch {
    // Graceful fallback when catalog batch is unreachable
  }

  return result;
}

async function getAssetThumbnails(assetIds: number[]): Promise<Record<number, string>> {
  const uniqueIds = Array.from(new Set(assetIds.filter((id) => Number.isInteger(id) && id > 0))).slice(0, 30);
  if (uniqueIds.length === 0) return {};

  const params = new URLSearchParams({
    assetIds: uniqueIds.join(','),
    size: '150x150',
    format: 'Png',
    isCircular: 'false',
  });

  const res = await fetchRobloxJson<{ data?: Array<{ targetId: number; state: string; imageUrl?: string }> }>(
    `https://thumbnails.roblox.com/v1/assets?${params.toString()}`,
  );

  const map: Record<number, string> = {};
  for (const item of res.data?.data ?? []) {
    const safeUrl = sanitizeImageUrl(item.imageUrl);
    if (safeUrl) {
      map[item.targetId] = safeUrl;
    }
  }
  return map;
}

function inferTypeFromThumbnailUrl(url: string | null | undefined): string {
  if (!url) return 'Asset';
  // Roblox CDN URLs look like .../150/150/DynamicHead/Png/noFilter
  const match = url.match(/\/\d+\/\d+\/([A-Za-z0-9]+)\/Png/);
  return match?.[1] ?? 'Asset';
}

const KNOWN_ANIMATION_PACKS: Record<number, string> = {
  // adidas Community Animation Pack
  93993406355955: 'adidas Community Animation Pack',
  106537993816942: 'adidas Community Animation Pack',
  106810508343012: 'adidas Community Animation Pack',
  115715495289805: 'adidas Community Animation Pack',
  123695349157584: 'adidas Community Animation Pack',
  124765145869332: 'adidas Community Animation Pack',
  126354114956642: 'adidas Community Animation Pack',
  // Common Roblox default / bundle animations
  14618207727: 'Default Mood',
  2510242378: 'Rthro Animation Pack',
};

const WEARABLE_PRIORITY: Record<string, number> = {
  DynamicHead: 1,
  Head: 2,
  Face: 3,
  HairAccessory: 4,
  Hat: 5,
  Shirt: 6,
  ShirtAccessory: 6,
  TshirtAccessory: 7,
  TShirt: 7,
  Pants: 8,
  PantsAccessory: 8,
  BackAccessory: 9,
  FrontAccessory: 10,
  NeckAccessory: 11,
  ShoulderAccessory: 12,
  WaistAccessory: 13,
  FaceAccessory: 14,
};

async function getGroupIcons(groupIds: number[]): Promise<Record<number, string>> {
  const uniqueIds = Array.from(new Set(groupIds.filter((id) => Number.isInteger(id) && id > 0))).slice(0, 12);
  if (uniqueIds.length === 0) return {};

  const params = new URLSearchParams({
    groupIds: uniqueIds.join(','),
    size: '150x150',
    format: 'Png',
    isCircular: 'false',
  });

  const res = await fetchRobloxJson<{ data?: Array<{ targetId: number; state: string; imageUrl?: string }> }>(
    `https://thumbnails.roblox.com/v1/groups/icons?${params.toString()}`,
  );

  const map: Record<number, string> = {};
  for (const item of res.data?.data ?? []) {
    const safeUrl = sanitizeImageUrl(item.imageUrl);
    if (safeUrl) {
      map[item.targetId] = safeUrl;
    }
  }
  return map;
}

async function getFullBodyAvatar(userId: number): Promise<string | null> {
  const params = new URLSearchParams({
    userIds: String(userId),
    size: '720x720',
    format: 'Png',
    isCircular: 'false',
  });
  const url = `https://thumbnails.roblox.com/v1/users/avatar?${params.toString()}`;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    const res = await fetchRobloxJson<{
      data?: Array<{ targetId: number; state: string; imageUrl?: string }>;
    }>(url);
    const entry = res.data?.data?.[0];
    if (entry?.state === 'Completed') {
      const safe = sanitizeImageUrl(entry.imageUrl);
      if (safe) return safe;
    }
    if (attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, 650));
    }
  }
  return null;
}

function rbxHashToCdnUrl(hash: unknown): string | null {
  if (typeof hash !== 'string' || !/^(?:30DAY-)?[a-fA-F0-9]{16,64}$/.test(hash)) return null;
  let i = 31;
  for (let idx = 0; idx < hash.length; idx += 1) {
    i ^= hash.charCodeAt(idx);
  }
  return `https://t${i % 8}.rbxcdn.com/${hash}`;
}

interface Avatar3DMetadata {
  available: boolean;
  reason?: 'auth_required' | 'unavailable';
  objUrl?: string;
  mtlUrl?: string;
  textures?: string[];
  camera?: { position?: [number, number, number]; direction?: [number, number, number]; fov?: number };
  aabb?: { min?: [number, number, number]; max?: [number, number, number] };
}

async function getAvatar3DData(userId: number): Promise<Avatar3DMetadata> {
  const cookie = process.env.ROBLOX_COOKIE?.trim();
  const headers: Record<string, string> = {};
  if (cookie) {
    headers.Cookie = `.ROBLOSECURITY=${cookie}`;
  }

  let res: { ok: boolean; status: number; data: { targetId?: number; state?: string; imageUrl?: string } | null } = {
    ok: false,
    status: 0,
    data: null,
  };

  for (let attempt = 0; attempt < 3; attempt += 1) {
    res = await fetchRobloxJson<{
      targetId?: number;
      state?: string;
      imageUrl?: string;
    }>(`https://thumbnails.roblox.com/v1/users/avatar-3d?userId=${userId}`, { headers });

    if (!res.ok || res.data?.state === 'Completed') break;
    if (res.data?.state === 'Pending' && attempt < 2) {
      await new Promise((resolve) => setTimeout(resolve, attempt === 0 ? 750 : 1100));
    } else {
      break;
    }
  }

  if (!res.ok) {
    return {
      available: false,
      reason: res.status === 401 || res.status === 403 ? 'auth_required' : 'unavailable',
    };
  }

  const safeMetaUrl = sanitizeImageUrl(res.data?.imageUrl);
  if (res.data?.state !== 'Completed' || !safeMetaUrl) {
    return { available: false, reason: 'unavailable' };
  }

  const metaRes = await fetchRobloxJson<{
    obj?: string;
    mtl?: string;
    textures?: string[];
    camera?: { position?: [number, number, number]; direction?: [number, number, number]; fov?: number };
    aabb?: { min?: [number, number, number]; max?: [number, number, number] };
  }>(safeMetaUrl);

  const objUrl = rbxHashToCdnUrl(metaRes.data?.obj);
  const mtlUrl = rbxHashToCdnUrl(metaRes.data?.mtl);
  if (!metaRes.ok || !objUrl || !mtlUrl) {
    return { available: false, reason: 'unavailable' };
  }

  const textures = (metaRes.data?.textures ?? [])
    .map((h) => rbxHashToCdnUrl(h))
    .filter((u): u is string => Boolean(u));

  return {
    available: true,
    objUrl,
    mtlUrl,
    textures,
    camera: metaRes.data?.camera,
    aabb: metaRes.data?.aabb,
  };
}

async function resolveUserId(rawQuery: string): Promise<number | null> {
  if (USER_ID_REGEX.test(rawQuery)) {
    const num = Number(rawQuery);
    return Number.isSafeInteger(num) && num > 0 ? num : null;
  }
  if (USERNAME_REGEX.test(rawQuery)) {
    const exactRes = await fetchRobloxJson<{ data?: RobloxUserSummary[] }>(
      'https://users.roblox.com/v1/usernames/users',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ usernames: [rawQuery], excludeBannedUsers: false }),
      },
    );
    const matched = exactRes.data?.data?.[0];
    return matched?.id ?? null;
  }
  return null;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  // Verify whether ROBLOX_COOKIE in Secrets is loaded and accepted by Roblox (never exposes the cookie)
  app.get('/api/roblox/cookie-status', async (_req: Request, res: Response) => {
    const cookie = process.env.ROBLOX_COOKIE?.trim();
    if (!cookie) {
      res.json({ configured: false, valid: false, status: 0 });
      return;
    }

    try {
      const authRes = await fetch('https://users.roblox.com/v1/users/authenticated', {
        signal: AbortSignal.timeout(8000),
        headers: {
          Accept: 'application/json',
          Cookie: `.ROBLOSECURITY=${cookie}`,
        },
      });
      const test3dRes = await fetch('https://thumbnails.roblox.com/v1/users/avatar-3d?userId=9456756839', {
        signal: AbortSignal.timeout(8000),
        headers: {
          Accept: 'application/json',
          Cookie: `.ROBLOSECURITY=${cookie}`,
        },
      });
      const test3dJson = test3dRes.ok
        ? ((await test3dRes.json()) as { state?: string; imageUrl?: string })
        : null;
      let metaInfo: unknown = null;
      if (test3dJson?.imageUrl && sanitizeImageUrl(test3dJson.imageUrl)) {
        const mRes = await fetch(test3dJson.imageUrl, { signal: AbortSignal.timeout(8000) });
        if (mRes.ok) {
          const m = (await mRes.json()) as { obj?: string; mtl?: string; textures?: string[] };
          metaInfo = {
            obj: m.obj,
            mtl: m.mtl,
            texturesCount: m.textures?.length ?? 0,
          };
        }
      }
      res.json({
        configured: true,
        valid: authRes.ok,
        status: authRes.status,
        avatar3dHttp: test3dRes.status,
        avatar3dState: test3dJson?.state ?? null,
        hasImageUrl: Boolean(test3dJson?.imageUrl),
        metaInfo,
      });
    } catch {
      res.status(502).json({ configured: true, valid: false, status: 502 });
    }
  });

  // Secure same-origin proxy for validated Roblox CDN images (.png) & 3D assets (.obj / .mtl)
  app.get('/api/roblox/image-proxy', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const safeUrl = sanitizeImageUrl(rawUrl);
    if (!safeUrl) {
      res.status(400).json({ error: 'URL de imagen inválida.' });
      return;
    }

    try {
      const upstream = await fetch(safeUrl, { signal: AbortSignal.timeout(8000) });
      if (!upstream.ok) {
        res.status(502).json({ error: 'No se pudo obtener la textura.' });
        return;
      }
      const contentType = upstream.headers.get('content-type') ?? '';
      if (!contentType.startsWith('image/')) {
        res.status(400).json({ error: 'Tipo de contenido no permitido.' });
        return;
      }
      const buffer = Buffer.from(await upstream.arrayBuffer());
      if (buffer.byteLength > 4 * 1024 * 1024) {
        res.status(413).json({ error: 'Imagen demasiado grande.' });
        return;
      }
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(buffer);
    } catch {
      res.status(502).json({ error: 'Error al cargar textura de Roblox.' });
    }
  });

  app.get('/api/roblox/asset-proxy', async (req: Request, res: Response) => {
    const rawUrl = typeof req.query.url === 'string' ? req.query.url.trim() : '';
    const safeUrl = sanitizeImageUrl(rawUrl);
    if (!safeUrl) {
      res.status(400).json({ error: 'URL de recurso inválida.' });
      return;
    }

    try {
      const upstream = await fetch(safeUrl, { signal: AbortSignal.timeout(8000) });
      if (!upstream.ok) {
        res.status(502).json({ error: 'No se pudo obtener el recurso 3D.' });
        return;
      }
      const contentType = upstream.headers.get('content-type') ?? 'text/plain; charset=utf-8';
      const allowedType =
        contentType.startsWith('image/') ||
        contentType.startsWith('text/') ||
        contentType.startsWith('application/octet-stream') ||
        contentType.startsWith('application/json');
      if (!allowedType) {
        res.status(400).json({ error: 'Tipo de recurso no permitido.' });
        return;
      }
      const buffer = Buffer.from(await upstream.arrayBuffer());
      if (buffer.byteLength > 16 * 1024 * 1024) {
        res.status(413).json({ error: 'Recurso demasiado grande.' });
        return;
      }
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      res.send(buffer);
    } catch {
      res.status(502).json({ error: 'Error al cargar recurso 3D de Roblox.' });
    }
  });

  // Search public Roblox users by keyword
  app.get('/api/roblox/search-users', async (req: Request, res: Response) => {
    const rawKeyword = typeof req.query.keyword === 'string' ? req.query.keyword.trim() : '';
    if (!USERNAME_REGEX.test(rawKeyword)) {
      res.status(400).json({
        error: 'Ingresa un nombre de usuario válido (solo letras, números y guion bajo, máximo 24 caracteres).',
      });
      return;
    }

    try {
      const searchParams = new URLSearchParams({ keyword: rawKeyword, limit: '12' });
      const searchRes = await fetchRobloxJson<{ data?: RobloxUserSummary[] }>(
        `https://users.roblox.com/v1/users/search?${searchParams.toString()}`,
      );

      let users = searchRes.data?.data ?? [];

      if (users.length === 0) {
        const exactRes = await fetchRobloxJson<{ data?: RobloxUserSummary[] }>(
          'https://users.roblox.com/v1/usernames/users',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usernames: [rawKeyword], excludeBannedUsers: false }),
          },
        );
        users = exactRes.data?.data ?? [];
      }

      const avatars = await getAvatarHeadshots(users.map((u) => u.id));
      res.json({
        users: users.map((u) => ({
          id: u.id,
          name: u.name,
          displayName: u.displayName,
          hasVerifiedBadge: Boolean(u.hasVerifiedBadge),
          avatarUrl: avatars[u.id] ?? null,
        })),
      });
    } catch {
      res.status(502).json({ error: 'No se pudo consultar la API pública de usuarios de Roblox.' });
    }
  });

  // Full Roblox user profile view (supports numeric userId or username)
  app.get('/api/roblox/profile/:query', async (req: Request, res: Response) => {
    const rawQuery = typeof req.params.query === 'string' ? req.params.query.trim() : '';
    if (!USER_ID_REGEX.test(rawQuery) && !USERNAME_REGEX.test(rawQuery)) {
      res.status(400).json({ error: 'Usuario o ID de Roblox inválido.' });
      return;
    }

    try {
      const targetUserId = await resolveUserId(rawQuery);
      if (!targetUserId) {
        res.status(404).json({ error: 'Usuario de Roblox no encontrado.' });
        return;
      }

      const cached = profileCache.get(targetUserId);
      if (cached && cached.expiresAt > Date.now()) {
        res.json(cached.payload);
        return;
      }

      const [
        profileRes,
        friendsCountRes,
        followersCountRes,
        followingsCountRes,
        friendsListRes,
        avatarConfigRes,
        currentlyWearingRes,
        groupsRes,
        avatarMap,
        avatarLargeMap,
        fullBodyAvatarUrl,
        avatar3d,
      ] = await Promise.all([
        fetchRobloxJson<RobloxUserDetails>(`https://users.roblox.com/v1/users/${targetUserId}`),
        fetchRobloxJson<{ count?: number }>(`https://friends.roblox.com/v1/users/${targetUserId}/friends/count`),
        fetchRobloxJson<{ count?: number }>(`https://friends.roblox.com/v1/users/${targetUserId}/followers/count`),
        fetchRobloxJson<{ count?: number }>(`https://friends.roblox.com/v1/users/${targetUserId}/followings/count`),
        fetchRobloxJson<{ data?: Array<{ id: number; name: string; displayName: string; hasVerifiedBadge?: boolean }> }>(
          `https://friends.roblox.com/v1/users/${targetUserId}/friends?limit=12`,
        ),
        fetchRobloxJson<{
          scales?: { height: number; width: number; head: number; depth: number; proportion: number; bodyType: number };
          playerAvatarType?: string;
          bodyColors?: {
            headColorId: number;
            torsoColorId: number;
            rightArmColorId: number;
            leftArmColorId: number;
            rightLegColorId: number;
            leftLegColorId: number;
          };
          assets?: Array<{
            id: number;
            name: string;
            assetType?: { id: number; name: string };
          }>;
        }>(`https://avatar.roblox.com/v1/users/${targetUserId}/avatar`),
        fetchRobloxJson<{ assetIds?: number[] }>(
          `https://avatar.roblox.com/v1/users/${targetUserId}/currently-wearing`,
        ),
        fetchRobloxJson<{
          data?: Array<{
            group: { id: number; name: string; memberCount: number; hasVerifiedBadge?: boolean };
            role: { id: number; name: string; rank: number };
          }>;
        }>(`https://groups.roblox.com/v2/users/${targetUserId}/groups/roles`),
        getAvatarHeadshots([targetUserId], '150x150'),
        getAvatarHeadshots([targetUserId], '420x420'),
        getFullBodyAvatar(targetUserId),
        getAvatar3DData(targetUserId),
      ]);

      if (!profileRes.ok || !profileRes.data) {
        res.status(404).json({ error: 'Usuario de Roblox no encontrado.' });
        return;
      }

      const rawGroups = (groupsRes.data?.data ?? []).slice(0, 10);
      const rawFriends = friendsListRes.ok ? (friendsListRes.data?.data ?? []).slice(0, 11) : [];

      const configAssets = avatarConfigRes.data?.assets ?? [];
      const fallbackIds = currentlyWearingRes.data?.assetIds ?? [];
      const allIdsForThumbs =
        configAssets.length > 0 ? configAssets.map((a) => a.id) : fallbackIds;

      const [wearingThumbs, catalogDetails, groupIcons, friendAvatars] = await Promise.all([
        getAssetThumbnails(allIdsForThumbs),
        getCatalogItemDetails(allIdsForThumbs),
        getGroupIcons(rawGroups.map((g) => g.group.id)),
        getAvatarHeadshots(rawFriends.map((f) => f.id)),
      ]);

      // Build unified asset list merging /avatar, /currently-wearing, and real catalog names & prices
      const resolvedAssets =
        configAssets.length > 0
          ? configAssets.map((a) => {
              const catalog = catalogDetails[a.id];
              const resolvedType =
                a.assetType?.name ??
                (catalog?.taxonomyName?.replace(/\s+/g, '') || inferTypeFromThumbnailUrl(wearingThumbs[a.id]));
              return {
                id: a.id,
                name: catalog?.name || a.name,
                type: resolvedType,
                price: catalog?.price ?? null,
                isOffSale: catalog?.isOffSale ?? false,
                thumbnail: wearingThumbs[a.id] ?? null,
              };
            })
          : fallbackIds.map((id) => {
              const catalog = catalogDetails[id];
              const inferredType = inferTypeFromThumbnailUrl(wearingThumbs[id]);
              const taxonomyType = catalog?.taxonomyName?.replace(/[\s-]+/g, '') || '';
              const resolvedType = inferredType !== 'Asset' ? inferredType : taxonomyType || inferredType;
              return {
                id,
                name:
                  catalog?.name ??
                  KNOWN_ANIMATION_PACKS[id] ??
                  resolvedType.replace(/([A-Z])/g, ' $1').trim(),
                type: resolvedType,
                price: catalog?.price ?? null,
                isOffSale: catalog?.isOffSale ?? false,
                thumbnail: wearingThumbs[id] ?? null,
              };
            });

      const animationAssets = resolvedAssets.filter((a) => a.type.endsWith('Animation'));
      const wearableAssets = resolvedAssets
        .filter((a) => !a.type.endsWith('Animation'))
        .sort((a, b) => (WEARABLE_PRIORITY[a.type] ?? 99) - (WEARABLE_PRIORITY[b.type] ?? 99));

      const wearingList = (wearableAssets.length > 0 ? wearableAssets : resolvedAssets).slice(0, 12);

      const payload = {
        user: {
          id: profileRes.data.id,
          name: profileRes.data.name,
          displayName: profileRes.data.displayName,
          description: profileRes.data.description,
          created: profileRes.data.created,
          hasVerifiedBadge: Boolean(profileRes.data.hasVerifiedBadge),
          isBanned: Boolean(profileRes.data.isBanned),
          avatarUrl: avatarLargeMap[targetUserId] ?? avatarMap[targetUserId] ?? null,
          fullBodyAvatarUrl,
          avatar3d,
          friendsCount: friendsCountRes.data?.count ?? 0,
          followersCount: followersCountRes.data?.count ?? 0,
          followingsCount: followingsCountRes.data?.count ?? 0,
        },
        avatarDetails: {
          playerAvatarType: avatarConfigRes.data?.playerAvatarType ?? 'R15',
          scales: avatarConfigRes.data?.scales ?? {
            height: 1,
            width: 1,
            head: 1,
            depth: 1,
            proportion: 0,
            bodyType: 0,
          },
          bodyColors: avatarConfigRes.data?.bodyColors ?? {
            headColorId: 226,
            torsoColorId: 23,
            rightArmColorId: 226,
            leftArmColorId: 226,
            rightLegColorId: 102,
            leftLegColorId: 102,
          },
          animations: animationAssets.map((a) => ({
            id: a.id,
            name: a.name,
            type: a.type,
          })),
          equippedItems: wearableAssets.map((a) => ({
            id: a.id,
            name: a.name,
            type: a.type,
            thumbnail: a.thumbnail,
          })),
        },
        wearing: wearingList.map((asset) => ({
          id: asset.id,
          name: asset.name,
          type: asset.type,
          price: asset.price,
          isOffSale: asset.isOffSale,
          thumbnail: asset.thumbnail,
        })),
        groups: rawGroups.map((item) => ({
          id: item.group.id,
          name: item.group.name,
          memberCount: item.group.memberCount,
          roleName: item.role.name,
          isOwner: item.role.rank === 255,
          icon: groupIcons[item.group.id] ?? null,
        })),
        friendsAccess: friendsListRes.ok ? 'public' : 'restricted',
        friends: rawFriends.map((f) => ({
          id: String(f.id),
          name: f.displayName || f.name,
          avatar: friendAvatars[f.id] ?? '/assets/roblox/user_avatar.png',
          hasPremiumBadge: Boolean(f.hasVerifiedBadge),
          status: 'offline',
        })),
      };

      if (profileCache.size > 120) {
        profileCache.clear();
      }
      profileCache.set(targetUserId, {
        expiresAt: Date.now() + 90_000,
        payload,
      });

      res.json(payload);
    } catch {
      res.status(502).json({ error: 'No se pudo cargar el perfil de Roblox.' });
    }
  });

  // Lookup full public Roblox user profile, avatar, friend count, and experiences
  app.get('/api/roblox/user/lookup', async (req: Request, res: Response) => {
    const rawQuery = typeof req.query.query === 'string' ? req.query.query.trim() : '';
    if (!rawQuery) {
      res.status(400).json({ error: 'Debes indicar un nombre de usuario o ID de Roblox.' });
      return;
    }

    try {
      let targetUserId: number | null = null;

      if (USER_ID_REGEX.test(rawQuery)) {
        targetUserId = Number(rawQuery);
      } else if (USERNAME_REGEX.test(rawQuery)) {
        const exactRes = await fetchRobloxJson<{ data?: RobloxUserSummary[] }>(
          'https://users.roblox.com/v1/usernames/users',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usernames: [rawQuery], excludeBannedUsers: false }),
          },
        );
        const matched = exactRes.data?.data?.[0];
        if (matched) {
          targetUserId = matched.id;
        }
      } else {
        res.status(400).json({
          error: 'Formato inválido. Usa un ID numérico o un nombre de usuario (letras, números y _).',
        });
        return;
      }

      if (!targetUserId || !Number.isSafeInteger(targetUserId) || targetUserId <= 0) {
        res.status(404).json({ error: 'Usuario de Roblox no encontrado.' });
        return;
      }

      const [profileRes, friendsCountRes, friendsListRes, createdGamesRes, favGamesRes, avatarMap] =
        await Promise.all([
          fetchRobloxJson<RobloxUserDetails>(`https://users.roblox.com/v1/users/${targetUserId}`),
          fetchRobloxJson<{ count?: number }>(`https://friends.roblox.com/v1/users/${targetUserId}/friends/count`),
          fetchRobloxJson<{ data?: Array<{ id: number; name: string; displayName: string; hasVerifiedBadge?: boolean }> }>(
            `https://friends.roblox.com/v1/users/${targetUserId}/friends?limit=12`,
          ),
          fetchRobloxJson<{ data?: RobloxGameRaw[] }>(
            `https://games.roblox.com/v2/users/${targetUserId}/games?accessFilter=2&limit=10`,
          ),
          fetchRobloxJson<{ data?: RobloxGameRaw[] }>(
            `https://games.roblox.com/v2/users/${targetUserId}/favorite/games?limit=10`,
          ),
          getAvatarHeadshots([targetUserId]),
        ]);

      if (!profileRes.ok || !profileRes.data) {
        res.status(404).json({ error: 'Usuario de Roblox no encontrado.' });
        return;
      }

      const rawFriends = friendsListRes.ok ? (friendsListRes.data?.data ?? []).slice(0, 11) : [];
      const friendAvatars = await getAvatarHeadshots(rawFriends.map((f) => f.id));

      // Combine user's created games and favorite games (deduplicated, up to 10)
      const combinedMap = new Map<number, RobloxGameRaw>();
      for (const g of createdGamesRes.data?.data ?? []) {
        combinedMap.set(g.id, g);
      }
      for (const g of favGamesRes.data?.data ?? []) {
        if (combinedMap.size >= 10) break;
        if (!combinedMap.has(g.id)) {
          combinedMap.set(g.id, g);
        }
      }
      const combinedGames = Array.from(combinedMap.values()).slice(0, 10);
      const universeIds = combinedGames.map((g) => g.id);

      const [gameThumbnails, gameVotes] = await Promise.all([
        getGameThumbnails(universeIds),
        getGameVotes(universeIds),
      ]);

      res.json({
        user: {
          id: profileRes.data.id,
          name: profileRes.data.name,
          displayName: profileRes.data.displayName,
          description: profileRes.data.description,
          created: profileRes.data.created,
          hasVerifiedBadge: Boolean(profileRes.data.hasVerifiedBadge),
          isBanned: Boolean(profileRes.data.isBanned),
          avatarUrl: avatarMap[targetUserId] ?? null,
          friendsCount: friendsCountRes.data?.count ?? 0,
        },
        friendsAccess: friendsListRes.ok ? 'public' : 'restricted',
        friends: rawFriends.map((f) => ({
          id: String(f.id),
          name: f.displayName || f.name,
          avatar: friendAvatars[f.id] ?? '/assets/roblox/user_avatar.png',
          hasPremiumBadge: Boolean(f.hasVerifiedBadge),
          status: 'offline',
        })),
        games: combinedGames.map((g) => ({
          id: String(g.id),
          title: g.name,
          thumbnail: gameThumbnails[g.id] ?? '/assets/roblox/game_1.png',
          rating: gameVotes[g.id] ?? 0,
          creator: profileRes.data?.displayName || profileRes.data?.name || 'Roblox',
          players: g.placeVisits ? `${g.placeVisits.toLocaleString('es-ES')} visitas` : undefined,
        })),
      });
    } catch {
      res.status(502).json({ error: 'Error al conectar con los servidores de Roblox.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
