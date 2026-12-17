'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const G = require('../games/greeter/js/greeter-engine.js');
const answer = (s, v) => G.advance(s,v).state;
function learn(s,name,remark) { return answer(answer(answer(s,'fine'),name),remark); }
test('default response',()=>assert.deepEqual(G.replies('fine'),['I am quite well too, thank you.']));
test('ILL substring',()=>assert.match(G.replies('I am ill')[0],/sorry/));
test('NOT substring',()=>assert.match(G.replies('not great')[0],/not feeling/));
test('VERY WELL substring',()=>assert.match(G.replies('very well')[0],/good to hear/));
test('multiple matches preserve original order',()=>assert.deepEqual(G.replies('ill not very well'),["I'm sorry to hear that.","I'm not feeling too good myself, actually.",'That is good to hear!']));
test('literal substrings rather than word boundaries',()=>assert.match(G.replies('brilliant')[0],/sorry/));
test('initial state',()=>assert.deepEqual(G.create(),{phase:'mood',people:[],pending:''}));
test('new name and remark return to mood',()=>{let s=learn(G.create(),'Ian','Hello again');assert.equal(s.phase,'mood');assert.deepEqual(s.people,[{name:'Ian',remark:'Hello again'}]);});
test('recognition recalls remark without duplicating person',()=>{let s=answer(learn(G.create(),'Ian','Welcome'),'fine');let r=G.advance(s,'Ian');assert.ok(r.lines.includes('Welcome! I remember!'));assert.equal(r.state.people.length,1);assert.equal(r.state.phase,'mood');});
test('names match case exactly',()=>{let s=answer(learn(G.create(),'Ian','Welcome'),'fine');assert.equal(answer(s,'IAN').phase,'remark');});
test('empty input rejected and whitespace trimmed',()=>{let s=G.create();assert.equal(G.advance(s,'  ').accepted,false);assert.equal(learn(s,' Ian ',' Hi ').people[0].name,'Ian');});
test('capacity guarded and known names still recognised',()=>{let s=G.create();for(let i=0;i<20;i++)s=learn(s,'Person '+i,'Hi');let r=G.advance(answer(s,'fine'),'Other');assert.equal(r.state.people.length,20);assert.equal(r.state.phase,'mood');assert.match(r.lines.join(' '),/memory is full/);assert.ok(G.advance(answer(s,'fine'),'Person 0').lines.includes('Hi! I remember!'));});
test('fresh session clears memory and transition does not mutate input',()=>{let s=G.create();let next=learn(s,'Ian','Hi');assert.equal(s.people.length,0);assert.equal(next.people.length,1);assert.equal(G.create().people.length,0);});
