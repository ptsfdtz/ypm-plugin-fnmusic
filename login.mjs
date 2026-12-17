import {createHash, randomBytes} from "node:crypto";
import {readFileSync,writeFileSync,renameSync,existsSync} from "node:fs";
import {join} from "node:path";
import {createInterface} from "node:readline/promises";
import {Writable} from "node:stream";
import {execFileSync} from "node:child_process";

const dir=join(process.env.APPDATA,"YesPlayMusic","plugin-data","local.fnmusic");
const file=join(dir,"storage.json");
const hash=(text,algo="md5")=>createHash(algo).update(text).digest("hex");
const checkClosed=()=>{
  const rows=execFileSync(join(process.env.SystemRoot,"System32","tasklist.exe"),
    ["/FI","IMAGENAME eq YesPlayMusic.exe","/NH"],{encoding:"utf8",windowsHide:true});
  if (/YesPlayMusic\.exe/i.test(rows)) throw Error("请先从托盘彻底退出 YesPlayMusic。");
};
async function login(){
  checkClosed();
  const settings=JSON.parse(readFileSync(join(dir,"settings.json"),"utf8"));
  const u=new URL(settings.server);
  const lan=/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(u.hostname) && /^\d+\.\d+\.\d+\.\d+$/.test(u.hostname);
  if ((u.protocol!=="https:" && !(lan && u.protocol==="http:")) || u.username || u.password || u.search || u.hash)
    throw Error("请检查飞牛音乐直连地址。");
  const base=u.origin+(u.pathname==="/" ? "/music" : u.pathname.replace(/\/+$/,""));
  console.log("飞牛音乐登录目标",base);
  if(lan && u.protocol==="http:") console.log("HTTP 未加密，仅限可信局域网。");
  console.log("将保存登录令牌到本机插件目录，不保存密码。");
  if(!process.stdin.isTTY)throw Error("请在本机终端运行");
  let hidden=false;
  const out=new Writable({write(data,enc,cb){if(!hidden)process.stdout.write(data);cb()}});
  const rl=createInterface({input:process.stdin,output:out,terminal:true,historySize:0});
  let username,password;
  try{
    username=(await rl.question("账号: ")).trim();
    process.stdout.write("密码 (不回显): ");
    hidden=true;
    const pass=await rl.question("");
    if(!username||!pass)throw Error("账号或密码不能为空");
    password=hash(pass,"sha256");
  }finally{rl.close();console.log();}
  const body=JSON.stringify({username,password,deviceId:randomBytes(16).toString("hex")});
  const url=base+"/api/v1/user/password-login";
  const nonce=String(100000+Math.floor(Math.random()*900000)),timestamp=Date.now();
  const sign=hash(["NDzZTVxnRKP8Z0jXg1VAMonaG8akvh",new URL(url).pathname,nonce,timestamp,hash(body),"6D5602D4-A342-4799-A0F0-BB795E7167D0"].join("_"));
  const authx="nonce="+nonce+"&timestamp="+timestamp+"&sign="+sign;
  const r=await fetch(url,{method:"POST",headers:{authx,"Content-Type":"application/json"},body,redirect:"error",signal:AbortSignal.timeout(12000)});
  if(!r.ok)throw Error("登录失败 HTTP "+r.status);
  const j=await r.json().catch(()=>null);
  if(j?.code!==0 || !j.data?.userToken)throw Error("飞牛登录未通过，请核对地址和账号。");
  const session={base,id:hash(base+"|"+(j.data.user?.guid||username)),cookie:"music-token="+encodeURIComponent(j.data.userToken)};
  globalThis.host={crypto:{md5:hash},storage:{get:()=>session},setting:()=>settings.server};
  const plugin=await import("./index.js");
  const msg=await plugin.testConnection({settings});
  checkClosed();
  const storage=existsSync(file)?JSON.parse(readFileSync(file,"utf8")):{};
  const tmp=file+"."+randomBytes(6).toString("hex");
  writeFileSync(tmp,JSON.stringify({...storage,session}),{flag:"wx",mode:0o600});
  renameSync(tmp,file);
  console.log(msg,"。登录已保存，可以打开播放器。");
}
login().catch(e=>{console.error(e.message.slice(0,100));process.exitCode=1});
