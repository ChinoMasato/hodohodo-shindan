import {chromium} from '/home/hatch/workspace/tools/playwright/node_modules/playwright/index.mjs';
const browser=await chromium.launch(); const page=await browser.newPage({viewport:{width:390,height:844},locale:'ja-JP'});
const errors=[]; page.on('pageerror',e=>errors.push(String(e)));
await page.goto('http://127.0.0.1:8765/',{waitUntil:'networkidle'}); await page.waitForTimeout(800);
// language button
console.log('BODY',(await page.locator('body').innerText()).slice(0,300)); await page.locator('header button').first().click(); await page.waitForTimeout(500);
console.log('LANG', (await page.locator('body').innerText()).slice(0,600));
await page.screenshot({path:'/home/hatch/workspace/gogashare-balance-game-20261226/shots/mobile-language.png'});
await page.getByRole('button',{name:/English/}).first().click(); await page.waitForTimeout(500);
console.log('EN', (await page.locator('body').innerText()).slice(0,200));
// menu (icon button top right) click last header button
await page.locator('header button').last().click(); await page.waitForTimeout(600);
console.log('MENU', (await page.locator('body').innerText()).slice(0,800));
await page.screenshot({path:'/home/hatch/workspace/gogashare-balance-game-20261226/shots/mobile-menu.png'});
console.log('errors',errors);
await browser.close();
