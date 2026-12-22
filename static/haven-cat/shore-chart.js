// Draw the tide chart from the same beach triangles, walkways and moorings
// the player can visit. Reprint only when a change of tide has settled.
import { EAST, LENGTH, NORTH, SOUTH, sand } from './shore-coast.js';
import { ports } from './shore-channel.js';
import { dice } from './shore-art.js';

const { sin, cos, PI, min, max, abs }=Math;
const depth=SOUTH-NORTH;
function texture(w,h){
 const paper=document.createElement('canvas');
 paper.width=w;paper.height=h;
 return paper;
}
function shallows(g,water,r){
 const n=7,w=LENGTH*n,h=depth*n;
 const block=texture(w,h);
 const b=block.getContext('2d');
 const raw=b.createImageData(w,h);
 const bands=[
   [-1.14,[15,49,64]],[-.57,[19,61,76]],[-.22,[23,76,88]],[-.073,[31,95,97]],
   [-.039,[79,146,130]],[.027,[171,195,160]],[.047,[179,156,103]],[.248,[147,117,77]],
   [.57,[131,103,70]],[1.02,[110,100,65]],[1.7,[61,92,72]],[3.4,[49,81,69]],
 ];
 for(let v=0,k=0;v<h;v++)for(let u=0;u<w;u++){
    const x=u/n,z=NORTH+v/n;
    const y=sand(x,z)-water;
    let i=1;
    while(i<bands.length-1&&bands[i][0]<y)i++;
    const [low,from]=bands[i-1],[high,to]=bands[i];
    const q=min(1,max(0,(y-low)/(high-low)));
    const shade=(r()-.5)*5.441+1.76*cos(.061*x+.062*z)+1.56*sin(.077*x-.197*z);
    const hatch=y>-.972&&y<-.092&&abs((y+.997)%.24-.106)<.016?7:0;
    for(let j=0;j<3;j++)raw.data[k++]=from[j]+(to[j]-from[j])*q+shade+hatch;
    raw.data[k++]=255;
 }
 b.putImageData(raw,0,0);
 g.drawImage(block,0,NORTH,LENGTH,depth);

 g.lineCap='round';
 for(let j=0;j<2200;j++){
   const x=LENGTH*r(),z=NORTH+depth*r();
   const y=sand(x,z)-water;
   if(y>-.09)continue;
   const w=.142+r()**3*(y<-.3?1.718:.612),rise=.018+w*.044;
   g.lineWidth=.039+.059*r();
   g.strokeStyle=y>-.21?'#bceccb90':j%4?'#9ccdbf4d':'#1740509f';
   g.beginPath();g.moveTo(x,z);
   g.bezierCurveTo(x+w*.49,z+rise,x+w*.6,z-rise,x+w,z);
   g.stroke();
 }
 for(let j=0;j<2930;j++){
   const x=LENGTH*r(),z=11+37*r();
   const y=sand(x,z)-water;
   if(y<.087)continue;
   g.fillStyle=y>1.18?j%3?'#294a355b':'#a6a7714d':j%3?'#4c3f2b4b':'#efd3956a';
   g.fillRect(x,z,.044+r()*.197,.041+r()*.109);
 }
}
function circle(g,x,z,size,color,edge,width=.09){
 g.beginPath();g.arc(x,z,size,0,PI*2);
 if(color){g.fillStyle=color;g.fill()}
 if(edge){g.lineWidth=width;g.strokeStyle=edge;g.stroke()}
}
function path(g,d,color,w){
 g.beginPath();
 for(let i=0;i<d.length;i+=2)g.lineTo(d[i],d[i+1]);
 g.strokeStyle=color;g.lineWidth=w;g.stroke();
}
const paint={
   rock:['#394f50','#8b977d'],quay:['#4c6a65','#c4ab79'],post:['#825739','#d4b87c'],
   road:['#a5885b','#e4c68e'],berth:['#8f5941','#e5b77c'],walk:['#8b6342','#e5b77c'],
   landing:['#836044','#d8b681'],jetty:['#977049','#ebc286'],deck:['#9c7045','#f1cc8c'],
   bridge:['#719e87','#a8e0ca'],stair:['#bf9761','#ebc286'],wall:['#e8d1a4','#fbebbf'],door:['#6dcbb2','#afe4cb'],
};
function coast(visible,g,r){
 for(const [kind,[fill,outline]] of Object.entries(paint)){
   const pieces=visible.filter(c=>c.map===kind);
   for(let pass=2;pass>=0;pass--){
     g.save();
     if(pass===2)g.translate(.044,.21);
     g.strokeStyle=pass===2?'#102d36':outline;
     g.lineWidth=(kind==='rock'?.136:kind==='wall'?.368:.241)+(pass===2?.217:0);
     g.fillStyle=fill;
     for(const c of pieces){
       const x=c.x1-EAST,z=c.z1,w=c.x2-c.x1,d=c.z2-c.z1;
       g.beginPath();
       if(c.outer)g.arc(c.cx-EAST,c.cz,c.outer,0,2*PI);
       else g.rect(x,z,w,d);
       if(pass)g.stroke();else g.fill();
     }
     g.restore();
   }
   for(const c of pieces){
     const x=c.x1-EAST,z=c.z1,w=c.x2-c.x1,d=c.z2-c.z1;
     if(kind==='rock'&&c.outer){
        g.lineWidth=.097;
        g.strokeStyle='#e0c89167';
        g.beginPath();g.arc(c.cx-EAST,c.cz,c.outer*.863,PI+r()*.63,1.57*PI+r()*.62);g.stroke();
     }
     if(c.outer||w*d<.685)continue;
     if(['walk','deck','berth','landing','jetty'].includes(kind)){
        const horizontal=w<d;
        for(let u=.528;u<(horizontal?d:w);u+=.528)
          path(g,horizontal?[x,z+u,x+w,z+u]:[x+u,z,x+u,z+d],'#55372167',.046);
        if(min(w,d)>.911){
           g.strokeStyle='#f1c98a82';g.lineWidth=.079;
           g.strokeRect(x+.134,z+.134,w-.268,d-.268);
        }
     }
     if(kind==='quay'){
        g.strokeStyle='#9db49475';g.lineWidth=.096;
        g.strokeRect(x+.208,z+.208,w-.416,d-.416);
     }
     if(kind==='stair')path(g,[x,z,x+w,z],'#714b37bc',.062);
     if(kind==='wall'&&min(w,d)>.93){
       g.fillStyle='#bd674a';g.fillRect(x+.228,z+.228,w-.456,d-.456);
       g.strokeStyle='#f5c68e';g.lineWidth=.088;
       g.strokeRect(x+.333,z+.333,w-.666,d-.666);
     }
   }
 }
}
function localColour(g,r){
 // Public landmarks on the steamship survey.
 for(const [u,v] of [[23.101,21.982],[26.168,18.619],[29.321,22.136]]){
    circle(g,u,v,.846,'#205f69','#8fc4a7',.149);
    path(g,[u-.283,v-.216,u+.243,v-.175],'#c1e5c7',.081);
 }
 for(const p of ports){
    const x=p.edge+Math.sign(p.x-p.edge)*.814;
    path(g,[p.edge,p.z,x,p.z],'#f2d79d',.166);
    circle(g,x,p.z,.394,'#1c444b','#e8cd8e',.137);
    circle(g,x,p.z,.111,'#f7e8c1');
 }
 for(const [x,z] of [[9,10],[63.56,-22.72]]){
    g.save();g.translate(x,z);
    g.fillStyle='#f7d09332';
    g.beginPath();g.moveTo(0,0);g.lineTo(-3.848,-5.891);g.arc(0,0,7.05,-2.139,-1.821);g.fill();
    circle(g,0,0,1.468,'#b94932','#f8e4bc',.158);
    circle(g,0,0,1.085,'#e6c999');
    circle(g,0,0,.601,'#4e4943','#9b4737',.121);
    circle(g,0,0,.353,'#ffedb5');
    g.restore();
 }
 g.save();g.translate(113.289,-18.847);g.rotate(-.581);
 circle(g,0,0,1.786,'#6b5345');
 for(let i=0;i<4;i++){
    g.rotate(PI*.5);
    g.fillStyle='#d9ad6b';g.fillRect(-.124,.633,.651,2.802);
    path(g,[0,0,0,3.477],'#f3dfb4',.117);
 }
 circle(g,0,0,.537,'#354542','#f5ddaa',.129);g.restore();
 for(const x of [76.59,79.41]){
    for(let z=12.041;z<34.04;z+=2.237)circle(g,x,z,.121,'#65442c','#c3965d',.044);
 }
 for(let i=0;i<6;i++){
    const u=89.494+4.377*(i%3),v=30.431+4.617*Math.floor(i/3);
    circle(g,u,v,.982,'#264638');
    for(let j=0;j<5;j++)circle(g,u+.42*sin(j*1.26),v+.42*cos(j*1.26),.422+.166*r(),j%2?'#547753':'#6c8c5d','#294940',.055);
    circle(g,u,v,.427,'#9da25f');
 }
 for(let i=0;i<24;i++){
    const u=46.311+i*4.467;
    path(g,[u,39.91,u+1.55,39.91],'#eacb8a99',.086);
 }
}
// Re-entering the bay invalidates walking routes even when the chart
// hasn't changed. Retain only the last sheet, keyed by the tide and
// the visible outlines in draw order. Moving bridges still reprint.
const sheets=new WeakMap();
export function chart(a){
 const visible=a.solids.filter(c=>Object.hasOwn(paint,c.map)&&c.top>a.level.value-.04&&
    (c.map!=='post'||c.outer>=.315));
 const key=JSON.stringify([a.level.value,visible.map(c=>[c.map,c.x1,c.x2,c.z1,c.z2,c.outer,c.cx,c.cz])]);
 const last=sheets.get(a);
 if(last?.key===key)return last.paper;
 const n=30,r=dice(9402),paper=texture(LENGTH*n,depth*n);
 const g=paper.getContext('2d');
 g.scale(n,n);g.translate(0,-NORTH);
 g.lineJoin='round';
 shallows(g,a.level.value,r);
 coast(visible,g,r);
 localColour(g,r);
 sheets.set(a,{key,paper});
 return paper;
}
