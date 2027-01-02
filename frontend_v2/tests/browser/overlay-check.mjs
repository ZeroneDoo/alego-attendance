// From frontend_v2 run node tests/browser/overlay-check.mjs <path-to-Chrome>
import { pathToFileURL } from "node:url";
import { buildFixture } from "./overlay-build.mjs";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdtempSync,readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { once } from "node:events";

assert.ok(process.argv[2], "Pass the path to Chrome");
const profile=mkdtempSync(join(tmpdir(),"alego-overlay-"));
await buildFixture(profile);
const browser=spawn(process.argv[2],["--headless=new","--disable-background-networking","--no-first-run","--no-default-browser-check","--user-data-dir="+profile,"--remote-debugging-port=0","about:blank"],{windowsHide:true,stdio:"ignore"});
let socket;
try {
  let port;
  for(let i=0;i<100&&!port;i++){
    await wait(100);
    try { port=parseInt(readFileSync(join(profile,"DevToolsActivePort"),"utf8")); } catch {}
  }
  assert.ok(port,"Chrome unavailable");
  const [page]=await (await fetch("http://127.0.0.1:"+port+"/json")).json();
  socket=new WebSocket(page.webSocketDebuggerUrl);
  await once(socket,"open");
  let id=0;
  async function send(method,params={}){
    socket.send(JSON.stringify({method,params,id:++id}));
    for (;;) {
      const [message]=await once(socket,"message",{signal:AbortSignal.timeout(7000)});
      const reply=JSON.parse(message.data);
      if(reply.method==="Runtime.exceptionThrown") throw new Error(reply.params.exceptionDetails.exception?.description.slice(0,250)??reply.params.exceptionDetails.text);
      if(reply.id===id){assert.ifError(reply.error);return reply.result;}
    }
  }
  await send("Runtime.enable");
  const evaluate=async expression=>(await send("Runtime.evaluate",{expression,returnByValue:true})).result.value;
  async function until(test){
    for(let i=0;i<70;i++){if(await evaluate(test))return;await wait(40)}
    throw new Error(test+" "+await evaluate("document.body.innerText.slice(0,160)"));
  }
  const focused = id => until("document.activeElement.id==="+JSON.stringify(id));
  const unlocked="!document.querySelector('[role=dialog],[role=alertdialog],[data-scroll-locked],[inert],[aria-hidden=true]#root') && getComputedStyle(document.body).pointerEvents!=='none'";
  const dialog="[data-slot=dialog-content]";
  const x=dialog+" button[aria-label=Tutup]";
  async function escape(){
    for(const type of ["keyDown","keyUp"]) await send("Input.dispatchKeyEvent",{type,key:"Escape",code:"Escape",windowsVirtualKeyCode:27});
  }
  for(const mobile of [false,true]){
    await send("Emulation.setDeviceMetricsOverride",{mobile,width:mobile?390:1280,height:mobile?730:820,deviceScaleFactor:1});
    await send("Emulation.setTouchEmulationEnabled",{enabled:mobile});
    await send("Emulation.setEmulatedMedia",{features:[{name:"prefers-reduced-motion",value:mobile?"reduce":"no-preference"}]});
    await send("Page.navigate",{url:pathToFileURL(join(profile,"index.html")).href});
    await until("!!document.querySelector('#drawer')");
    console.log(mobile?"touch":"desktop",await evaluate("navigator.userAgent.match(/Chrome\\/[0-9.]+/)[0]"));
    async function click(selector){
      const q="document.querySelector("+JSON.stringify(selector)+")";
      await until("!!"+q);
      const point=await evaluate("(()=>{const e="+q+";e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()");
      await until("(()=>{const e="+q+";const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))&&Math.abs(r.x+r.width/2-"+point.x+")<2})()");
      if(mobile){
        await send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[point]});
        await send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      }else for(const type of ["mousePressed","mouseReleased"])await send("Input.dispatchMouseEvent",{type,...point,button:"left",clickCount:1});
    }
    const closed=async trigger=>{
      await until(unlocked);
      await focused(trigger);
      console.log(trigger,"OK");
    };
    if (!mobile) await evaluate("document.querySelector('#division').addEventListener('mousedown',e=>e.preventDefault(),{once:true})");
    await click("#division");
    await click(dialog+" input");
    await send("Input.insertText",{text:"QA"});
    await click(x);
    await closed("division");
    await click("#navigation");
    await click("#from-navigation");
    await click(x);
    await closed("navigation");
    for(const trigger of ["employee","customer","target"]){
      await click("#"+trigger);
      await click(dialog+" input:not([type=hidden],[type=file])");
      await send("Input.insertText",{text:"QA"});
      await click(x);
      await closed(trigger);
    }
    await click("#drawer");
    await until("!!document.querySelector('[data-slot=sheet-content]')");
    await until("document.querySelector('[data-slot=sheet-content]').getBoundingClientRect().right<=innerWidth+1");
    await until("document.querySelector('[data-slot=sheet-content]').getAnimations().length===0");
    await click("#form");
    await click("button[type=submit]");
    await until("document.activeElement.matches('input[name=name]:invalid')");
    const footerTop = await evaluate("document.querySelector('[data-slot=dialog-footer]').getBoundingClientRect().top");
    if(mobile){
      await evaluate("document.querySelector('form').addEventListener('scrollend',e=>e.target.dataset.settled='yes',{once:true})");
      await send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:170,y:470}]});
      for(const y of [440,395,340,295,240]){
        await send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:170,y}]});
      }
      await send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    }else await click("input[aria-label=Akhir]");
    await until("document.querySelector('form').scrollTop>0");
    assert.equal(await evaluate("document.querySelector('[data-slot=dialog-footer]').getBoundingClientRect().top"),footerTop);
    if(mobile) await until("document.querySelector('form').dataset.settled==='yes'");
    await evaluate("document.querySelector('form').scrollTop=0");
    await click("[role=combobox]");
    await until("!!document.querySelector('[role=option]')");
    await escape();
    await until("!document.querySelector('[role=listbox]')");
    await click("[role=combobox]");
    await click("[role=option]");
    await until("!document.querySelector('[role=listbox]')");
    await click("input[name=name]");
    await send("Input.insertText",{text:"QA"});
    await click("button[type=submit]");
    await until("document.querySelector('output').value==='QA'");
    await focused("form");
    await click("#form");
    await click("[data-slot=dialog-footer] button:first-child");
    await until("document.activeElement.id==='form'");
    await click("#activity");
    await click("input[name=title]");
    await send("Input.insertText",{text:"QA"});
    await evaluate("(()=>{const s=document.querySelector('select[name=type]');s.selectedIndex=1;s.dispatchEvent(new Event('change',{bubbles:true}))})()");
    await click("textarea[name=description]");
    await send("Input.insertText",{text:"Catatan QA"});
    await click("[data-slot=dialog-footer] button[type=submit]");
    await until("document.querySelector('output').value==='QA,QA'");
    await focused("activity");
    await click("#detail");
    await click("#preview");
    await until("document.querySelector('img')?.naturalWidth>0");
    await escape();
    await until("document.activeElement.id==='preview'");
    await click("#confirm");
    await until("!!document.querySelector('[role=alertdialog]')");
    await escape();
    await until("!document.querySelector('[role=alertdialog]')");
    await focused("confirm");
    await click(x);
    await until("!document.querySelector('[data-slot=dialog-content]')");
    await escape();
    await closed("drawer");
    for (let i=0;i<3;i++){
      await click("#division");
      await click(x);
      await closed("division");
    }
  }
} finally {
  if(socket?.readyState===1){socket.send(JSON.stringify({id:999999,method:"Browser.close"}));socket.close()}
  else browser.kill();
}
