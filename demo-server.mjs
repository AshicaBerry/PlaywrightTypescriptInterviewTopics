import http from 'node:http';

const port = Number(process.env.DEMO_PORT ?? 4173);

const html = (body) => `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Automation Practice</title>
  <style>
    body{font-family:system-ui;background:#f5f7fb;margin:0;color:#172033}.nav{background:#1f2937;color:white;padding:16px 24px}.container{max-width:760px;margin:48px auto;background:white;padding:32px;border-radius:12px;box-shadow:0 8px 30px #dfe5ef}label{display:block;margin-top:16px}input{box-sizing:border-box;width:100%;padding:10px;margin-top:6px;border:1px solid #bbc4d1;border-radius:6px}button{margin-top:18px;padding:10px 16px;border:0;border-radius:6px;background:#2563eb;color:white;cursor:pointer}.error{color:#b91c1c}.success{color:#166534}.card{border:1px solid #dfe5ef;padding:16px;border-radius:8px;margin:12px 0}
  </style>
</head>
<body><header class="nav"><strong>Automation Practice</strong></header>${body}</body></html>`;

const loginPage = html(`<main class="container">
  <h1>Login</h1>
  <form id="login-form">
    <label for="username">Username</label><input id="username" name="username" autocomplete="username">
    <label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password">
    <button type="submit">Sign in</button>
  </form><p id="message" role="alert"></p>
</main>
<script>
  document.querySelector('#login-form').addEventListener('submit', (event)=>{event.preventDefault();
    const u=document.querySelector('#username').value, p=document.querySelector('#password').value;
    const message=document.querySelector('#message');
    if(u==='tomsmith' && p==='SuperSecretPassword!'){location.href='/secure'}
    else{message.className='error';message.textContent='Invalid credentials';}
  });
</script>`);

const securePage = html(`<main class="container">
  <h1>Secure Area</h1><p class="success" id="welcome">Welcome, tomsmith!</p>
  <a href="/logout">Log out</a>
  <section aria-label="Inventory"><h2>Inventory</h2>
    <label for="inventory-search">Search inventory</label>
    <input id="inventory-search" type="search" placeholder="Search products">
    <div id="inventory-results">
      <div class="card" data-product="Laptop">Laptop - in stock</div>
      <div class="card" data-product="Keyboard">Keyboard - in stock</div>
      <div class="card" data-product="Monitor">Monitor - backordered</div>
    </div>
  </section>
</main>
<script>
  document.querySelector('#inventory-search').addEventListener('input', (event)=>{
    const query=event.target.value.toLowerCase();
    document.querySelectorAll('[data-product]').forEach((card)=>{
      card.hidden=!card.dataset.product.toLowerCase().includes(query);
    });
  });
</script>`);

const customerStore = new Map([
  ['customer-1', { id: 'customer-1', username: 'tomsmith', email: 'tomsmith@example.test' }],
]);

const server = http.createServer((req, res) => {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  if (url.pathname === '/api/status') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', service: 'automation-demo' }));
    return;
  }
  if (url.pathname === '/api/items') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify([
        { id: 1, name: 'Laptop', availability: 'in-stock' },
        { id: 2, name: 'Keyboard', availability: 'in-stock' },
        { id: 3, name: 'Monitor', availability: 'backordered' },
      ]),
    );
    return;
  }
  if (req.method === 'GET' && url.pathname === '/api/customers') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify([...customerStore.values()]));
    return;
  }
  const customerMatch = url.pathname.match(/^\/api\/customers\/([^/]+)$/);
  if (customerMatch) {
    const id = customerMatch[1];
    const customer = customerStore.get(id);
    if (!customer) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Customer not found' }));
      return;
    }
    if (req.method === 'GET') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(customer));
      return;
    }
    if (req.method === 'PATCH' || req.method === 'PUT') {
      let body = '';
      req.on('data', (chunk) => {
        body += chunk.toString();
      });
      req.on('end', () => {
        const updated = { ...customer, ...JSON.parse(body || '{}'), id };
        customerStore.set(id, updated);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(updated));
      });
      return;
    }
    if (req.method === 'DELETE') {
      customerStore.delete(id);
      res.writeHead(204);
      res.end();
      return;
    }
  }
  if (req.method === 'POST' && url.pathname === '/api/login') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      const payload = JSON.parse(body || '{}');
      if (payload.username === 'tomsmith' && payload.password === 'SuperSecretPassword!') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ authenticated: true, token: 'demo-token' }));
      } else {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ authenticated: false, error: 'Invalid credentials' }));
      }
    });
    return;
  }
  if (req.method === 'POST' && url.pathname === '/api/customers') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', () => {
      const payload = JSON.parse(body || '{}');
      if (!payload.username || !payload.email) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'username and email are required' }));
      } else {
        const id = `customer-${customerStore.size + 1}`;
        const created = { id, ...payload };
        customerStore.set(id, created);
        res.writeHead(201, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(created));
      }
    });
    return;
  }
  if (url.pathname.startsWith('/api/')) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'API route not found' }));
    return;
  }
  if (url.pathname === '/download') {
    res.writeHead(200, {
      'Content-Type': 'text/plain',
      'Content-Disposition': 'attachment; filename="interview.txt"',
    });
    res.end('Playwright interview download');
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  if (url.pathname === '/forms') {
    res.end(
      html(`<main class="container">
      <h1>Forms Practice</h1>
      <label><input id="terms" type="checkbox"> I agree</label>
      <label for="country">Country</label>
      <select id="country"><option value="">Choose</option><option value="india">India</option><option value="usa">USA</option></select>
      <label for="email">Email</label><input id="email" type="email">
      <button id="submit-form" type="button">Submit form</button>
      <p id="form-result" role="status"></p>
      <script>
        document.querySelector('#submit-form').addEventListener('click',()=>{
          const country=document.querySelector('#country').value;
          const terms=document.querySelector('#terms').checked;
          const email=document.querySelector('#email').value;
          document.querySelector('#form-result').textContent=(country && terms && email.includes('@'))?'Form submitted':'Form has validation errors';
        });
      </script>
    </main>`),
    );
  } else if (url.pathname === '/alerts') {
    res.end(
      html(`<main class="container"><h1>Alerts Practice</h1>
      <button id="alert-button">Show alert</button><button id="confirm-button">Show confirm</button>
      <button id="prompt-button">Show prompt</button><p id="dialog-result" role="status"></p>
      <script>
        document.querySelector('#alert-button').addEventListener('click',()=>{alert('Interview alert');document.querySelector('#dialog-result').textContent='Alert handled';});
        document.querySelector('#confirm-button').addEventListener('click',()=>{document.querySelector('#dialog-result').textContent=confirm('Continue?')?'Confirmed':'Cancelled';});
        document.querySelector('#prompt-button').addEventListener('click',()=>{document.querySelector('#dialog-result').textContent=prompt('Enter name')||'Prompt cancelled';});
      </script>
    </main>`),
    );
  } else if (url.pathname === '/upload') {
    res.end(
      html(`<main class="container"><h1>Upload Practice</h1>
      <label for="file-input">Choose file</label><input id="file-input" type="file">
      <button id="upload-button" type="button">Upload</button><p id="upload-result" role="status"></p>
      <script>document.querySelector('#upload-button').addEventListener('click',()=>{const f=document.querySelector('#file-input').files[0];document.querySelector('#upload-result').textContent=f?'Uploaded '+f.name:'No file selected';});</script>
    </main>`),
    );
  } else if (url.pathname === '/popup') {
    res.end(
      html(
        `<main class="container"><h1>Popup Practice</h1><button id="open-popup">Open popup</button><script>document.querySelector('#open-popup').addEventListener('click',()=>window.open('/popup-target','_blank','width=500,height=400'));</script></main>`,
      ),
    );
  } else if (url.pathname === '/popup-target') {
    res.end(
      html(`<main class="container"><h1>Popup Window</h1><p>Independent browser page</p></main>`),
    );
  } else if (url.pathname === '/iframe') {
    res.end(
      html(
        `<main class="container"><h1>Frame Practice</h1><iframe title="Interview frame" srcdoc="<!doctype html><html><body><label for='frame-input'>Frame input</label><input id='frame-input'></body></html>"></iframe></main>`,
      ),
    );
  } else if (url.pathname === '/dynamic') {
    res.end(
      html(
        `<main class="container"><h1>Dynamic Practice</h1><button id="start">Start</button><div id="dynamic-result" aria-live="polite"></div><script>document.querySelector('#start').addEventListener('click',()=>setTimeout(()=>document.querySelector('#dynamic-result').textContent='Hello World!',600));</script></main>`,
      ),
    );
  } else if (url.pathname === '/network') {
    res.end(
      html(
        `<main class="container"><h1>Network Practice</h1><button id="load">Load inventory</button><div id="network-result" aria-live="polite"></div><script>document.querySelector('#load').addEventListener('click',async()=>{const r=await fetch('/api/items');if(!r.ok){document.querySelector('#network-result').textContent='Inventory unavailable';return;}const items=await r.json();document.querySelector('#network-result').textContent=items.map(i=>i.name).join(', ');});</script></main>`,
      ),
    );
  } else if (url.pathname === '/secure') res.end(securePage);
  else if (url.pathname === '/logout')
    res.end(
      html(`<main class="container"><h1>Logged out</h1><a href="/login">Login again</a></main>`),
    );
  else res.end(loginPage);
});

server.listen(port, '127.0.0.1', () =>
  console.log(`Demo server listening on http://127.0.0.1:${port}`),
);
