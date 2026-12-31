const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');
(async () => {
  const { server, port } = await startStaticServer(REPO_ROOT);
  const b = await launchBrowser();
  const res = {};
  for (const w of [1440]) {
    const p = await (await b.newContext({ viewport: { width: w, height: 900 } })).newPage();
    for (const pg of ['Salesforce', 'Activate']) {
      await p.goto('http://127.0.0.1:' + port + '/next/' + pg + '/index.html', { waitUntil: 'load' });
      res[pg] = await p.$$eval('.card.kpi', (els) => els.map((e) => { const r = e.getBoundingClientRect(), n = e.querySelector('b').getBoundingClientRect(); return [+(n.top + scrollY).toFixed(2), +(r.height).toFixed(2), +(r.top + scrollY).toFixed(2)]; }));
    }
  }
  console.log(JSON.stringify(res));
  await b.close(); server.close();
})();
