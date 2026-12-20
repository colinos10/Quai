const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync(require('node:path').join(__dirname,'../index.html'),'utf8');
const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)));
const memory={}, ui={};
let clock=Date.UTC(2026,11,20,10), buzz=0;
class Clock extends Date {static now(){return clock}}
const f=new Function('Date','load','store','$','navigator','document', `
const DAY=86400000,feat=()=>true,ecoOn=()=>false,lowBat=false,qm=null;
const reqToday=()=>125,hm=()=>'', clearTimeout=()=>{},setTimeout=()=>{};
`+part('function parseNav(', 'function colHex(')+part('function goTxt(', 'function goHtml(')+part('function msTo(', 'function timeHtml(')+part('function isoToNav(', 'function sv(')+part('/* Suivi local des passages */',"\nstore('delayQ',")+ `
return {budget,waitQ,goTxt,infoQ,recordQ,isoToNav,updateQ,scheduleQ,arm(t){pulse={t}}}`);
const doc={hidden:false,querySelectorAll:()=>[],createElement:()=>({remove(){},setAttribute(){}})};
const q=f(Clock,(k,d)=>memory[k]??d,(k,v)=>memory[k]=v,k=>ui[k]??={}, {vibrate(){buzz++}},doc);
q.budget();assert.match(ui.leftQ.textContent,/875 /);
assert.equal(q.waitQ(74500),'1:15');
const row=n=>({departure_date_time:q.isoToNav(clock+n*1000),data_freshness:'realtime',dl:3});
const a=row(75),b=row(315),d={atQ:clock,srcQ:'PRIM SIRI'};
assert.equal(q.infoQ(a,b,d),'Temps réel récent');
assert.equal(q.infoQ(a,b,{atQ:clock-95000}),'Données anciennes');
assert.equal(q.infoQ(a,b,{__off:true}),'Horaire prévu');
assert.equal(q.infoQ(b,a,d),'Horaire incohérent');
assert.equal(q.infoQ({...a,ghost:1},b,d),'Arrivée estimée');
assert.match(q.goTxt([b.departure_date_time],2),/Marge 3 min/);
q.recordQ('A',a,d);q.recordQ('A',a,d);assert.equal(memory.delayQ.length,1);
const n={},el={dataset:{},parentNode:{querySelector:()=>null,appendChild(){}},querySelector:()=>n};
const panel={model:{g:{t:[a,b],dir:'Nation'},el,d,key:'A'},open:true,firstChild:{},children:[{},{}],lastChild:{}};
assert.ok(q.updateQ(panel));assert.equal(n.textContent,'≈ 1:15');
assert.equal(el.dataset.fine,'1'); // le décompte des 15 s ne réécrit pas cette case
// sous 1 min, les secondes laissent la place à « À l'approche »
const near=row(45),el2={dataset:{fine:'1',a:near.departure_date_time,b:b.departure_date_time,q:'',da:'',ar:''},innerHTML:'',parentNode:{querySelector:()=>null},querySelector:()=>({})};
const panel2={model:{g:{t:[near,b],dir:'Nation'},el:el2,d,key:'B'},open:false,firstChild:{},children:[{},{}],lastChild:{}};
assert.equal(q.updateQ(panel2),false);assert.equal(el2.dataset.fine,undefined);assert.match(el2.innerHTML,/approche/);
assert.match(panel.children[1].textContent,/4 min de plus/);
q.arm(clock+75000);q.scheduleQ();assert.equal(buzz,0);
clock+=15000;q.scheduleQ();q.scheduleQ();assert.equal(buzz,1);
console.log('Quai local OK');
