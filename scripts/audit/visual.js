async page => {
const metrics=[];
await page.emulateMedia({reducedMotion:'reduce'});
for(const [version,url] of [['before','http://localhost:5174/'],['after','http://localhost:4180/zicom-website/']]) {
 for(const width of [390,1440]) {
  await page.setViewportSize({width,height:900});await page.goto(url);await page.waitForTimeout(500);
  for(const id of ['hero','selection','parts','about','contacts','projects','terms']) {
   const sel=id==='hero'?'.hero':'#'+id; await page.locator(sel).scrollIntoViewIfNeeded();await page.locator(sel).evaluate(e=>e.scrollIntoView({block:'start',behavior:'instant'}));await page.waitForTimeout(800);
   await page.screenshot({path:`output/playwright/audit/${version}-${id}-${width}.png`});
  }
  const height=await page.evaluate(()=>document.body.scrollHeight);for(let y=0;y<height;y+=900){await page.evaluate(y=>scrollTo({top:y,behavior:'instant'}),y);await page.waitForTimeout(80);}await page.waitForTimeout(600);
  metrics.push(await page.evaluate(version=>({version,width:innerWidth,height:document.documentElement.scrollHeight,sections:document.querySelectorAll('main>section').length,overflow:document.documentElement.scrollWidth>innerWidth,buttons:[...document.querySelectorAll('button.text-link')].filter(e=>e.getClientRects().length).map(e=>({label:e.textContent,height:e.getBoundingClientRect().height}))}),version));
  if(width===1440)await page.screenshot({path:`output/playwright/audit/${version}-page.png`,fullPage:true});
 }
}return metrics;
}
