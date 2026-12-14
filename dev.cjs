const fs=require('node:fs');
const server=require('node:http').createServer((req,res)=>{
 if(!['/','/Rally.html'].includes(req.url.split('?')[0])){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
 fs.createReadStream(__dirname+'/dist/Rally.html').pipe(res);
});
server.listen(41785,'127.0.0.1',()=>console.log('Rally http://127.0.0.1:41785'));
