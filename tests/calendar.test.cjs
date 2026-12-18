const {test}=require('node:test');
const assert=require('node:assert/strict');
global.window=globalThis;
require('../engine/calendar.js');
require('../engine/workEngine.js');
require('../holidays.js');
const W=global.WorkCalendar;
test('three-shift calendar matches every row in supplied December 2026 screenshot',()=>{
 const expected=[['A','D','휴','N'],['A','D','N','휴'],['휴','D','N','A'],['D','휴','N','A'],['D','N','휴','A'],['D','N','A','휴'],['휴','N','A','D'],['N','휴','A','D'],['N','A','휴','D'],['N','A','D','휴'],['휴','A','D','N'],['A','휴','D','N'],['A','D','휴','N'],['A','D','N','휴'],['휴','D','N','A']];
 expected.forEach((row,i)=>assert.deepEqual(W.BANDS.map(b=>W.shift(new Date(2026,11,17+i),b)),row));
});
test('scheduled transition applies to all teams and leaves earlier dates untouched',()=>{
 const plan={type:'TWO_SHIFT_2',start:'2026-09-01',offsets:{'A반':0,'B반':2,'C반':4,'D반':6}};
 for(const b of W.BANDS)assert.equal(W.shift(new Date(2026,7,31),b,[plan]),W.shift(new Date(2026,7,31),b));
 assert.deepEqual(W.BANDS.map(b=>W.shift(new Date(2026,8,1),b,[plan])),['주','휴','야','휴']);
 assert.deepEqual(Array.from({length:8},(_,i)=>W.shift(new Date(2026,8,i+1),'A반',[plan])),['주','주','휴','야','야','비','휴','휴']);
});
test('weekday, holiday and overnight rotation intervals follow agreed rules',()=>{
 const holiday=k=>global.KoreanHolidays.dates[k];
 const normal=W.slots(new Date(2026,8,16),'주',holiday);
 assert.equal(normal.length,11);assert.equal(normal[9].start.getHours(),17);assert.equal(normal[10].start.getHours(),18);assert.equal(normal[10].end.getHours(),20);
 for(const [d,sh] of [[new Date(2026,8,25),'주'],[new Date(2026,8,19),'주'],[new Date(2026,8,16),'야']]){
  const slots=W.slots(d,sh,holiday);assert.equal(slots.length,6);assert.ok(slots.every(s=>s.end-s.start===7200000));
 }
 const night=W.slots(new Date(2026,8,16),'야',holiday);assert.equal(night[5].end.getDate(),17);assert.equal(night[5].end.getHours(),8);
});
test('dated roster edits preserve past assignments',()=>{
 const history=[{start:'2026-01-01',members:[{id:'1',name:'이전 이름'}]},{start:'2026-09-01',members:[{id:'1',name:'새 이름'}]}];
 assert.equal(W.rosterAt(history,new Date(2026,7,31))[0].name,'이전 이름');assert.equal(W.rosterAt(history,new Date(2026,8,1))[0].name,'새 이름');
});
test('off-duty days do not advance two-shift employee rotation',()=>{
 const base=new Date(2026,6,1),target=new Date(2026,6,5),plan={type:'TWO_SHIFT_1',start:'2026-07-01',offsets:{'A반':0}};
 const count=global.SeulPoliceWorkEngine._countWorkDaysFromBase({year:target.getFullYear(),month:7,day:5,band:'A반',division:'1발전',getShiftForDate:(y,m,d,div,b)=>W.shift(new Date(y,m-1,d),b,[plan])});
 assert.equal(count,2);
});
test('holiday snapshot includes original dates, substitute dates and lunar dates',()=>{
 for(const k of ['2026-02-16','2026-02-17','2026-02-18','2026-03-01','2026-03-02','2026-05-24','2026-05-25','2026-06-03','2026-08-15','2026-08-17','2026-09-25'])assert.ok(global.KoreanHolidays.dates[k],k);
 assert.equal(global.KoreanHolidays.dates['2026-09-28'],undefined);
});
