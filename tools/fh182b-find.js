const { REPO_ROOT, startStaticServer, launchBrowser } = require('./lib');
(async () => {
  const { server, port } = await startStaticServer(REPO_ROOT);
  const b = await launchBrowser();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  for (const pg of ['index.html', 'Hospitality/index.html', 'Salesforce/index.html']) {
    await p.goto('http://127.0.0.1:' + port + '/next/' + pg, { waitUntil: 'load' });
    const r = await p.$$eval('*', (els) => els.filter((e) => parseFloat(getComputedStyle(e).borderTopWidth) >= 3 && !e.matches('.kpi')).slice(0, 6).map((e) => e.tagName + '.' + e.className + ' ' + getComputedStyle(e).borderTopWidth + ' ' + (e.textContent || '').slice(0, 30).replace(/\s+/g, ' ')));
    console.log(pg, JSON.stringify(r));
  }
  await b.close(); server.close();
})();
