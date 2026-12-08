import { comparisons, comparisonPath } from './comparisons';
import { guides } from './guides';
import { checked, pricesChecked, getClinic } from './directory';
import { clinicProfiles, clinicProfilePath } from './profiles';
import { cityFaq, pricesFaq, type FaqEntry } from './faq';

export const siteName = 'Сравни клиники';
type Crumb = {name:string; path:string};
type Entry = {title:string; description:string; label:string; type?:'CollectionPage'|'Article'; lastmod?:string; ownLastmod?:boolean; faq?:FaqEntry[]; parents?:Crumb[]};
const city = {name:'Саратов',path:'/saratov/'};
const guidesRoot = {name:'Справочник',path:'/spravochnik/'};
const pages = {
  '/': {title:'Сравни клиники — врачи и цены по городам',description:'Сравнение клиник по открытым прайсам: найдите нужного врача, проверьте адрес и стоимость первичного и повторного приёма. Первый город — Саратов.',label:'Главная',type:'CollectionPage',lastmod:'2026-12-06',ownLastmod:true},
  '/saratov/': {title:'Клиники неврологии в Саратове: сравнение врачей и цен',description:'Сравните клиники неврологии в Саратове по открытым тарифам на первичный и повторный приём. Врачи, адреса и примечания к ценам.',label:'Саратов',type:'CollectionPage',lastmod:pricesChecked,faq:cityFaq},
  '/saratov/nevrologi/': {title:'Неврологи в Саратове — каталог врачей и клиник',description:'Найдите невролога в Саратове по фамилии и клинике. Адреса приёма и ссылки на сравнение тарифов клиник, без непроверенных оценок.',label:'Неврологи',parents:[city],type:'CollectionPage',lastmod:checked,ownLastmod:true},
  '/saratov/ceny/': {title:'Цены на приём невролога в Саратове — сравнение клиник',description:'Сравните цены на первичный и повторный приём невролога в Саратове: базовые тарифы клиник, адреса, условия и дата сверки.',label:'Цены на приём',parents:[city],type:'CollectionPage',lastmod:pricesChecked,faq:pricesFaq},
  '/saratov/servis/': {title:'Сервис клиник Саратова по отзывам пациентов',description:'Отзывы о записи и обслуживании в конкретных филиалах клиник Саратова. Ссылки на Яндекс Карты и 2ГИС, правила оценки сервиса.',label:'Сервис по отзывам',parents:[city],type:'CollectionPage',lastmod:'2026-12-08',ownLastmod:true},
  '/metodika/': {title:'Методика сравнения клиник и цен',description:'Как мы отбираем клиники и тарифы, что означают пропуски в таблице и почему место по цене не равно оценке лечения.',label:'Методика',lastmod:'2026-12-08',ownLastmod:true},
  '/redakciya/': {title:'Редакция и исправления',description:'Кто отвечает за данные «Сравни клиники», как предложить исправление цены или адреса и как учитывается конфликт интересов.',label:'Редакция',lastmod:'2026-12-08',ownLastmod:true},
  '/spravochnik/': {title:'Справочник пациента: цены, запись и адреса',description:'Практические инструкции: как сравнить клиники, уточнить цену и филиал, проверить лицензию и подготовиться к платному визиту.',label:'Справочник',type:'CollectionPage',lastmod:'2026-12-06',ownLastmod:true},
} satisfies Record<string,Entry>;
const articles = Object.fromEntries(guides.map(g=>['/spravochnik/'+g.slug+'/',{title:g.title,description:g.description,label:g.title,type:'Article',parents:[guidesRoot],lastmod:g.lastmod,ownLastmod:true} satisfies Entry]));
const profiles=Object.fromEntries(clinicProfiles.map(p=>{
  const name=getClinic(p.id).name;
  return [clinicProfilePath(p.id),{
    title:name+' в Саратове — цены, врачи и отзывы',
    description:p.intro,
    label:name,parents:[city],lastmod:checked,
  } satisfies Entry];
}));
const servicePages=Object.fromEntries(comparisons.map(d=>[comparisonPath(d.slug),{title:d.title,description:d.description,label:d.label,type:'CollectionPage',parents:[city],lastmod:d.checked,ownLastmod:true,faq:d.faq} satisfies Entry]));
export const seoPages: Record<string,Entry> = {...pages,...articles,...profiles,...servicePages};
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


