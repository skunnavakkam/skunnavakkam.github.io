// The Salt Mill stands outside the harbour. The dry salt is winched
// straight up the west side to the store, then ground at the south door.
import { at, flat, mat, rod, box, cyl, ring, disc, beam, egg, brass, iron, red, cedar, line, slack, plaque, join, shade, panel, coil, timber } from './shore-art.js';
import { roof, pot, crate, barrel, lamps, flag } from './shore-joinery.js';
import { platforms, facePath } from './shore-headlands.js';
const { PI, sin, cos }=Math;
export const yard=platforms[2].y;
export const cradle={x:107.416,z:-18.391,w:1.491,d:1.594};
export const landing=yard+.112;
export const graduation=.704;
export const vault=landing+graduation*2;
export const garret=landing+graduation*5;
export const stone=()=>mat('stone',0xcbb699);
export const green=()=>mat('siding',0x267675);
export const sill=()=>mat('oak',0xc59e65);
export const wash=()=>mat('stucco',0xf8e5bf);
export const steel=()=>flat(0x3f5554,{metalness:.42,roughness:.62});
const ox=113.289,oz=-18.847,h=yard;
function turbine(a){
 const z=oz+3.107,y=h+6.021;
 const root=at(ox,y,z,0,a.live);
 const fixed=a.fixed;
 const base=at(ox,y,oz+1.31,0,fixed);
 disc(base,0,0,.624,.169,2.509,iron());
 for(const t of [.542,.832,1.391])disc(base,0,0,t,.201,.153,brass());
 disc(base,0,0,.142,.61,.814,green());
 disc(base,0,0,.534,.523,.137,cedar());
 const linen=mat('sail',0xffe6b3);
 const scarlet=mat('sail',0xb04329);
 for(let j=0;j<4;j++){
    const sail=at(0,0,0,0,root);
    sail.rotation.z=PI*j*.5;
    box(sail,.108,4.195,.107,timber(),-.027,.024,0);
    box(sail,.044,4.212,.146,cedar(),-.098,0,-.003);
    for(let k=0;k<3;k++){
        box(sail,.054,3.339,.046,cedar(0x994831),.116+k*.317,.819,k*.082-.075);
    }
    for(let k=0;k<14;k++){
       box(sail,.965,.043,.052,cedar(0xffc577),.284,.817+k*.253,.013).rotation.y=-.189;
    }
    for(let k=0;k<3;k++){
      const v=1.061+k*1.011,d=.99;
      const q=k===2?scarlet:linen;
      panel(sail,q,[.013,v,.012],[.722,v,.161],[.723,v+d,.161],[.013,v+d,.012],.772,1.021);
      panel(sail,q,[.013,v+d,.009],[.723,v+d,.158],[.722,v,.158],[.013,v,.009],.772,1.021);
    }
    for(const side of [.052,.368,.689]){
      box(sail,.013,3.082,.016,brass(),side,1.061,.034+side*.212);
    }
    for(const k of [.828,1.09,2.058,3.075,4.108]){
      box(sail,.857,.033,.029,timber(),.347,k,.11).rotation.y=-.191;
    }
    box(sail,1.011,.076,.067,mat('oak',0x6c4233),.284,4.123,.022).rotation.y=-.19;
    for(const v of [.453,.511,.547,3.633,3.714])cyl(sail,.088,.088,.044,iron(),-.025,v,0,8);
 }
 disc(root,0,0,.088,.334,.322,green());
 disc(root,0,0,.219,.256,.204,brass());
 disc(root,0,0,.337,.103,.098,iron());
 for(let i=0;i<9;i++)disc(root,.204*sin(i*2*PI/9),.204*cos(i*2*PI/9),.327,.028,.042,iron(),8);
 join(root);
 // The gallery lies behind the plane of the sails.
 const shaft={speed:.268,angle:.876};
 a.shaft=shaft;
 a.on((dt,t)=>{
    shaft.angle+=(shaft.speed+.027*sin(t*.822))*dt;
    root.rotation.z=-shaft.angle;
 });
}
function windows(g,y,r,ban){
 for(let j=0;j<8;j++){
   if(ban.includes(j))continue;
   const d=j*.25*PI;
   const w=at(r*sin(d),y,r*cos(d),d,g);
   box(w,.638,.892,.214,cedar(0xc47248),0,0,-.051);
   box(w,.499,.733,.022,flat(0x234b4b),0,.081,.066);
   for(const u of [-.211,0,.211])box(w,.031,.723,.041,wash(),u,.089,.09);
   for(const v of [.114,.417,.779])box(w,.456,.038,.043,wash(),0,v,.111);
   for(const v of [-.052,.872])box(w,.741,.07,.213,sill(),0,v,.028);
   for(const u of [-.482,.482]){
      box(w,.245,.806,.079,green(),u,.043,.031);
      for(const v of [.158,.682])box(w,.248,.044,.031,iron(),u,v,.079);
   }
 }
}
function turret(a){
 const g=a.fixed;
 const p=at(ox,h,oz,0,g);
 const stack=(r,s,d,m,y,n=8)=>{
    const q=cyl(p,r,s,d,m,0,y,0,n);
    q.rotation.y=PI/n;
    return q;
 };
 stack(2.449,2.629,.472,stone(),0);
 stack(2.098,2.433,2.743,wash(),.466);
 stack(2.221,2.282,.23,cedar(0x963f2c),3.123);
 stack(2.33,2.267,.108,sill(),3.321);
 stack(1.798,2.131,2.267,green(),3.385);
 stack(1.928,1.937,.093,sill(),5.627);
 stack(1.866,1.921,.112,mat('stucco',0xf6ca86),5.712);
 stack(1.619,1.734,.712,green(),5.663);
 stack(2.122,2.119,.186,red(),6.341,10);
 stack(1.431,2.124,.761,mat('shingle',0x993b2a),6.511,10);
 stack(.732,1.431,.396,mat('shingle',0x9e442e),7.266,10);
 stack(.104,.799,.163,timber(),7.636,10);
 for(let j=0;j<10;j++){
    const u=j*.2*PI+.1*PI,s=sin(u),c=cos(u);
    beam(p,[2.124*s,6.515,2.124*c],[1.43*s,7.268,1.427*c],.075,.065,cedar(0xf9bd73));
    beam(p,[1.43*s,7.267,1.427*c],[.193*s,7.771,.19*c],.048,.052,timber());
 }
 for(let j=0;j<8;j++){
    const d=j*.25*PI+.125*PI;
    const u=sin(d),v=cos(d);
    rod(p,[u*2.48,.474,v*2.48],[u*2.08,3.197,v*2.08],.072,sill());
    rod(p,[u*2.148,3.474,v*2.148],[u*1.817,5.638,v*1.817],.061,wash());
 }
 windows(p,1.481,2.146,[0,6]);
 windows(p,4.142,1.845,[0,6]);
 stack(.107,.119,.403,brass(),7.747);
 egg(p,0,8.209,0,.194,.194,.194,brass(),12);
 cyl(p,.037,.047,1.613,iron(),0,7.802,0);
 flag(a,ox,h+9.324,oz,.934,'#2d7970');
 const door=at(0,0,2.261,0,p);
 box(door,1.613,2.141,.242,sill(),0,.011,-.064);
 box(door,1.408,1.997,.074,green(),0,0,.091);
 for(const v of [.177,1.51,1.916])box(door,1.443,.073,.032,timber(),0,v,.149);
 for(const u of [-.347,.347])box(door,.687,.306,.069,cedar(),u,1.636,.13);
 for(const v of [-.353,.353]){
    rod(door,[v-.296,.242,.189],[v+.296,1.533,.189],.03,sill());
    ring(door,v,.96,.189,.089,.019,brass());
 }
 plaque(door,0,1.797,.186,1.311,.239,'GRINDSTONES',0,'#2b5049');
 a.pillar(ox,oz,2.312,h+3.367,h,'wall');
 a.pillar(ox,oz,2.087,h+6.442,h+3.36,'wall');
 a.pillar(ox,oz,1.617,h+7.781,h+6.441);
 // A striking line on the mill face identifies the old bell governor.
 const belt=at(-2.07,1.039,.703,-PI*.5,p);
 box(belt,1.181,1.425,.293,green(),0,.13,0);
 for(const u of [-.587,.587]){
    box(belt,.067,1.585,.35,sill(),u,0,0);
 }
 box(belt,1.3,.086,.427,cedar(),0,1.47,0);
 disc(belt,0,1.052,.179,.361,.083,brass(),27);
 disc(belt,0,1.052,.236,.298,.082,wash(),27);
 for(let j=0;j<12;j++){
    const d=j*PI/6;
    disc(belt,.247*sin(d),1.052+.247*cos(d),.287,.018,.022,iron());
 }
 for(const d of [-.76,1.778])rod(belt,[0,1.052,.291],[.216*sin(d),1.052+.216*cos(d),.291],.017,iron());
 disc(belt,0,1.052,.317,.026,.054,brass());
 plaque(belt,0,.433,.163,.911,.191,'1858',0,'#194c45');
}
function armature(a){
 const g=a.fixed;
 // The upper gallery sits beyond a cat-sized jump from the cage.
 const h0=garret,x1=108.848,x2=111.403,z=-18.318;
 box(g,x2-x1,.126,4.112,mat('deck',0xf4c887),(x1+x2)/2,h0-.126,z,1.233);
 a.block((x1+x2)/2,z,x2-x1,4.112,h0,h0-.135,'deck');
 for(const s of [-1,1]){
   const depth=z+1.954*s;
   for(const x of [108.933,110.644]){
      const support=at(x,h,depth,0,g);
      box(support,.132,h0-h,.14,timber(),0,0,0);
      box(support,.143,.178,.14,green(),0,0,0);
      box(support,.141,.516,.145,sill(),0,h0-h,0);
      cyl(support,.093,.093,.044,brass(),0,h0-h+.503,0);
      a.pillar(x,depth,.078,h0+.542,h);
   }
   beam(g,[x1,h0-.113,depth],[x2+.033,h0-.113,depth],.195,.108,timber());
   beam(g,[108.953,h0-1.014,depth],[109.893,h0-.236,depth],.092,.098,cedar());
   beam(g,[110.672,h0-1.092,depth],[109.747,h0-.175,depth],.092,.098,cedar());
   beam(g,[x1,h0+.474,depth],[110.721,h0+.474,depth],.078,.084,cedar());
   slack(g,[108.91,h0+.207,depth],[110.717,h0+.207,depth],.065,.017,line());
   a.block(109.834,depth,1.791,.089,h0+.512,h0+.118);
   const board=at(109.772,h0-.183,depth+s*.137,s<0?PI:0,g);
   plaque(board,0,0,0,1.808,.269,'MILL STORES');
 }
 const lodge=at(110.808,h0,-18.687,-PI*.5,g);
 box(lodge,1.337,1.389,.674,mat('siding',0xb46236),0,0,0);
 box(lodge,1.074,1.232,.102,green(),0,.097,.348);
 for(const i of [-1,1]){
    box(lodge,.141,1.423,.126,sill(),i*.616,0,.352);
    ring(lodge,i*.144,.611,.423,.053,.012,brass());
 }
 box(lodge,1.429,.096,.311,cedar(),0,1.379,.393);
 roof(g,110.808,h0+1.434,-18.687,1.012,1.731,.513,0x873926,0xd2985a,true);
 a.block(110.83,-18.687,.841,1.389,h0+1.538,h0,'wall');
 a.lamp(109.988,h0+1.218,-18.627,0xffdc97,.387,2.134);
 barrel(g,110.064,h0,-19.807,.531);
 crate(g,110.37,h0,-16.971,.484,.51,.594,.061);
 pot(g,109.603,h0,-16.737,.813,'fern');
 // A shallow service hatch runs under the balcony. It is open on
 // both sides, with room enough to turn round in the boiler corner.
 const chaseX=109.141,chaseZ=-18.389;
 const walk=at(chaseX,vault,chaseZ,0,g);
 box(walk,1.991,.13,1.222,mat('deck',0xe6ac65),0,-.13,0);
 box(walk,1.091,.216,1.196,mat('siding',0xaf5031),-.453,.201,0);
 box(walk,1.223,.063,1.337,sill(),-.427,.421,0);
 for(const s of [-1,1]){
    box(walk,1.033,.272,.067,green(),-.458,-.018,s*.429);
    a.block(chaseX-.461,chaseZ+s*.432,1.031,.079,vault+.28,vault-.023);
 }
 a.block(chaseX,chaseZ,1.991,1.221,vault,vault-.132,'deck');
 a.block(chaseX-.453,chaseZ,1.126,1.163,vault+.488,vault+.198);
 for(const side of [-1,1]){
    const anchor=at(109.773,h,-18.391+side*.497,0,g);
    box(anchor,.141,vault-h,.147,sill(),0,0,0);
    beam(anchor,[-.033,.527,0],[-1.472,vault-h-.109,0],.131,.108,cedar());
    a.pillar(109.773,-18.391+side*.497,.087,vault,h);
 }
 const bar=at(110.832,vault,-18.391,0,g);
 box(bar,1.497,.133,2.804,mat('deck',0xefbd87),0,-.133,0);
 a.block(110.832,-18.391,1.497,2.804,vault,vault-.136,'deck');
 slack(bar,[-.761,.209,-1.358],[-.143,.521,-1.342],.102,.018,line());
 for(const z of [-1.278,1.265]){
    cyl(bar,.056,.046,.52,sill(),-.723,0,z);
    coil(bar,-.478,.008,z-.132,.116,.008);
 }
}
function salting(a){
 const g=a.fixed;
 // The same pale material appears in the sacks, in the drying pans and
 // in the engraved paper weights at the lift.
 const crystal=mat('concrete',0xebe6d1);
 const bed=at(113.44,h,-11.958,0,g);
 box(bed,4.91,.173,1.631,mat('stone',0xb99f78),0,.002,0);
 box(bed,4.629,.021,1.342,flat(0x639394,{roughness:.34}),0,.144,0);
 for(let j=0;j<4;j++){
    const ridge=at(1.18*(j-1.5),.177,0,.066*sin(j),bed);
    for(const s of [-1,1])box(ridge,.061,.066,1.482,sill(),s*.569,0,0);
    for(let i=0;i<3;i++){
       const x=.082*sin(5*j+i*1.152);
       cyl(ridge,.204,.591,.358+.151*cos(i+j*2.41),crystal,x,0,(i-1)*.286,7).scale.z=.628;
    }
    shade(ridge,0,.004,0,1.79,1.911);
 }
 for(const x of [111.68,112.86,114.04,115.22])a.block(x,-11.958,1.141,1.539,h+.606,h);
 const salt=at(109.847,h,-12.041,.048,g);
 box(salt,1.271,.273,1.089,mat('deck',0xb2774c),0,0,0);
 for(let i=0;i<6;i++){
    const q=at(i%2?.257:-.258,.249+.288*floorPair(i),.074*sin(i),i*.186,salt);
    const m=mat('sail',0xd3b98b);
    egg(q,0,.162,0,.284,.196,.362,m);
    cyl(q,.064,.076,.134,m,0,.292,0);
    ring(q,0,.37,0,.071,.014,line(),true);
    disc(q,0,.196,.32,.073,.014,mat('stucco',0x4c766c));
 }
 function floorPair(i){return Math.floor(i*.5)}
 a.block(109.847,-12.041,1.317,1.116,h+1.241,h);
 const west=at(106.183,h,-12.116,-PI*.5,g);
 for(const side of [-1,1]){
    box(west,.113,2.138,.132,timber(),side*.994,0,0);
    cyl(west,.094,.093,.112,brass(),side*.994,2.084,0,9);
    a.pillar(106.183,-12.116+side*.994,.091,h+2.157,h);
 }
 for(const s of [-1,1]){
    const casing=at(0,1.482,0,s<0?PI:0,west);
    box(casing,2.258,.819,.19,green(),0,0,0);
    plaque(casing,0,.403,.102,2.121,.637,'THE SALT MILL',0,'#276358');
 }
 box(west,2.399,.087,.311,sill(),0,2.316,0);
 barrel(g,107.16,h,-11.683,.68);
 coil(g,107.099,h+.011,-12.503,.204,.016);
 const lampset=[[106.239,-21.449],[115.92,-21.519],[116.047,-11.254]];
 for(const [x,z] of lampset)lamps(a,x,h,z,2.51);
 for(const [x,z] of [[106.312,-14.95],[107.641,-11.619],[108.993,-21.034],[112.211,-21.611],[116.013,-14.903]])pot(g,x,h,z,1.04,'marigold');
 for(const z of [-21.552,-11.212])for(const x of [109.41,113.664]){
   box(g,3.984,.088,.094,timber(),x,h+.489,z);
   for(const u of [-1.93,-.762,.763,1.936]){
      box(g,.067,.568,.093,sill(),x+u,h,z);
   }
   a.block(x,z,3.966,.098,h+.58,h);
 }
}
export function mill(a){
 facePath(a,111.311,-16.302,h,10.746,10.886,'stone');
 turret(a);armature(a);turbine(a);salting(a);
}
