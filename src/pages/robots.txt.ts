import release from '../../release.json';
export const GET = () => new Response(release.public ? 'User-agent: *\nAllow: /\nSitemap: '+new URL('/sitemap.xml',release.site).href+'\n' : 'User-agent: *\nDisallow: /\n', {headers:{'Content-Type':'text/plain; charset=utf-8'}});

