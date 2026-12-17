/* Independent character-grid turtle, inspired by M-TEXTURT (1982). */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.RetroTurtle=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const WIDTH=30,HEIGHT=20,DIRS=[[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0],[-1,1]],NAMES=['North','North East','East','South East','South','South West','West','North West'];
const initial=()=>({x:1,y:1,dir:0,pen:true,paint:'*',cells:Array(WIDTH*HEIGHT).fill(' ')});
const inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=1&&x<=WIDTH&&y>=1&&y<=HEIGHT;
const index=(x,y)=>(y-1)*WIDTH+x-1;
const get=(s,x,y)=>inside(x,y)?s.cells[index(x,y)]:'\0';
const mark=s=>{if(s.pen)s.cells[index(s.x,s.y)]=s.paint;};
const ahead=s=>get(s,s.x+DIRS[s.dir][0],s.y+DIRS[s.dir][1]);
const integer=(v)=>{if(!/^[+-]?\d+$/.test(v)||!Number.isSafeInteger(Number(v)))throw Error('An integer is required.');return Number(v);};
const aliases={FORWARD:'FD',RIGHT:'RT',LEFT:'LT',PENUP:'PU',PENDOWN:'PD',CHANGEPAINT:'CP',CLEARSCREEN:'CS',DRAWTO:'DR',JUMPTO:'JP',AHEAD:'AH',UNDER:'UN',XPOS:'XP',YPOS:'YP',HEADING:'HE'};
function command(s,line){
 const m=line.trim().match(/^(?:PROC|FN)?([A-Z]+)\s*(.*)$/i);if(!m)throw Error('Invalid command.');let op=m[1].toUpperCase();op=aliases[op]||op;let arg=m[2].trim();if(arg.startsWith('(')&&arg.endsWith(')'))arg=arg.slice(1,-1).trim();
 let a,b;if(op==='CP'){if(/^"[\s\S]"$/.test(arg))arg=arg.slice(1,-1);if(!/^[\x20-\x7e]$/.test(arg))throw Error('Choose one printable ASCII paint character.');s.paint=arg;return;}
 if(['FD','RT','LT'].includes(op))a=integer(arg);else if(['DR','JP'].includes(op)){const xy=arg.split(/\s*,\s*|\s+/);if(xy.length!==2)throw Error('Enter x,y coordinates.');[a,b]=xy.map(integer);}else if(arg)throw Error('Unexpected argument.');
 switch(op){case 'CS':Object.assign(s,initial());break;case 'PU':s.pen=false;break;case 'PD':s.pen=true;break;
 case 'FD':if(a<1)throw Error('Forward distance must be positive.');for(let i=0;i<a;i++){const [dx,dy]=DIRS[s.dir],x=s.x+dx,y=s.y+dy;if(!inside(x,y))throw Error("I've hit the edge of the world.");mark(s);s.x=x;s.y=y;}break;
 case 'RT':case 'LT':if(a<=0||a%45)throw Error('Turn must be a positive multiple of 45 degrees.');s.dir=(s.dir+(op==='RT'?1:-1)*(a/45%8)+8)%8;break;
 case 'JP':if(!inside(a,b))throw Error("I can't jump there.");s.x=a;s.y=b;break;
 case 'DR':{if(!inside(a,b))throw Error("I can't draw there.");const x=s.x,y=s.y,n=Math.max(Math.abs(a-x),Math.abs(b-y));if(!n)break;for(let i=0;i<=n;i++){s.x=Math.floor(x+(a-x)*i/n+0.5);s.y=Math.floor(y+(b-y)*i/n+0.5);mark(s);}break;}
 case 'AH':return ahead(s)==='\0'?'Ahead: edge':`Ahead: ${JSON.stringify(ahead(s))}`;case 'UN':return `Under: ${JSON.stringify(get(s,s.x,s.y))}`;case 'XP':return `X: ${s.x}`;case 'YP':return `Y: ${s.y}`;case 'HE':return `Heading: ${s.dir*45}°`;default:throw Error('Unknown command: '+op);}
}
function execute(s,source){const lines=source.split(/\r?\n/),messages=[];let steps=0;function run(start,end){for(let i=start;i<end;i++){const line=lines[i].trim();if(!line||/^REM\b|^#/.test(line))continue;try{if(++steps>10000)throw Error('Program exceeds 10,000 commands.');const repeat=line.match(/^REPEAT\s+(\d+)$/i);if(repeat){let depth=1,j=i+1;for(;j<end;j++){if(/^\s*REPEAT\s+\d+\s*$/i.test(lines[j]))depth++;if(/^\s*ENDREPEAT\s*$/i.test(lines[j])&&!--depth)break;}if(j===end)throw Error('Missing ENDREPEAT.');const n=integer(repeat[1]);if(n>1000)throw Error('Repeat count exceeds 1000.');for(let k=0;k<n;k++){if(++steps>10000)throw Error('Program exceeds 10,000 commands.');run(i+1,j);}i=j;}else{const result=command(s,line);if(result!==undefined)messages.push(result);}}catch(e){if(/^Line \d+:/.test(e.message))throw e;throw Error(`Line ${i+1}: ${e.message}`);}}}run(0,lines.length);return messages;}
return {WIDTH,HEIGHT,DIRS,NAMES,initial,get,ahead,command,execute};
});
