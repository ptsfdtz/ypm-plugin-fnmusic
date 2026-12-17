import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import * as plugin from "./index.js";
const md5 = s => createHash("md5").update(s).digest("hex");
const base = "https://nas.example.org:5667/music";
let address = base, last, status = 200, code = 0;
const storage = new Map();
globalThis.host = {
  setting:()=>address,
  storage:{get:k=>storage.get(k), set:(k,v)=>storage.set(k,v), remove:k=>storage.delete(k)},
  crypto:{md5},cache:{invalidate(){}}
};
const song = {guid:"t",title:"月亮",duration:203456,artists:[{name:"艺人",guid:"a"}]};
globalThis.fetch = async (url,opts)=>{
  last = {url,headers:opts.headers};
  const data = url.includes("/detail?") ? {guid:"p",name:"收藏"} : {list:[song],total:1};
  return Response.json({code,data},{status});
};
test("地址检查",async()=>{
  for (const server of ["http://nas","https://u:p@nas","https://fnos.net/id/music/"])
    await assert.rejects(async()=>plugin.testConnection({settings:{server}}));
});
test("匿名测试与登录隔离",async()=>{
  status=401;
  assert.match(await plugin.testConnection({settings:{server:base}}),/认证/);
  await assert.rejects(plugin.signIn(),/login.cmd/);
  assert.equal(plugin.account(),null);
  status=200;
  storage.set("session",{base,cookie:"music-token=demo",id:"test"});
  await plugin.signIn();
  assert.equal(last.headers.Cookie,"music-token=demo");
});
test("搜索和签名",async()=>{
  const result=await plugin.search({query:"月 + 星"});
  assert.equal(result.tracks[0].duration,203456);
  const h=new URLSearchParams(last.headers.authx);
  assert.equal(h.get("sign"),md5(["NDzZTVxnRKP8Z0jXg1VAMonaG8akvh","/music/api/v1/search/track",
    h.get("nonce"),h.get("timestamp"),md5("page=1&q=月 + 星&size=50"),"6D5602D4-A342-4799-A0F0-BB795E7167D0"].join("_")));
});
test("分页与详情",async()=>{
  await plugin.library({kind:"tracks",offset:50});
  assert.match(last.url,/page=2/);
  assert.equal((await plugin.playlist({id:"p"})).tracks[0].name,"月亮");
  assert.match(last.url,/playlistGUID=p/);
  assert.equal((await plugin.album({id:"p"})).album.name,"收藏");
  assert.equal((await plugin.artist({id:"p"})).artist.id,"p");
});
test("播放和地址切换",()=>{
  const r=plugin.stream({id:"t"});
  assert.equal(r.url,base+"/api/v1/track/stream?guid=t");
  assert.equal(r.headers.Cookie,"music-token=demo");
  address="https://other.example";
  assert.throws(()=>plugin.stream({id:"t"}),{code:"signIn"});
  address=base;
});
test("服务端错误与注销",async()=>{
  code=99;
  await assert.rejects(plugin.liked({}),/99/);
  plugin.signOut();
  assert.equal(plugin.account(),null);
});
test("局域网 HTTP 仅接受私有 IPv4",async()=>{
  code=0;
  for (const ip of ["192.168.1.1","172.16.0.1","172.31.255.254","10.5.2.3"]) {
    await plugin.testConnection({settings:{server:"http://"+ip+":5666/"}});
    assert.ok(last.url.startsWith("http://"+ip+":5666/music/api/"));
    assert.equal(last.headers.Cookie,undefined);
  }
  for (const ip of ["192.168.1.1.example.org","172.32.0.1","172.15.0.1","127.0.0.1","192.169.0.1","10.0.0.1@other.test"])
    await assert.rejects(async()=>plugin.testConnection({settings:{server:"http://"+ip}}));
});

test("显示名称固定为飞牛音乐，不暴露服务器地址",()=>{
  storage.set("session",{base,id:"example"});
  assert.equal(plugin.account().name,"飞牛音乐");
  plugin.signOut();
});
test("首页推荐、风格分类与 FM 使用当前曲库，推荐歌单只读",async t=>{
  const tracks=Array.from({length:40},(_,i)=>({...song,guid:String(i),
    genres:i<30?[{name:i%2?"POP":"Pop"}]:[],album:{guid:"a"+i,name:"A"}}));
  storage.set("session",{base,id:"local-test",cookie:"music-token=demo"});
  t.after(()=>plugin.signOut());
  t.mock.method(globalThis,"fetch",async url=>{
    const list=url.includes("playlist/list")?[]:tracks;
    return Response.json({code:0,data:{list,total:list.length}});
  });
  const {sections}=await plugin.home();
  const [daily,fm]=sections[0].modes;
  assert.equal(new Set(daily.tracks.map(x=>x.id)).size,24);
  const view=await plugin.browse();
  assert.equal(view.tabs.filter(x=>x.title==="流行").length,1);
  assert.equal(view.sections.at(-1).albums.length,40);
  assert.equal((await plugin.browse({page:"pop"})).sections[0].albums.length,30);
  const mix=await plugin.playlist(view.sections[0].playlists[0]);
  assert.equal(mix.tracks.length,30);
  await assert.rejects(plugin.deletePlaylist(mix),/只读/);
  const first=await plugin.station({id:fm.station});
  const second=await plugin.station({id:fm.station});
  assert.equal(new Set([...first.tracks,...second.tracks].map(x=>x.id)).size,16);
});
