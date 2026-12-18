/* Orbital Descent — independent, fictional arcade flight model. MIT, 2026. */
(function(root,factory){
    const api=factory();
    if(typeof module==='object'&&module.exports)module.exports=api;else root.DescentMission=api;
})(globalThis,function(){
    'use strict';
    const START_ALT=12000,ENTRY_ALT=7800,SURFACE_ALT=2600,FINAL_ALT=450;
    const PAD_RADIUS=65,GRAVITY=8.8,MAX_THRUST=29,STEP=1/60,DEG=Math.PI/180;
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
    const lerp=(a,b,t)=>a+(b-a)*t;
    const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
    const wrap=a=>((a+180)%360+360)%360-180;
    // Arcade angular response: commanded rate builds over 0.18 s; free rotation
    // decays over a 0.35 s time constant (about 95% slower after 1.05 s).
    const ANGULAR_RESPONSE=.18,ANGULAR_DAMPING=.35,AUTO_RESPONSE=.13;
    const ANGULAR_SPEED={pitch:35,roll:42,yaw:50};
    const ANGULAR_LIMIT={pitch:48,roll:62};
    function angular(s,axis,target,dt,tau){
        const key=axis+'Rate',old=s[key],decay=Math.exp(-dt/tau);
        // Exact integral for a first-order rate response to a constant command.
        const delta=target*dt+(old-target)*tau*(1-decay);
        let rate=target+(old-target)*decay;
        const next=s[axis]+delta;
        if(axis==='yaw')s.yaw=wrap(next);
        else {
            const limit=ANGULAR_LIMIT[axis];
            s[axis]=clamp(next,-limit,limit);
            // Do not accumulate angular velocity against the attitude stops.
            if((next>=limit&&rate>0)||(next<=-limit&&rate<0))rate=0;
        }
        s[key]=target===0&&Math.abs(rate)<.02?0:rate;
    }
    function manualAttitude(s,dt){
        for(const k of ['pitch','roll','yaw']){
            const target=s.input[k]*ANGULAR_SPEED[k];
            angular(s,k,target,dt,target===0?ANGULAR_DAMPING:ANGULAR_RESPONSE);
        }
    }
    function guidedAttitude(s,k,target,dt){
        const error=k==='yaw'?wrap(target-s.yaw):target-s[k];
        const speed=k==='yaw'?35:38;
        angular(s,k,clamp(error*4.2,-speed,speed),dt,AUTO_RESPONSE);
    }
    const emptyInput=()=>({pitch:0,roll:0,yaw:0,thrust:0});
    // Fictional terrain, deterministic world coordinates; the surveyed pad is flat.
    function terrain(x,z){
        const r=Math.hypot(x,z);
        const relief=36+27*Math.sin(x*.006+z*.003)+23*Math.cos(z*.008-x*.002)
            +18*Math.sin(x*.014-z*.011)+8*Math.cos(x*.027+z*.021);
        const ridge=180+155*Math.sin(x*.0019+z*.0011)+130*Math.cos(z*.0026-x*.0012)
            +95*Math.sin(x*.0044-z*.0021);
        return Math.max(0,relief)*smooth((r-95)/460)+Math.max(0,ridge)*smooth((r-380)/1300);
    }
    function create(autopilot=true){
        return {mode:'ready',autopilot:!!autopilot,altitude:START_ALT,down:185,
            x:460,z:-330,vx:0,vz:0,pitch:0,roll:0,yaw:0,
            pitchRate:0,rollRate:0,yawRate:0,throttle:.24,effectiveThrottle:.24,approachLimited:false,
            fuel:100,heat:0,peakHeat:0,time:0,accumulator:0,input:emptyInput(),result:null};
    }
    function phase(s){
        if(s.mode==='landed')return 'TOUCHDOWN';if(s.mode==='failed')return 'MISSION FAILED';
        if(s.altitude>ENTRY_ALT)return 'ORBITAL APPROACH';
        if(s.altitude>SURFACE_ALT)return 'ATMOSPHERIC ENTRY';
        if(s.altitude>FINAL_ALT)return 'SURFACE APPROACH';
        return 'FINAL DESCENT';
    }
    function density(alt){return smooth((ENTRY_ALT-alt)/(ENTRY_ALT-SURFACE_ALT));}
    function planetRadius(alt){return 118+1220*Math.pow(clamp(1-alt/START_ALT,0,1),2.3);}
    function start(s){if(s.mode!=='ready')return false;s.mode='flying';return true;}
    function pause(s){if(s.mode==='flying'){s.mode='paused';s.input=emptyInput();return true;}if(s.mode==='paused'){s.mode='flying';return true;}return false;}
    function auto(s,on){
        if(['landed','failed'].includes(s.mode))return false;
        s.autopilot=!!on;s.input=emptyInput();return true;
    }
    function axis(s,k,value){
        if(!Object.hasOwn(s.input,k)||!Number.isFinite(value)||s.mode!=='flying')return false;
        const n=clamp(value,-1,1);if(n!==0)s.autopilot=false;
        s.input[k]=n;return true;
    }
    function throttle(s,value){
        if(!Number.isFinite(value)||!['ready','flying','paused'].includes(s.mode))return false;
        s.autopilot=false;s.throttle=clamp(value,0,1);return true;
    }
    function level(s){
        if(s.mode!=='flying')return false;
        s.autopilot=false;s.pitch=0;s.roll=0;s.pitchRate=0;s.rollRate=0;return true;
    }
    function targetSpeed(alt){return Math.min(205,Math.sqrt(Math.max(0,alt)*9),Math.max(2.4,2.4+alt*.095));}
    // Fictional approach assist: maintain a positive closing rate above the
    // final descent phase, without forcibly changing the craft's velocity.
    function minimumApproachSpeed(alt){return alt<=FINAL_ALT?0:clamp(targetSpeed(alt)*.18,7,32);}
    function appliedThrottle(s,drag,verticalFactor){
        if(s.fuel<=0)return 0;
        if(s.autopilot||s.altitude<=FINAL_ALT)return s.throttle;
        const floor=minimumApproachSpeed(s.altitude);
        // Limit applied thrust as descent approaches the speed floor. The
        // player's requested throttle is retained when the limiter releases.
        const maxLift=GRAVITY-drag+1.45*(s.down-floor);
        return Math.min(s.throttle,clamp(maxLift/(MAX_THRUST*verticalFactor),0,1));
    }
    function autoPilot(s,dt,d,drag){
        const vTarget=targetSpeed(s.altitude);
        // Position control in world coordinates, then rotate into the craft frame.
        const wantVX=clamp(-s.x*.12,-28,28),wantVZ=clamp(-s.z*.12,-28,28);
        const ax=clamp((wantVX-s.vx)*.8,-7,7),az=clamp((wantVZ-s.vz)*.8,-7,7);
        const heading=s.yaw*DEG,c=Math.cos(heading),n=Math.sin(heading);
        const active=s.altitude<ENTRY_ALT?1:.3;
        const desiredRoll=clamp(Math.atan2(ax*c-az*n,GRAVITY)/DEG,-18,18)*active;
        const desiredPitch=clamp(Math.atan2(az*c+ax*n,GRAVITY)/DEG,-18,18)*active;
        guidedAttitude(s,'roll',desiredRoll,dt);guidedAttitude(s,'pitch',desiredPitch,dt);
        guidedAttitude(s,'yaw',0,dt);
        const lift=Math.max(.25,Math.cos(s.pitch*DEG)*Math.cos(s.roll*DEG));
        // Feedback controller for the invented vertical flight model.
        s.throttle=clamp((GRAVITY-drag+(s.down-vTarget)*1.55)/(MAX_THRUST*lift),0,1);
    }
    function result(s,reason){
        const offset=Math.hypot(s.x,s.z),horizontal=Math.hypot(s.vx,s.vz),tilt=Math.hypot(s.pitch,s.roll);
        const landed=!reason&&offset<=PAD_RADIUS&&s.down>=0&&s.down<=5.5&&horizontal<=4&&tilt<=12;
        const why=reason||(landed?'SAFE LANDING':offset>PAD_RADIUS?'MISSED LANDING ZONE':s.down>5.5?'HARD LANDING':horizontal>4?'EXCESS LATERAL SPEED':'EXCESS TILT');
        const score=landed?Math.max(0,Math.round(1000+5*s.fuel-35*s.down-10*horizontal-offset-3*tilt-2*s.peakHeat)):0;
        s.result={success:landed,reason:why,score,touchdownSpeed:Math.max(0,s.down),horizontal,offset,tilt,fuel:s.fuel,peakHeat:s.peakHeat,time:s.time};
        s.mode=landed?'landed':'failed';s.input=emptyInput();s.throttle=0;s.effectiveThrottle=0;s.approachLimited=false;
        s.pitchRate=0;s.rollRate=0;s.yawRate=0;
    }
    function tick(s,dt){
        s.time+=dt;
        const d=density(s.altitude);
        // Exaggerated game units; not a real atmosphere, spacecraft or navigation model.
        const drag=d*.00062*s.down*Math.abs(s.down);
        if(s.autopilot)autoPilot(s,dt,d,drag);
        else{
            manualAttitude(s,dt);
            s.throttle=clamp(s.throttle+s.input.thrust*.42*dt,0,1);
        }
        const p=s.pitch*DEG,r=s.roll*DEG,y=s.yaw*DEG;
        const verticalFactor=Math.cos(p)*Math.cos(r);
        s.effectiveThrottle=appliedThrottle(s,drag,verticalFactor);
        s.approachLimited=!s.autopilot&&s.altitude>FINAL_ALT&&s.fuel>0&&s.effectiveThrottle<s.throttle-.005;
        const thrust=MAX_THRUST*s.effectiveThrottle;
        s.fuel=Math.max(0,s.fuel-(thrust/MAX_THRUST)*.74*dt);
        const lift=thrust*verticalFactor;
        const lateral=thrust*Math.sin(r)*Math.cos(p),forward=thrust*Math.sin(p);
        const damping=.018+.045*d;
        s.vx+=(lateral*Math.cos(y)+forward*Math.sin(y)-s.vx*damping)*dt;
        s.vz+=(forward*Math.cos(y)-lateral*Math.sin(y)-s.vz*damping)*dt;
        s.down=clamp(s.down+(GRAVITY-lift-drag)*dt,-140,520);
        s.altitude=Math.min(START_ALT*1.08,s.altitude-s.down*dt);
        if(s.altitude===START_ALT*1.08&&s.down<0)s.down=0;
        s.x=clamp(s.x+s.vx*dt,-18000,18000);s.z=clamp(s.z+s.vz*dt,-18000,18000);
        const speed=Math.hypot(s.down,s.vx,s.vz);
        const rate=.0000015*d*speed**3*(1+Math.hypot(s.pitch,s.roll)/65)-.095*s.heat;
        s.heat=clamp(s.heat+rate*dt,0,100);s.peakHeat=Math.max(s.peakHeat,s.heat);
        if(s.heat>=100){result(s,'THERMAL LIMIT EXCEEDED');return;}
        const ground=terrain(s.x,s.z);
        if(s.altitude<=ground){s.altitude=ground;result(s);return;}
        if(s.time>=420)result(s,'MISSION TIME LIMIT');
    }
    function advance(s,seconds){
        if(s.mode!=='flying'||!Number.isFinite(seconds)||seconds<=0)return;
        s.accumulator+=Math.min(seconds,15);
        while(s.accumulator+1e-9>=STEP&&s.mode==='flying'){s.accumulator-=STEP;tick(s,STEP);}
    }
    function telemetry(s){
        return {altitude:Math.max(0,s.altitude-terrain(s.x,s.z)),down:s.down,
            horizontal:Math.hypot(s.vx,s.vz),offset:Math.hypot(s.x,s.z),
            progress:clamp(1-s.altitude/START_ALT,0,1),phase:phase(s),density:density(s.altitude)};
    }
    return {START_ALT,ENTRY_ALT,SURFACE_ALT,FINAL_ALT,PAD_RADIUS,GRAVITY,MAX_THRUST,STEP,DEG,ANGULAR_RESPONSE,ANGULAR_DAMPING,clamp,lerp,smooth,wrap,terrain,create,phase,density,planetRadius,start,pause,auto,axis,throttle,level,targetSpeed,minimumApproachSpeed,advance,telemetry};
});
