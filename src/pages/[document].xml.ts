import release from '../../release.json';
import {seoPages} from '../data/seo';

export function getStaticPaths() {
  return release.public ? [{params:{document:'sitemap'}}] : [];
}
const esc = (s:string) => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function GET() {
  const urls = Object.entries(seoPages).map(([path,page])=>{
    const loc=esc(new URL(path,release.site).href);
    const date=!page.ownLastmod && page.lastmod && release.catalogLastmod ? release.catalogLastmod : page.lastmod;
    return '  <url><loc>'+loc+'</loc>'+(date?'<lastmod>'+esc(date)+'</lastmod>':'')+'</url>';
  });
  return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join('\n')+'\n</urlset>\n',{headers:{'Content-Type':'application/xml; charset=utf-8'}});
}

