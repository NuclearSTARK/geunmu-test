/* Local compatibility adapter for the original placement screen. No network writes. */
const STORAGE='seul_legacy_placement_v1';
const ALLOWED=['employees','schedules','monthlySchedules','manualOverrides'];
const SETTINGS=['patrolSettings','globalNotice','customHolidays'];
let state;
try{state=JSON.parse(localStorage.getItem(STORAGE)||'null')}catch{}
const listeners=new Map();
const clone=value=>value==null?null:JSON.parse(JSON.stringify(value));
function at(path){return path.split('/').filter(Boolean).reduce((v,k)=>v?.[k],state?.data)??null}
function persist(next){localStorage.setItem(STORAGE,JSON.stringify(next));state=next;window.dispatchEvent(new Event('legacy-data-changed'))}
function notify(path){for(const [p,subs]of listeners){if(p===path||p.startsWith(path+'/')||path.startsWith(p+'/')||!path){for(const fn of subs)queueMicrotask(()=>fn(clone(at(p))))}}}
function assertSafe(value){if(!value||typeof value!=='object')return;for(const [key,v]of Object.entries(value)){if(['__proto__','prototype','constructor'].includes(key))throw new Error('지원하지 않는 데이터 키입니다.');assertSafe(v)}}
export const LegacyData={
 ensureSeed(histories){
  if(state?.data)return;
  const employees={},schedules={};
  for(const [key,history]of Object.entries(histories)){
   const [band,division]=key.split('_');const members=history[0]?.members||[];
   schedules[band]??={};schedules[band][division]={band,division,names:members.map(m=>m.name),workerCount:members.length,positionLabels:window.WorkCalendar.POSITIONS[division].slice(0,members.length)};
   members.forEach(m=>employees[m.id]={name:m.name,outputName:m.name,band,active:true});
  }
  persist({source:'sample',data:{employees,schedules,settings:{}}});
 },
 read(path){return clone(at(path))},
 isImported(){return state?.source==='imported'},
 setting(date,band,division){return clone(at(`monthlySchedules/${window.WorkCalendar.key(date).slice(0,7)}/${band}/${division}`)||at(`schedules/${band}/${division}`))},
 import(input){
  assertSafe(input);
  if(!input||typeof input!=='object'||!ALLOWED.some(k=>input[k]))throw new Error('기존 직원·근무배치 JSON 파일을 선택해주세요.');
  const data={};for(const key of ALLOWED)if(input[key]&&typeof input[key]==='object')data[key]=clone(input[key]);
  data.settings={};for(const key of SETTINGS)if(input.settings?.[key])data.settings[key]=clone(input.settings[key]);
  persist({source:'imported',data,importedAt:new Date().toISOString()});notify('');
 },
 adapter:{
  read:path=>Promise.resolve(clone(at(path))),
  save:async(path,value)=>{
   const next=clone(state);const keys=path.split('/');assertSafe(Object.fromEntries(keys.map(k=>[k,null])));let node=next.data;
   for(const key of keys.slice(0,-1))node=node[key]??={};
   node[keys.at(-1)]=clone(value);persist(next);notify(path);
  },
  listen(path,callback){if(!listeners.has(path))listeners.set(path,new Set());const subs=listeners.get(path);subs.add(callback);queueMicrotask(()=>{if(subs.has(callback))callback(clone(at(path)))});return()=>{subs.delete(callback);if(!subs.size)listeners.delete(path)}}
 }
};
window.firebaseDB=LegacyData.adapter;
