import assert from "node:assert/strict";
import { chromium } from "playwright";
const base = process.env.PORTFOLIO_URL || "http://127.0.0.1:3105";
const browser = await chromium.launch(process.env.BROWSER_EXECUTABLE ? {executablePath:process.env.BROWSER_EXECUTABLE} : {});
const context = await browser.newContext({viewport:{width:390,height:844}});
const page = await context.newPage();
const errors = [];
page.on("pageerror",e=>errors.push(e.message));
const post = (action, fields={}, origin=base, request=context.request)=>request.post(base+"/api/admin",{headers:{origin},data:{action,...fields}});
try {
  assert.equal((await context.request.get(base+"/api/admin")).status(),401);
  assert.equal((await post("savePost",{title:"Forbidden"})).status(),401);
  assert.equal((await post("login",{password:"test-only-password-1234"},"https://wrong.example")).status(),403);
  await page.goto(base+"/admin");
  await page.getByLabel("Admin password").fill("incorrect");
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  await page.getByRole("alert").filter({hasText:"Incorrect password"}).waitFor();
  await page.getByLabel("Admin password").fill("test-only-password-1234");
  await page.getByRole("button",{name:"Sign in",exact:true}).click();
  await page.getByRole("heading",{name:"New article"}).waitFor();
  await page.getByLabel("Title", {exact:true}).fill("Test article — long title for responsive testing");
  await page.getByLabel("Summary").fill("A private test summary.");
  await page.getByLabel("Category",{exact:true}).fill("Engineering");
  await page.getByLabel("Tags (comma-separated)").fill("C#, tools, testing");
  await page.getByLabel("Markdown body").fill("## Test heading\n\nA **test** with [unsafe](javascript:alert(1)).\n\n<script>alert('no')</script>\n\n```js\nconst a = 'long_line_"+ "x".repeat(150)+"';\n```");
  await page.getByRole("button",{name:"Preview article"}).click();
  await page.locator(".admin-preview h2",{hasText:"Test heading"}).waitFor();
  await page.getByRole("button",{name:"Save draft"}).click();
  await page.getByRole("status",{name:""}).filter({hasText:"Draft saved"}).waitFor();
  let saved = await (await context.request.get(base+"/api/admin")).json();
  const entry = saved.posts[0];
  assert.equal(entry.status,"draft");
  assert.equal((await context.request.get(base+"/blog/"+entry.slug)).status(),404);
  const listDraft = await context.request.get(base+"/blog");
  assert(!(await listDraft.text()).includes(entry.title));
  await page.getByRole("button",{name:/Test article/}).click();
  await page.getByLabel("Visibility").selectOption("published");
  await page.getByRole("button",{name:"Publish changes"}).click();
  await page.getByRole("status").filter({hasText:"Published successfully"}).waitFor();
  await page.getByRole("button",{name:"Playlists",exact:true}).click();
  await page.getByLabel("Title",{exact:true}).fill("Test playlist");
  await page.getByLabel("Music URL").fill("https://open.spotify.com/playlist/37i9dQZF1DX4JAvHpjipBk");
  await page.getByLabel("Mood").fill("Focus");
  await page.getByLabel("Visibility").selectOption("published");
  await page.getByRole("button",{name:"Publish changes"}).click();
  await page.getByRole("status").filter({hasText:"Published successfully"}).waitFor();
  assert.equal((await post("savePlaylist",{title:"bad",url:"https://evil.example",description:"",mood:"",status:"published"})).status(),400);
  await page.goto(base+"/blog");
  await page.getByRole("link",{name:entry.title}).waitFor();
  await page.getByLabel("Search posts").fill("no matching thing");
  await page.getByText("No posts match your search.").waitFor();
  await page.getByLabel("Search posts").fill("test");
  await page.getByRole("link",{name:entry.title}).click();
  await page.locator("article h2",{hasText:"Test heading"}).waitFor();
  assert.equal(await page.locator('a[href^="javascript:"]').count(),0);
  assert.equal(await page.locator("article script").count(),0);
  for(const path of ["/blog","/blog/"+entry.slug,"/playlist","/admin"]){
    await page.goto(base+path);
    for(const width of [240,280,320,390,768,1024,1280,1281,1920]){
      await page.setViewportSize({width,height:844});
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1);
      assert(!overflow,path+" overflows at "+width);
      await page.evaluate(()=>{for(const el of document.querySelectorAll("*"))if(["flex","inline-flex"].includes(getComputedStyle(el).display))el.style.setProperty("gap","0px","important");});
      assert(!(await page.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth+1)),path+" legacy overflow at "+width);
      const collisions = await page.evaluate(()=>{
        const problems=[];
        for(const [selector,min] of [[".content-list",12],[".content-actions",6],[".content-tags",6],[".admin-form",12],[".admin-grid",12],[".admin-entry-list",6]]){
          for(const group of document.querySelectorAll(selector)){
            const rects=[...group.children].map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
            for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
              const a=rects[i],b=rects[j];
              if(Math.max(b.left-a.right,a.left-b.right,b.top-a.bottom,a.top-b.bottom)<min-.75)problems.push(selector);
            }
          }
        }
        return problems;
      });
      assert.deepEqual(collisions,[],path+" insufficient spacing at "+width);
      if(width===390 && process.env.CONTENT_SCREENSHOTS) await page.screenshot({path:process.env.CONTENT_SCREENSHOTS+"/"+(path==="/blog"?"blog":path.startsWith("/blog/")?"article":path.slice(1))+".png",fullPage:true});
    }
  }
  await page.goto(base+"/playlist");
  await page.getByText("Test playlist",{exact:true}).waitFor();
  assert.equal(await page.locator("iframe").count(),0);
  await page.route("https://open.spotify.com/embed/**",route=>route.fulfill({body:"Mock player"}));
  await page.getByRole("button",{name:"Load player"}).click();
  assert.equal(await page.locator("iframe").getAttribute("src"),"https://open.spotify.com/embed/playlist/37i9dQZF1DX4JAvHpjipBk");
  await page.goto(base+"/admin");
  await page.getByRole("button",{name:/Test article/}).click();
  page.on("dialog",dialog=>dialog.accept());
  await page.getByRole("button",{name:"Delete",exact:true}).click();
  await page.getByRole("status").filter({hasText:"Entry deleted"}).waitFor();
  assert.equal((await context.request.get(base+"/blog/"+entry.slug)).status(),404);
  await page.getByRole("button",{name:"Sign out"}).click();
  await page.getByRole("button",{name:"Sign in",exact:true}).waitFor();
  assert.equal((await context.request.get(base+"/api/admin")).status(),401);
  assert.deepEqual(errors,[]);
  console.log("PASS: authentication, CSRF, private drafts, Markdown sanitization, publishing, search, musical links, lazy embeds, deletion, logout and responsive pages.");
} finally {await browser.close();}
