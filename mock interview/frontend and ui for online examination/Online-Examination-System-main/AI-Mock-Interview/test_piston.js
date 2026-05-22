const https = require('https');
const data = JSON.stringify({language: 'python', version: '3.10.0', files: [{content: 'print("hello piston")'}]});
const options = {
  hostname: 'emkc.org',
  path: '/api/v2/piston/execute',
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
