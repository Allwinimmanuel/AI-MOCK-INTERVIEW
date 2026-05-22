const https = require('https');
const data = JSON.stringify({
  compiler: 'cpython-3.10.0',
  code: 'print("hello wandbox")'
});
const options = {
  hostname: 'wandbox.org',
  path: '/api/compile.json',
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
