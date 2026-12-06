import raw from './service-review-data.json';
import { serviceScore, validateServiceData } from './service-review-score.mjs';
import { clinicProfiles, yandexReviews } from './profiles';
import { getClinic } from './directory';
type Topic='booking'|'reception'|'waiting'|'changes'|'price';
type Sentiment='positive'|'mixed'|'negative';
type Review={date:string; sentiment:Sentiment; topics:Topic[];refs:Partial<Record<'yandex'|'2gis',string>>};
type Sample={checked:string;complete:boolean; reviews:Review[]};
type Dataset={window:{from:string;to:string};minimum:number;branches:Record<string,{gis?:string;sample?:Sample}>};
const data:Dataset=raw;
validateServiceData(data,clinicProfiles.map(profile=>profile.id));
const date=(value:string)=>new Intl.DateTimeFormat('ru-RU',{dateStyle:'long',timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'));
export const servicePeriod={...data.window,fromLabel:date(data.window.from),toLabel:date(data.window.to)};
export const minimumServiceReviews=data.minimum;
export const serviceBranches=clinicProfiles.map(profile=>{
  const dataForBranch=data.branches[profile.id];
  const sample=dataForBranch?.sample;
  const stats=sample?.complete?serviceScore(sample.reviews,data.minimum):null;
  return {id:profile.id,name:getClinic(profile.id).name,address:profile.reviews.branch,yandex:yandexReviews(profile),gis:dataForBranch?.gis,stats,checked:sample?.complete?sample.checked:undefined};
}).sort((a,b)=>(b.stats?.score??-1)-(a.stats?.score??-1)||a.name.localeCompare(b.name,'ru'));
export const formatServiceScore=(score:number)=>score.toLocaleString('ru-RU',{minimumFractionDigits:1,maximumFractionDigits:1});

