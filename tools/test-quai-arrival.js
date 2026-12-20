// Exécuter : node tools/test-quai-arrival.js
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const start = html.indexOf('function parseNav(');
const end = html.indexOf('/* Prochains passages (SIRI)', start);
const esc = html.match(/function esc\(s\)\{[^\n]+/)[0];
const iso = html.match(/function isoToNav\(iso\)\{[^\n]+/)[0];
assert.ok(start >= 0 && end > start);
// Vérifie également la syntaxe du script complet, sans démarrer le DOM.
const script = html.match(/<script>\s*\(function\(\)\{([\s\S]*?)<\/script>/)[1];
new Function('(function(){' + script);
const origin = new Date(2026, 11, 20, 10, 0, 0).getTime();
let clock = origin;
class FakeDate extends Date { static now() { return clock; } }
function api() {
  const f = new Function('Date', 'load', 'store', esc + '\n' + html.slice(start, end) + '\n' + iso +
    '\nreturn { groupDeps, cdInner, timeHtml, isoToNav, trainState, mins };');
  return f(FakeDate, () => 0, () => {});
}
function row(a, sid, time, opt = {}) {
  const { cx = false, rt = true, q = '', mode = 'Métro', arrival, departure } = opt;
  return {
    display_informations: { code: '9', commercial_mode: mode, direction: 'Mairie de Montreuil' },
    route: { line: { id: '9' }, direction: { name: 'Mairie de Montreuil' } },
    stop_date_time: {
      departure_date_time: a.isoToNav(time), data_freshness: rt ? 'realtime' : 'base_schedule',
      sid, cx, q, arr: arrival ? a.isoToNav(arrival) : '', dep: departure ? a.isoToNav(departure) : ''
    }
  };
}
const group = (a, rows, station = 'station-a') => a.groupDeps(rows, station)[0];
let a = api();
let first = row(a, 'A', origin + 190000);
let second = row(a, 'B', origin + 330000);
assert.equal(a.mins(group(a,[first,second]).t[0].departure_date_time), 3);
clock = origin + 85000; // premier à 1 min, second à 4 min
let g = group(a,[second]);
assert.equal(g.t[0].q, 'quai_est');
assert.equal(g.t[1].sid, 'B');
assert.equal(a.mins(g.t[1].departure_date_time), 4);
assert.match(a.timeHtml(g.t[0],g.t[1]), /À quai \?/);
clock = origin + 100000;
assert.equal(group(a,[second]).t[0].q, 'quai_est');
clock = origin + 116000; // 31 s après disparition, malgré les nouvelles lectures
g = group(a,[second]);
assert.equal(g.t[0].sid, 'B');
assert.ok(!g.t[0].ghost);
// Pas d'arrivée inférée si la même rame réapparaît avec un horaire décalé.
clock = origin;
a = api(); first = row(a,'A',origin+105000); second = row(a,'B',origin+245000);
group(a,[first,second]);
g = group(a,[row(a,'A',origin+230000),second]);
assert.equal(g.t[0].sid,'A'); assert.ok(!g.t[0].ghost);
// Une suppression confirmée prévaut sur la mémoire.
a = api(); group(a,[first,second]);
g = group(a,[row(a,'A',origin+105000,{cx:true}),second]);
assert.equal(g.t[0].sid,'B'); assert.equal(g.cx.length,1);
// Après expiration, une arrivée récente disparue peut encore être signalée brièvement.
a = api(); first = row(a,'A',origin+5000); second = row(a,'B',origin+240000);
group(a,[first,second]); clock = origin+32000;
assert.equal(group(a,[second]).t[0].q,'quai_est');
// Aucune estimation sur horaires théoriques à 1 min ni mélange de stations.
clock = origin; a = api(); first = row(a,'A',origin+105000,{rt:false});
second = row(a,'B',origin+245000,{rt:false});
group(a,[first,second]); assert.ok(!group(a,[second]).t[0].ghost);
a = api(); first = row(a,'A',origin+105000); second = row(a,'B',origin+245000);
group(a,[first,second]); assert.ok(!group(a,[second],'station-b').t[0].ghost);
// Un état à quai explicitement annoncé garde son libellé normal.
a = api(); g = group(a,[row(a,'A',origin,{q:'quai',arrival:origin,departure:origin+25000})]);
assert.match(a.timeHtml(g.t[0]), /À quai<\/span>/);
assert.doesNotMatch(a.timeHtml(g.t[0]), /À quai \?/);
console.log('Tests d’arrivée Quai : OK');
