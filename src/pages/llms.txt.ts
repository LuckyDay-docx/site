import release from '../../release.json';
import {seoPages} from '../data/seo';
import {comparisons,comparisonPath} from '../data/comparisons';
const featured=['/saratov/','/saratov/servis/',...comparisons.map(d=>comparisonPath(d.slug)),'/metodika/','/redakciya/','/spravochnik/'];
export const GET = () => new Response('# Сравни клиники\n\n> Справочник о платных медицинских услугах в Саратове: цены из открытых прайсов.\n\n'+featured.map(path=>'- ['+seoPages[path].label+']('+(release.public?new URL(path,release.site).href:path)+'): '+seoPages[path].description).join('\n')+'\n',{headers:{'Content-Type':'text/plain; charset=utf-8'}});

