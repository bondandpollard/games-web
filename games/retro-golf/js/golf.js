/* Browser interface; the rules and state are in golf-engine.js. */
(() => {
    'use strict';
    const E = GolfEngine, $ = id => document.getElementById(id);
    const canvas = $('screen'), ctx = canvas.getContext('2d');
    const palette = ['#009c00','#e8e83a','#b600bf','#f8f8e7','#003de7','#000000'];
    const players = ['#ffffff','#ff3030','#38eaff','#ff8c00','#d5a0ff'];
    const messages = {fairway:'On the fairway.',rough:'In the rough. Next shot may be shorter.',bunker:'In a bunker. Next shot may be shorter.',lake:'Lost in water. Return to previous lie.',tree:'Lost in a tree. Return to previous lie.',out:'Out of bounds. Return to previous lie.',cup:'Holed! Well played.'};
    let state = null, preview = E.generateCourse(E.seeded(1985)), direction=5, sound=true, audio=null, animation=null, frame=0;
    let cachedCourse=null, image=null;
    const point = p => [Math.floor(p.x/4),Math.floor((E.TOP-1-p.y)/4)];
    function tone(land) {
        if(!sound)return;
        try {
            const Audio = window.AudioContext || window.webkitAudioContext;
            if(!Audio)return;
            audio ||= new Audio(); if(audio.state==='suspended')audio.resume().catch(()=>{});
            const osc=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime;
            osc.type='square';osc.frequency.setValueAtTime(land==='cup'?660:['lake','tree','out'].includes(land)?130:330,t);
            osc.frequency.exponentialRampToValueAtTime(land==='cup'?990:110,t+.15);
            gain.gain.setValueAtTime(.035,t);gain.gain.exponentialRampToValueAtTime(.001,t+.2);
            osc.connect(gain);gain.connect(audio.destination);osc.start(t);osc.stop(t+.21);
        } catch (_) { /* Sound is optional. */ }
    }
    function distance() { const d=Number($('distance').value);return Number.isInteger(d)&&d>=1&&d<=1000?d:null; }
    function draw(now=performance.now()) {
        const c=state?.course||preview;
        if(cachedCourse!==c){
            image=ctx.createImageData(E.WIDTH,E.HEIGHT);
            const rgb=palette.map(v=>[1,3,5].map(i=>parseInt(v.slice(i,i+2),16)));
            for(let i=0;i<c.tiles.length;i++){const color=rgb[c.tiles[i]];image.data.set([...color,255],i*4);}
            cachedCourse=c;
        }
        ctx.putImageData(image,0,0);
        const [cx,cy]=point(c.cup);
        ctx.fillStyle='#e9eeee';ctx.fillRect(cx+3,cy-17,1,17);
        ctx.fillStyle='#ff2929';ctx.beginPath();ctx.moveTo(cx+4,cy-17);ctx.lineTo(cx+15,cy-14);ctx.lineTo(cx+4,cy-10);ctx.fill();
        // Tee marker and ball symbols are overlays, never part of the terrain.
        ctx.fillStyle='#fff';ctx.font='7px monospace';ctx.fillText('TEE',2,Math.max(8,point({x:32,y:800})[1]-5));
        const p=state?.players[state.turn], d=distance();
        if(state?.mode==='play'&&!animation&&$('guide').checked&&d!==null){
            const dest=E.destination(p,direction,2*d),[x,y]=point(p),[tx,ty]=point(dest);
            ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(x+.5,y+.5);ctx.lineTo(tx+.5,ty+.5);ctx.stroke();ctx.setLineDash([]);
            ctx.strokeRect(tx-3+.5,ty-3+.5,6,6);
        }
        if(state)state.players.forEach((q,i)=>{
            if(q.holed||animation?.shot.player===q.id)return;
            const [x,y]=point(q);ctx.fillStyle='#111';ctx.fillRect(x-2,y-2,5,5);ctx.fillStyle=players[i];ctx.fillRect(x-1,y-1,3,3);
            if(state.mode==='play'&&state.turn===i){ctx.strokeStyle='#fff';ctx.strokeRect(x-4+.5,y-4+.5,8,8);}
        });
        if(animation){
            const {shot,start}=animation, t=Math.min(1,(now-start)/360);
            const [x,y]=point(shot.from),[tx,ty]=point(shot.target);
            ctx.strokeStyle='#fff';ctx.setLineDash([2,2]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+(tx-x)*t,y+(ty-y)*t);ctx.stroke();ctx.setLineDash([]);
            ctx.fillStyle=players[shot.player-1];ctx.fillRect(Math.round(x+(tx-x)*t)-1,Math.round(y+(ty-y)*t)-1,3,3);
            if(t<1)frame=requestAnimationFrame(draw);
            else {animation=null;frame=0;refresh();}
        }
    }
    function scorecard(){
        const table=$('card');table.tHead.replaceChildren();table.tBodies[0].replaceChildren();
        const head=table.tHead.insertRow();
        for(const label of ['Player',...Array.from({length:18},(_,i)=>String(i+1)),'Total']){const th=document.createElement('th');th.scope='col';th.textContent=label;head.append(th);}
        if(!state)return;
        state.players.forEach((p,i)=>{
            const row=table.tBodies[0].insertRow();if(state.mode==='play'&&state.turn===i)row.className='active';
            const name=document.createElement('th');name.scope='row';name.textContent=`P${p.id}`;row.append(name);
            for(let h=0;h<18;h++)row.insertCell().textContent=p.card[h]??(h===state.hole-1?p.strokes:'–');
            row.insertCell().textContent=p.total;
        });
    }
    function refresh(){
        const playing=state?.mode==='play'&&!animation;
        $('directions').disabled=!playing;$('distance').disabled=!playing;$('hit').disabled=!playing;
        $('next').hidden=!!animation||state?.mode!=='hole-complete';
        $('hole').textContent=`HOLE ${String(state?.hole||1).padStart(2,'0')} / 18`;
        if(state){const p=state.players[state.turn];$('turn').textContent=animation?`Player ${animation.shot.player} · shot in flight`:state.mode==='play'?`Player ${p.id} · ${p.strokes} strokes`:state.mode==='complete'?'Round complete':'Hole complete';}
        else $('turn').textContent='Ready to play';
        document.querySelectorAll('[data-dir]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.dir)===direction)));
        const p=state?.players[state.turn];
        $('aim').textContent=playing?(p.hazard?'Hazard: actual distance will be reduced.':`Ball (${p.x}, ${p.y}) · Hole (${state.course.cup.x}, ${state.course.cup.y})`):'Select a direction and distance.';
        scorecard();draw();
    }
    function start(){
        if(state&&state.mode!=='complete'&&!window.confirm('Abandon the current round and start again?'))return;
        cancelAnimationFrame(frame);animation=null;frame=0;
        state=E.newRound(Number($('players').value));direction=5;$('distance').value='100';$('start').textContent='New round';$('status').textContent='Player 1: choose a direction and distance.';refresh();
    }
    function hit(event){
        event.preventDefault();if(!state||state.mode!=='play'||animation||distance()===null)return;
        const shot=E.shoot(state,direction,distance());tone(shot.land);
        $('status').textContent=`Player ${shot.player}: ${messages[shot.land]}`;
        if(state.mode==='complete'){
            const low=Math.min(...state.players.map(p=>p.total));const winners=state.players.filter(p=>p.total===low).map(p=>`Player ${p.id}`);
            $('status').textContent+=state.players.length===1?` Round complete: ${low} strokes.`:` ${winners.join(' and ')} ${winners.length>1?'tie':'wins'} with ${low} strokes.`;
        }
        animation={shot,start:performance.now()};refresh();
    }
    $('start').addEventListener('click',start);$('shot').addEventListener('submit',hit);
    $('next').addEventListener('click',()=>{if(state?.mode!=='hole-complete'||animation)return;E.nextHole(state);direction=5;$('distance').value='100';$('status').textContent='Next hole. Player 1 to tee off.';refresh();});
    $('sound').addEventListener('click',()=>{sound=!sound;$('sound').textContent=`Sound: ${sound?'on':'off'}`;$('sound').setAttribute('aria-pressed',String(sound));});
    document.querySelectorAll('[data-dir]').forEach(b=>b.addEventListener('click',()=>{if(state?.mode==='play'&&!animation){direction=Number(b.dataset.dir);refresh();}}));
    document.addEventListener('keydown',e=>{if(state?.mode==='play'&&!animation&&!['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName)&&/^[1-8]$/.test(e.key)){e.preventDefault();direction=Number(e.key);refresh();}});
    $('distance').addEventListener('input',()=>{if(!animation)draw();});$('guide').addEventListener('change',()=>{if(!animation)draw();});
    refresh();
})();
