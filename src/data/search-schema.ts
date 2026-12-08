import {isShownPromo, selectedPrice, sortedClinics} from './directory';
import {clinicPath, clinicProfilePath} from './profiles';

export function offerCatalog(name: string, rows: {label:string; price:number|null; note?:string}[], provider: string, serviceType?: string) {
  const offers=rows.flatMap(row=>row.price===null?[]:[{
    '@type':'Offer',
    name:row.label,
    price:row.price,
    priceCurrency:'RUB',
    ...(row.note?{description:row.note}:{}),
    itemOffered:{'@type':'Service',name:row.label,provider:{'@id':provider},...(serviceType?{serviceType}:{})},
  }]);
  return offers.length?{hasOfferCatalog:{'@type':'OfferCatalog',name,itemListElement:offers}}:{};
}

export function clinicIdentity(id: string, site?: URL) {
  const path=clinicPath(id);
  const hasProfile=path===clinicProfilePath(id);
  const url=site?new URL(path,site).href:path;
  return {url,'@id':hasProfile?url+'#clinic':url};
}

export function neurologyPriceList(site?: URL) {
  const modes=[
    {key:'first',label:'Первичный приём невролога'},
    {key:'base',label:'Первичный приём невролога без акции'},
    {key:'follow',label:'Повторный приём невролога'},
  ] as const;
  return {
    '@type':'ItemList',
    name:'Цены на приём невролога в Саратове',
    itemListOrder:'https://schema.org/ItemListOrderUnordered',
    numberOfItems:sortedClinics.length,
    itemListElement:sortedClinics.map(clinic=>{
      const identity=clinicIdentity(clinic.id,site);
      const singleAddress=!clinic.address.includes(';')&&!clinic.address.startsWith('несколько');
      const rates=modes.filter(({key})=>key!=='base'||isShownPromo(clinic)).map(({key,label})=>{
        const promo=key==='first'&&isShownPromo(clinic);
        return {
          label:label+(promo?' (акция)':''),
          price:selectedPrice(clinic,key),
          note:promo?clinic.firstPromo?.terms:clinic.note,
        };
      });
      return {
        '@type':singleAddress?'MedicalClinic':'MedicalOrganization',
        ...identity,
        name:clinic.name,
        ...(singleAddress?{address:{'@type':'PostalAddress',addressLocality:'Саратов',streetAddress:clinic.address}}:{}),
        ...offerCatalog('Тарифы на очный приём',rates,identity['@id']),
      };
    }),
  };
}
