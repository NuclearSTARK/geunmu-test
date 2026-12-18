const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');const vm=require('node:vm');
function reference(path,marker){
 let source=fs.readFileSync(path,'utf8').split(marker)[0].replace(/^import React from 'react';\n/,'');
 const context=vm.createContext({window:{},React:{},console});
 vm.runInContext(fs.readFileSync('engine/workEngine.js','utf8'),context);
 vm.runInContext(source+'; globalThis.generate=generateSchedule; globalThis.orders=getDefaultShiftOrders;',context);
 return context;
}
test('restored original placement preserves assignments for all bands, plants and worker counts',()=>{
 const original=reference('app.js','function App()');
 const restored=reference('LegacyPlacement.jsx','export default function LegacyPlacement(');
 for(const band of ['A반','B반','C반','D반'])for(const plant of ['1발전','2발전'])for(const count of [4,5,6]){
  const names=Array.from({length:count},(_,i)=>`직원${i+1}`);
  const plain=engine=>JSON.parse(JSON.stringify(engine.generate(names,2026,12,plant,count,engine.orders(plant,count),band).map(({day,shift,assignment})=>({day,shift,assignment}))));
  assert.deepEqual(plain(restored),plain(original),`${band} ${plant} ${count}명`);
 }
});
