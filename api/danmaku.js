module.exports = async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let raw = '';
    if (req.method === 'POST' || req.method === 'PUT') {
      raw = await new Promise((resolve) => {
        let data = '';
        req.on('data', (c) => { data += c; });
        req.on('end', () => resolve(data));
        req.on('error', () => resolve(''));
      });
    }
    let name = url.searchParams.get('name') || '';
    let epRaw = url.searchParams.get('episode') || '';
    if (raw) {
      try {
        const j = JSON.parse(raw);
        if (j && typeof j === 'object') {
          name = name || j.name || '';
          epRaw = epRaw || (j.episode != null ? String(j.episode) : '');
        }
      } catch (e) {
        const p = new URLSearchParams(raw);
        name = name || p.get('name') || '';
        epRaw = epRaw || p.get('episode') || '';
      }
    }
    const m = String(epRaw).match(/\d+/);
    const ep = m ? parseInt(m[0], 10) : NaN;
    if (name.includes('新聊斋')) {
      const host = req.headers.host;
      const mk = (e) => ({ name: '新聊斋 - 第' + e + '集', url: 'https://' + host + '/' + String(e).padStart(2, '0') + '.xml' });
      let items = [];
      if (ep >= 24 && ep <= 31) {
        items = [mk(ep)];
      } else if (!ep) {
        items = [24, 25, 26, 27, 28, 29, 30, 31].map(mk);
      }
      if (items.length) {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.status(200).send(JSON.stringify(items));
        return;
      }
    }
    const qs = url.search ? url.search.slice(1) : '';
    const target = 'https://danmuapi-six-rho.vercel.app/danmu8866/danmaku' + (qs ? '?' + qs : '');
    const opts = { method: req.method };
    if (raw) {
      opts.body = raw;
      opts.headers = { 'Content-Type': req.headers['content-type'] || 'application/json' };
    }
    const r2 = await fetch(target, opts);
    const body = await r2.text();
    res.setHeader('Content-Type', r2.headers.get('content-type') || 'application/json; charset=utf-8');
    res.status(r2.status).send(body);
  } catch (e) {
    res.status(500).send('error');
  }
};
