const https = require('https');
const data = JSON.stringify({
  source_code: 'print("hello paiza")',
  language: 'python3',
  api_key: 'guest'
});
const options = {
  hostname: 'api.paiza.io',
  path: '/runners/create',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};
const req = https.request(options, res => {
  let body = '';
  res.on('data', d => body += d);
  res.on('end', () => console.log(body));
});
req.on('error', e => console.error(e));
req.write(data);
req.end();
