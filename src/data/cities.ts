export const cities = [
  {id:'saratov',name:'Саратов',location:'в Саратове'},
  {id:'orenburg',name:'Оренбург',location:'в Оренбурге'},
  {id:'chelyabinsk',name:'Челябинск',location:'в Челябинске'},
  {id:'moskva',name:'Москва',location:'в Москве'},
  {id:'sankt-peterburg',name:'Санкт-Петербург',location:'в Санкт-Петербурге'},
] as const;

export type CityId = (typeof cities)[number]['id'];
export const defaultCity = cities[0];

export function getCity(id: string) {
  const city = cities.find(city=>city.id===id);
  if (!city) throw new Error('Неизвестный город: '+id);
  return city;
}

export const cityPath = (id: CityId) => '/'+id+'/';
export const comparisonCity = (comparison: {city?:CityId}) => getCity(comparison.city ?? defaultCity.id);
export const comparisonPath = (comparison: {city?:CityId;slug:string}) => cityPath(comparisonCity(comparison).id)+'sravnenie/'+comparison.slug+'/';
