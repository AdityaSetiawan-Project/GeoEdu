import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock state containers (hoisted via vi.hoisted)
const mocks = vi.hoisted(() => {
  return {
    openRouterDoStream: vi.fn(),
    devoraPrimaryDoStream: vi.fn(),
    devoraSecondaryDoStream: vi.fn(),
    convertToModelMessages: vi.fn(async (msgs: any) => msgs),
    streamTextCalls: [] as any[],
    streamTextShouldThrow: false,
    supabaseFromHandler: vi.fn(),
  };
});

vi.mock('@openrouter/ai-sdk-provider', () => ({
  createOpenRouter: vi.fn((config: { baseURL?: string }) => {
    const isDevora = (config.baseURL || '').includes('devora');
    return (modelId: string) => {
      if (!isDevora) {
        return {
          provider: 'openrouter',
          modelId,
          doStream: mocks.openRouterDoStream,
          doGenerate: vi.fn(),
        };
      }
      if (modelId.includes('deepseek')) {
        return {
          provider: 'devora-secondary',
          modelId,
          doStream: mocks.devoraSecondaryDoStream,
          doGenerate: vi.fn(),
        };
      }
      return {
        provider: 'devora-primary',
        modelId,
        doStream: mocks.devoraPrimaryDoStream,
        doGenerate: vi.fn(),
      };
    };
  }),
}));

vi.mock('ai', () => ({
  streamText: vi.fn((config: any) => {
    mocks.streamTextCalls.push(config);
    if (mocks.streamTextShouldThrow) {
      throw new Error('streamText execution failed');
    }
    return {
      toUIMessageStreamResponse: () => new Response('mock-ui-stream', { status: 200 }),
    };
  }),
  tool: vi.fn((def: any) => def),
  convertToModelMessages: mocks.convertToModelMessages,
  stepCountIs: vi.fn((n: number) => n),
}));

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    from: (table: string) => mocks.supabaseFromHandler(table),
  })),
}));

// Helper untuk membuat chainable Supabase query builder
function createQueryBuilder(result: { data: any; error: any }) {
  const builder: any = {
    select: vi.fn(() => builder),
    or: vi.fn(() => builder),
    in: vi.fn(() => builder),
    eq: vi.fn(() => builder),
    order: vi.fn(() => builder),
    limit: vi.fn(() => builder),
    then: (resolve: any) => Promise.resolve(result).then(resolve),
  };
  return builder;
}

import { POST } from '../app/api/chat/route';

async function getCapturedStreamConfig(env: { openrouter?: string; devora?: string } = { openrouter: 'or-key', devora: 'dev-key' }) {
  if (env.openrouter) process.env.OPENROUTER_API_KEY = env.openrouter;
  else delete process.env.OPENROUTER_API_KEY;

  if (env.devora) process.env.DEVORA_API_KEY = env.devora;
  else delete process.env.DEVORA_API_KEY;

  const req = new Request('http://localhost/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages: [{ role: 'user', content: 'Halo' }] }),
  });

  const res = await POST(req);
  const config = mocks.streamTextCalls[mocks.streamTextCalls.length - 1];
  return { res, config };
}

describe('White-Box Testing GeoChat (app/api/chat/route.ts)', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.streamTextCalls = [];
    mocks.streamTextShouldThrow = false;
    mocks.convertToModelMessages.mockImplementation(async (msgs: any) => msgs);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.restoreAllMocks();
  });

  // =========================================================================
  // UNIT 1: createFallbackLanguageModel - doStream()
  // =========================================================================
  describe('Unit 1: createFallbackLanguageModel (doStream)', () => {
    it('WB-GC-03 (Jalur 3): Model utama (OpenRouter) berhasil melakukan doStream', async () => {
      mocks.openRouterDoStream.mockResolvedValueOnce({ stream: 'openrouter-ok' });
      const { config } = await getCapturedStreamConfig({ openrouter: 'or-key', devora: 'dev-key' });

      const result = await config.model.doStream({ prompt: 'test' });
      expect(result).toEqual({ stream: 'openrouter-ok' });
      expect(config.model.provider).toBe('openrouter');
      expect(mocks.openRouterDoStream).toHaveBeenCalledTimes(1);
      expect(mocks.devoraPrimaryDoStream).not.toHaveBeenCalled();
    });

    it('WB-GC-04 (Jalur 4): Model ke-1 gagal, failover ke kandidat ke-2 (Devora) berhasil', async () => {
      mocks.openRouterDoStream.mockRejectedValueOnce(new Error('429 Rate Limit'));
      mocks.devoraPrimaryDoStream.mockResolvedValueOnce({ stream: 'devora-ok' });

      const { config } = await getCapturedStreamConfig({ openrouter: 'or-key', devora: 'dev-key' });
      const result = await config.model.doStream({ prompt: 'test' });

      expect(result).toEqual({ stream: 'devora-ok' });
      expect(config.model.provider).toBe('devora-primary');
      expect(console.warn).toHaveBeenCalledTimes(1);
      expect(mocks.devoraPrimaryDoStream).toHaveBeenCalledTimes(1);
    });

    it('WB-GC-02b (Semua kandidat gagal): Melempar error terakhir jika seluruh kandidat gagal', async () => {
      mocks.openRouterDoStream.mockRejectedValueOnce(new Error('OR error'));
      mocks.devoraPrimaryDoStream.mockRejectedValueOnce(new Error('Devora 1 error'));
      mocks.devoraSecondaryDoStream.mockRejectedValueOnce(new Error('Devora 2 error'));

      const { config } = await getCapturedStreamConfig({ openrouter: 'or-key', devora: 'dev-key' });
      await expect(config.model.doStream({ prompt: 'test' })).rejects.toThrow('Devora 2 error');
      expect(console.warn).toHaveBeenCalledTimes(3);
    });
  });

  // =========================================================================
  // UNIT 2: Handler POST(req)
  // =========================================================================
  describe('Unit 2: Handler POST(req)', () => {
    it('WB-GC-05 (Jalur 1): Body request bukan JSON valid -> HTTP 500', async () => {
      const req = new Request('http://localhost/api/chat', {
        method: 'POST',
        body: 'invalid-json-body',
      });

      const res = await POST(req);
      const json = await res.json();
      expect(res.status).toBe(500);
      expect(json).toEqual({ error: 'Terjadi kesalahan pada server chat.' });
    });

    it('WB-GC-06 (Jalur 2): OPENROUTER_API_KEY & DEVORA_API_KEY terisi -> stream sukses', async () => {
      const { res, config } = await getCapturedStreamConfig({ openrouter: 'or-key', devora: 'dev-key' });
      expect(res.status).toBe(200);
      expect(config.model.provider).toBe('openrouter');
    });

    it('WB-GC-07 (Jalur 3): Hanya OPENROUTER_API_KEY terisi -> stream sukses', async () => {
      const { res, config } = await getCapturedStreamConfig({ openrouter: 'or-key' });
      expect(res.status).toBe(200);
      expect(config.model.provider).toBe('openrouter');
    });

    it('WB-GC-08 (Jalur 4): Hanya DEVORA_API_KEY terisi -> stream sukses', async () => {
      const { res, config } = await getCapturedStreamConfig({ devora: 'dev-key' });
      expect(res.status).toBe(200);
      expect(config.model.provider).toBe('devora-primary');
    });

    it('WB-GC-09 (Jalur 5): Tidak ada API key -> fallback OpenRouter (Default)', async () => {
      const { res, config } = await getCapturedStreamConfig({});
      expect(res.status).toBe(200);
      expect(config.model.provider).toBe('openrouter');
      expect(config.model.modelId).toBe('nvidia/nemotron-3.5-lightning:free');
    });

    it('WB-GC-10 (Jalur 6): Error saat convertToModelMessages / streamText -> HTTP 500', async () => {
      mocks.convertToModelMessages.mockRejectedValueOnce(new Error('Invalid message format'));
      process.env.OPENROUTER_API_KEY = 'or-key';

      const req = new Request('http://localhost/api/chat', {
        method: 'POST',
        body: JSON.stringify({ messages: 'broken' }),
      });

      const res = await POST(req);
      expect(res.status).toBe(500);
    });
  });

  // =========================================================================
  // UNIT 3: Tool lihat_daftar_materi
  // =========================================================================
  describe('Unit 3: Tool lihat_daftar_materi', () => {
    it('WB-GC-11 (Jalur 1): Query Supabase error -> status error', async () => {
      mocks.supabaseFromHandler.mockReturnValueOnce(
        createQueryBuilder({ data: null, error: { message: 'DB connection failed' } })
      );
      const { config } = await getCapturedStreamConfig();
      const res = await config.tools.lihat_daftar_materi.execute();
      expect(res).toEqual({
        status: 'error',
        message: 'Gagal mengambil daftar materi dari database GeoEdu.',
      });
    });

    it('WB-GC-12 (Jalur 2): Tabel materi kosong -> status empty', async () => {
      mocks.supabaseFromHandler.mockReturnValueOnce(createQueryBuilder({ data: [], error: null }));
      const { config } = await getCapturedStreamConfig();
      const res = await config.tools.lihat_daftar_materi.execute();
      expect(res).toEqual({
        status: 'empty',
        message: 'Belum ada materi yang tersedia di database GeoEdu.',
      });
    });

    it('WB-GC-13 (Jalur 3): Data materi tersedia -> status ok', async () => {
      const sample = [{ title: 'Pengenalan SIG', category: 'SIG', level: 'Dasar', description: 'Materi SIG' }];
      mocks.supabaseFromHandler.mockReturnValueOnce(createQueryBuilder({ data: sample, error: null }));
      const { config } = await getCapturedStreamConfig();
      const res = await config.tools.lihat_daftar_materi.execute();
      expect(res).toEqual({ status: 'ok', daftar_materi: sample });
    });
  });

  // =========================================================================
  // UNIT 4: Tool cari_materi_geoedu
  // =========================================================================
  describe('Unit 4: Tool cari_materi_geoedu', () => {
    it('WB-GC-14 (Jalur 1): kata_kunci kosong / spasi -> status empty', async () => {
      const { config } = await getCapturedStreamConfig();
      const res = await config.tools.cari_materi_geoedu.execute({ kata_kunci: '   ' });
      expect(res).toEqual({
        status: 'empty',
        message: 'Kata kunci pencarian tidak boleh kosong.',
      });
    });

    it('WB-GC-15 (Jalur 2): Ditemukan langsung di tabel materi + bersihkan HTML -> status found', async () => {
      mocks.supabaseFromHandler
        .mockReturnValueOnce(
          createQueryBuilder({
            data: [{ id: 1, title: 'Pengenalan SIG', description: 'Dasar SIG', category: 'SIG', level: 'Dasar' }],
            error: null,
          })
        )
        .mockReturnValueOnce(
          createQueryBuilder({
            data: [{ title: 'Definisi', content: '<p>SIG&nbsp;adalah <b>sistem</b> informasi.</p>' }],
            error: null,
          })
        );

      const { config } = await getCapturedStreamConfig();
      const res = await config.tools.cari_materi_geoedu.execute({ kata_kunci: 'SIG' });

      expect(res).toEqual({
        status: 'found',
        judul_materi: 'Pengenalan SIG',
        kategori: 'SIG',
        deskripsi_singkat: 'Dasar SIG',
        isi_materi: [{ sub_bab: 'Definisi', teks: 'SIG adalah sistem informasi.' }],
      });
    });

    it('WB-GC-16 (Jalur 3): Tidak ditemukan di materi maupun materi_tabs -> status not_found', async () => {
      mocks.supabaseFromHandler
        .mockReturnValueOnce(createQueryBuilder({ data: [], error: null }))
        .mockReturnValueOnce(createQueryBuilder({ data: [], error: null }));

      const { config } = await getCapturedStreamConfig();
      const res = await config.tools.cari_materi_geoedu.execute({ kata_kunci: 'Resep Masakan' });
      expect(res.status).toBe('not_found');
    });

    it('WB-GC-17 (Jalur 4): Query tabel materi error, fallback ke materi_tabs kosong -> status not_found', async () => {
      mocks.supabaseFromHandler
        .mockReturnValueOnce(createQueryBuilder({ data: null, error: { message: 'materi error' } }))
        .mockReturnValueOnce(createQueryBuilder({ data: [], error: null }));

      const { config } = await getCapturedStreamConfig();
      const res = await config.tools.cari_materi_geoedu.execute({ kata_kunci: 'Peta' });

      expect(console.error).toHaveBeenCalledWith('Error querying materi:', { message: 'materi error' });
      expect(res.status).toBe('not_found');
    });

    it('WB-GC-18 (Jalur 5): Tidak ada di materi, query materi_tabs error -> status not_found', async () => {
      mocks.supabaseFromHandler
        .mockReturnValueOnce(createQueryBuilder({ data: [], error: null }))
        .mockReturnValueOnce(createQueryBuilder({ data: null, error: { message: 'tabs error' } }));

      const { config } = await getCapturedStreamConfig();
      const res = await config.tools.cari_materi_geoedu.execute({ kata_kunci: 'Raster' });

      expect(console.error).toHaveBeenCalledWith('Error querying materi_tabs:', { message: 'tabs error' });
      expect(res.status).toBe('not_found');
    });

    it('WB-GC-19 (Jalur 6): Ditemukan di materi_tabs, tetapi relatedMateri kosong -> status not_found', async () => {
      mocks.supabaseFromHandler
        .mockReturnValueOnce(createQueryBuilder({ data: [], error: null }))
        .mockReturnValueOnce(createQueryBuilder({ data: [{ materi_id: 99 }], error: null }))
        .mockReturnValueOnce(createQueryBuilder({ data: [], error: null }));

      const { config } = await getCapturedStreamConfig();
      const res = await config.tools.cari_materi_geoedu.execute({ kata_kunci: 'KUGI' });
      expect(res.status).toBe('not_found');
    });

    it('WB-GC-20 (Jalur 7): Ditemukan lewat isi konten materi_tabs -> status found', async () => {
      mocks.supabaseFromHandler
        .mockReturnValueOnce(createQueryBuilder({ data: [], error: null }))
        .mockReturnValueOnce(createQueryBuilder({ data: [{ materi_id: 2 }], error: null }))
        .mockReturnValueOnce(
          createQueryBuilder({
            data: [{ id: 2, title: 'Data Vektor', description: 'Titik garis poligon', category: 'SIG', level: 'Menengah' }],
            error: null,
          })
        )
        .mockReturnValueOnce(
          createQueryBuilder({
            data: [{ title: 'Poligon', content: '<div>Poligon adalah area tertutup.</div>' }],
            error: null,
          })
        );

      const { config } = await getCapturedStreamConfig();
      const res = await config.tools.cari_materi_geoedu.execute({ kata_kunci: 'Poligon' });

      expect(res.status).toBe('found');
      expect(res.judul_materi).toBe('Data Vektor');
      expect(res.isi_materi).toEqual([{ sub_bab: 'Poligon', teks: 'Poligon adalah area tertutup.' }]);
    });
  });
});
