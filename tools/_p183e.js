const { startStaticServer, launchBrowser, REPO_ROOT } = require('./lib');
(async () => {
  const { server, port } = await startStaticServer(REPO_ROOT); const b = await launchBrowser();
  for (const rel of process.argv.slice(2)) for (const w of [1200, 1366, 1440, 1735, 1024]) {
    const c = await b.newContext({ viewport: { width: w, height: 900 } }); const p = await c.newPage();
    await p.goto(`http://localhost:${port}/${rel}`); await p.waitForTimeout(200);
    const r = await p.evaluate(() => { const R = e => { if (!e) return null; const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); };
      return { oh: R(document.querySelector('.oh')), ph: R(document.querySelector('.oh .ph')), card: R(document.querySelector('.vframe')), pill: R(document.querySelector('.oh > div[style*="right:28px"]')), nav: R(document.querySelector('.oh .pn')), h1: R(document.querySelector('.oh h1')), hp: R(document.querySelector('.herophoto')), vc: R(document.querySelector('.vcard')) }; });
    console.log(w, JSON.stringify(r)); await c.close();
  }
  await b.close(); server.close();
})();
