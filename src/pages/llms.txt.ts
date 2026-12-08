import release from '../../release.json';
import {seoPages,siteName} from '../data/seo';
import {comparisons,comparisonPath} from '../data/comparisons';
import {cities,cityPath,defaultCity} from '../data/cities';
const groups=[
  {heading:'Сравнение клиник и услуг',paths:['/saratov/','/saratov/ceny/','/saratov/nevrologi/','/saratov/servis/',...cities.filter(city=>city.id!==defaultCity.id).map(city=>cityPath(city.id)),...comparisons.map(comparisonPath)]},
  {heading:'Карточки клиник',paths:Object.keys(seoPages).filter(path=>path.startsWith('/saratov/kliniki/'))},
  {heading:'Методика и справочник',paths:['/metodika/','/redakciya/','/spravochnik/']},
];
const link=(path:string)=>{
  const page=seoPages[path];
  const url=release.public?new URL(path,release.site).href:path;
  return `- [${page.title}](${url}): ${page.description}`;
};
export const GET = () => new Response([
  '# '+siteName,
  '> Справочник о платных медицинских услугах по городам. Дата сверки и условия тарифов указаны на страницах сравнений.',
  ...groups.map(({heading,paths})=>`## ${heading}\n\n${paths.map(link).join('\n')}`),
].join('\n\n')+'\n',{headers:{'Content-Type':'text/plain; charset=utf-8'}});

