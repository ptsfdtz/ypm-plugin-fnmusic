const size = 50;
const md5 = text => host.crypto.md5(text);
function server(value = host.setting("server")) {
  let u;
  try { u = new URL(value.trim()); } catch { throw Error("请先设置飞牛音乐完整地址"); }
  const lan = /^192\.168\.\d{1,3}\.\d{1,3}$|^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$|^172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3}$/.test(u.hostname);
  if ((u.protocol !== "https:" && !(lan && u.protocol === "http:")) || u.username || u.password || u.search || u.hash ||
      /(^|\.)fnos\.net$/i.test(u.hostname) && /^\/[^/]+\/music/.test(u.pathname))
    throw Error("请使用 HTTPS 或可信局域网的私有 IPv4 地址，不支持 FN Connect 中转、内嵌密码或查询参数");
  return u.origin + (u.pathname === "/" ? "/music" : u.pathname.replace(/\/+$/, ""));
}
function loginError() {
  return Object.assign(Error("请退出播放器并运行飞牛插件项目目录内的 login.cmd 重新登录"), {code:"signIn"});
}
function current(base) {
  const s = host.storage.get("session");
  return s?.base === base ? s : null;
}

// 飞牛音乐 Web v1 的公开客户端协议。签名路径包含 /music 和反向代理前缀。
function request(base, path, params, cookie, body) {
  const endpoint = base + "/api/v1/" + path;
  const q = new URLSearchParams();
  for (const k of Object.keys(params).sort()) q.set(k, String(params[k]));
  const encoded = q.toString();
  const hash = md5(body ?? decodeURIComponent(encoded.replace(/\+/g, "%20")));
  const nonce = String(100000 + Math.floor(Math.random() * 900000));
  const timestamp = Date.now();
  const sign = md5(["NDzZTVxnRKP8Z0jXg1VAMonaG8akvh", new URL(endpoint).pathname,
    nonce, timestamp, hash, "6D5602D4-A342-4799-A0F0-BB795E7167D0"].join("_"));
  const headers = {authx:"nonce="+nonce+"&timestamp="+timestamp+"&sign="+sign};
  if (cookie) headers.Cookie = cookie;
  return {url:endpoint + (encoded ? "?" + encoded : ""), headers};
}
async function read(path, params, session, probe=false) {
  if (!session) throw loginError();
  const {url, headers} = request(session.base, path, params, session.cookie);
  const r = await fetch(url, {headers, redirect:"error", signal:AbortSignal.timeout(12000)});
  if (r.status === 401) {
    if (probe && !session.cookie) return null;
    throw loginError();
  }
  if (!r.ok) throw Error("飞牛音乐请求失败 HTTP " + r.status);
  let body;
  try { body = await r.json(); } catch { throw Error("响应不是 JSON，请检查 /music/ 路径"); }
  if (body?.code !== 0 || !body.data) throw Error("飞牛音乐返回异常，业务码 " + (Number(body?.code) || "未知"));
  return body.data;
}
async function verify(s, probe=false) {
  const data = await read("track/list", {page:1,size:1}, s, probe);
  if (data === null) return "服务器要求认证，请保存地址并登录后再测试曲库";
  if (!Array.isArray(data.list)) throw Error("未识别曲库格式");
  return "已读取飞牛曲库，共 " + (data.total ?? data.list.length) + " 首";
}
export function testConnection({settings}) {
  const base = server(settings.server || "");
  return verify(current(base) || {base}, true);
}
export function account() {
  if (!host.setting("server")) return null;
  const s = current(server());
  return s ? {id:s.id, name:"fn"} : null;
}
export async function signIn() {
  const s = current(server());
  if (!s) throw Error("请退出 YesPlayMusic，在插件项目目录运行 login.cmd 登录飞牛，再打开播放器。");
  await verify(s);
  return account();
}
export function signOut() {
  host.storage.remove("session");
  host.cache.invalidate();
}

const entity = x => ({id:String(x.guid), name:x.name || x.title || "未命名"});
const artists = x => (x.artists || []).map(entity);
const collection = x => ({...entity(x), trackCount:x.trackCount, artists:artists(x)});
function track(item) {
  const x = item.track || item;
  if (!x.guid) throw Error("曲目缺少 guid，请核对飞牛音乐版本");
  return {...entity(x), artists:artists(x), album:x.album ? collection(x.album) : undefined,
    duration:Math.round(x.duration || x.audioSpec?.duration || 0), unavailable:!!x.isAdminDeleted};
}
const convert = {tracks:track, artists:entity, albums:collection, playlists:collection};
async function page(path, kind, offset=0, params={}, s=current(server())) {
  const start = Math.floor(offset / size);
  const d = await read(path, {...params, page:start+1, size}, s);
  if (!Array.isArray(d.list)) throw Error("列表格式与当前插件不兼容");
  const rows = d.list.slice(offset % size);
  const items = await decorate(rows,kind,s);
  return {[kind]:items,total:d.total, more:items.length > 0 && (d.total == null ?
    d.list.length === size : offset + items.length < d.total)};
}
export function search({query,kind="tracks",offset}) {
  if (!Object.hasOwn(convert,kind)) return {};
  return page("search/"+kind.slice(0,-1),kind,offset,{q:query});
}
export async function playlists() {
  const d = await read("playlist/list",{},current(server()));
  return decorate(d.list,"playlists",current(server()));
}
export async function library({kind="tracks",offset=0}) {
  if (kind==="playlists") return {playlists:(await playlists()).slice(offset), more:false};
  if (!Object.hasOwn(convert,kind)) return {};
  return page(kind.slice(0,-1)+"/list", kind, offset);
}
export function liked({offset}) { return page("favorite-track/list","tracks",offset); }
async function detail(kind,id) {
  const s = current(server());
  const meta = await read(kind+"/detail",{guid:id},s);
  const tracks = [];
  for (;;) {
    const result = await page("track/"+kind+"-detail/list","tracks",tracks.length,{[kind+"GUID"]:id},s);
    tracks.push(...result.tracks);
    if (!result.more) break;
    if (!result.tracks.length || tracks.length >= 50000) throw Error("列表过大或分页异常");
  }
  const [info]=await decorate([meta],kind+"s",s);
  if (kind === "album") return {album:info, tracks};
  return {...info,tracks};
}
export function album({id}) { return detail("album",id); }
export function playlist({id}) { return detail("playlist",id); }
export async function artist({id}) {
  const data = await detail("artist",id);
  return {artist:{id:data.id,name:data.name,imageUrl:data.imageUrl}, tracks:data.tracks, albums:[], related:[]};
}
export function stream({id}) {
  const s = current(server());
  if (!s) throw loginError();
  return request(s.base,"track/stream",{guid:id},s.cookie);
}





// 只把本地文件地址交给 UI，永远不在封面链接里携带会话。
const pending = new Map();
async function cover(id,s) {
  if (!id || !s || !host.files) return;
  const file = "art/"+md5(s.base+"|"+s.id+"|"+id)+".img";
  const cached=host.files.url(file);
  if(cached) return cached;
  if(pending.has(file)) return pending.get(file);
  const task=(async()=>{
    try {
      const {url,headers}=request(s.base,"static/cover",{coverId:id,size:500},s.cookie);
      const r=await fetch(url,{headers,redirect:"error",signal:AbortSignal.timeout(4000)});
      if(!r.ok || !/^image\/(jpeg|png|webp|gif)/i.test(r.headers.get("content-type")||"")) return;
      const bytes=new Uint8Array(await r.arrayBuffer());
      if(bytes.length && bytes.length<8388608) return host.files.write(file,bytes);
    } catch { /* 封面失败不阻塞曲库 */ }
  })();
  pending.set(file,task);
  try { return await task; } finally { pending.delete(file); }
}
async function decorate(rows,kind,s) {
  const items=rows.map(convert[kind]);
  let next=0;
  const deadline=Date.now()+14000;
  async function worker(){
    while(next<rows.length){
      const i=next++, x=rows[i].track || rows[i], item=items[i];
      if(kind==="playlists") item.mine=true;
      if(Date.now()>deadline) continue;
      const url=await cover(x.album?.coverId || x.coverId,s);
      if(kind==="tracks"){
        if(url) item.album={...(item.album || {name:x.title}),imageUrl:url};
      } else if(url) item.imageUrl=url;
    }
  }
  await Promise.all(Array.from({length:Math.min(5,rows.length)},worker));
  return items;
}
export async function lyrics({id}){
  const d=await read("lyric/list",{trackGUID:id},current(server()));
  const list=(d.list||[]).filter(row=>row.content?.trim());
  const row=list.find(x=>x.guid===d.preferred) || list.find(x=>x.isLRC) || list[0];
  if(!row) return {};
  return {lrc:row.content.replace(/^\uFEFF/,"")};
}

async function write(path,data){
  const s=current(server());
  if(!s) throw loginError();
  const body=JSON.stringify(data);
  const {url,headers}=request(s.base,path,{},s.cookie,body);
  const r=await fetch(url,{method:"POST",body,headers:{...headers,"Content-Type":"application/json"},
    signal:AbortSignal.timeout(12000),redirect:"error"});
  if(r.status===401) throw loginError();
  const result=await r.json().catch(()=>null);
  if(!r.ok || result?.code!==0) throw Error("飞牛未完成操作 "+path+" ("+(result?.code??r.status)+")");
  host.cache.invalidate(["library","home","browse","profile","playlist"]);
  return result.data;
}
function validName(value){
  const name=value?.trim();
  if(!name || Array.from(name).length>32) throw Error("歌单名称请填写 1 至 32 个字符");
  return name;
}
export async function createPlaylist({name}){
  name=validName(name);
  const created=await write("playlist/create",{name,coverId:""});
  if(created?.guid) return {...collection({...created,name}),mine:true};
  const list=await playlists();
  const item=list.find(x=>x.name===name);
  if(!item) throw Error("已提交，请刷新飞牛歌单列表");
  return item;
}
export async function renamePlaylist({id,name}){
  const info=await read("playlist/detail",{guid:id},current(server()));
  await write("playlist/edit",{guid:id,name:validName(name),coverId:info.coverId||""});
}
export async function deletePlaylist({id}){await write("playlist/delete",{guid:id});}
async function editTracks(path,id,ids){
  const trackGUIDs=[...new Set(ids.filter(Boolean))];
  if(trackGUIDs.length) await write("playlist/"+path,{guid:id,trackGUIDs});
}
export function addToPlaylist({id,trackIds}){return editTracks("add-track",id,trackIds);}
export function removeFromPlaylist({id,trackIds}){return editTracks("remove-track",id,trackIds);}
let favoriteCache;
export async function like({id,on}){
  await write("favorite-track/"+(on?"create":"delete"),{trackGUID:id});
  favoriteCache=null;
}
export async function isLiked({ids}){
  const s=current(server());
  if(!s) throw loginError();
  if(favoriteCache?.key!==s.id || Date.now()>favoriteCache.until){
    const set=new Set();
    for(let n=1;n<=500;n++){
      const d=await read("favorite-track/list",{page:n,size:100},s);
      for(const x of d.list) set.add((x.track||x).guid);
      if(!d.list.length || n*100>=d.total || d.list.length<100) break;
    }
    favoriteCache={key:s.id,until:Date.now()+60000,set};
  }
  return ids.map(id=>favoriteCache.set.has(id));
}
const shelves = {playlists:"我的歌单", albums:"专辑", artists:"艺人", tracks:"最近入库"};
export async function browse({page:route=""}={}){
  const [raw,n]=route.split("/");
  const kind=Object.hasOwn(shelves,raw)?raw:"playlists";
  const offset=Math.max(0,parseInt(n,10)||0);
  const data=kind==="tracks" ? await page("track/list",kind,offset,{sort:"createdAt,desc"}) : await library({kind,offset});
  const section={title:shelves[kind],style:kind==="tracks"?"songs":"grid",[kind]:data[kind],empty:"暂无内容"};
  const links=[];
  if(offset) links.push({title:"上一页",page:kind+"/"+Math.max(0,offset-size)});
  if(data.more) links.push({title:"下一页",page:kind+"/"+(offset+data[kind].length)});
  return {title:shelves[kind],tabs:Object.entries(shelves).map(([key,title])=>({title,page:key,selected:kind===key})),
    sections:links.length?[section,{links}]:[section]};
}
export async function home(){
  const s=current(server());
  if(!s) throw loginError();
  const [latest,lists,favorites]=await Promise.all([
    read("track/list",{page:1,size:12,sort:"createdAt,desc"},s),playlists(),
    read("favorite-track/list",{page:1,size:12},s)]);
  const songs=await decorate(latest.list,"tracks",s);
  const hearts=await decorate(favorites.list,"tracks",s);
  const modes=[{title:"最近入库",subtitle:"播放最新的 12 首",tracks:songs,imageUrl:songs[0]?.album?.imageUrl},
    {title:"我喜欢的音乐",subtitle:(favorites.total??hearts.length)+" 首收藏",tracks:hearts,imageUrl:hearts[0]?.album?.imageUrl}].filter(m=>m.tracks.length);
  return {title:"fn",subtitle:(latest.total??songs.length)+" 首歌曲 · "+lists.length+" 个歌单",
    sections:[{style:"modes",modes},{title:"我的歌单",playlists:lists,style:"shelf",morePage:"playlists",empty:"在音乐库中创建第一个歌单"},
    {title:"最近入库",style:"songs",tracks:songs,morePage:"tracks"}]};
}
