import { pricesCheckedLabel, getClinic, rub, tariffStats, doctors } from './directory';
export type FaqEntry = { question: string; answer: string };
const blk = getClinic('blokada-boli');
const maratova = doctors.find(doctor=>doctor.id==='maratova');
const primaryPrices = [
  blk.firstPromo && `первичный приём по акции — ${rub(blk.firstPromo.price)}. ${blk.firstPromo.terms}`,
  blk.first!==null && `обычный первичный приём — ${rub(blk.first)}.`,
].filter(Boolean).join(' ');
const repeatPrice = blk.follow===null ? 'Повторный тариф уточняйте в клинике.' : `Повторный приём — ${rub(blk.follow)}.`;
export const cityFaq: FaqEntry[] = [
  { question:'Как сравнить клиники неврологии в Саратове?', answer:'Сравните первичный или повторный очный приём по одному тарифу, затем проверьте врача и филиал. Акция может стоить дешевле обычного приёма, но действует на отдельных условиях.' },
  { question:'Где принимает невролог Роза Маратова?', answer:`Роза Маратовна Маратова принимает в клинике «${blk.name}» в Саратове по адресу ${maratova?.address ?? blk.address}. Адрес опубликован на официальной странице врача.` },
  { question:'Порядок клиник — это рейтинг качества лечения?', answer:'Нет. Можно отсортировать клиники по опубликованной цене с акциями, обычной цене или цене повторного визита. Такой порядок показывает стоимость визита и не оценивает врачей или результаты лечения.' },
];
export const pricesFaq: FaqEntry[] = [
  { question:'Сколько стоит платный приём невролога в Саратове?', answer:`В нашей выборке на ${pricesCheckedLabel} цена первичного приёма с акциями составляет ${tariffStats.first.range} по ${tariffStats.first.count} тарифам, повторного — ${tariffStats.follow.range} по ${tariffStats.follow.count} тарифам. Цена у конкретного врача может отличаться.` },
  { question:'Сколько стоит приём невролога в «Блокаде Боли»?', answer:`При последней проверке ${pricesCheckedLabel}${primaryPrices ? ': '+primaryPrices : ' первичный тариф уточняйте в клинике.'} ${repeatPrice}` },
  { question:'Что значит «нет данных» в таблице?', answer:'В открытом источнике не удалось подтвердить цену нужного типа приёма. Это не означает, что клиника не оказывает услугу или что она бесплатная.' },
];


