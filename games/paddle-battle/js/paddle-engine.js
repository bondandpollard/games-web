/* Paddle Battle: original monochrome TV-style bat-and-ball simulation. */
(function(root,factory){
    const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PaddleBattle=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
    'use strict';
    const WIDTH=800,HEIGHT=600,TOP=64,BOTTOM=HEIGHT-14,MID=(TOP+BOTTOM)/2,
        PADDLE_W=14,BALL_R=6,PLAYER_SPEED=425,POINTER_SPEED=790,STEP=1/240;
    const LEVELS={
        gentle:{serve:245,max:480,aiSpeed:200,reaction:.19,error:66,height:112},
        normal:{serve:310,max:690,aiSpeed:320,reaction:.115,error:36,height:96},
        expert:{serve:365,max:810,aiSpeed:420,reaction:.065,error:13,height:84}
    };
    const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
    function seedRandom(seed=1){let n=seed>>>0;return()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
    function options(o={}){
        const difficulty=Object.hasOwn(LEVELS,o.difficulty)?o.difficulty:'normal';
        return {players:o.players==='two'?'two':'one',difficulty,rule:o.rule==='spin'?'spin':'tv',target:[5,7,11].includes(Number(o.target))?Number(o.target):7};
    }
    function createGame(config={},seed=Date.now()>>>0){
        const o=options(config),settings=LEVELS[o.difficulty],random=seedRandom(seed);
        const paddle=x=>({x,y:MID,h:settings.height,w:PADDLE_W,vy:0,axis:0,target:null});
        return{...o,settings,seed:seed>>>0,random,mode:'ready',left:paddle(28),right:paddle(WIDTH-28-PADDLE_W),
            ball:{x:WIDTH/2,y:MID,vx:0,vy:0,r:BALL_R},score:[0,0],rally:0,bestRally:0,serveTimer:0,serveDir:1,winner:null,
            clock:0,aiTimer:0,aiAim:MID,events:[]};
    }
    function paddle(g,side){return side==='left'?g.left:side==='right'?g.right:null;}
    function playerSide(g,side){return side==='left'||(side==='right'&&g.players==='two');}
    function move(g,side,axis){
        const p=paddle(g,side);
        if(!p||!playerSide(g,side)||!Number.isFinite(axis))return false;
        p.axis=clamp(axis,-1,1);if(p.axis)p.target=null;return true;
    }
    function aim(g,side,y){
        const p=paddle(g,side);
        if(!p||!playerSide(g,side)||!Number.isFinite(y))return false;
        p.target=clamp(y,TOP+p.h/2,BOTTOM-p.h/2);p.axis=0;return true;
    }
    function clearInput(g){for(const p of [g.left,g.right]){p.axis=0;p.target=null;p.vy=0;}}
    function resetBall(g,direction){
        Object.assign(g.ball,{x:WIDTH/2,y:MID,vx:0,vy:0});g.serveTimer=.9;g.serveDir=direction;g.rally=0;g.aiTimer=0;g.aiAim=MID;
    }
    function start(g){
        if(g.mode!=='ready')return false;
        g.mode='playing';resetBall(g,g.random()<.5?-1:1);g.events.push('start');return true;
    }
    function launch(g){
        const speed=g.settings.serve;
        // Small, varied initial angles; no identical fixed replay sequence.
        const angle=(.13+g.random()*.24)*(g.random()<.5?-1:1);
        g.ball.vx=g.serveDir*speed*Math.cos(angle);g.ball.vy=speed*Math.sin(angle);
        g.serveTimer=0;g.events.push('serve');
    }
    function paddleMovement(p,dt,speed=PLAYER_SPEED){
        const old=p.y;
        let dy=p.target!==null?clamp(p.target-p.y,-speed*dt,speed*dt):p.axis*speed*dt;
        p.y=clamp(p.y+dy,TOP+p.h/2,BOTTOM-p.h/2);
        p.vy=dt>0?(p.y-old)/dt:0;
    }
    function moveAI(g,dt){
        const p=g.right,b=g.ball,s=g.settings;
        g.aiTimer-=dt;
        if(g.aiTimer<=0){
            // React in intervals, with imperfect observation and limited speed.
            const active=b.vx>0&&g.serveTimer<=0;
            g.aiAim=(active?b.y:MID)+(g.random()-.5)*2*s.error;
            g.aiTimer=s.reaction;
        }
        p.target=clamp(g.aiAim,TOP+p.h/2,BOTTOM-p.h/2);
        paddleMovement(p,dt,s.aiSpeed);
    }
    function rebound(g,p,dir,impactY){
        const b=g.ball,relative=clamp((impactY-p.y)/(p.h/2),-1,1);
        const speed=Math.min(g.settings.max,Math.hypot(b.vx,b.vy)+ (g.rule==='spin'?23:17));
        let angle;
        if(g.rule==='tv'){
            // Discrete angles evoke simple TV hardware without copying a particular machine.
            const step=Math.abs(relative)<.23?0:Math.abs(relative)<.64?1:2;
            angle=Math.sign(relative)*[0,.36,.70][step];
        }else{
            angle=clamp(relative*.76+p.vy/950,-1.05,1.05);
            if(Math.abs(angle)<.045)angle=relative<0?-.045:.045;
        }
        b.vx=dir*speed*Math.cos(angle);b.vy=speed*Math.sin(angle);
        g.rally++;g.bestRally=Math.max(g.bestRally,g.rally);g.events.push('paddle');
    }
    function award(g,side){
        const i=side==='left'?0:1;g.score[i]++;g.events.push('point');
        if(g.score[i]>=g.target){
            g.mode='over';g.winner=side;g.ball.vx=g.ball.vy=0;g.serveTimer=0;clearInput(g);g.events.push('win');
        }else resetBall(g,side==='left'?1:-1);
    }
    function ballMovement(g,dt){
        const b=g.ball,oldX=b.x,oldY=b.y;
        let nextX=oldX+b.vx*dt,nextY=oldY+b.vy*dt;
        // Swept crossing of paddle face prevents skipping thin paddles at high speed.
        if(b.vx<0){
            const p=g.left,face=p.x+p.w+b.r;
            if(oldX>=face&&nextX<=face){
                const t=(oldX-face)/(oldX-nextX),iy=oldY+(nextY-oldY)*t;
                if(iy+b.r>=p.y-p.h/2&&iy-b.r<=p.y+p.h/2){
                    b.x=face;b.y=iy;rebound(g,p,1,iy);
                    nextX=b.x+b.vx*dt*(1-t);nextY=b.y+b.vy*dt*(1-t);
                }
            }
        }else if(b.vx>0){
            const p=g.right,face=p.x-b.r;
            if(oldX<=face&&nextX>=face){
                const t=(face-oldX)/(nextX-oldX),iy=oldY+(nextY-oldY)*t;
                if(iy+b.r>=p.y-p.h/2&&iy-b.r<=p.y+p.h/2){
                    b.x=face;b.y=iy;rebound(g,p,-1,iy);
                    nextX=b.x+b.vx*dt*(1-t);nextY=b.y+b.vy*dt*(1-t);
                }
            }
        }
        if(nextY<TOP+b.r){nextY=2*(TOP+b.r)-nextY;b.vy=Math.abs(b.vy);g.events.push('wall');}
        else if(nextY>BOTTOM-b.r){nextY=2*(BOTTOM-b.r)-nextY;b.vy=-Math.abs(b.vy);g.events.push('wall');}
        b.x=nextX;b.y=nextY;
        if(b.x<-b.r)award(g,'right');else if(b.x>WIDTH+b.r)award(g,'left');
    }
    function tick(g,dt){
        g.clock+=dt;
        paddleMovement(g.left,dt,g.left.target!==null?POINTER_SPEED:PLAYER_SPEED);
        if(g.players==='one')moveAI(g,dt);
        else paddleMovement(g.right,dt,g.right.target!==null?POINTER_SPEED:PLAYER_SPEED);
        if(g.serveTimer>0){g.serveTimer=Math.max(0,g.serveTimer-dt);if(g.serveTimer===0)launch(g);return;}
        ballMovement(g,dt);
    }
    function advance(g,seconds){
        if(g.mode!=='playing'||!Number.isFinite(seconds)||seconds<=0)return;
        let left=Math.min(seconds,20);
        while(left>1e-9&&g.mode==='playing'){const dt=Math.min(STEP,left);tick(g,dt);left-=dt;}
    }
    function pause(g){
        if(g.mode==='playing'){g.mode='paused';clearInput(g);return true;}
        if(g.mode==='paused'){g.mode='playing';return true;}
        return false;
    }
    function drainEvents(g){return g.events.splice(0);}
    return{WIDTH,HEIGHT,TOP,BOTTOM,MID,PADDLE_W,BALL_R,PLAYER_SPEED,POINTER_SPEED,LEVELS,options,seedRandom,createGame,start,move,aim,clearInput,advance,pause,drainEvents};
});
