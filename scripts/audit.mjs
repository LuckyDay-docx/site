
import fs from 'node:fs/promises';
import { join, relative } from 'node:path';
import { parse } from 'parse5';
import { clinics } from '../src/data/directory.ts';

const release = JSON.parse(await fs.readFile('release.json','utf8'));
const root = 'dist';
const base = new URL(release.public ? release.site : 'https://local.invalid/');
const official = 'https://roszdravnadzor.gov.ru/services/licenses/registry';
async function tree(path) {
  return (await Promise.all((await fs.readdir(path,{withFileTypes:true})).map(d=>d.isDirectory()?tree(join(path,d.name)):join(path,d.name)))).flat();
}
const all = (await tree(root)).map(p=>relative(root,p).replaceAll('\\','/'));
const verificationFile = /^(?:google[0-9a-f]+|yandex_[0-9a-f]+)\.html$/;
const pages = all.filter(p=>p.endsWith('.html')&&!verificationFile.test(p));
const errors = [], titleSet = new Set(), descriptions = new Set(), targets = new Map(), referenced = [];
for (const file of all.filter(p=>verificationFile.test(p))) {
  const text = (await fs.readFile(join(root,file),'utf8')).trim();
  const valid = file.startsWith('google')
    ? text === 'google-site-verification: '+file
    : text.match(/^<html>\s*<head>\s*<meta\s+http-equiv="Content-Type"\s+content="text\/html; charset=UTF-8"\s*\/?>\s*<\/head>\s*<body>Verification: ([0-9a-f]+)<\/body>\s*<\/html>$/i)?.[1] === file.slice('yandex_'.length,-'.html'.length);
  if (!valid) errors.push(file+': invalid site verification file');
}
const comparisonFolder='src/data/comparisons';
const comparisons=(await Promise.all((await fs.readdir(comparisonFolder)).filter(file=>file.endsWith('.json')).map(async file=>JSON.parse(await fs.readFile(join(comparisonFolder,file),'utf8'))))).filter(d=>!d.draft);
const comparisonByPath=new Map(comparisons.map(d=>['/saratov/sravnenie/'+d.slug+'/',d]));
for(const path of comparisonByPath.keys()) if(!pages.includes(path.slice(1)+'index.html')) errors.push(path+': comparison missing');
const profiles=JSON.parse(await fs.readFile('src/data/clinic-profiles.json','utf8'));
const serviceReviews=JSON.parse(await fs.readFile('src/data/service-review-data.json','utf8'));
const profilesByPath=new Map(profiles.map(p=>['/saratov/kliniki/'+p.id+'/',p]));
const clinicSources = clinics.map(c=>c.source);
const sourceLinksByPath = new Map([
  ['/saratov/',clinicSources],
  ['/saratov/ceny/',clinicSources],
  ...[...profilesByPath].map(([path,profile])=>[path,profile.sources.map(source=>source.url)]),
  ...[...comparisonByPath].map(([path,comparison])=>[path,comparison.rows.map(row=>row.source)]),
]);
for(const p of profiles) if(!/^\d{7,18}$/.test(p.reviews.id)||!/^[a-z0-9_]+$/.test(p.reviews.slug)) throw new Error('Invalid approved Yandex profile '+p.id);
for(const [path,p] of profilesByPath) if(!pages.includes(path.slice(1)+'index.html')) errors.push(path+': profile missing');
const pathFor=(file)=>file==='index.html'?'/':('/'+file.replace(/index\.html$/,''));
const attrs = n => Object.fromEntries((n.attrs || []).map(x=>[x.name,x.value]));
function* walk(n) { yield n; for (const c of n.childNodes || []) yield* walk(c); }
const content = n=> n.value ?? (n.childNodes || []).map(content).join('');
const block = /(?:blocadaboli\.ru|alfazdrav\.ru|fomin-clinic\.ru|medguard\.ru|omegaclinic\.ru|palladium-udm\.ru|medprofsar\.ru|sovamed\.ru|klinika-exkluziv\.ru)/i;
for (const file of all.filter(f=>!pages.includes(f)&&/\.(?:html|css|js|json|txt|xml|svg)$/.test(f))) {
  if (block.test(await fs.readFile(join(root,file),'utf8'))) errors.push(file+': commercial domain in output');
}
function verifyFaq(nodes,graph,path){
  const faq=graph.find(g=>g['@type']==='FAQPage');
  const observed=nodes.filter(n=>n.tagName==='section' && attrs(n).class==='faq').flatMap(n=>[...walk(n)].filter(n=>n.tagName==='details')).map(n=>[
    content(n.childNodes.find(c=>c.tagName==='summary')||{}).trim(),
    content(n.childNodes.find(c=>c.tagName==='p')||{}).trim()
  ]);
  if(!observed.length && !faq) return;
  const marked=(faq?.mainEntity??[]).map(q=>[q.name,q.acceptedAnswer?.text]);
  if(JSON.stringify(observed)!==JSON.stringify(marked)) errors.push(path+': visible FAQ differs from JSON-LD');
}
for (const file of pages) {
  const page = pathFor(file);
  const html=await fs.readFile(join(root,file),'utf8');
  const nodes=[...walk(parse(html,{sourceCodeLocationInfo:true}))];
  const allowedSources=new Set(sourceLinksByPath.get(page));
  const sourcesFound=new Set();
  const sourceAttributes=[];
  for(const node of nodes) {
    if(node.tagName!=='a') continue;
    const {href,rel}=attrs(node);
    if(!allowedSources.has(href)) continue;
    sourcesFound.add(href);
    if(!rel?.split(/\s+/).includes('nofollow')) errors.push(page+': missing nofollow on source '+href);
    sourceAttributes.push(node.sourceCodeLocation.attrs.href);
  }
  for(const source of allowedSources) if(!sourcesFound.has(source)) errors.push(page+': missing source link '+source);
  let htmlWithoutSources=html;
  for(const {startOffset,endOffset} of sourceAttributes.sort((a,b)=>b.startOffset-a.startOffset)) {
    htmlWithoutSources=htmlWithoutSources.slice(0,startOffset)+htmlWithoutSources.slice(endOffset);
  }
  if(block.test(htmlWithoutSources)) errors.push(page+': commercial domain outside a source link');
  const ids = nodes.map(n=>attrs(n).id).filter(Boolean);
  targets.set(page,new Set(ids));
  if(ids.length !== new Set(ids).size) errors.push(page+': duplicate id');
  if(nodes.filter(n=>n.tagName==='h1').length!==1) errors.push(page+': expected exactly one H1');
  const title=content(nodes.find(n=>n.tagName==='title')||{});
  if(!title||titleSet.has(title)) errors.push(page+': missing or duplicate title'); titleSet.add(title);
  const meta = key => attrs(nodes.find(n=>n.tagName==='meta'&&(attrs(n).name===key||attrs(n).property===key))||{}).content;
  const description=meta('description');
  if(!description||descriptions.has(description)) errors.push(page+': missing or duplicate description'); descriptions.add(description);
  if(meta('og:title')!==title||meta('og:description')!==description) errors.push(page+': Open Graph mismatch');
  const expectedIndex = release.public && file!=='404.html';
  const canonical=nodes.filter(n=>n.tagName==='link'&&attrs(n).rel==='canonical').map(n=>attrs(n).href);
  const robots=meta('robots')?.includes('noindex')||false;
  if(expectedIndex ? (canonical.length!==1||canonical[0]!==new URL(page,base).href||robots||meta('og:url')!==canonical[0]||meta('og:image')!==new URL('/share.png',base).href) : (!robots||canonical.length||meta('og:url'))) errors.push(page+': indexing metadata mismatch');
  const profile=profilesByPath.get(page);
  const reviewButtons=nodes.filter(n=>attrs(n)['data-review-id']!==undefined);
  const allowedReviews=profile?'https://yandex.ru/maps/org/'+profile.reviews.slug+'/'+profile.reviews.id+'/reviews/':'';
  if(profile ? (reviewButtons.length!==1||attrs(reviewButtons[0])['data-review-id']!==profile.reviews.id||!nodes.some(n=>n.tagName==='a'&&attrs(n).href===allowedReviews)) : reviewButtons.length!==0) errors.push(page+': incorrect Yandex reviews block');
  const reviewSources=page==='/saratov/servis/'?profiles.flatMap(p=>['https://yandex.ru/maps/org/'+p.reviews.slug+'/'+p.reviews.id+'/reviews/',serviceReviews.branches[p.id]?.gis].filter(Boolean)):[];
  let graph=[];
  for(const n of nodes) {
    const a=attrs(n);
    if(['iframe','object','embed','base','form'].includes(n.tagName)) errors.push(page+': disallowed element '+n.tagName);
    if(n.tagName==='meta'&&a['http-equiv']?.toLowerCase()==='refresh') errors.push(page+': meta refresh');
    if(n.tagName==='script'&&a.type==='application/ld+json'){
      try{
        const ld=JSON.parse(content(n)); if(ld['@context']!=='https://schema.org'||!Array.isArray(ld['@graph'])) throw new Error();
        graph=ld['@graph'];
      }catch{errors.push(page+': invalid JSON-LD graph');}
    }
    if(a.srcset || a.ping || a['data-url']) errors.push(page+': unsupported URL attribute');
    for(const k of ['href','src','action','poster']) {
      const val=a[k]; if(val===undefined) continue;
      if(n.tagName==='a'&&k==='href'&&(reviewSources.includes(val)||allowedReviews===val)&&!a.rel?.split(/\s+/).includes('nofollow')) errors.push(page+': missing nofollow on review link');
      if(n.tagName==='a'&&k==='href'&&(val===official || allowedSources.has(val) || reviewSources.includes(val) || (allowedReviews&&val===allowedReviews) || release.public && val==='mailto:'+release.email)) continue;
      let url;
      try{url=new URL(val,new URL(page,base));}catch{errors.push(page+': malformed '+val);continue;}
      if(url.origin!==base.origin) {errors.push(page+': external '+val); continue;}
      referenced.push([page,url.pathname,url.hash.slice(1)]);
    }
  }
  if(file!=='404.html'&&!graph.some(g=>['WebPage','CollectionPage'].includes(g['@type']))) errors.push(page+': missing page schema');
  if(page==='/saratov/servis/' && (nodes.filter(n=>attrs(n)['data-service-branch']).length!==profiles.length||nodes.some(n=>attrs(n)['data-service-branch']&&attrs(n)['data-service-score']!==undefined&&!serviceReviews.branches[attrs(n)['data-service-branch']]?.sample?.complete)||graph.some(g=>g.aggregateRating||g.review))) errors.push(page+': invalid review comparison');
  if(profile && (graph.filter(g=>g['@type']==='MedicalClinic').length!==1 || graph.some(g=>g.aggregateRating||g.review))) errors.push(page+': invalid clinic schema or imported reviews markup');
  if(['/saratov/','/saratov/ceny/'].includes(page)){
    const comparison=nodes.find(n=>attrs(n)['data-prices']!==undefined);
    const options=nodes.filter(n=>n.tagName==='option'&&attrs(n).selected!==undefined);
    const rows=nodes.filter(n=>n.tagName==='tr'&&attrs(n).id&&attrs(n)['data-first']!==undefined);
    if(!comparison||attrs(comparison)['data-price-mode']!=='first'||!rows.length||options.length!==1||attrs(options[0]).value!=='first') errors.push(page+': published first-visit price must be the default');
    const price=n=>attrs(n)['data-first']?Number(attrs(n)['data-first']):Infinity;
    if(rows.some((n,i)=>i>0&&(price(rows[i-1])>price(n)||(price(rows[i-1])===price(n)&&attrs(rows[i-1])['data-name'].localeCompare(attrs(n)['data-name'],'ru')>0)))) errors.push(page+': server price order mismatch');
    for(const row of rows.filter(r=>price(r)!==Infinity&&attrs(r)['data-base']!==attrs(r)['data-first'])){
      if(![...walk(row)].some(n=>attrs(n).class==='promo-label'&&content(n)==='Акция')) errors.push(page+': unlabelled promo '+attrs(row).id);
    }
  }
  if(page==='/saratov/'){
    for(const key of ['first','follow']){
      const rows=nodes.filter(n=>n.tagName==='tr'&&attrs(n).id&&attrs(n)['data-'+key]);
      const levels=[...new Set(rows.map(n=>Number(attrs(n)['data-'+key])))].sort((a,b)=>a-b).slice(0,3);
      const expected=rows.filter(n=>levels.includes(Number(attrs(n)['data-'+key]))).map(n=>attrs(n).id).sort();
      const rankRows=nodes.filter(n=>attrs(n)['data-rank-key']===key);
      if(JSON.stringify(expected)!==JSON.stringify(rankRows.map(n=>attrs(n)['data-ranked-clinic']).sort())) errors.push(page+': invalid shortlist for '+key);
      for(const row of rankRows){
        const id=attrs(row)['data-ranked-clinic']; const match=rows.find(n=>attrs(n).id===id);
        if(!match||Number(content(row.childNodes.find(c=>c.tagName==='td')||{}))!==levels.indexOf(Number(attrs(match)['data-'+key]))+1) errors.push(page+': invalid place for '+id);
      }
    }
  }
  const service=comparisonByPath.get(page);
  if(service){
    const comparison=nodes.find(n=>attrs(n)['data-service-comparison']!==undefined);
    const rows=nodes.filter(n=>n.tagName==='tr'&&attrs(n)['data-service-id']!==undefined);
    const options=nodes.filter(n=>n.tagName==='option'&&attrs(n).selected!==undefined);
    const amount=r=>r.prices[service.defaultColumn]?.amount??Infinity;
    const expected=[...service.rows].sort((a,b)=>(amount(a)-amount(b))||a.name.localeCompare(b.name,'ru'));
    const levels=[...new Set(expected.map(amount).filter(Number.isFinite))];
    if(!comparison||attrs(comparison)['data-default']!==service.defaultColumn||options.length!==1||attrs(options[0]).value!==service.defaultColumn||rows.length!==expected.length) errors.push(page+': incorrect default comparison');
    for(let i=0;i<rows.length;i++){
      const row=rows[i], data=expected[i];
      if(!data||attrs(row)['data-service-id']!==data.id||Number(attrs(row)['data-position']??0)!==levels.indexOf(amount(data))+1) errors.push(page+': incorrect price rank/order');
      if(!data) continue;
      for(const field of service.columns){
        const cell=[...walk(row)].find(n=>attrs(n)['data-service-column']===field.id);
        const price=data.prices[field.id];
        if(!cell||Number(attrs(cell)['data-amount']??0)!==(price?.amount??0)||(price?.kind==='promo'&&!content(cell).includes(price.note))) errors.push(page+': mismatched quote for '+data.id);
      }
    }
    const list=graph.find(g=>g['@type']==='ItemList');
    if(list?.numberOfItems!==expected.length||graph.some(g=>g.aggregateRating||g.review)) errors.push(page+': incorrect comparison schema');
    if(!nodes.some(n=>n.tagName==='time'&&attrs(n).datetime===service.checked)) errors.push(page+': missing check date');
  }
  const crumbs=graph.find(g=>g['@type']==='BreadcrumbList')?.itemListElement ?? [];
  if(expectedIndex && page!=='/') {
    const crumbNav=nodes.find(n=>n.tagName==='nav'&&attrs(n)['aria-label']==='Хлебные крошки');
    const crumbNames=[...walk(crumbNav||{})].filter(n=>n.tagName==='li').map(content);
    if(crumbs.length<2||crumbs.at(-1)?.item!==canonical[0]||JSON.stringify(crumbNames)!==JSON.stringify(crumbs.map(c=>c.name))) errors.push(page+': breadcrumb mismatch');
  }
  verifyFaq(nodes,graph,page);
}
for(const [page,p,hash] of referenced) {
  if(!targets.has(p)&&!all.includes(p.slice(1))) errors.push(page+': missing target '+p);
  else if(hash&&targets.has(p)&&!targets.get(p).has(hash)) errors.push(page+': missing fragment '+p+'#'+hash);
}
const robotsText=await fs.readFile(join(root,'robots.txt'),'utf8');
if (release.public) {
  const indexable=pages.filter(f=>f!=='404.html').map(pathFor).map(p=>new URL(p,base).href);
  const sitemap=all.includes('sitemap.xml')?await fs.readFile(join(root,'sitemap.xml'),'utf-8'):'';
  const loc=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
  if(loc.length!==indexable.length||loc.some(x=>!indexable.includes(x))||new Set(loc).size!==loc.length) errors.push('Sitemap does not match indexable pages');
  for(const [path,d] of comparisonByPath) if(!sitemap.includes('<loc>'+new URL(path,base).href+'</loc><lastmod>'+d.checked+'</lastmod>')) errors.push(path+': wrong comparison sitemap date');
  if(robotsText.includes('Disallow: /') || !robotsText.includes(new URL('/sitemap.xml',base).href) || !all.includes('share.png')) errors.push('Public robots / share image configuration');
} else if (!robotsText.includes('Disallow: /')||all.includes('sitemap.xml')) errors.push('Preview indexing gate');
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}
else console.log('Audit OK: '+pages.length+' HTML pages, '+referenced.length+' local references; metadata, structured data and FAQ checked; '+(release.public?'public sitemap: '+(pages.length-1)+' URLs':'preview blocked from indexing'));



