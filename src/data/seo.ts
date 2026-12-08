import release from '../../release.json';
import { comparisons } from './comparisons';
import {cities,cityPath,comparisonCity,comparisonPath,defaultCity} from './cities';
import { guides } from './guides';
import { checked, pricesChecked, getClinic } from './directory';
import { clinicProfiles, clinicProfilePath } from './profiles';
import { cityFaq, pricesFaq, type FaqEntry } from './faq';

export const siteName = 'Сравни клиники';
type Crumb = {name:string; path:string};
type Entry = {title:string; description:string; label:string; type?:'CollectionPage'|'Article'; lastmod?:string; ownLastmod?:boolean; faq?:FaqEntry[]; parents?:Crumb[]};
const city = {name:defaultCity.name,path:cityPath(defaultCity.id)};
const guidesRoot = {name:'Справочник',path:'/spravochnik/'};
const pages = {
  '/': {title:'Сравни клиники — сравнение цен на приём по городам',description:'Сравните цены на приём невролога и травматолога-ортопеда в Саратове, Оренбурге, Челябинске, Москве и Санкт-Петербурге.',label:'Главная',type:'CollectionPage',lastmod:'2026-12-08',ownLastmod:true},
  '/saratov/': {title:'Клиники неврологии в Саратове: сравнение врачей и цен',description:'Выберите клинику неврологии в Саратове. Адреса филиалов, условия платного приёма, цены и ссылки на каталог врачей и отзывы о сервисе.',label:'Саратов',type:'CollectionPage',lastmod:pricesChecked,faq:cityFaq},
  '/saratov/nevrologi/': {title:'Неврологи в Саратове — взрослые врачи и адреса приёма',description:'Ищете взрослого невролога в Саратове? Найдите врача по фамилии или клинике, проверьте адрес приёма и сравните цены на консультацию.',label:'Неврологи',parents:[city],type:'CollectionPage',lastmod:'2026-12-08',ownLastmod:true},
  '/saratov/ceny/': {title:'Цены на приём невролога в Саратове — сравнение клиник',description:'Сколько стоит платный приём невролога в Саратове? Сравните первичный и повторный тарифы, цены с акциями и без. Указана дата проверки.',label:'Цены на приём',parents:[city],type:'CollectionPage',lastmod:pricesChecked,faq:pricesFaq},
  '/saratov/servis/': {title:'Отзывы о клиниках Саратова — запись и обслуживание',description:'Что пациенты пишут о записи к неврологу, ожидании и работе администраторов. Отзывы о филиалах клиник Саратова в Яндекс Картах и 2ГИС.',label:'Сервис по отзывам',parents:[city],type:'CollectionPage',lastmod:'2026-12-08',ownLastmod:true},
  '/metodika/': {title:'Методика сравнения клиник и цен',description:'Как мы отбираем клиники и тарифы, что означают пропуски в таблице и почему место по цене не равно оценке лечения.',label:'Методика',lastmod:'2026-12-08',ownLastmod:true},
  '/redakciya/': {title:'Редакция и исправления',description:'Кто отвечает за данные «Сравни клиники», как предложить исправление цены или адреса и как учитывается конфликт интересов.',label:'Редакция',lastmod:'2026-12-08',ownLastmod:true},
  '/spravochnik/': {title:'Справочник пациента: цены, запись и адреса',description:'Практические инструкции: как сравнить клиники, уточнить цену и филиал, проверить лицензию и подготовиться к платному визиту.',label:'Справочник',type:'CollectionPage',lastmod:'2026-12-08',ownLastmod:true},
} satisfies Record<string,Entry>;
const articles = Object.fromEntries(guides.map(g=>['/spravochnik/'+g.slug+'/',{title:g.title,description:g.description,label:g.title,type:'Article',parents:[guidesRoot],lastmod:g.lastmod,ownLastmod:true} satisfies Entry]));
const profiles=Object.fromEntries(clinicProfiles.map(p=>{
  const name=getClinic(p.id).name;
  return [clinicProfilePath(p.id),{
    title:name+' в Саратове — цены, врачи и отзывы',
    description:p.id==='blokada-boli'
      ? '«Блокада Боли» в Саратове. Врачи, цены на приём, адрес и часы работы филиала. Краткий пересказ отзывов и ссылка на отзывы в Яндекс Картах.'
      : p.intro,
    label:name,parents:[city],lastmod:checked,
  } satisfies Entry];
}));
const cityPages=Object.fromEntries(cities.filter(c=>c.id!==defaultCity.id).map(c=>[
  cityPath(c.id),
  {
    title:'Сравнение цен клиник '+c.location,
    description:'Сравнение клиник '+c.location+' по направлениям. Найдите цены на платный приём невролога и травматолога-ортопеда, адреса и дату сверки.',
    label:c.name,type:'CollectionPage',
    lastmod:comparisons.filter(d=>comparisonCity(d).id===c.id).map(d=>d.checked).sort().at(-1),
    ownLastmod:true,
  } satisfies Entry,
]));
const servicePages=Object.fromEntries(comparisons.map(d=>{
  const location=comparisonCity(d);
  return [comparisonPath(d),{title:d.title,description:d.description,label:d.label,type:'CollectionPage',parents:[{name:location.name,path:cityPath(location.id)}],lastmod:d.checked,ownLastmod:true,faq:d.faq} satisfies Entry];
}));
export const seoPages: Record<string,Entry> = {...pages,...cityPages,...articles,...profiles,...servicePages};
export function pageLastmod(page: Entry) {
  return page.lastmod && (page.ownLastmod ? page.lastmod : release.catalogLastmod || page.lastmod);
}
const notFound: Entry = {title:'Страница не найдена',description:'Запрошенной страницы нет. Перейдите к сравнению клиник или на главную.',label:'Страница не найдена'};
export function pageSeo(path:string, noindex=false):Entry {
  if (noindex) return notFound;
  const entry=seoPages[path];
  if (!entry) throw new Error('Нет SEO-настроек для '+path);
  return entry;
}
export function breadcrumbs(path:string,entry:Entry):Crumb[] {
  return path==='/' ? [] : [{name:'Главная',path:'/'},...(entry.parents||[]),{name:entry.label,path}];
}


