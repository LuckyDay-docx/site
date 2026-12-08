import type { PriceMode } from './price-order';
export const checked = '2026-12-06';
export const checkedLabel = '6 декабря 2026';
export const pricesChecked = '2026-12-08';
export const pricesCheckedLabel = '8 декабря 2026';
export type Clinic = {id:string; name:string; address:string; first:number|null; follow:number|null; note:string; source:string; label:string; kind?:'other'; firstPromo?:{price:number; terms:string}};
export const clinics: Clinic[] = [
  {id:'akson',name:'Аксон',address:'ул. Хвалынская, 51',first:2100,follow:null,note:'Цена первичной консультации опубликована на странице направления. Отдельный повторный тариф не указан.',source:'https://www.akson-med.ru/clinic/nevrolog/',label:'Раздел «Невролог»'},
  {id:'paramonov',name:'Клиника доктора Парамонова',address:'несколько филиалов в Саратове',first:2200,follow:1800,note:'В общем прайсе выделены первичный и повторный очный приём. Адрес приёма уточняйте при записи.',source:'https://dr-paramonov.ru/services/price/',label:'Общий прейскурант'},
  {id:'alfa',name:'Альфа-Центр Здоровья',address:'просп. Петра Столыпина, 15/1',first:2785,follow:2785,note:'Базовые строки прайса. Тариф приёма ведущего невролога указан отдельно и не подменяет базовую строку.',source:'https://saratov.alfazdrav.ru/uslugi/nevrolog/',label:'Раздел «Невролог», цены на услуги'},
  {id:'blokada-boli',name:'Блокада Боли',address:'просп. имени 50 лет Октября, 108/8',first:1500,follow:1500,note:'Обычный тариф первичного приёма уточнён для филиала. В открытом прайсе та же сумма указана как акционная.',source:'https://srtv.blocadaboli.ru/ceny/',label:'Раздел «Цены», услуги невролога'},
  {id:'fomina',name:'Клиника Фомина',address:'ул. Кутякова, 122',first:3500,follow:3500,note:'Очные консультации по базовому тарифу. Ведущий специалист и приём по узкому профилю могут стоить дороже.',source:'https://saratov.fomin-clinic.ru/services/nevrologiya/',label:'Раздел «Неврология», блок «Консультации»'},
  {id:'medgard',name:'Медгард',address:'ул. Радищева, 2; просп. 50 лет Октября, 93Ж',first:null,follow:null,kind:'other',note:'Есть отдельные тарифы консультаций по категории врача. Базовые цены первичного и повторного приёма в сравнение не внесены.',source:'https://sar.medguard.ru/otdeleniya/nevrologiya/',label:'Раздел «Невролог», блок «Стоимость»'},
  {id:'omega',name:'Омега клиник',address:'ул. Комсомольская, 46',first:2000,follow:null,note:'В разделе указана цена первичной консультации. Скидка упомянута отдельно, без фиксированной суммы за сравниваемый приём; отдельный повторный тариф не указан.',source:'https://omegaclinic.ru/uslugi/nevrologiya/',label:'Раздел «Неврология», цены на основные услуги'},
  {id:'palladium',name:'Палладиум',address:'ул. Огородная, 33Б',first:2500,follow:2200,note:'Строки обычного приёма невролога. Детские и эпилептологические услуги выделены в прайсе отдельно.',source:'https://sar.palladium-udm.ru/poliklinika',label:'Раздел «Поликлиника», блок «Невролог»'},
  {id:'profilaktika',name:'Профилактика',address:'ул. Чапаева, 32/36, пом. 4',first:2000,follow:2000,note:'В открытом прайсе отдельно указаны первичный и повторный приём.',source:'https://www.medprofsar.ru/nevrolog/',label:'Страница «Приём невролога», прайс-лист'},
  {id:'sova',name:'СОВА',address:'несколько филиалов в Саратове',first:2600,follow:2600,note:'Базовая цена сети. Тариф конкретного врача и адрес приёма уточняйте отдельно.',source:'https://sovamed.ru/services/nevrolog/',label:'Страница «Приём невролога», цены на приём'},
  {id:'exclusive',name:'Эксклюзив',address:'ул. Некрасова, 33/35; есть другой филиал',first:2400,follow:2400,note:'Клиника публикует эти цены без учёта акций. Адрес приёма врача уточняйте перед визитом.',source:'https://klinika-exkluziv.ru/napravleniya/nevrologiya/',label:'Раздел «Неврология», блок «Стоимость»'},
];
export const doctors = [
  {id:'bagapova',name:'Багапова Марьям Юсефовна',clinic:'omega',address:'ул. Комсомольская, 46'},
  {id:'gorelova',name:'Горелова Елена Викторовна',clinic:'medgard',address:null},
  {id:'gulyanazaryan',name:'Гюльназарян София Самвеловна',clinic:'medgard',address:null},
  {id:'lavrukhina',name:'Лаврухина Виктория Романовна',clinic:'fomina',address:'ул. Кутякова, 122'},
  {id:'maratova',name:'Маратова Роза Маратовна',clinic:'blokada-boli',address:'просп. имени 50 лет Октября, 108/8',source:'https://srtv.blocadaboli.ru/doctors/maratova-roza-maratovna/'},
  {id:'mushtak',name:'Муштак Татьяна Павловна',clinic:'fomina',address:'ул. Кутякова, 122'},
  {id:'tabulina',name:'Табулина Ольга Александровна',clinic:'exclusive',address:null},
  {id:'tatarinova',name:'Татаринова Елена Анатольевна',clinic:'sova',address:'ул. Сакко и Ванцетти, 59'},
  {id:'tkachenko',name:'Ткаченко Ольга Анатольевна',clinic:'alfa',address:'просп. Петра Столыпина, 15/1'},
  {id:'chistova',name:'Чистова Марина Львовна',clinic:'sova',address:'ул. Сакко и Ванцетти, 59'},
];
export const rub = (n: number | null) => n === null ? 'Нет данных' : new Intl.NumberFormat('ru-RU').format(n) + '\u00a0₽';
export function getClinic(id: string) {
  const match = clinics.find(c => c.id === id);
  if (!match) throw new Error('Missing clinic: ' + id);
  return match;
}


export const clinicDisclosure = 'Проект создаётся для продвижения сети «Блокада Боли». Её саратовская клиника входит в сравнение. Для всех клиник действуют одинаковые правила отбора цен и сортировки.';
export const sortedClinics = [...clinics].sort((a,b)=>a.name.localeCompare(b.name,'ru'));
export function isShownPromo(c:Clinic){
  return !!c.firstPromo && (c.first===null||c.firstPromo.price<c.first);
}
export function selectedPrice(c:Clinic,key:PriceMode):number|null{
  if(key==='first') return isShownPromo(c)?c.firstPromo!.price:c.first;
  if(key==='base') return c.first;
  if(key==='follow') return c.follow;
  return null;
}
function tariffSummary(key:'first'|'base'|'follow') {
  const values=clinics.map(c=>selectedPrice(c,key)).filter(n=>n!==null);
  return {count:values.length,range:values.length?rub(Math.min(...values))+' — '+rub(Math.max(...values)):'Нет данных'};
}
export const tariffStats = {first:tariffSummary('first'),base:tariffSummary('base'),follow:tariffSummary('follow')};


