// Node 22+, Chrome and ffmpeg. No browser or encoder downloads.
import {spawn, spawnSync} from 'node:child_process';
import {once} from 'node:events';
import {mkdir, mkdtemp, rm, writeFile, rename, readdir} from 'node:fs/promises';
import {tmpdir, homedir} from 'node:os';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createServer} from 'vite';

const root=fileURLToPath(new URL('../',import.meta.url));
const out=resolve(root,'../_claude/film');
const fps=30;
const stillsOnly=process.argv.includes('--stills');
const selected=process.argv.find(x=>['reel','wide'].includes(x));
const times=(process.env.STILLS||'1,4,7,10,14').split(',').map(Number);
const cache=join(homedir(),'.npm/_npx');
const bins=(await readdir(cache).catch(()=>[])).map(k=>join(cache,k,'node_modules/ffmpeg-static/ffmpeg'));
const ffmpeg=[process.env.FFMPEG_PATH,'ffmpeg',...bins].find(bin=>bin&&spawnSync(bin,['-version']).status===0);
const chrome=[process.env.CHROME_PATH,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','google-chrome','chromium','chromium-browser'].find(bin=>bin&&spawnSync(bin,['--version']).status===0);
if (!chrome || (!ffmpeg&&!stillsOnly)) throw Error('Missing Chrome or ffmpeg. Set CHROME_PATH and FFMPEG_PATH to existing binaries.');

// Pipe-only Chrome DevTools Protocol. Nothing is exposed over a debugging port.
function connect(child) {
  const pending=new Map();
  let next=0, buffer='';
  child.stdio[4].setEncoding('utf8');
  child.stdio[4].on('data',chunk=>{
    buffer+=chunk;
    let end;
    while ((end=buffer.indexOf('\0'))!==-1) {
      const msg=JSON.parse(buffer.slice(0,end));
      buffer=buffer.slice(end+1);
      const cb=pending.get(msg.id);
      if (!cb) continue;
      pending.delete(msg.id);
      if(msg.error) cb.reject(Error(msg.error.message));
      else cb.resolve(msg.result);
    }
  });
  child.on('exit',()=>{for (const cb of pending.values()) cb.reject(Error('Chrome exited'));});
  return (method,params={},sessionId)=>new Promise((resolve,reject)=>{
    const id=++next;
    pending.set(id,{resolve,reject});
    child.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
  });
}

async function render(format) {
  const [width,height]=format==='wide'?[1920,1080]:[1080,1920];
  const {targetId}=await send('Target.createTarget',{url:'about:blank'});
  const {sessionId}=await send('Target.attachToTarget',{targetId,flatten:true});
  const call=(method,params)=>send(method,params,sessionId);
  const evaluate=async expression=>{
    const res=await call('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
    if (res.exceptionDetails) throw Error(res.exceptionDetails.exception?.description||res.exceptionDetails.text);
    return res.result.value;
  };
  await call('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
  await call('Page.navigate',{url:server.resolvedUrls.local[0]+'film.html?format='+format});
  let duration;
  for(let i=0;i<300&&!duration;i++){
    await new Promise(r=>setTimeout(r,100));
    duration=await evaluate("window.film?.error || (window.film?.ready && window.film.duration)");
    if(typeof duration==='string') throw Error(duration);
  }
  if (!duration) throw Error('Film failed to preload within 30 seconds');
  async function capture(t){
    await evaluate(`(async()=>{window.film.seek(${Number(t)}); await document.querySelector('#cupImage').decode(); document.querySelector('svg').getBoundingClientRect()})()`);
    const {data}=await call('Page.captureScreenshot',{format:'png',fromSurface:true,optimizeForSpeed:true});
    return Buffer.from(data,'base64');
  }
  for(const t of times) await writeFile(join(out,'stills',format+'-'+t+'s.png'),await capture(t));
  console.log(format,'stills ready');
  if(!stillsOnly){
    const name=join(out,'sipchaos-film-'+format+'.mp4');
    const temp=name+'.part.mp4';
    const proc=spawn(ffmpeg,['-y','-hide_banner','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',temp],{stdio:['pipe','ignore','inherit']});
    const exit=once(proc,'close');
    try {
      for(let n=0;n<Math.round(duration*fps);n++){
        const png=await capture(n/fps);
        if(proc.stdin.destroyed)throw Error('ffmpeg closed the input pipe');
        if(!proc.stdin.write(png)) await once(proc.stdin,'drain');
        if((n+1)%90===0) console.log(format,n+1,'frames');
      }
      proc.stdin.end();
      const [code]=await exit;
      if(code!==0) throw Error('ffmpeg exited with '+code);
      await rename(temp,name);
      console.log(name);
    } finally {if(proc.exitCode===null) proc.kill();}
  }
  await send('Target.closeTarget',{targetId});
}

await mkdir(join(out,'stills'),{recursive:true});
const profile=await mkdtemp(join(tmpdir(),'sip-film-'));
const server=await createServer({root,logLevel:'error',configFile:false,server:{host:'127.0.0.1',port:5186,hmr:false,open:false}});
await server.listen();
const child=spawn(chrome,['--headless=new','--no-first-run','--no-default-browser-check','--disable-background-networking','--hide-scrollbars','--force-color-profile=srgb','--remote-debugging-pipe','--user-data-dir='+profile],{stdio:['ignore','ignore','ignore','pipe','pipe']});
const send=connect(child);
try {
  for(const format of selected?[selected]:['reel','wide']) await render(format);
} finally {
  if(child.exitCode===null) {
    const closed=once(child,'close');
    await send('Browser.close').catch(()=>{});
    await closed;
  }
  await server.close();
  await rm(profile,{recursive:true,force:true,maxRetries:3});
}
