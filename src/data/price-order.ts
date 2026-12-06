export const priceModes = ['first','base','follow','name'] as const;
export type PriceMode = typeof priceModes[number];
export const defaultPriceMode:PriceMode = 'first';
export function comparePrices(a:{name:string;price:number|null},b:{name:string;price:number|null}){
 if(a.price!==null && b.price===null) return -1;
 if(a.price===null && b.price!==null) return 1;
 return ((a.price??0)-(b.price??0)) || a.name.localeCompare(b.name,'ru');
}
export function rankPrices<T>(rows:readonly T[],name:(row:T)=>string,price:(row:T)=>number|null){
  const valid=rows.flatMap(row=>{const amount=price(row);return amount===null?[]:[{row,name:name(row),price:amount}];}).sort(comparePrices);
  const levels=[...new Set(valid.map(x=>x.price))];
  return {count:valid.length,rows:valid.map(x=>({...x,position:levels.indexOf(x.price)+1}))};
}
export function placeInText(position:number){
  return ({1:'первое место',2:'второе место',3:'третье место'} as Record<number,string>)[position] ?? position+'-е место';
}

