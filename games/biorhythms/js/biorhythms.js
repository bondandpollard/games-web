(function(){
    'use strict';
    const E = Biorhythms, $=id=>document.getElementById(id), ns='http://www.w3.org/2000/svg';
    const birth=$('birth'), date=$('plot'), span=$('span'), chart=$('chart'), error=$('error');
    function today(){const d=new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
    function svg(tag, attrs, text){const node=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);if(text!==undefined)node.textContent=text;chart.append(node);return node;}
    function render(){
        try{
            const data=E.plot(birth.value,date.value,Number(span.value));
            error.hidden=true;chart.replaceChildren();$('values').replaceChildren();
            $('elapsed').textContent=`${data.elapsed.toLocaleString('en-GB')} DAYS SINCE BIRTH`;
            const L=55,R=690,T=34,B=352,X=d=>L+(d/data.span+.5)*(R-L),Y=v=>(T+B)/2-v*(B-T)/2;
            svg('title',{},`Biorhythm plot for ${date.value}: three historical sine waves`);
            for(const level of [-1,-.5,0,.5,1]){
                svg('line',{x1:L,y1:Y(level),x2:R,y2:Y(level),stroke:level===0?'#d7e3fa':'#26334b','stroke-width':level===0?1.5:1});
                svg('text',{x:L-10,y:Y(level)+4,fill:'#b4c0d2','font-size':14,'font-family':'monospace','text-anchor':'end'},level>0?'+'+level:level);
            }
            for(let i=-data.span/2;i<=data.span/2;i++){
                const major=i%(data.span===20?5:10)===0;
                svg('line',{x1:X(i),x2:X(i),y1:major?T:Y(0)-3,y2:major?B:Y(0)+3,stroke:i===0?'#e7d17a':'#26334b','stroke-dasharray':i===0?'5 4':'none','stroke-width':i===0?2:1});
                if(major)svg('text',{x:X(i),y:B+23,fill:i===0?'#e7d17a':'#b4c0d2','font-size':14,'font-family':'monospace','text-anchor':'middle'},i>0?'+'+i:i);
            }
            svg('text',{x:X(0),y:19,fill:'#e7d17a','font-size':14,'font-family':'monospace','text-anchor':'middle'},date.value);
            svg('text',{x:X(0),y:B+49,fill:'#b4c0d2','font-size':14,'font-family':'monospace','text-anchor':'middle'},'DAYS FROM PLOT DATE');
            for(const s of data.series){
                svg('polyline',{points:s.points.map(p=>`${X(p.offset).toFixed(2)},${Y(p.value).toFixed(2)}`).join(' '),fill:'none',stroke:s.colour,'stroke-width':2.8,'stroke-linejoin':'round'});
                svg('circle',{cx:X(0),cy:Y(s.current),r:5,fill:s.colour,stroke:'#050811','stroke-width':1.5});
                const item=document.createElement('div');item.className='value '+s.name.toLowerCase();const label=document.createElement('small');label.textContent=s.name;const number=document.createElement('strong');number.textContent=(s.current>0?'+':'')+s.current.toFixed(3);item.append(label,number);$('values').append(item);
            }
            return true;
        }catch(e){error.textContent=e.message;error.hidden=false;chart.replaceChildren();svg('text',{x:360,y:215,fill:'#b4c0d2','text-anchor':'middle','font-size':16},'Enter two valid dates to plot.');$('elapsed').textContent='';$('values').replaceChildren();return false;}
    }
    $('dates').addEventListener('submit',e=>{e.preventDefault();render();});
    [birth,date,span].forEach(node=>node.addEventListener('change',render));
    function step(n){try{date.value=E.shift(date.value,n);render();}catch(e){error.hidden=false;error.textContent=e.message;}}
    $('prev').addEventListener('click',()=>step(-1));$('next').addEventListener('click',()=>step(1));$('today').addEventListener('click',()=>{date.value=today();render();});
    date.value=today();render();
})();
