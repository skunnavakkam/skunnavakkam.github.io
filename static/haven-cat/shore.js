import { daybook } from './shore-daybook.js';
import { offDuty, ticket } from './shore-saturday.js';
import { story } from './story.js';
import { dialog } from './hud.js';
import { invitation } from './shore-ticket.js';
import { letterbox } from './shore-letterbox.js';
import { remember } from './shore-state.js';
import { arrive, seaside } from './shore-bay.js';
import { EAST, stop } from './shore-coast.js';
import { buildCoast } from './shore-world.js';
export { readThread } from './shore-state.js';
export function createThread(ctx){
 const gate=invitation(ctx);
 const letter=letterbox(ctx,gate);
 let bay=null,area=null,welcome=false;
 function back(){
   if(!area)return;
   area.exit();area=null;welcome=false;
   if(ctx.P.pos.x>EAST-1)arrive(ctx,25.242,21.548,0,-Math.PI/2);
 }
 function go(){
   if(!ctx.active)ctx.follow();
   if(!ctx.state.met)remember(ctx.state,story.book?.routes.windows.decisions);
   ctx.state.away=true;
   area=bay??=seaside(ctx,a=>buildCoast(a,leave));
   area.enter();
   area.returnHere();
   welcome=!ctx.state.hello;
 }
 function leave(){
   const gift=letter.pending();
   ctx.ask('Apricot Walk',gift?'Two small people will be waiting under the palm.':'Go back to Lighthaven? The basket will be here when you want another ride.',[
    ['yes',gift?'Take the picture home':'Ride back to Telegraph'],['no','Stay at the pier'],
   ],id=>{
    if(id!=='yes')return;
    const tray=gift?area.portrait.studio:null;
    tray?.prepare();
    ctx.state.away=false;
    back();
    if(gift){
       arrive(ctx,25.14,22.057,0,2.174);
       ctx.save();
       letter.deliver(tray.material);
    }else ctx.leave();
   });
 }
 // A file saved between the departure and the children taking
 // off down the pier should keep its opening conversation.
 function greet(){
   if(!welcome||!area||dialog.open)return;
   welcome=false;offDuty(area);
 }
 function ride(){
   const depart=()=>{go();ctx.save();greet()};
   if(!letter.use(depart))ticket(ctx,depart);
 }
 return {
   sync(){
    back();
    letter.reset();
    if(ctx.active&&ctx.state.away&&ctx.state.met)go();
    if(ctx.awake&&!ctx.active)ctx.state.away=false;
   },
   goHome(){
    if(!area)return;
    ctx.state.away=false;
    back();
    ctx.save();
   },
   action(){
    const {P}=ctx;
    if(dialog.open||P.busy||P.resting)return null;
    if(area)return area.look();
    if(P.pos.y<.495&&Math.hypot(P.pos.x-stop[0],P.pos.z-stop[1])<1.39)return {label:ctx.state.complete?'Visit the children':letter.pending()?'Deliver the photograph':ctx.state.met?'Ride to the pier':'Open the picnic basket',use:ride,highlight:gate.highlight};
    return null;
   },
   call(){if(area&&!dialog.open)area.call()},
   update(dt,t){
    gate.update();
    if(area&&!ctx.active)back();
    if(area){greet();area.update(dt,t)}
    else letter.update(dt,t);
   },
   indoor:()=>!!area,
   devEnter(){if(ctx.active&&ctx.state.away&&!area)go()},
   get frame(){return area?.camera()||letter.frame||null},
   info(){
    return daybook(ctx.state,area);
   },
 };
}
