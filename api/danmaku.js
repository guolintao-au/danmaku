module.exports = async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const name = url.searchParams.get('name') || '';
    const epRaw = url.searchParams.get('episode') || '';
    const m = epRaw.match(/\d+/);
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
    const r2 = await fetch(target);
    const body = await r2.text();
    res.setHeader('Content-Type', r2.headers.get('content-type') || 'application/json; charset=utf-8');
    res.status(r2.status).send(body);
  } catch (e) {
    res.status(500).send('error');
  }
};
