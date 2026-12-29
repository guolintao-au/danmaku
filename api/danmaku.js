module.exports = async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const name = url.searchParams.get('name') || '';
    const epRaw = url.searchParams.get('episode') || '';
    const m = epRaw.match(/\d+/);
    const ep = m ? parseInt(m[0], 10) : NaN;
    if (url.searchParams.get('debug') === '1') {
      const file = String(ep).padStart(2, '0') + '.xml';
      const host = req.headers.host;
      const sources = [
        'https://' + host + '/' + file,
        'https://cdn.jsdelivr.net/gh/guolintao-au/danmaku@main/' + file,
        'https://raw.githubusercontent.com/guolintao-au/danmaku/main/' + file
      ];
      const results = [];
      for (const src of sources) {
        try {
          const r = await fetch(src);
          const t = await r.text();
          results.push({ src: src, status: r.status, len: t.length, hasD: t.includes('<d '), head: t.slice(0, 60) });
        } catch (e) {
          results.push({ src: src, error: String(e) });
        }
      }
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.status(200).send(JSON.stringify({ name: name, nameMatch: name.includes('新聊斋'), epRaw: epRaw, ep: String(ep), host: host, results: results }, null, 2));
      return;
    }
    if (name.includes('新聊斋') && ep >= 1 && ep <= 31) {
      const file = String(ep).padStart(2, '0') + '.xml';
      const host = req.headers.host;
      const sources = [
        'https://' + host + '/' + file,
        'https://cdn.jsdelivr.net/gh/guolintao-au/danmaku@main/' + file,
        'https://raw.githubusercontent.com/guolintao-au/danmaku/main/' + file
      ];
      for (const src of sources) {
        try {
          const r = await fetch(src);
          if (r.ok) {
            const text = await r.text();
            if (text.includes('<d ')) {
              res.setHeader('Content-Type', 'text/xml; charset=utf-8');
              res.status(200).send(text);
              return;
            }
          }
        } catch (e) {}
      }
    }
    const qs = url.search ? url.search.slice(1) : '';
    const target = 'https://danmuapi-six-rho.vercel.app/danmu8866/danmaku' + (qs ? '?' + qs : '');
    const r2 = await fetch(target);
    const body = await r2.text();
    res.setHeader('Content-Type', r2.headers.get('content-type') || 'application/json; charset=utf-8');
    res.status(r2.status).send(body);
  } catch (e) {
    res.status(500).send('error');
  }
};
