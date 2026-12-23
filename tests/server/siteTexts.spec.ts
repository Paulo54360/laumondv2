import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

type Row = Record<string, unknown>;
type Handler = (event: unknown) => Promise<unknown>;

const ADMIN_ID = 'admin-123';
const HISTORY_ROW: Row = { content_fr: 'Ancien', content_en: 'Old' };

const update = vi.fn();
const insert = vi.fn();

function createQuery(table: string, row: Row | null): Row {
  const query: Row = {
    maybeSingle: vi.fn().mockResolvedValue({ data: row, error: null }),
    update: (payload: Row): Row => {
      update(table, payload);
      return { eq: vi.fn().mockResolvedValue({ error: null }) };
    },
    insert: (payload: Row): Promise<Row> => {
      insert(table, payload);
      return Promise.resolve({ error: null });
    },
  };
  for (const method of ['select', 'eq', 'order', 'limit']) {
    query[method] = (): Row => query;
  }
  return query;
}

function stubSupabase(existing: Row | null): void {
  vi.stubGlobal(
    'getSupabaseAdminClient',
    (): Row => ({
      from: (table: string): Row =>
        createQuery(table, table === 'site_texts_history' ? HISTORY_ROW : existing),
    })
  );
}

async function loadHandler(route: 'put' | 'restore'): Promise<Handler> {
  const module =
    route === 'put'
      ? await import('~/server/api/admin/site-texts/[slug].put')
      : await import('~/server/api/admin/site-texts/[slug]/restore.post');
  return module.default as unknown as Handler;
}

describe.each(['put', 'restore'] as const)('site-texts : route %s', (route) => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('defineEventHandler', (handler: Handler) => handler);
    vi.stubGlobal('requireAdminUser', vi.fn().mockResolvedValue({ id: ADMIN_ID }));
    vi.stubGlobal('getRouterParam', () => 'accueil');
    vi.stubGlobal('readBody', vi.fn().mockResolvedValue({ contentFr: 'Nouveau' }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("enregistre l'administrateur en modifiant un texte existant", async () => {
    stubSupabase({ id: 1, content_fr: 'Actuel', content_en: 'Current' });
    const handler = await loadHandler(route);

    await expect(handler({})).resolves.toMatchObject({ success: true });
    expect(update).toHaveBeenCalledWith(
      'site_texts',
      expect.objectContaining({ updated_by: ADMIN_ID })
    );
  });

  it("enregistre l'administrateur en créant un texte absent", async () => {
    stubSupabase(null);
    const handler = await loadHandler(route);

    await expect(handler({})).resolves.toMatchObject({ success: true });
    expect(insert).toHaveBeenCalledWith(
      'site_texts',
      expect.objectContaining({ slug: 'accueil', updated_by: ADMIN_ID })
    );
  });
});
