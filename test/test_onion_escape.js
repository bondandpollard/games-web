const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../games/onion-escape/js/onion-engine.js');
function playing(){const s=E.createGame();E.start(s);return s;}
test('new game begins in the onion patch with three lives and no seeds',()=>{
    const s=playing();
    assert.deepEqual([s.col,s.row,s.lives,s.score,s.level,E.countSeeds(s),s.mode],[6,9,3,0,1,0,'playing']);
});
test('movement is restricted to cardinal hops and garden boundaries',()=>{
    const s=playing();
    assert.equal(E.move(s,1,1),false);
    assert.equal(E.move(s,0,1),false);
    for(let i=0;i<6;i++)assert.equal(E.move(s,-1,0),true);
    assert.equal(s.col,0);assert.equal(E.move(s,-1,0),false);
});
test('ready, paused and completed states ignore movement and simulation',()=>{
    const s=E.createGame();
    assert.equal(E.move(s,0,-1),false);E.start(s);E.togglePause(s);
    const t=s.time;E.step(s,.2);
    assert.equal(s.time,t);assert.equal(E.move(s,0,-1),false);
    E.togglePause(s);assert.equal(s.mode,'playing');E.step(s,.1);assert.ok(s.time>t);
    s.mode='cleared';assert.equal(E.move(s,-1,0),false);
});
test('a seed is collected once and awards 100 points',()=>{
    const s=playing(),p=s.seeds[0];
    s.row=p.row;s.col=p.col-1;E.move(s,1,0);
    assert.equal(E.countSeeds(s),1);assert.equal(s.score,100);
    E.move(s,-1,0);E.move(s,1,0);assert.equal(s.score,100);
});
test('each of the three seeds is collected and the unlocked gate awards a bonus',()=>{
    const s=playing();
    for(const p of s.seeds){s.row=p.row;s.col=p.col-1;E.move(s,1,0);}
    assert.equal(E.countSeeds(s),3);assert.equal(s.score,300);
    s.row=1;s.col=E.GATE;assert.equal(E.move(s,0,-1),true);
    assert.equal(s.mode,'cleared');assert.equal(s.score,800);
});
test('gate cannot be entered without all seeds or through the hedge',()=>{
    const s=playing();s.row=1;s.col=E.GATE;
    assert.equal(E.move(s,0,-1),false);assert.equal(s.row,1);
    s.seeds.forEach(p=>p.collected=true);s.col=E.GATE-1;
    assert.equal(E.move(s,0,-1),false);
});
test('next garden requires a clear, retains score/lives, changes seeds and accelerates hazards',()=>{
    const s=playing(),initial=s.seeds.map(p=>p.col);
    assert.equal(E.nextLevel(s),false);
    const speed=E.difficulty(s);s.score=800;s.lives=2;s.mode='cleared';
    assert.equal(E.nextLevel(s),true);
    assert.deepEqual([s.mode,s.level,s.score,s.lives,E.countSeeds(s)],['playing',2,800,2,0]);
    assert.notDeepEqual(s.seeds.map(p=>p.col),initial);
    assert.ok(E.difficulty(s)>speed);
});
test('moving onto a cart costs one life and preserves seeds',()=>{
    const s=playing();s.seeds[0].collected=true;s.score=100;s.col=1;
    assert.equal(E.move(s,0,-1),true);
    assert.deepEqual([s.lives,s.row,s.col,s.score,E.countSeeds(s)],[2,9,6,100,1]);
    assert.ok(s.protection>0);
});
test('hazards can collide with a stationary onion',()=>{
    const s=playing();s.row=8;s.col=3;
    assert.equal(E.collision(s),null);
    for(let i=0;i<120&&s.lives===3;i++)E.step(s,1/60);
    assert.equal(s.lives,2);
});
test('wraparound contact detects a hazard straddling the garden boundary',()=>{
    const s=playing();s.row=8;s.col=12;s.time=(13-1)/1.65;
    assert.equal(E.collision(s),'cart');
});
test('sprinklers warn before causing collisions and leave safe crossing tiles',()=>{
    const s=playing();s.row=4;s.col=1;
    assert.equal(E.sprinklers(s)[0].state,'off');
    s.time=2.4;assert.equal(E.sprinklers(s)[0].state,'warning');assert.equal(E.collision(s),null);
    s.time=3.2;assert.equal(E.sprinklers(s)[0].state,'active');assert.equal(E.collision(s),'sprinkler');
    s.col=2;assert.equal(E.collision(s),null);
});
test('three collisions end the game and restart clears all progress',()=>{
    const s=playing();s.score=100;s.seeds[0].collected=true;
    for(let i=0;i<3;i++){s.col=1;s.row=8;s.time=0;s.protection=0;E.step(s,1/60);}
    assert.equal(s.lives,0);assert.equal(s.mode,'gameover');E.start(s);
    assert.deepEqual([s.lives,s.mode,s.score,E.countSeeds(s)],[3,'playing',0,0]);
});
test('invalid or zero simulation intervals have no effect',()=>{
    const s=playing();for(const dt of [0,-1,NaN,Infinity])E.step(s,dt);assert.equal(s.time,0);
});
test('all seed positions remain within safe garden rows on successive levels',()=>{
    const s=playing();
    for(let i=0;i<100;i++){
        for(const p of s.seeds){assert.ok([3,5,7].includes(p.row));assert.ok(p.col>0&&p.col<E.COLS-1);}
        s.mode='cleared';E.nextLevel(s);
    }
});

function atGarden(level){
    const s=playing();
    while(s.level<level){s.mode='cleared';assert.equal(E.nextLevel(s),true);}
    return s;
}
test('four distinct named gardens have different themes, gates and hazard rows',()=>{
    const layouts=[1,2,3,4].map(i=>E.gardenFor(i));
    assert.deepEqual(layouts.map(p=>p.name),['Vegetable Patch',"Cat's Cottage","Farmer's Field",'Moonlight Garden']);
    assert.equal(new Set(layouts.map(p=>p.theme)).size,4);
    assert.equal(new Set(layouts.map(p=>p.gate)).size,4);
    assert.equal(new Set(layouts.map(p=>p.lanes.map(l=>l.row+':'+l.type).join(','))).size,4);
    assert.equal(E.gardenFor(5).name,layouts[0].name);
});
test('each stage has three hazard lanes, one sprinkler lane and safe seed rows',()=>{
    for(let level=1;level<=16;level++){
        const s=atGarden(level),g=E.gardenFor(level);
        assert.deepEqual([...g.lanes.map(l=>l.row),g.sprinkler.row].sort((a,b)=>a-b),[2,4,6,8]);
        assert.equal(new Set(s.seeds.map(p=>p.row)).size,3);
        for(const p of s.seeds){s.row=p.row;s.col=p.col;assert.equal(E.collision(s),null);}
    }
});
test('escape works at the new gate position and the old gate is blocked',()=>{
    for(let level=2;level<=4;level++){
        const s=atGarden(level);
        assert.notEqual(s.gate,E.GATE);
        s.seeds.forEach(p=>p.collected=true);
        s.row=1;s.col=E.GATE;assert.equal(E.move(s,0,-1),false);
        s.col=s.gate;assert.equal(E.move(s,0,-1),true);
        assert.equal(s.mode,'cleared');assert.equal(s.score,500);
    }
});
test('a cat catches the onion and leaves collected seeds safe',()=>{
    const s=atGarden(2),h=E.hazards(s).find(h=>h.type==='cat');
    s.row=h.row;s.col=Math.floor(h.x);s.seeds[0].collected=true;
    assert.equal(E.collision(s),'cat');E.step(s,.01);
    assert.equal(s.lives,2);assert.equal(s.col,E.SPAWN);assert.equal(E.countSeeds(s),1);
    assert.match(s.message,/cat/);
});
test('farmer and chicken obstacles work in the field',()=>{
    for(const type of ['farmer','chicken']){
        const s=atGarden(3),h=E.hazards(s).find(h=>h.type===type);
        s.col=Math.floor(h.x);s.row=h.row;
        assert.equal(E.collision(s),type);E.step(s,.01);
        assert.equal(s.lives,2);assert.equal(s.row,9);
        assert.match(s.message,new RegExp(type));
    }
});
test('sprinklers collide on their configured row, including the cottage and moonlight lanes',()=>{
    for(const level of [2,4]){
        const s=atGarden(level),p=E.sprinklers(s)[0];
        s.col=p.col;s.row=p.row;s.time=2.4;
        assert.equal(E.collision(s),null);
        s.time=3.2;assert.equal(E.collision(s),'sprinkler');
        s.col=(p.col+1)%E.COLS;
        assert.equal(E.collision(s),null);
    }
});
test('difficulty increases across garden cycles but remains capped',()=>{
    let previous=0;
    for(let i=1;i<=100;i++){
        const d=E.difficulty({level:i});assert.ok(d>=previous&&d<=1.85);previous=d;
    }
    assert.equal(previous,1.85);
});
// Search a timed sequence of hops/waits using the public simulation, checking
// collision across the entire interval. Each layout must be traversable without
// losing a life, even after the speed cap is reached.
function solution(level){
    const s=atGarden(level), cols=E.COLS, rows=E.ROWS, seedCells=s.seeds.map(p=>p.row*cols+p.col);
    const id=(x,y,m)=>(y*cols+x)*8+m, start=id(s.col,s.row,0);
    let current=new Map([[start,[]]]);
    const interval=.22, dirs=[[0,-1],[-1,0],[1,0],[0,1],[0,0]];
    for(let tick=0;tick<200;tick++){
        const time=tick*interval;
        const safe=new Set();
        // Compute a conservative safety map for the full time interval.
        for(let y=1;y<rows;y++)for(let x=0;x<cols;x++){
            s.col=x;s.row=y;
            let valid=true;
            for(let offset=0;offset<=14;offset++){
                s.time=time+interval*offset/14;
                if(E.collision(s)){valid=false;break;}
            }
            if(valid)safe.add(y*cols+x);
        }
        const next=new Map();
        for(const [key,path] of current){
            const cell=Math.floor(key/8),m=key%8,x=cell%cols,y=Math.floor(cell/cols);
            for(const [dx,dy] of dirs){
                const nx=x+dx,ny=y+dy;
                if(nx<0||nx>=cols||ny<0||ny>=rows)continue;
                if(ny===0){
                    if(nx===s.gate&&m===7)return [...path,[dx,dy]];
                    continue;
                }
                if(!safe.has(ny*cols+nx))continue;
                const i=seedCells.indexOf(ny*cols+nx),mask=i<0?m:m|(1<<i),k=id(nx,ny,mask);
                if(!next.has(k))next.set(k,[...path,[dx,dy]]);
            }
        }
        current=next;
    }
    return null;
}
test('each garden is solvable using timed hops, at entry and at maximum difficulty',()=>{
    for(const level of [1,2,3,4,9,10,11,12]){
        const path=solution(level);
        assert.ok(path,'no safe route in level '+level);
        const s=atGarden(level);
        for(const [dx,dy] of path){
            if(dx||dy)assert.equal(E.move(s,dx,dy),true);
            if(s.mode==='playing')E.step(s,.22);
        }
        assert.equal(s.mode,'cleared','failed to clear '+level);
        assert.equal(s.lives,3,'lost life in '+level);
        assert.equal(s.score,800);
    }
});
