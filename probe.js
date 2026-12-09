const net=require('net'),dns=require('dns'),fs=require('fs');
const p=(...a)=>console.log('PROBE',...a);
try{p('resolv',JSON.stringify(fs.readFileSync('/etc/resolv.conf','utf8').replace(/\n/g,' | ')))}catch(e){p('resolv err',e.code)}
try{p('hosts',JSON.stringify(fs.readFileSync('/etc/hosts','utf8').replace(/\n/g,' | ')))}catch(e){p('hosts err',e.code)}
dns.lookup('gitea.pumpkin.st',(e,a)=>p('DNS gitea.pumpkin.st',e?e.code:a));
dns.lookup('example.com',(e,a)=>p('DNS example.com',e?e.code:a));
const targets=[['51.210.215.177',443],['51.210.215.177',80],['10.0.1.5',443],['10.0.1.5',80],['10.0.1.31',3000],['1.1.1.1',443]];
for(const [h,port] of targets){
  const s=net.connect({host:h,port});
  const done=(m)=>{p('TCP '+h+':'+port,m);try{s.destroy()}catch(_){}};
  s.setTimeout(7000);
  s.on('connect',()=>done('CONNECT_OK'));
  s.on('timeout',()=>done('TIMEOUT'));
  s.on('error',e=>done('ERR '+e.code));
}
const https=require('https');
const get=(u,opts)=>new Promise(r=>{
  const req=https.get(u,{timeout:9000,rejectUnauthorized:false,...opts},res=>{p('HTTPS',u,res.statusCode);res.resume();r()});
  req.on('timeout',()=>{p('HTTPS',u,'TIMEOUT');req.destroy();r()});
  req.on('error',e=>{p('HTTPS',u,'ERR '+e.code);r()});
});
const http=require('http');
const getp=(u)=>new Promise(r=>{
  const req=http.get(u,{timeout:9000},res=>{p('HTTP',u,res.statusCode);res.resume();r()});
  req.on('timeout',()=>{p('HTTP',u,'TIMEOUT');req.destroy();r()});
  req.on('error',e=>{p('HTTP',u,'ERR '+e.code);r()});
});
(async()=>{
  await get('https://gitea.pumpkin.st/');
  await get('https://example.com/');
  await getp('http://10.0.1.31:3000/api/packages/P-Stream/npm/@p-stream%2Fproviders');
  await get('https://gitea.pumpkin.st/',{headers:{Host:'gitea.pumpkin.st'},servername:'gitea.pumpkin.st',host:'10.0.1.5',path:'/',port:443}).catch(()=>{});
  setTimeout(()=>process.exit(0),12000);
})();
