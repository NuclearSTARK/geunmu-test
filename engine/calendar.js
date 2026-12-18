/* Calendar rules are date-only. Existing three-shift rotation is retained. */
(function(root) {
  const BANDS = ['A반','B반','C반','D반'];
  const CYCLE = ['A','A','A','휴','D','D','D','휴','N','N','N','휴'];
  const OFFSET = {'A반':6,'B반':9,'C반':0,'D반':3};
  const PATTERNS = {TWO_SHIFT_1:['주','야','비','휴'],TWO_SHIFT_2:['주','주','휴','야','야','비','휴','휴']};
  const COLORS = {D:'#D97706',A:'#0891B2',N:'#6952C5',주:'#D97706',야:'#6952C5',비:'#16845B',휴:'#85909E'};
  const LABELS = {D:'주간근무',A:'오후근무',N:'야간근무',주:'주간근무',야:'야간근무',비:'비번',휴:'휴무'};
  const POSITIONS = {'1발전':['입초','기록','검색','소내','출검','출모'],'2발전':['입초','소내','검색','기록','소내2','소내3']};
  function key(date){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
  function parse(value){const [y,m,d]=value.split('-').map(Number);return new Date(y,m-1,d);}
  function dayNumber(date){return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;}
  const mod=(n,m)=>((n%m)+m)%m;
  function shift(date,band,plans=[]){
    const dateText=key(date);
    const plan=[...plans].filter(p=>p.start&&p.start<=dateText&&PATTERNS[p.type]).sort((a,b)=>a.start.localeCompare(b.start)).pop();
    if(!plan)return CYCLE[mod(dayNumber(date)-dayNumber(new Date(2026,5,1))+OFFSET[band],12)];
    const pattern=PATTERNS[plan.type];
    return pattern[mod(dayNumber(date)-dayNumber(parse(plan.start))+Number(plan.offsets[band]||0),pattern.length)];
  }
  function typeAt(date,plans){return [...plans].filter(p=>p.start&&p.start<=key(date)).sort((a,b)=>a.start.localeCompare(b.start)).pop()?.type||'THREE_SHIFT';}
  function rosterAt(history,date){return [...(history||[])].filter(x=>x.start<=key(date)).sort((a,b)=>a.start.localeCompare(b.start)).pop()?.members||[];}
  function slots(date,sh,holiday){
    if(sh!=='주'&&sh!=='야')return [];
    const start=new Date(date);start.setHours(sh==='주'?8:20,0,0,0);
    const end=new Date(start);end.setHours(end.getHours()+12);
    const result=[];
    for(let cursor=new Date(start);cursor<end;){
      const isOffDay=cursor.getDay()===0||cursor.getDay()===6||Boolean(holiday(key(cursor)));
      const duration=!isOffDay&&cursor.getHours()>=8&&cursor.getHours()<18?1:2;
      const next=new Date(Math.min(end.getTime(),cursor.getTime()+duration*3600000));
      result.push({start:new Date(cursor),end:next});cursor=next;
    }
    return result;
  }
  function seed(){
    const histories={};
    BANDS.forEach(b=>Object.keys(POSITIONS).forEach((div,plant)=>{
      histories[`${b}_${div}`]=[{start:'2026-01-01',members:Array.from({length:4},(_,i)=>({id:`${b}-${plant}-${i}`,name:`${b[0]}${plant+1}-${String(i+1).padStart(2,'0')}`}))}];
    }));return histories;
  }
  root.WorkCalendar={BANDS,COLORS,LABELS,POSITIONS,PATTERNS,key,parse,shift,typeAt,rosterAt,slots,seed,mod};
})(typeof window==='undefined'?globalThis:window);
