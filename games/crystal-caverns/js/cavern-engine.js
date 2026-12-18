/* Crystal Caverns: original fixed-screen platform adventure. */
(function(root,factory){
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;
    else root.CrystalCaverns=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
    'use strict';
    const WIDTH=960,HEIGHT=640,HALF=13,PLAYER_HEIGHT=32,GRAVITY=960,JUMP=-455,
        SPEED=190,CLIMB=155,STEP=1/120,GRACE=2.1;
    const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
    const LEVELS=[
        {name:'Amethyst Hollow',palette:0,start:['ground',60],exit:['top',804],
            platforms:[['ground',0,598,960],['left',66,510,275],['right',610,510,278],
                ['middleL',200,420,310],['middleR',595,420,270],['upperL',80,330,300],
                ['upperR',520,330,355],['high',245,240,390],['top',680,180,200]],
            ladders:[[120,510,598],[780,510,598],[255,420,510],[760,420,510],[300,330,420],[715,330,420],[290,240,330],[565,240,330],[805,180,330]],
            movers:[['lift',350,470,92,'x',350,515,2.8]],
            gems:[['left',100],['left',245],['right',820],['middleL',470],['middleR',630],['upperL',125],['upperR',850],['high',400],['top',742]],
            bonus:[['lift',46]],enemies:[['middleL',370,62],['upperR',730,66]]},
        {name:'Copper Grotto',palette:1,start:['ground',52],exit:['top',460],
            platforms:[['ground',0,598,960],['left',80,510,300],['right',595,505,280],
                ['middle',300,410,340],['upperL',50,320,335],['upperR',550,310,360],['top',255,205,460]],
            ladders:[[150,510,598],[750,505,598],[325,410,510],[610,410,505],[330,320,410],[590,310,410],[315,205,320],[650,205,310]],
            movers:[['lift',416,470,100,'x',375,500,3],['elevator',884,560,50,'y',245,560,4.5]],
            gems:[['left',115],['left',350],['right',830],['middle',455],['upperL',95],['upperL',275],['upperR',815],['top',280],['top',690]],
            bonus:[['lift',50],['elevator',25]],enemies:[['left',240,65],['middle',510,73],['upperR',760,65]]},
        {name:'Glacier Vault',palette:2,start:['groundL',60],exit:['topR',835],
            platforms:[['groundL',0,598,414],['groundR',545,598,415],['bridge',310,510,340],
                ['middleL',75,420,345],['middleR',535,420,350],['upper',300,330,345],
                ['topL',55,240,350],['topR',550,240,340]],
            ladders:[[350,510,598],[600,510,598],[360,420,510],[595,420,510],[365,330,420],[600,330,420],[360,240,330],[600,240,330]],
            movers:[['lift',430,285,86,'x',420,470,2.5]],
            gems:[['groundR',872],['bridge',480],['middleL',100],['middleL',260],['middleR',850],['upper',465],['topL',95],['topL',300],['topR',700]],
            bonus:[['lift',43]],enemies:[['groundR',720,70],['middleR',700,77],['upper',510,67]]},
        {name:'Emerald Gallery',palette:3,start:['ground',55],exit:['top',780],
            platforms:[['ground',0,598,960],['left',55,505,325],['right',575,505,330],
                ['middle',290,410,390],['upperL',65,315,355],['upperR',540,315,355],
                ['high',260,220,440],['top',640,125,255]],
            ladders:[[140,505,598],[815,505,598],[330,410,505],[620,410,505],[350,315,410],[600,315,410],[315,220,315],[610,220,315],[665,125,220]],
            movers:[['lift',390,458,96,'x',380,475,2.5],['elevator',902,554,42,'y',140,554,5]],
            gems:[['ground',840],['left',75],['right',760],['middle',460],['upperL',115],['upperL',390],
                ['upperR',850],['high',290],['high',610],['top',870]],
            bonus:[['lift',48],['elevator',21]],enemies:[['ground',480,68],['right',745,71],['upperL',220,72],['high',510,75]]}
    ];
    function makePlayer(x,y,id){return{x,y,vx:0,vy:0,ground:id,climbing:false,ladder:null,ladderLock:0,facing:1,coyote:.08};}
    function createGame(pace='normal'){
        const g={pace:pace==='gentle'?'gentle':'normal',mode:'ready',level:1,lives:pace==='gentle'?4:3,score:0,events:[],
            player:null,platforms:[],ladders:[],gems:[],enemies:[],exit:null,start:null,remaining:0,total:0,bonusCount:0,
            time:0,grace:0,bonus:0,jumpBuffer:0,input:{left:false,right:false,up:false,down:false,jump:false}};
        setup(g,1);return g;
    }
    function setup(g,level){
        const def=LEVELS[(level-1)%LEVELS.length];
        g.level=level;g.name=def.name;g.palette=def.palette;g.time=0;g.bonus=0;g.bonusCount=0;g.grace=0;g.jumpBuffer=0;
        g.platforms=def.platforms.map(([id,x,y,w])=>({id,x,y,w,h:16,moving:false,dx:0,dy:0}));
        for(const [id,x,y,w,axis,min,max,period] of def.movers)g.platforms.push({id,x:axis==='x'?min:x,y:axis==='y'?min:y,w,h:16,moving:true,axis,min,max,period,dx:0,dy:0});
        const get=id=>g.platforms.find(p=>p.id===id);
        g.ladders=def.ladders.map(([x,top,bottom],i)=>({id:i,x,top,bottom}));
        const [startId,sx]=def.start,sp=get(startId);
        g.start={x:sx,y:sp.y,id:startId};
        const [exitId,ex]=def.exit,ep=get(exitId);
        g.exit={x:ex,y:ep.y,id:exitId};
        g.gems=[
            ...def.gems.map(([id,x],i)=>({id:'g'+i,platform:id,offset:x-get(id).x,bonus:false,collected:false})),
            ...def.bonus.map(([id,offset],i)=>({id:'b'+i,platform:id,offset,bonus:true,collected:false}))
        ];
        g.total=def.gems.length;g.remaining=g.total;
        const scale=Math.min(1.45,1+Math.floor((level-1)/LEVELS.length)*.12);
        g.enemies=def.enemies.map(([id,x,speed],i)=>({id:i,platform:id,x,y:get(id).y,vx:speed*(i%2?-1:1)*scale}));
        g.player=makePlayer(g.start.x,g.start.y,g.start.id);
        clearInput(g);
    }
    function start(g){
        if(g.mode==='ready'){g.mode='playing';g.events.push('start');return true;}
        if(g.mode==='cleared'){setup(g,g.level+1);g.mode='playing';g.events.push('start');return true;}
        return false;
    }
    function clearInput(g){for(const k of Object.keys(g.input))g.input[k]=false;g.jumpBuffer=0;if(g.player)g.player.ladderLock=0;}
    function control(g,key,active){
        if(!Object.hasOwn(g.input,key))return false;
        active=!!active;
        if(active&&g.mode!=='playing')return false;
        if(key==='jump'&&active&&!g.input.jump)g.jumpBuffer=.15;
        g.input[key]=active;if(!active&&(key==='up'||key==='down')&&g.player)g.player.ladderLock=0;return true;
    }
    function getPlatform(g,id){return g.platforms.find(p=>p.id===id);}
    function gemPosition(g,gem){const p=getPlatform(g,gem.platform);return{x:p.x+gem.offset,y:p.y-22};}
    function overlaps(p,x){return x+HALF>p.x+2&&x-HALF<p.x+p.w-2;}
    function atLadder(g,p,vertical=0){
        return g.ladders.filter(l=>Math.abs(p.x-l.x)<=22&&p.y>=l.top-6&&p.y<=l.bottom+6&&
            (vertical<0?p.y>l.top+1e-6:vertical>0?p.y<l.bottom-1e-6:true))
            .sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0];
    }
    function surfaceAt(g,x,y){
        return g.platforms.find(p=>Math.abs(p.y-y)<1.5&&overlaps(p,x));
    }
    function movePlatforms(g){
        for(const p of g.platforms){
            p.dx=p.dy=0;if(!p.moving)continue;
            const t=(1-Math.cos(g.time*Math.PI*2/p.period))/2;
            const next=p.min+(p.max-p.min)*t;
            if(p.axis==='x'){p.dx=next-p.x;p.x=next;}else{p.dy=next-p.y;p.y=next;}
        }
    }
    function lose(g,reason){
        if(g.mode!=='playing')return;
        g.lives--;g.events.push(reason);
        if(g.lives<=0){g.mode='over';clearInput(g);g.events.push('over');return;}
        g.player=makePlayer(g.start.x,g.start.y,g.start.id);
        g.grace=GRACE;clearInput(g);g.events.push('respawn');
    }
    function movePlayer(g,dt){
        const p=g.player,oldGround=getPlatform(g,p.ground);
        if(oldGround){p.x+=oldGround.dx;p.y+=oldGround.dy;}
        const horizontal=Number(g.input.right)-Number(g.input.left),vertical=Number(g.input.down)-Number(g.input.up);
        if(horizontal)p.facing=horizontal;
        if(g.jumpBuffer>0&&(p.ground||p.climbing||p.coyote>0)){
            p.ground=null;p.climbing=false;p.ladder=null;p.vy=JUMP;p.coyote=0;g.jumpBuffer=0;g.events.push('jump');
        }else{
            const l=p.climbing?g.ladders.find(a=>a.id===p.ladder):p.ladderLock===vertical?null:atLadder(g,p,vertical);
            if(p.climbing&&(!l||horizontal)){p.climbing=false;p.ladder=null;p.vy=0;}
            else if(l&&vertical){
                // Ladders can be entered from the platform immediately above or below.
                p.climbing=true;p.ladder=l.id;p.ground=null;p.vy=0;p.x=l.x;p.y=clamp(p.y+vertical*CLIMB*dt,l.top,l.bottom);
                if(p.y<=l.top+1e-6||p.y>=l.bottom-1e-6){
                    const surface=surfaceAt(g,p.x,p.y);p.climbing=false;p.ladder=null;p.ladderLock=vertical;p.ground=surface?surface.id:null;
                }
                p.coyote=.08;return;
            }else if(p.climbing){p.vy=0;return;}
        }
        p.vx=horizontal*SPEED;
        p.x=clamp(p.x+p.vx*dt,HALF,WIDTH-HALF);
        if(p.ground){
            const ground=getPlatform(g,p.ground);
            if(ground&&overlaps(ground,p.x)){p.y=ground.y;p.vy=0;p.coyote=.08;return;}
            p.ground=null;p.coyote=.08;
        }
        p.coyote=Math.max(0,p.coyote-dt);
        const previousY=p.y;
        p.vy+=GRAVITY*dt;p.y+=p.vy*dt;
        if(p.vy>=0){
            const land=g.platforms.filter(platform=>overlaps(platform,p.x)&&previousY<=platform.y+Math.max(2,-platform.dy)&&p.y>=platform.y)
                .sort((a,b)=>a.y-b.y)[0];
            if(land){p.y=land.y;p.vy=0;p.ground=land.id;p.coyote=.08;}
        }
        if(p.y>HEIGHT+50)lose(g,'fall');
    }
    function collect(g){
        const p=g.player;
        for(const gem of g.gems){
            if(gem.collected)continue;
            const a=gemPosition(g,gem);
            if(Math.abs(p.x-a.x)<=HALF+11&&Math.abs(p.y-PLAYER_HEIGHT/2-a.y)<=PLAYER_HEIGHT/2+10){
                gem.collected=true;
                if(gem.bonus){g.bonusCount++;g.score+=100;g.events.push('bonus');}
                else{g.remaining--;g.score+=25;g.events.push('gem');if(g.remaining===0)g.events.push('exit');}
            }
        }
    }
    function moveEnemies(g,dt){
        for(const e of g.enemies){
            const p=getPlatform(g,e.platform);const lo=p.x+22,hi=p.x+p.w-22;
            e.x+=e.vx*dt;e.y=p.y;
            if(e.x>hi){e.x=hi;e.vx=-Math.abs(e.vx);}else if(e.x<lo){e.x=lo;e.vx=Math.abs(e.vx);}
        }
    }
    function hitEnemy(g){
        if(g.grace>0)return false;
        const p=g.player;
        return g.enemies.some(e=>Math.abs(e.x-p.x)<HALF+12&&p.y>e.y-22&&p.y-PLAYER_HEIGHT<e.y-4);
    }
    function complete(g){
        const p=g.player;
        if(g.remaining===0&&Math.abs(p.x-g.exit.x)<23&&Math.abs(p.y-g.exit.y)<9){
            g.bonus=150+g.lives*75+Math.max(0,100-Math.floor(g.time));g.score+=g.bonus;
            g.mode='cleared';clearInput(g);g.events.push('clear');return true;
        }
        return false;
    }
    function tick(g,dt){
        g.time+=dt;g.grace=Math.max(0,g.grace-dt);g.jumpBuffer=Math.max(0,g.jumpBuffer-dt);
        const lives=g.lives;movePlatforms(g);movePlayer(g,dt);
        if(g.mode!=='playing'||g.lives!==lives)return;
        moveEnemies(g,dt);collect(g);
        if(hitEnemy(g)){lose(g,'bump');return;}
        complete(g);
    }
    function advance(g,seconds){
        if(g.mode!=='playing'||!Number.isFinite(seconds)||seconds<=0)return;
        let left=Math.min(seconds,20)*(g.pace==='gentle'?.76:1);
        while(left>1e-9&&g.mode==='playing'){const dt=Math.min(left,STEP);tick(g,dt);left-=dt;}
    }
    function pause(g){
        if(g.mode==='playing'){g.mode='paused';clearInput(g);return true;}
        if(g.mode==='paused'){g.mode='playing';return true;}
        return false;
    }
    function drainEvents(g){return g.events.splice(0);}
    return {WIDTH,HEIGHT,HALF,PLAYER_HEIGHT,GRAVITY,JUMP,SPEED,CLIMB,GRACE,LEVELS,createGame,start,clearInput,control,advance,pause,
        getPlatform,gemPosition,atLadder,surfaceAt,drainEvents};
});
