import type { FaqEntry } from './faq';
import {comparisonCity,comparisonPath,type CityId} from './cities';
export {comparisonPath} from './cities';

export type Quote={amount:number; kind:'standard'|'promo'; note?:string};
export type ComparisonColumn={id:string; label:string; unit:string};
export type ComparisonRow={id:string; name:string; address:string; clinicId?:string; prices:Record<string,Quote|null>; source:string; sourceLabel:string; note?:string};
export type Comparison={city?:CityId; slug:string; draft?:boolean; title:string; label:string; category:string; description:string; checked:string; scope:string; exclusions:string; columns:ComparisonColumn[]; defaultColumn:string; rows:ComparisonRow[]; faq?:FaqEntry[]};
const datasets=import.meta.glob<Comparison>('./comparisons/*.json',{eager:true,import:'default'});
const id=(s:string)=>/^[a-z0-9][a-z0-9-]*$/.test(s);
const nonempty=(s:string)=>typeof s==='string'&&s.trim().length>0;
const dateFormat=(s:string)=>{
 if(!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
 const d=new Date(s+'T00:00:00Z');
 return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;
};
function validate(d:Comparison,file:string){
 const fail=(field:string)=>{throw new Error('Сравнение '+file+': '+field);};
 comparisonCity(d);
 if(!d||!id(d.slug)||!['title','label','category','description','scope','exclusions'].every(k=>nonempty(d[k as keyof Comparison] as string))||!dateFormat(d.checked)) fail('неверные заголовки, границы сравнения или дата');
 if(!Array.isArray(d.columns)||!d.columns.length||d.columns.length>3||!d.columns.every(c=>id(c.id)&&c.id!=='name'&&nonempty(c.label)&&nonempty(c.unit))) fail('сначала настройте 1–3 колонки цен');
 const ids=d.columns.map(c=>c.id);
 if(new Set(ids).size!==ids.length||!ids.includes(d.defaultColumn)) fail('повтор колонок или неизвестная сортировка');
 if(!Array.isArray(d.rows)||new Set(d.rows.map(r=>r.id)).size!==d.rows.length) fail('повтор клиники или отсутствует список');
 for(const row of d.rows){
   if(!id(row.id)||!nonempty(row.name)||!nonempty(row.address)||!/^https:\/\/[^\s]+$/.test(row.source)||!nonempty(row.sourceLabel)) fail('нет данных или первичного источника '+row.id);
   if(row.clinicId!==undefined&&!id(row.clinicId)) fail('неверная ссылка на карточку '+row.id);
   if(!row.prices||Object.keys(row.prices).length!==ids.length||!ids.every(key=>Object.hasOwn(row.prices,key))) fail('неполный набор тарифов '+row.id);
   for(const p of Object.values(row.prices)){
     if(p!==null&&(!Number.isSafeInteger(p.amount)||p.amount<=0||!['standard','promo'].includes(p.kind)||p.kind==='promo'&&!nonempty(p.note||''))) fail('некорректная цена или условия акции '+row.id);
   }
   if(ids.some(key=>row.prices[key]===null)&&!nonempty(row.note||'')) fail('укажите причину отсутствия цены '+row.id);
 }
 if(!d.rows.some(r=>r.prices[d.defaultColumn])||d.rows.filter(r=>r.prices[d.defaultColumn]).length<2) fail('нужно минимум два подтверждённых тарифа для сравнения');
 if(d.faq!==undefined&&(!Array.isArray(d.faq)||d.faq.some(x=>!nonempty(x.question)||!nonempty(x.answer)))) fail('неполный FAQ');
}
export const comparisons=Object.entries(datasets)
 .filter(([,d])=>!d.draft)
 .map(([file,d])=>{validate(d,file);return d;})
 .sort((a,b)=>a.label.localeCompare(b.label,'ru'));
if(new Set(comparisons.map(comparisonPath)).size!==comparisons.length) throw new Error('Повтор адреса сравнения');
export const comparisonDate=(iso:string)=>new Intl.DateTimeFormat('ru-RU',{year:'numeric',month:'long',day:'numeric',timeZone:'UTC'}).format(new Date(iso+'T00:00:00Z'));

