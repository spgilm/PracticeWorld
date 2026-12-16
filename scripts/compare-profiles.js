"use strict";
/**
 * Paired browser profile runner. Uses already installed Playwright and local Git
 * history only. No network fetch, installs, deployment or persistent worktrees.
 * Run from a clean checkout: node scripts/compare-profiles.js BASELINE CANDIDATE
 */
const fs=require("node:fs"),os=require("node:os"),path=require("node:path"),http=require("node:http");
const {execFileSync,spawn}=require("node:child_process");
const {createHash}=require("node:crypto");
const root=path.resolve(__dirname,"..");
const git=(...args)=>execFileSync("git",args,{cwd:root,encoding:"utf8"}).trim();

function resolveRevision(value){
 if(!/^[a-f0-9]{7,40}$/i.test(value))throw Error("Use explicit commit hashes");
 return git("rev-parse","--verify",value+"^{commit}");
}
function extractRevision(rev,destination){
 fs.mkdirSync(destination);
 const tar=path.join(destination,"source.tar");
 execFileSync("git",["archive","--format=tar","--output="+tar,rev],{cwd:root});
 execFileSync("tar",["-xf",tar,"-C",destination]);
 fs.unlinkSync(tar);
 execFileSync(process.execPath,["scripts/build.js"],{cwd:destination,stdio:"inherit"});
 return path.join(destination,"dist");
}
function runProfile(cli){
 return new Promise((resolve,reject)=>{
  const child=spawn(process.execPath,[cli,"test","browser-tests/session-profile.spec.js","--browser=chromium","--workers=1","--reporter=line"],{cwd:root,env:{...process.env,FORCE_COLOR:"0"}});
  let output="";
  child.stdout.on("data",data=>{output+=data;process.stdout.write(data);});
  child.stderr.on("data",data=>{process.stderr.write(data);});
  child.once("error",reject);
  child.once("close",code=>{
   if(code!==0)return reject(Error("Profile test failed: "+code));
   const matches=[...output.matchAll(/PW_REPEAT_PROFILE (\{[^\r\n]+\})/g)];
   if(matches.length!==1)return reject(Error("Expected exactly one profile record"));
   try{resolve(JSON.parse(matches[0][1]));}catch(error){reject(error);}
  });
 });
}

async function main(){
 const [base,candidate]=process.argv.slice(2);
 if(!base||!candidate)throw Error("Usage: node scripts/compare-profiles.js BASELINE CANDIDATE");
 if(git("status","--porcelain"))throw Error("Run from a clean checkout");
 const revisions=[resolveRevision(base),resolveRevision(candidate)];
 const cli=path.join(path.dirname(require.resolve("@playwright/test/package.json")),"cli.js");
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),"pw-paired-"));
 let server;
 try{
  const roots=revisions.map((rev,i)=>extractRevision(rev,path.join(temp,String(i))));
  let active=roots[0];
  server=http.createServer((req,res)=>{
   try{
    const url=new URL(req.url,"http://127.0.0.1");
    const file=path.resolve(active,"."+decodeURIComponent(url.pathname==="/"?"/index.html":url.pathname));
    if(!file.startsWith(active+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
    const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json"};
    res.writeHead(200,{"Content-Type":types[path.extname(file)]||"application/octet-stream","Cache-Control":"no-store"});
    fs.createReadStream(file).pipe(res);
   }catch{res.writeHead(404).end();}
  });
  await new Promise((resolve,reject)=>{server.once("error",reject);server.listen(8000,"127.0.0.1",resolve);});
  const results=[];
  // ABBA order reduces simple warmup/order bias. Each test launches a fresh context.
  for(const index of [0,1,1,0]){
   active=roots[index];
   results.push({revision:revisions[index],profile:await runProfile(cli)});
  }
  const workloadHash=createHash("sha256").update(fs.readFileSync(path.join(root,"browser-tests/session-profile.spec.js"))).digest("hex");
  console.log("PW_PAIRED_PROFILE "+JSON.stringify({revisions,workloadHash,node:process.version,platform:process.platform,arch:process.arch,results}));
 }finally{
  if(server?.listening)await new Promise(resolve=>server.close(resolve));
  fs.rmSync(temp,{recursive:true,force:true});
 }
}
if(require.main===module)main().catch(error=>{console.error(error.message);process.exitCode=1;});
