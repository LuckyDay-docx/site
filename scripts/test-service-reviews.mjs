import assert from 'node:assert/strict';
import {serviceScore,validateServiceData} from '../src/data/service-review-score.mjs';
const reviews=labels=>labels.map(sentiment=>({sentiment}));
assert.deepEqual(serviceScore(reviews(['positive','mixed','negative','positive']),4),{count:4,counts:{positive:2,mixed:1,negative:1},score:6.3});
assert.equal(serviceScore(reviews(['negative','negative']),2).score,0);
assert.equal(serviceScore([],2).score,null);
assert.equal(serviceScore(reviews(['positive']),2).score,null);
const d={window:{from:'2025-12-07',to:'2026-12-06'},minimum:2,branches:{sampleId:{gis:'https://2gis.ru/saratov/firm/123/tab/reviews',sample:{checked:'2026-12-06',complete:true,reviews:[{date:'2025-12-07',sentiment:'positive',topics:['booking'],refs:{yandex:'abc','2gis':'xyz'}}]}}}};
validateServiceData(d,['sampleId']);
const row=d.branches.sampleId.sample.reviews[0];
assert.equal(serviceScore([row],2).count,1);
d.branches.sampleId.sample.reviews.push({...row,refs:{yandex:'abc'}});
assert.throws(()=>validateServiceData(d,['sampleId']),/повторный источник/);
d.branches.sampleId.sample.reviews.pop();
row.date='2025-12-06';
assert.throws(()=>validateServiceData(d,['sampleId']),/вне периода/);
console.log('Service score OK: mixed, zero, threshold, dual-source deduplication, period');

