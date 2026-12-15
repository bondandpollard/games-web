/* Independent implementation of the GOMOKU cassette game's scoring rules.
 * Source reference: J.C. and L.H., gomoku.bas, lines 230–280, 400–490, 660–1080.
 * Coordinates are zero-based, with y increasing upwards as on the Electron. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Gomoku=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const SIZE=19, EMPTY=0, COMPUTER=1, HUMAN=2;
const DIRECTIONS=[[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1]]; // dy, dx
const WEIGHTS=Object.freeze(Object.assign(Array(82).fill(0),{20:1,10:40,12:30,13:47,27:15,28:20,29:10,30:40,31:50,32:30,24:1,36:39,37:65,38:40,39:70,40:100,41:60,42:30,43:30,44:30,62:41,72:31,73:11,74:41,78:51,80:90,26:21,79:40,60:21,61:11,54:1}));
const inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<SIZE&&y<SIZE;
const index=(x,y)=>y*SIZE+x;
const at=(board,x,y)=>inside(x,y)?board[index(x,y)]:EMPTY;
function create(random=Math.random){const y=13-Math.floor(random()*10),x=13-Math.floor(random()*10);return {board:Array(SIZE*SIZE).fill(EMPTY),scores:Array(SIZE*SIZE).fill(0),lastComputer:{x,y},lastMove:null,turn:HUMAN,status:'playing',winning:[],moves:0};}
// Four cells on one side are a base-three number: empty=0, computer=1, human=2.
function patterns(board,x,y,dy,dx){let r=0,b=0;for(let i=1;i<=4;i++)r+=at(board,x-i*dx,y-i*dy)*3**(4-i);
for(let i=1;i<=3;i++)b+=at(board,x+i*dx,y+i*dy)*3**(4-i);
return {r,b,q:at(board,x+dx,y+dy)};}
// Preserve the ordered tests: later rules can replace earlier pattern codes.
function scorePattern(r,b,q,old){let p=81,score=old;
if(r>11&&r<14&&q===1)p=37;
if(r>71&&b>53&&b<63)p=80;
if(r>71&&b>71)p=80;
if(r>53&&r<63&&q===2)p=72;
if(p===72&&r===60)p=31;
if(q===2){if(r===78||r===79)p=80;if(r===41)r=81;}
if(r>35&&r<42&&q===1)p=41;
if(r>29&&r<33&&q===1)p=41;
if(r>53&&r<63&&b>71)p=80;
if(r>38&&r<42&&q===1)r=40;
if(r>35&&r<45&&b>35&&b<45)r=40;
if(r>27&&r<54&&b>38&&b<42)r=40;
if(r===79&&old===51)score=41;
if(r===0)r=81;
if(WEIGHTS[p]>WEIGHTS[r])r=p;
// The literal BASIC MOD tests (950–960) compare multiples of ten to 1 or 9;
// neither can be true under ordinary integer arithmetic. Preserve that behaviour.
return Math.max(score,WEIGHTS[r]);}
function scan(s,x,y){for(const [dy,dx] of DIRECTIONS){for(let d=0;d<=4;d++){const a=x+d*dx,c=y+d*dy;if(!inside(a,c))break;const i=index(a,c);if(s.board[i]!==EMPTY)continue;const {r,b,q}=patterns(s.board,a,c,dy,dx);s.scores[i]=scorePattern(r,b,q,s.scores[i]);}}}
function bestMove(s){let best=-1,move=null;for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++){const i=index(x,y);if(s.board[i]===EMPTY&&s.scores[i]>=best){best=s.scores[i];move={x,y,score:best};}}return move;}
function winningLine(board,x,y,who){if(!inside(x,y)||at(board,x,y)!==who||who===EMPTY)return [];for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){let a=x,c=y;while(at(board,a-dx,c-dy)===who){a-=dx;c-=dy;}const run=[];while(at(board,a,c)===who){run.push({x:a,y:c});a+=dx;c+=dy;}if(run.length>=5)return run;}return [];}
function place(s,x,y,who){if(s.status!=='playing'||s.turn!==who||!inside(x,y)||at(s.board,x,y)!==EMPTY)return false;s.board[index(x,y)]=who;s.moves++;s.lastMove={x,y,who};if(who===COMPUTER)s.lastComputer={x,y};s.winning=winningLine(s.board,x,y,who);if(s.winning.length)s.status=who===HUMAN?'human-win':'computer-win';else if(s.moves===SIZE*SIZE)s.status='draw';else s.turn=who===HUMAN?COMPUTER:HUMAN;return true;}
function humanMove(s,x,y){return place(s,x,y,HUMAN);}
function computerMove(s){if(s.status!=='playing'||s.turn!==COMPUTER)return null;let move;if(s.moves===0){move={...s.lastComputer,score:0};}else{scan(s,s.lastMove.x,s.lastMove.y);scan(s,s.lastComputer.x,s.lastComputer.y);move=bestMove(s);}if(move&&place(s,move.x,move.y,COMPUTER))return move;return null;}
function start(first=HUMAN,random=Math.random){const s=create(random);if(first===COMPUTER){s.turn=COMPUTER;computerMove(s);}return s;}
return {SIZE,EMPTY,COMPUTER,HUMAN,WEIGHTS,DIRECTIONS,inside,index,at,create,patterns,scorePattern,scan,bestMove,winningLine,place,humanMove,computerMove,start};});
