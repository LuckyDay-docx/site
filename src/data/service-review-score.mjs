export const platforms=['yandex','2gis'];
export const topics=['booking','reception','waiting','changes','price'];
const sentiment={positive:2,mixed:1,negative:0};
export function serviceScore(reviews,minimum){
  const count=reviews.length;
  const counts={positive:0,mixed:0,negative:0};
  for(const review of reviews) counts[review.sentiment]++;
  const score=count>=minimum?Math.round(100*(2*counts.positive+counts.mixed)/(2*count))/10:null;
  return {count,counts,score};
}
export function validateServiceData(data,ids){
  const iso=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
  const check=(condition,message)=>{if(!condition) throw new Error('Сервис по отзывам: '+message);};
  check(iso(data.window?.from)&&iso(data.window?.to)&&data.window.from<=data.window.to,'некорректный период');
  check(Number.isSafeInteger(data.minimum)&&data.minimum>=2,'некорректный порог');
  for(const [id,b] of Object.entries(data.branches)){
    check(ids.includes(id),'неизвестный филиал '+id);
    check(!b.gis||/^https:\/\/2gis\.ru\/saratov\/firm\/\d+\/tab\/reviews\/?$/.test(b.gis),'некорректная ссылка 2ГИС '+id);
    if(!b.sample) continue;
    check(iso(b.sample.checked)&&b.sample.checked>=data.window.to&&typeof b.sample.complete==='boolean'&&Array.isArray(b.sample.reviews),'не указаны дата проверки, полнота или отзывы '+id);
    check(!b.sample.complete||Boolean(b.gis),'нет ссылки на проверенную карточку 2ГИС '+id);
    const used=new Set();
    for(const r of b.sample.reviews){
      check(Object.hasOwn(sentiment,r.sentiment)&&Array.isArray(r.topics)&&r.topics.length&&new Set(r.topics).size===r.topics.length&&r.topics.every(t=>topics.includes(t)),'некорректная категория отзыва '+id);
      check(iso(r.date)&&r.date>=data.window.from&&r.date<=data.window.to,'отзыв вне периода '+id);
      check(r.refs&&Object.keys(r.refs).length>0,'отсутствует источник '+id);
      for(const [platform,ref] of Object.entries(r.refs)){
        const key=platform+':'+ref;
        check(platforms.includes(platform)&&typeof ref==='string'&&/^[a-zA-Z0-9_-]+$/.test(ref)&&!used.has(key),'некорректный или повторный источник '+id);
        check(platform!=='2gis'||Boolean(b.gis),'нет ссылки 2ГИС '+id);
        used.add(key);
      }
    }
  }
}

