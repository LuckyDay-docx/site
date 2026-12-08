import raw from './clinic-profiles.json';
export type Profile = {
 id:string; intro:string; legal:string; license?:string;
 branches:{address:string;hours:string|null}[];
 profiles:{label:string;text:string}[];
 services:{label:string;price:number|null;note:string}[];
 sources:{label:string;url:string}[];
 reviews:{
   id:string;
   slug:string;
   branch:string;
   summary?:{from:string;to:string;count:number;text:string};
 };
};
export const clinicProfiles:Profile[]=raw;
export const clinicProfilePath=(id:string)=>'/saratov/kliniki/'+id+'/';
export const clinicPath=(id:string)=>clinicProfiles.some(p=>p.id===id)?clinicProfilePath(id):'/saratov/#'+id;
export const yandexReviews=(p:Profile)=>'https://yandex.ru/maps/org/'+p.reviews.slug+'/'+p.reviews.id+'/reviews/';

