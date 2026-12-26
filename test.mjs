process.env.PLAYWRIGHT_BROWSERS_PATH = `${process.env.HOME}/workspace/tools/playwright/browsers`;
import {chromium} from '/home/hatch/workspace/tools/playwright/node_modules/playwright/index.mjs';
import fs from 'node:fs';
const base='http://127.0.0.1:8765/';
const out='/home/hatch/workspace/gogashare-balance-game-20261226/shots';
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch();
async function run(name,viewport){
 const page=await browser.newPage({viewport,locale:'ja-JP'});
 const errors=[]; page.on('console',m=>{if(m.type()==='error')errors.push(m.text())}); page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(base,{waitUntil:'networkidle'});
 await page.waitForTimeout(1200);
 await page.screenshot({path:`${out}/${name}-title.png`});
 const titleText=await page.locator('body').innerText();
 // click start (text スタート or Start)
 const start=page.getByRole('button',{name:/スタート|Start/}).first();
 await start.click();
 await page.waitForTimeout(800);
 await page.screenshot({path:`${out}/${name}-q1.png`});
 const q1=await page.locator('body').innerText();
 for(let i=0;i<5;i++){
   // choose middle/moderate choice: buttons containing moderate labels? click second large choice button by evaluating visible buttons
   const buttons=page.locator('button');
   const count=await buttons.count();
   let clicked=false;
   const texts=[];
   for(let j=0;j<count;j++){const t=(await buttons.nth(j).innerText().catch(()=>'' )).trim(); texts.push(t);}
   // moderate labels ja/en
   const prefs=['タイマーで切り上げる','お気に入りを少しだけ','決めた時間にぐっすり','区切りをつけて満足','気分よくバランスよく','Wrap up','favorite portion','Cozy on-time','Happy pause','Easy happy'];
   for(const p of prefs){const idx=texts.findIndex(t=>t.includes(p)); if(idx>=0){await buttons.nth(idx).click(); clicked=true; break;}}
   if(!clicked) throw new Error('choice not found q'+i+' texts='+JSON.stringify(texts));
   await page.waitForTimeout(700);
 }
 await page.waitForTimeout(2500);
 await page.screenshot({path:`${out}/${name}-result.png`});
 const result=await page.locator('body').innerText();
 const retry=page.getByRole('button',{name:/もう一度|Try Again/}).first();
 await retry.click(); await page.waitForTimeout(800);
 await page.screenshot({path:`${out}/${name}-retry.png`});
 const afterRetry=await page.locator('body').innerText();
 console.log(JSON.stringify({name,errors,titleText:titleText.slice(0,300),q1:q1.slice(0,300),result:result.slice(0,500),afterRetry:afterRetry.slice(0,300)},null,2));
 await page.close();
}
await run('desktop',{width:1280,height:800});
await run('mobile',{width:390,height:844});
await browser.close();
