const challenges = {
  c1: { title: 'Challenge 1: Inspect the Page', points: 100, description: 'Temukan petunjuk yang disediakan panitia tanpa menebak-nebak.' },
  c2: { title: 'Challenge 2: Validate the Input', points: 200, description: 'Cari cara mengirim jawaban dengan format yang benar.' },
  c3: { title: 'Challenge 3: Think Server-Side', points: 300, description: 'Gunakan pemahamanmu tentang verifikasi server-side.' }
};

async function sha256(value) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

export async function onRequest(context) {
  const { request, env } = context;
  const url = new URL(request.url);

  if (request.method === 'GET') {
    if (url.searchParams.get('mode') === 'ranking') {
      const result = await env.CTF_DB.prepare(`SELECT nickname, SUM(points) AS score, COUNT(*) AS solved FROM solves GROUP BY nickname ORDER BY score DESC, solved DESC, MIN(solved_at) ASC LIMIT 100`).all();
      return json({ ranking: result.results || [] });
    }
    return json({ challenges: Object.entries(challenges).map(([id, value]) => ({ id, ...value })) });
  }

  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  let body;
  try { body = await request.json(); } catch { return json({ error: 'JSON tidak valid' }, 400); }
  const nickname = String(body.nickname || '').trim().slice(0, 40);
  const challenge = String(body.challenge || '');
  const flag = String(body.flag || '').trim().slice(0, 200);
  if (!/^[A-Za-z0-9 _.-]{2,40}$/.test(nickname)) return json({ error: 'Nama peserta 2-40 karakter.' }, 400);
  if (!challenges[challenge] || !flag) return json({ error: 'Challenge atau flag tidak valid.' }, 400);

  const envFlag = env[`CTF_FLAG_${challenge.slice(1)}`];
  if (!envFlag) return json({ error: 'Challenge belum dikonfigurasi.' }, 503);
  const [submittedHash, expectedHash] = await Promise.all([sha256(flag), sha256(envFlag)]);
  if (submittedHash !== expectedHash) return json({ correct: false, error: 'Flag belum benar.' }, 400);

  const solvedAt = new Date().toISOString();
  const result = await env.CTF_DB.prepare(`INSERT OR IGNORE INTO solves (nickname, challenge_id, points, solved_at) VALUES (?, ?, ?, ?)`).bind(nickname, challenge, challenges[challenge].points, solvedAt).run();
  if (!result.meta?.changes) return json({ correct: true, alreadySolved: true, message: 'Challenge ini sudah tercatat untuk nama tersebut.' });
  return json({ correct: true, points: challenges[challenge].points, message: 'Benar! Poin berhasil ditambahkan.' });
}
