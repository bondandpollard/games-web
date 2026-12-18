'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const E=require('../games/paddle-battle/js/paddle-engine.js');
function game(o={}){const g=E.createGame({players:'two',...o},42);E.start(g);return g;}
function ball(g,x,y,vx,vy){g.serveTimer=0;Object.assign(g.ball,{x,y,vx,vy});}
function near(a,b,eps=1e-6){assert.ok(Math.abs(a-b)<eps,a+' != '+b);}
test('default mode is one-player TV Tennis, seven points, normal difficulty',()=>{
    const g=E.createGame();assert.equal(g.mode,'ready');assert.equal(g.players,'one');assert.equal(g.rule,'tv');assert.equal(g.target,7);
    assert.equal(g.difficulty,'normal');assert.deepEqual(g.score,[0,0]);assert.equal(g.ball.vx,0);
});
test('invalid options are normalised and alternate options accepted',()=>{
    assert.deepEqual(E.options({players:'x',rule:'bad',target:99,difficulty:'x'}),{players:'one',rule:'tv',target:7,difficulty:'normal'});
    assert.deepEqual(E.options({players:'two',rule:'spin',target:'11',difficulty:'expert'}),{players:'two',rule:'spin',target:11,difficulty:'expert'});
});
test('start centres ball and begins a finite automatic serve delay',()=>{
    const g=game();assert.equal(g.mode,'playing');assert.ok(g.serveTimer>0);assert.equal(g.ball.vx,0);assert.equal(E.start(g),false);
    E.advance(g,.4);assert.equal(g.ball.x,E.WIDTH/2);E.advance(g,.6);assert.notEqual(g.ball.vx,0);assert.ok(g.events.includes('serve'));
});
test('both players move independently',()=>{
    const g=game(),y=g.left.y;E.move(g,'left',-1);E.move(g,'right',1);E.advance(g,.2);assert.ok(g.left.y<y);assert.ok(g.right.y>y);
});
test('paddle controls clamp to the court boundaries',()=>{
    const g=game();E.move(g,'left',-1);E.move(g,'right',1);E.advance(g,.85);
    near(g.left.y,E.TOP+g.left.h/2);near(g.right.y,E.BOTTOM-g.right.h/2);
});
test('pointer aiming moves toward independent bounded target positions',()=>{
    const g=game();assert.ok(E.aim(g,'left',100));assert.ok(E.aim(g,'right',500));E.advance(g,.5);
    near(g.left.y,Math.max(100,E.TOP+g.left.h/2));near(g.right.y,500);
    E.aim(g,'left',999);E.advance(g,.8);near(g.left.y,E.BOTTOM-g.left.h/2);
});
test('keyboard direction overrides an analogue target',()=>{
    const g=game();E.aim(g,'left',500);E.move(g,'left',-1);assert.equal(g.left.target,null);
    E.advance(g,.1);assert.ok(g.left.y<E.MID);
});
test('solo mode prevents manual control of computer paddle',()=>{
    const g=game({players:'one'});assert.equal(E.aim(g,'right',100),false);assert.equal(E.move(g,'right',-1),false);
    ball(g,400,120,300,0);E.advance(g,.25);assert.ok(g.right.y<E.MID);
});
test('gentle and expert use distinct paddle and speed settings',()=>{
    const a=game({difficulty:'gentle'}),b=game({difficulty:'expert'});
    assert.ok(a.left.h>b.left.h);assert.ok(a.settings.serve<b.settings.serve);assert.ok(a.settings.aiSpeed<b.settings.aiSpeed);
});
test('ball reflects from top and bottom boundaries',()=>{
    const g=game();ball(g,400,E.TOP+E.BALL_R+1,200,-300);E.advance(g,.03);assert.ok(g.ball.vy>0);assert.ok(g.ball.y>=E.TOP+E.BALL_R);
    ball(g,400,E.BOTTOM-E.BALL_R-1,200,300);E.advance(g,.03);assert.ok(g.ball.vy<0);assert.ok(g.ball.y<=E.BOTTOM-E.BALL_R);
});
test('left paddle collision returns the ball, increases speed and rally',()=>{
    const g=game(),p=g.left;ball(g,p.x+p.w+E.BALL_R+5,p.y,-400,0);E.advance(g,.03);
    assert.ok(g.ball.vx>400);assert.equal(g.ball.vy,0);assert.equal(g.rally,1);assert.equal(g.bestRally,1);assert.ok(g.events.includes('paddle'));
});
test('right paddle collision returns the ball towards the left',()=>{
    const g=game(),p=g.right;ball(g,p.x-E.BALL_R-4,p.y,400,0);E.advance(g,.025);assert.ok(g.ball.vx<0);assert.equal(g.rally,1);
});
test('edge and centre rebounds have different angles',()=>{
    const a=game(),b=game();
    ball(a,a.left.x+a.left.w+E.BALL_R+4,a.left.y,-400,0);
    ball(b,b.left.x+b.left.w+E.BALL_R+4,b.left.y+b.left.h*.39,-400,0);
    E.advance(a,.025);E.advance(b,.025);near(a.ball.vy,0);assert.ok(b.ball.vy>0);
});
test('spin mode uses paddle motion to alter rebound direction',()=>{
    const g=game({rule:'spin'}),p=g.left;E.move(g,'left',1);
    ball(g,p.x+p.w+E.BALL_R+2,p.y,-400,0);E.advance(g,.015);assert.ok(g.ball.vx>0);assert.ok(g.ball.vy>0);
});
test('speed cap is not exceeded by repeated collisions',()=>{
    const g=game({difficulty:'expert'});
    ball(g,g.left.x+g.left.w+E.BALL_R+2,g.left.y,-g.settings.max,0);E.advance(g,.015);
    assert.ok(Math.hypot(g.ball.vx,g.ball.vy)<=g.settings.max+1e-6);
});
test('miss to the left awards Player 2 a point and resets the serve',()=>{
    const g=game();ball(g,12,E.TOP+E.BALL_R+5,-450,0);g.rally=4;g.bestRally=4;
    E.advance(g,.08);assert.deepEqual(g.score,[0,1]);assert.equal(g.ball.x,E.WIDTH/2);
    assert.equal(g.rally,0);assert.equal(g.bestRally,4);assert.ok(g.serveTimer>0);assert.ok(g.events.includes('point'));
});
test('miss to the right awards Player 1 a point',()=>{
    const g=game();ball(g,E.WIDTH-10,E.TOP+E.BALL_R+3,450,0);E.advance(g,.08);assert.deepEqual(g.score,[1,0]);
});
test('match ends at selected winning score',()=>{
    const g=game({target:5});g.score[0]=4;ball(g,E.WIDTH-5,80,400,0);E.advance(g,.1);
    assert.equal(g.score[0],5);assert.equal(g.mode,'over');assert.equal(g.winner,'left');assert.equal(g.ball.vx,0);
    const clock=g.clock;E.advance(g,1);assert.equal(g.clock,clock);assert.equal(E.start(g),false);
});
test('pause freezes both ball and paddles, including serve timer',()=>{
    const g=game();E.advance(g,.2);E.move(g,'left',1);assert.equal(E.pause(g),true);
    const before=[g.ball.x,g.serveTimer,g.left.y,g.clock];E.advance(g,2);assert.deepEqual([g.ball.x,g.serveTimer,g.left.y,g.clock],before);
    assert.equal(g.left.axis,0);assert.equal(E.pause(g),true);E.advance(g,.1);assert.ok(g.clock>before[3]);
});
test('same seed and inputs reproduce the same serve and computer behaviour',()=>{
    const a=game({players:'one'}),b=game({players:'one'});E.aim(a,'left',260);E.aim(b,'left',260);
    E.advance(a,6);E.advance(b,6);assert.deepEqual(a.ball,b.ball);assert.deepEqual(a.right,b.right);assert.deepEqual(a.score,b.score);
});
test('many consecutive high-speed rallies maintain finite positions and bounded velocities',()=>{
    const g=game({difficulty:'expert',rule:'spin'});g.serveTimer=0;const y=E.MID;
    for(let i=0;i<80;i++){
        const p=i%2===0?g.left:g.right,dir=i%2===0?-1:1,x=i%2===0?p.x+p.w+E.BALL_R+2:p.x-E.BALL_R-2;
        ball(g,x,y,dir*g.settings.max,0);E.advance(g,.009);
        assert.ok(Number.isFinite(g.ball.x)&&Number.isFinite(g.ball.y));assert.ok(Math.hypot(g.ball.vx,g.ball.vy)<=g.settings.max+1e-6);
    }
    assert.equal(g.rally,80);assert.equal(g.bestRally,80);
});
test('event queue drains without changing game state',()=>{
    const g=game();assert.deepEqual(E.drainEvents(g),['start']);assert.deepEqual(E.drainEvents(g),[]);assert.deepEqual(g.score,[0,0]);
});
