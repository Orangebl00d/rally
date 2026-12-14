// Body coordinates in metres. Facing +Z. The athlete's left is +X.
// Camera presets: azimuth, elevation, aim Y, height, aim Z, seconds per cycle, minimum width.
const SHOTS={
  goblet:[-44,9,.904,2.09,.018,4.5],
  kbSwing:[-78,8,.89,2.095,.122,2,1.88],
  carry:[-23,8,.91,2.09,.036,2.2],
  deadlift:[-58,7,.90,2.10,.023,4],
  bandRow:[-53,11,.785,1.87,.079,3.5],
  pullApart:[-14,14,1.247,1.47,.08,3.5,1.98],
  floorPush:[-69,13,.373,1.33,.01,3.5,2.22],
  pike:[-68,14,.496,1.52,-.056,4.5,2.04],
  fullPlank:[-4,13,.416,1.24,.01,20,2.18],
  hollow:[-69,17,.274,1.12,-.022,20,1.98],
  bear:[-59,18,.408,1.37,.078,6,2.01],
  ninety:[-12,30,.397,1.47,.04,8,1.84],
  singleBridge:[-71,15,.398,1.36,.133,4,2.16],
  cossack:[-11,10,.834,1.96,0,8,1.78],
  airplane:[-53,16,.702,2.03,-.065,5,2.30],
  lateral:[-14,9,.89,2.06,.005,7,2.05],
  bound:[-17,9,.902,2.13,-.02,5,1.91],
  twistLunge:[-39,13,.88,2.10,-.146,8,1.95],
  squatReach:[-18,10,.91,2.09,0,9,2.06],
  bulgarian:[-66,10,.842,2.01,-.076,4,2.02],
  march:[-36,7,.91,2.10,0,2.2],step:[-8,9,.91,2.08,0,4.8,2.15],arms:[-56,7,.91,2.11,0,2.1],walk:[-63,6,.9,2.10,0,2.25],
  squat:[-63,11,.89,2.10,-.1,4.4],split:[-66,10,.89,2.07,.05,4.2],push:[-70,12,.82,1.95,.44,4.0,2.05],
  calf:[-65,6,.955,2.19,.10,3.2],row:[-41,12,1.19,1.51,.085,3.9],bridge:[-72,17,.25,1.22,0,4.2,2.06],
  bird:[-70,17,.5,1.39,.1,10,2.57],plank:[7,16,.38,1.23,0,16,1.99],
  rock:[-63,18,.409,1.31,.068,4.8,1.91],hip:[-66,24,.39,1.43,-.035,6,2.10],
  ankle:[-75,8,.76,1.96,.19,3.4],gate:[-12,8,.91,2.07,0,4.6],side:[-8,10,.86,2.08,0,6],
  hinge:[-78,8,.87,2.05,0,4.1],balance:[-18,8,.89,2.09,0,5.2],
  circles:[-35,9,1.26,1.62,.04,3.2,2.07],forearm:[-28,23,1.35,1.03,.19,3.2,1.32],
  slides:[-128,9,1.38,1.85,.13,4.7],reach:[-79,9,1.26,1.32,.4,3.4,1.55],
  turn:[-10,13,.86,1.52,0,6.5],swing:[-23,9,.89,2.05,0,6.5,2.1],arch:[65,8,.12,.31,.24,3.6,.42],
  clock:[-21,10,.91,2.10,0,6],pivot:[-8,9,.89,2.05,0,5.6],tap:[-54,8,.88,2.06,-.1,4.4]
};
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Y=V(0,1),Z=V(0,0,1),X=V(1);
const TAU=2*Math.PI, rad=Math.PI/180, clip=(t,lo=0,hi=1)=>Math.max(lo,Math.min(hi,t)),
  sm=t=>clip(t)**2*(3-2*clip(t)), wave=t=>(1-Math.cos(t*TAU))*.5, ramp=(t,a,b)=>sm((t-a)/(b-a)),
  hold=(t,a=.23,b=.78)=>ramp(t,0,a)*(1-ramp(t,b,1)), add=(a,b,n=1)=>a.clone().addScaledVector(b,n),
  axis=(a,b)=>new THREE.Vector3().crossVectors(a,b).normalize(), rotate=(v,a,theta)=>v.clone().applyAxisAngle(a,theta),
  dir=(a,b)=>b.clone().sub(a).normalize(), mid=(a,b)=>a.clone().lerp(b,.5), sign=i=>1-i*2;
function bend(root,target,pole,a,b){
  const reach=dir(root,target),dist=clip(root.distanceTo(target),Math.abs(a-b)+.0001,a+b);
  const length=(a*a+dist*dist-b*b)/(2*dist),ortho=add(pole,reach,-pole.dot(reach)).normalize();
  return add(add(root,reach,length),ortho,Math.sqrt(Math.max(0,a*a-length*length)));
}
function pose(id,t,iSide=1){
  t=((t%1)+1)%1;
  const w=wave(t),k=Math.sin(t*TAU),s=sign(iSide),j=1-iSide,both=f=>[f(0,1),f(1,-1)];
  let p={hip:[],knee:[],ankle:[],shoulder:[],elbow:[],wrist:[],foot:[],upFoot:[],palm:[],arch:[0,0],bare:false,prop:null};
  function core(pos,pitch=0,yaw=0,base=yaw,roll=0,look=pitch*.7){
    const tangent=rotate(X,Y,yaw),f=rotate(Z,Y,yaw);
    p.up=rotate(rotate(Y,tangent,pitch),f,roll);p.front=rotate(f,tangent,pitch);
    p.headUp=rotate(rotate(Y,tangent,look),f,roll);p.headFront=rotate(f,tangent,look);
    const pelvis=rotate(X,Y,base),lateral=axis(p.up,p.front);
    p.hip=both((i,c)=>add(pos,pelvis,.098*c));p.shoulder=both((i,c)=>add(add(pos,p.up,.515),lateral,.193*c));
  }
  function foot(i,ankle,angle=0,tilt=0){
    p.ankle[i]=ankle;p.foot[i]=rotate(rotate(Z,X,tilt),Y,angle);p.upFoot[i]=rotate(rotate(Y,X,tilt),Y,angle);
  }
  function leg(i,ankle,angle=0,tilt=0,pole=rotate(Z,Y,angle)){
    foot(i,ankle,angle,tilt);p.knee[i]=bend(p.hip[i],ankle,pole,.435,.435)
  }
  function hand(i,wrist,pole=V(.24*sign(i),-.9,-.8),palm){
    p.wrist[i]=wrist;p.elbow[i]=bend(p.shoulder[i],wrist,pole,.31,.27);p.palm[i]=palm||dir(p.elbow[i],wrist)
  }
  function arm(i,upper,lower=upper,palm=lower){
    p.elbow[i]=add(p.shoulder[i],upper.clone().normalize(),.31);
    p.wrist[i]=add(p.elbow[i],lower.clone().normalize(),.27);
    p.palm[i]=palm.clone().normalize()
  }
  function relax(i,c){arm(i,V(.18*c,-1,-.12),V(.065*c,-1,.24))}
  function guard(i,c){hand(i,add(mid(...p.shoulder),V(c*.055,-.11,.292)),V(c*.54,-1,-.55),V(-.34*c,.9,.1).normalize())}
  function standing(width=.14){both((i,c)=>leg(i,V(c*width,.085,0),.095*c))}
  function handle(i,x=.423,z=.22,y=.99){
    p.prop={type:'rail',x:x*sign(i),z,y};hand(i,V(x*sign(i),y+.05,z),V(.65*sign(i),-.3,-1),V(0,0,1))
  }
  core(V(0,.952,0));standing();both(relax);
  switch(id){
  case 'goblet':{
    const dip=hold(t,.46,.54), pitch=.033+.526*dip;
    core(V(0,.942-.396*dip,-.294*dip),pitch,0,0,0,pitch*.85);
    both((i,c)=>leg(i,V(.201*c,.085,0),c*.24));
    // Hold the horns beside the upper chest, clear of the chin.
    const center=add(add(mid(...p.shoulder),p.up,-.17),p.front,.238);
    const top=add(center,p.up,.151),grips=both((i,c)=>{
      const grip=add(add(top,p.up,-.047),X,.096*c);
      const palm=rotate(V(-.19*c,.79,.57).normalize(),X,pitch);
      hand(i,add(grip,palm,-.065),rotate(V(.007*c,-1,.075),X,pitch),palm);
      return grip;
    });
    p.load={bell:{top,axis:X,up:p.up},grips};break
  }
  case 'kbSwing':case 'deadlift':{
    const swing=id==='kbSwing';
    // Extension drives the bell up first. Stay tall until the returning arms
    // approach the body, then fold at the hips to receive the backswing.
    const angle=-.47+1.897*w;
    const hinge=swing?1-sm((angle+.47)/1.18):1-hold(t,.39,.56);
    const pitch=.016+(swing?.978:1.066)*hinge;
    const height=.942-(swing?.115*hinge**1.7:.326*hinge);
    core(V(0,height,-(swing?.301:.358)*hinge),pitch,0,0,0,pitch*.96);
    both((i,c)=>leg(i,V(c*(swing?.235:.216),.085,0),c*.214));
    const joint=mid(...p.shoulder);
    const theta=swing?angle:Math.asin((.18-.114*hinge-joint.z)/.622);
    const reach=V(0,-Math.cos(theta),Math.sin(theta));
    const top=add(joint,reach,.622);
    const grips=both((i,c)=>{
      const grip=add(top,X,.046*c),palm=dir(p.shoulder[i],grip);
      const pole=V(c*.42,-Math.sin(theta),-Math.cos(theta));
      hand(i,add(grip,palm,-.065),pole,palm);
      return grip;
    });
    const arc=swing?theta-.58*(1-w)**2:0;
    p.load={bell:{top,axis:X,up:V(0,Math.cos(arc),-Math.sin(arc))},grips};break
  }
  case 'carry':{
    const lean=-.081*k-.019*s;
    core(V(lean,.938-.012*k*k,0),.012,0,0,0,0);
    both((i,c)=>{
      const lift=Math.max(0,c*k)**2;
      leg(i,V(c*.107,.085+.192*lift,.086*lift),.035*c,.071*lift);
      if(i===iSide)arm(i,V(.218*c,-1,-.065),V(.162*c,-1,.12),V(0,-1,0));
      else arm(i,V(c*.156,-1,-.104-.26*c*k),V(.094*c,-1,.283-.26*c*k));
    });
    const top=add(p.wrist[iSide],V(.006*s,-.061,.008)),grips=[null,null];
    grips[iSide]=top;
    p.load={bell:{top,axis:Z,up:Y},grips};break
  }
  case 'bandRow':{
    const pull=hold(t,.415,.56);
    core(V(0,.836,-.22),.865,0,0,0,.825);
    standing(.164);
    const grips=both((i,c)=>{
      // Both hands travel back to the lower ribs while the trunk stays still.
      const wrist=add(p.shoulder[i],V(c*(.056+.026*pull),-.572+.393*pull,.026-.128*pull));
      hand(i,wrist,V(.19*c,.31,-1));
      p.palm[i]=dir(p.elbow[i],wrist);
      return add(wrist,p.palm[i],.063);
    });
    const band=[grips[0],V(.228,.015,.065),V(.208,.003,.065),
      V(-.208,.003,.065),V(-.228,.015,.065),grips[1]];
    p.load={grips,band};break
  }
  case 'pullApart':{
    const pull=hold(t,.425,.535),angle=.129+1.206*pull;
    core(V(0,.943,0));standing(.142);
    const grips=both((i,c)=>{
      const out=a=>V(c*Math.sin(a),-.107,Math.cos(a)).normalize();
      arm(i,out(angle+.089),out(angle-.099),out(angle-.099));
      return add(p.wrist[i],p.palm[i],.063);
    });
    p.load={grips,band:grips};break
  }
  case 'floorPush':
  case 'pike':{
    p.bare=true;
    const piked=id==='pike',u=hold(t,.48,.53);
    // Pivot over the pads of both big toes. The contact patch stays put
    // as the heels rise and the shoulders travel forward on the descent.
    const tilt=piked?.66+.48*u:1.06+.276*u;
    const sn=Math.sin(tilt),cs=Math.cos(tilt),pad=Math.hypot(.027*sn,.014*cs);
    const anchor=piked?-.534:-.82;
    const ankle=V(0,.165*sn+.071*cs+pad,anchor-.165*cs+.071*sn-(.027**2-.014**2)*sn*cs/pad);
    const shY=piked?.609-.268*u:.618-.405*u;
    const theta=piked?.423+.325*u:Math.acos((shY-ankle.y)/1.383);
    const hip=add(ankle,V(0,Math.cos(theta),Math.sin(theta)),.868);
    const pitch=piked?Math.acos((shY-hip.y)/.515):theta;
    core(hip,pitch,0,0,0,piked?pitch-.094:pitch-.022);
    both((i,c)=>{
      leg(i,add(ankle,X,c*(piked?.147:.123)),0,tilt,V(0,-1,.33));
      hand(i,V(c*(piked?.238:.249),.044,piked?.142:.426),V(.49*c,.06,-1),V(.08*c,0,1).normalize());
    });break
  }
  case 'fullPlank':{
    p.bare=true;
    // Lift from the bottom ankle. The shoulder follows an arc around
    // the supporting elbow, which stays in one place throughout.
    const breath=wave(4*t),lift=hold(t,.068,.933);
    const high=Math.atan2(.144,1.383)+Math.asin(.316/Math.hypot(.144,1.383));
    const legPitch=.131+(high-.131)*lift;
    const hipRoll=legPitch+Math.asin(.5*Math.sin(high-legPitch));
    const across=V(Math.sin(hipRoll),-s*Math.cos(hipRoll),0);
    const base=V(-s*.806,.048+.049*Math.cos(high),0);
    const pos=add(base,V(s*Math.cos(legPitch),Math.sin(legPitch),0),.868);
    const elbow=V(.564*s,.054,0),span=pos.distanceTo(elbow),torso=Math.hypot(.515,.193);
    const shoulderAngle=Math.atan2(elbow.y-pos.y,s*(elbow.x-pos.x))+
      Math.acos((span*span+torso*torso-.31**2)/(2*span*torso));
    const trunk=shoulderAngle+Math.atan2(.193,.515);
    core(pos,0,0,0,-s*(Math.PI/2-trunk),0);
    p.headUp=p.up.clone();p.headFront=p.front.clone();
    p.hip=both((i,c)=>add(pos,across,c*.098));
    both((i,c)=>{
      const ankle=add(base,V(Math.sin(high),-s*Math.cos(high),0),c*.049);
      leg(i,ankle,0,0,Z);p.upFoot[i]=V(s,0,0);
      if(i===iSide){
        arm(i,dir(p.shoulder[i],elbow),V(0,-.037,1),Z);
      }else{
        const wrist=add(p.hip[i],V(.008*s,.124+.006*breath,.042));
        hand(i,wrist,V(0,.75,-.88),V(-s,-.12,.02).normalize());
      }
    });break
  }
  case 'hollow':{
    p.bare=true;
    const lift=hold(t,.09,.91),breath=wave(4*t),pitch=-Math.PI/2-.035+lift*(.244+.014*breath);
    core(V(0,.136,-.004),pitch,0,0,0,pitch+.27*lift);
    both((i,c)=>{
      const thigh=.429+.013*breath;
      p.knee[i]=add(p.hip[i],V(0,Math.cos(thigh),Math.sin(thigh)),.435);
      foot(i,add(p.knee[i],V(0,-.21,1).normalize(),.435),0,-.53);
      arm(i,V(.102*c,-.17-.037*lift,1),V(.046*c,-.068,1),V(.01*c,0,1));
    });break
  }
  case 'bear':{
    p.bare=true;
    // One diagonal pair advances at a time. Work back along the same
    // tracks with each support hand and forefoot locked during stance.
    p.palmUp=[Y,Y];
    const phase=t*4,step=Math.floor(phase),u=phase-step,active=step%2;
    const track=[[0,1,1,0,0],[0,0,1,1,0]];
    const stride=track.map(a=>(a[step]+(a[step+1]-a[step])*sm(u)-.5)*.213);
    const lift=Math.sin(Math.PI*u)**2;
    const center=V(0,.531+.009*lift,(stride[0]+stride[1])*.5-.013);
    core(center,1.43,-.036*sign(active)*lift,.038*sign(active)*lift,0,1.263);
    both((i,c)=>{
      const air=i===active?lift:0,back=i!==active?lift:0;
      leg(i,V(.137*c,.201+.066*back,-.508+stride[1-i]),0,1.41+.145*back,V(0,-1,1));
      hand(i,V(.218*c,.044+.062*air,.509+stride[i]),V(.26*c,.025,-1),V(.06*c,0,1).normalize());
    });break
  }
  case 'ninety':{
    p.bare=true;
    // Keep both feet and hands grounded. Rotate each knee around its
    // hip-to-ankle line so the two thighs switch together.
    const swing=Math.cos(TAU*t),angle=1.526*swing,lean=Math.sin(angle);
    core(V(0,.139,-.09),-.562,.187*lean,0,0,-.198);
    both((i,c)=>{
      const diagonal=V(.416*c,0,.442).normalize();
      const pole=rotate(Y,diagonal,-angle);
      const sole=Math.cos(angle);
      // Roll from the sole onto the inside or outside edge of each foot.
      const height=Math.max(.064*sole+Math.hypot(.021*sole,.048*lean),
        .071*sole-.033*c*lean+.014,.074*sole+.037*c*lean+Math.hypot(.011*sole,.008*lean));
      const ankle=V(.514*c,height,.352);
      leg(i,ankle,0,0,pole);
      p.foot[i]=rotate(diagonal,Y,angle*.51);
      p.upFoot[i]=rotate(Y,p.foot[i],-angle);
      hand(i,V(c*.29,.044,-.431),V(c*.53,-.19,-1),V(.84*c,0,-.54).normalize());
    });break
  }
  case 'singleBridge':{
    p.bare=true;
    const lift=hold(t,.39,.55),angle=.045+.401*lift;
    const shoulder=V(0,.115,-.38),pitch=-Math.PI/2-angle;
    core(add(shoulder,V(0,Math.sin(angle),Math.cos(angle)),.515),pitch,0,0,0,-Math.PI/2);
    both((i,c)=>{
      if(i===iSide){
        leg(i,V(.119*c,.085,.503),.055*c,0,Y);
      }else{
        const extension=.407+.048*lift;
        const end=add(p.hip[i],V(0,Math.sin(extension),Math.cos(extension)),.868);
        leg(i,end,0,-1.02,Y);
      }
      arm(i,V(.205*c,-.207,1),V(.129*c,-.032,1),Z);
    });break
  }
  case 'cossack':{
    const lead=t<.5?0:1,m=sign(lead),depth=hold((2*t)%1,.455,.545);
    // Rotate the long leg out on its heel. Keep the other sole flat.
    const yaw=.43+.53*depth,lift=.61*depth;
    const heel=V(-m*(.504-.065*Math.sin(.43)),0,-.065*Math.cos(.43));
    const ankle=add(heel,rotate(rotate(V(0,.081,.065),X,-lift),Y,-m*yaw));
    ankle.y+=.004-.0025*depth;
    const x=m*.375*depth,z=-.069-.164*depth;
    const reach=.855+.014*depth;
    const y=ankle.y+Math.sqrt(reach**2-(x-.098*m-ankle.x)**2-(z-ankle.z)**2);
    core(V(x,y,z),.15+.441*depth);
    leg(lead,V(m*.504,.085,0),m*.43,0,V(m*(.44-.114*depth),0,1));
    leg(1-lead,ankle,-m*yaw,-lift,V(-m*.44,depth,1));
    both(guard);break
  }
  case 'airplane':{
    // Roll the whole pelvis and rib cage about the long axis of the hinged
    // trunk. The stance hip, planted foot and support hand stay in place.
    const pitch=1.074,open=-s*(-.28+.99*w);
    const up=rotate(Y,X,pitch),across=rotate(X,up,open);
    const center=add(V(.131*s,.876,-.222),across,-.098*s);
    core(center,pitch,0,0,0,pitch-.1);
    p.front=rotate(p.front,up,open);
    p.headFront=rotate(p.headFront,up,.7*open);
    p.headUp=rotate(p.headUp,up,.7*open);
    p.hip=both((i,c)=>add(center,across,.098*c));
    p.shoulder=both((i,c)=>add(add(center,up,.515),across,.193*c));
    leg(iSide,V(.115*s,.085,0),.036*s);
    const trail=a=>rotate(rotate(V(0,-1,0),X,a),up,open);
    p.knee[j]=add(p.hip[j],trail(pitch-.078),.435);
    foot(j,add(p.knee[j],trail(pitch+.087),.435),0,pitch+.145);
    p.foot[j]=rotate(p.foot[j],up,open);
    p.upFoot[j]=rotate(p.upFoot[j],up,open);
    p.prop={type:'counter',x:0,y:.919,z:.62};
    hand(iSide,V(.231*s,.961,.62),V(s*.79,.081,-.88),Z);
    const free=add(add(add(p.hip[j],up,.089),across,-s*.089),p.front,.039);
    hand(j,free,add(across.clone().multiplyScalar(-s),p.front,-.83),add(p.front,up,-.3).normalize());
    break
  }
  case 'lateral':{
    const lead=t<.5?0:1,m=sign(lead),h=(2*t)%1,u=Math.min(h,1-h);
    const gather=ramp(u,0,.08),reach=ramp(u,.08,.309),load=ramp(u,.092,.486);
    const x=m*(-.075*gather+.612*load);
    const y=.937-.048*gather-.066*reach-.17*load;
    core(V(x,y,-.024-.072*reach-.181*load),.068+.36*load+.117*reach);
    leg(1-lead,V(-m*.14,.085,0),-.085*m);
    const lift=wave(clip((u-.08)/.229));
    leg(lead,V(m*(.14+.568*reach),.085+.091*lift,.022*reach),m*(.085+.119*reach));
    both(guard);break
  }
  case 'bound':{
    const m=t<.5?1:-1,u=(2*t)%1;
    // Time is in half-cycles of 2.5 seconds. Match takeoff and landing
    // velocities to 225 ms of free flight, followed by a quiet single-leg hold.
    const a=.40,b=.49,duration=2.5,flight=(b-a)*duration,gravity=9.81;
    const speed=gravity*flight*.5,edge=.099,sideSpeed=2*edge/flight;
    const compress=ramp(u,.13,.28)-ramp(u,.635,.824);
    let x=-.263,y=.824-.087*compress,z=-.146-.056*compress,pitch=.455+.187*compress;
    if(u>=a&&u<=b){
      const sec=duration*(u-a);
      x=-edge+sideSpeed*sec;
      y=.934+sec*(speed-.5*gravity*sec);
      z=-.08;pitch=.268;
    }else{
      const before=u<a,span=before ? .12 : .145;
      const h=clip(1-(before?a-u:u-b)/span);
      const sweep=(from,to,v)=>from+(to-from)*sm(h)+v*span*duration*h*h*(h-1);
      x=(before?-1:1)*sweep(.263,edge,-sideSpeed);
      y=sweep(y,.934,speed);z=sweep(z,-.08,0);pitch=sweep(pitch,.268,0);
    }
    core(V(m*x,y,z),pitch,-m*x*.44,0,0,pitch*.48);
    both((i,c)=>{
      // Each foot leaves from and lands on the same ball-of-foot contact.
      const free=c===m?b-u:u-a,roll=ramp(free,-.08,0),trail=ramp(free,0,.33);
      const theta=.52*roll+.403*trail;
      const height=.085*Math.cos(theta)+.1723*Math.sin(theta);
      const clearance=.049*trail+.063*wave(clip(free/.31))+.045*wave(clip((u-a)/(b-a)));
      const ankle=V(c*(.358-.466*trail),height+clearance,
        .17*(1-Math.cos(theta))+.074*Math.sin(theta)-.45*trail);
      leg(i,ankle,0,theta);
      const drive=-c*m*x/.263;
      const segment=angle=>V(c*(.238-.15*drive),-Math.cos(angle),Math.sin(angle));
      arm(i,segment(.685*drive-.05),segment(1.14+drive*.972));
    });break
  }
  case 'twistLunge':{
    const front=t<.5?0:1,m=sign(front),h=(t*2)%1,u=Math.min(h,1-h);
    const reach=ramp(u,.073,.304),lower=ramp(u,.104,.381),turn=m*.817*ramp(u,.311,.465);
    core(V(.069*m*ramp(u,0,.11),.936-.072*reach-.299*lower,-.017-.282*lower-.034*reach),
      .054+.074*lower,turn,0);
    leg(front,V(.13*m,.085,0),m*.064);
    const tilt=.94*reach,lift=wave(clip((u-.073)/.231));
    leg(1-front,V(-.13*m,.085*Math.cos(tilt)+.184*Math.sin(tilt)+.086*lift,-.765*reach),
      -m*.064*(1-reach),tilt);
    both((i,c)=>{
      const local=v=>rotate(v,Y,turn);
      hand(i,add(mid(...p.shoulder),local(V(c*.05,-.114,.274))),
        local(V(.64*c,-1,-.56)),local(V(-.25*c,.86,.2).normalize()));
    });break
  }
  case 'squatReach':{
    const high=t<.5?0:1,m=sign(high),h=(2*t)%1,u=Math.min(h,1-h);
    const d=ramp(u,0,.235),open=ramp(u,.20,.463),angle=.976*open*m;
    const center=V(0,.923-.455*d,-.036-.233*d),pitch=.088+.608*d;
    core(center,pitch,0,0,0,pitch*.55);
    // The rotation follows the inclined spine, keeping the hips square.
    p.front=rotate(p.front,p.up,angle);
    p.headUp=rotate(p.headUp,p.up,angle*1.22);
    p.headFront=rotate(p.headFront,p.up,angle*1.22);
    const across=axis(p.up,p.front);
    p.shoulder=both((i,c)=>add(add(center,p.up,.515),across,.193*c));
    both((i,c)=>{
      leg(i,V(.277*c,.085,0),.397*c,0,V(c*.519,0,1));
      const reach=i===high?open:0,low=i===high?0:open,sweep=Math.sin(Math.PI*reach);
      const upper=V(c*(.11+.14*reach+.67*sweep),-.95+.28*d+1.64*reach-.25*low,.27+.37*d-.66*reach-.31*low);
      const lower=V(c*(-.205+.279*reach+.638*sweep+.32*low),.057-.772*d+1.715*reach,1-.377*d-.623*reach-.91*low);
      arm(i,upper,lower);
    });break
  }
  case 'bulgarian':{
    const d=hold(t,.46,.55),tilt=1.224;
    core(V(.037*s,.876-.312*d,.059-.017*d),.131+.245*d);
    leg(iSide,V(s*.131,.085,.353),.045*s);
    // The ball of the back foot stays on the leading edge of the low seat.
    const top=.244;
    leg(j,V(-s*.129,top+.073*Math.cos(tilt)+.193*Math.sin(tilt),-.453),0,tilt,V(0,-1,.2));
    p.prop={type:'bench',x:-s*.129,y:top,z:-.632};
    both(guard);break
  }
  case 'march':case 'walk':case 'arms':{
    const high=id==='march',easy=id==='walk',swing=easy?.29:id==='arms'?.86:.52;
    core(V(-k*.044,.94-.027*k*k,0),.034,-k*.106,k*.073);
    both((i,c)=>{
      const lift=Math.max(c*k,0),h=lift*lift,theta=-c*k*swing;
      leg(i,V(.107*c,.085+(high?.242:easy?.078:.157)*h,.058*c*k+.043*h),.04*c,.09*h);
      const rot=ang=>V(.1*c,-Math.cos(ang),Math.sin(ang));
      arm(i,rot(theta-.14),rot(theta+(easy?.32:id==='arms'?.19:.76)));
    });break
  }
  case 'step':{
    const phase=t*8,idx=Math.floor(phase),u=phase-idx;
    const up=Math.sin(u*Math.PI)**2;
    const L=[.13,.13,-.15,-.15,-.43,-.15,-.15,.13,.13],R=[-.13,-.41,-.41,-.69,-.69,-.69,-.41,-.41,-.13];
    const at=a=>a[idx]+(a[idx+1]-a[idx])*sm(u),a=at(L)+.28,b=at(R)+.28;
    core(V((a+b)/2,.893-.029*up,0),.119);
    both((i,c)=>{leg(i,V(i===0?a:b,.085+(i===[1,0,1,0,0,1,0,1][idx]?.067*up:0),0));arm(i,V(c*.21,-1,-.1),V(c*.06,-.6,.82))});break
  }
  case 'squat':{
    const d=hold(t,.43,.55);
    core(V(0,.94-.394*d,-.325*d),.055+.635*d);
    standing(.184);both((i,c)=>{arm(i,V(c*.13,-Math.cos(d*1.42),Math.sin(d*1.42)),V(c*.035,-Math.cos(.28+d*1.4),Math.sin(.28+d*1.4)))});
    p.prop={type:'chair',x:0,z:-.423,y:.445};break
  }
  case 'split':{
    const a=wave(t);
    core(V(0,.88-.273*a,.04+.018*a),.095+.12*a);
    leg(iSide,V(.12*s,.085,.37));leg(j,V(-.122*s,.201,-.35),0,.85);
    handle(j,.49,.22,1);relax(iSide,s);break
  }
  case 'calf':{
    const a=hold(t,.35,.58),b=.605*a;
    core(V(0,.95+.09*a,.064*a),.025);both((i,c)=>{
      leg(i,V(.125*c,.085+.16*Math.sin(b)-.055*(1-Math.cos(b)),.16*(1-Math.cos(b))+.055*Math.sin(b)),.04*c,b);
      hand(i,V(.205*c,1.134,.42),V(.55*c,-.7,-1),Z)
    });p.prop={type:'counter',z:.43,y:1.085};break
  }
  case 'push':{
    const u=wave(t),a=.611+.299*u;
    const pivot=V(0,.19,-.01);core(add(pivot,V(0,Math.cos(a),Math.sin(a)),.859),a,0,0,0,a);
    both((i,c)=>{
      leg(i,V(.114*c,.19,-.01),0,.75);
      hand(i,V(.257*c,.942,1.225),V(c*.59,-.82,-1),V(0,0,1))
    });p.prop={type:'counter',z:1.235,y:.896};break
  }
  case 'row':{
    const a=wave(t);
    core(V(0,.944,0),.04,.12*s*a,0);standing(.155);
    const wrist=V(s*(.076+.108*a),1.371-.109*a,.56-.292*a);
    hand(iSide,wrist,V(s*.26,-1,-1),V(0,.16,1).normalize());
    hand(j,add(wrist,V(-s*.036,.034,-.042)),V(-s*.46,-1,-.64),V(s*.97,-.25,.01).normalize());break
  }
  case 'bridge':{
    p.bare=true;
    const a=hold(t,.33,.64),pitch=-Math.PI/2-.475*a,sC=V(0,.107,-.399);
    core(V(0,sC.y-.515*Math.cos(pitch),sC.z+.515*Math.sin(-pitch)),pitch,0,0,0,-Math.PI/2);
    both((i,c)=>{
      leg(i,V(.13*c,.077,.589),.07*c,0,Y);
      arm(i,V(.257*c,-.156,1),V(.166*c,-.052,1),Z);
    });break
  }
  case 'rock':case 'hip':case 'bird':{
    p.bare=true;
    const isBird=id==='bird',isHip=id==='hip',rock=isBird?0:isHip?.258+.065*hold(t):.92*wave(t);
    const ext=isBird?hold((t*2)%1,.34,.66):0,active=t<.5?0:1;
    const l1=rock*1.153, lift=hold(t,.19,.84);
    const radius=isBird?.435:Math.sqrt(.435**2-(isHip?.003:.062)**2);
    const center=V(isHip?.067*s:0,(isBird?.075:.07)+radius*Math.cos(l1),(isHip?.018:0)-radius*Math.sin(l1));
    const pitch=isBird?1.36:isHip?1.396:1.368+.055*rock;
    core(center,pitch,isHip?s*.118:0,0,0,pitch-.12);
    both((i,c)=>{
      let knee=isBird?V(c*.115,.075,0):V(c*.16,.07,0);
      if(isHip&&i===iSide)knee=V(s*.162,.07,.018);
      if(isHip&&i===j){
        const rearAngle=l1+.38*lift,offset=-s*(.058-.042*lift);
        const radius=Math.sqrt(.435**2-offset**2);
        knee=add(p.hip[i],V(offset,-radius*Math.cos(rearAngle),-radius*Math.sin(rearAngle)));
      }
      if(isBird&&i===active)knee=add(p.hip[i],V(c*.017,-Math.cos(ext*Math.PI/2),-Math.sin(ext*Math.PI/2)),.435);
      p.knee[i]=knee;
      const raised=isHip&&i===j?lift:isBird&&i===active?ext:0;
      const tip=(isHip&&i===j?.143*lift:isBird&&i===active?.032*ext:0)-(.031+(isBird?.005:0))*(1-raised);
      const x=isHip?(i===j?s*(.013+.235*sm((lift-.14)/.86)):-.124*s):c*(isBird?-.015:-.098);
      foot(i,add(knee,V(x,tip,-.435).normalize(),.435),Math.PI-.15*c,-Math.PI+tip);
      // Point resting feet down so the instep rests on the mat.
      const toeAngle=.533-.43*raised;
      const heading=V(isHip?(i===j?-.14*s:.052*s):-.16*c,0,-1).normalize();
      p.foot[i]=add(heading.clone().multiplyScalar(Math.cos(toeAngle)),Y,-Math.sin(toeAngle));
      p.upFoot[i]=add(Y.clone().multiplyScalar(-Math.cos(toeAngle)),heading,-Math.sin(toeAngle));
      let handPos=V(c*.211,.045,.571);
      if(isHip)handPos=V(c*.271+.058*s,.045,.561-(i===iSide?.11:0));
      if(isBird&&i!==active){
        const ang=.13+ext*1.44;
        const wrist=add(p.shoulder[i],V(.032*c,-Math.cos(ang),Math.sin(ang)).normalize(),.576);
        handPos=V(c*.211,.045,.571).lerp(wrist,ext);
      }
      hand(i,handPos,V(.18*c,0,-1),Z);
    });break
  }
  case 'plank':{
    p.bare=true;
    const a=hold(t,.12,.84),b=.625-.218*a,m=-s;
    const cy=.364-.515*Math.sin(b)+.193*Math.cos(b);
    const cx=.594-Math.sqrt(.435**2-(cy-.096*Math.cos(b)-.078)**2-.053**2)+.096*Math.sin(b);
    const pos=V(m*cx,cy,0);
    core(pos,0,0,0,m*(Math.PI/2-b),0);
    p.headUp=p.up.clone();p.headFront=p.front.clone();
    const lateral=axis(p.up,p.front);
    p.hip=both((i,c)=>add(pos,lateral,.096*c));
    both((i,c)=>{
      p.knee[i]=add(V(m*.594,.078,.053),lateral,i===iSide?0:-s*.192);
      const dx=m*(i===iSide?.122:.068),dy=(i===iSide?.049:.143)-p.knee[i].y;
      foot(i,add(p.knee[i],V(dx,dy,-Math.sqrt(.435**2-dx**2-dy**2))));
      p.foot[i]=V(m*.94,0,.34).normalize();p.upFoot[i]=V(-m*.34,0,.94).normalize();
      if(i===iSide){
        const sh=p.shoulder[i];p.elbow[i]=V(sh.x,.054,.008);
        p.wrist[i]=add(p.elbow[i],Z,.27);p.palm[i]=Z.clone();
      }else hand(i,add(p.hip[i],V(0,.07,.06)),V(0,1,-.82),V(m,-.18,0).normalize());
    });break
  }
  case 'ankle':{
    const a=wave(t);
    core(V(0,.853-.107*a,.041+.175*a),.12+.10*a);
    leg(iSide,V(.116*s,.085,.303));leg(j,V(-.123*s,.085,-.197),-.14*s,.04);
    both((i,c)=>hand(i,V(.187*c,1.264,.541),V(c*.6,-.98,-.22),Y));p.prop={type:'wall',z:.581};break
  }
  case 'gate':case 'balance':case 'clock':case 'tap':{
    const onTap=id==='tap',onGate=id==='gate',onClock=id==='clock';
    const move=onTap?(t<.5?0:1):onGate?iSide:j,stand=1-move,c=sign(move);
    const v=onTap?(t*2)%1:t, a=hold(v,.245,.755);
    const bx=-c*(onTap?.101*a:.102);
    core(V(bx,.938-.019*a-(onClock?.044:0),onTap?.006:.011),onTap?.112:.046,0,0,-.029*c);
    leg(stand,V(-.119*c,.085,0));
    if(onGate){
      const ang=a*1.18,open=sm((v-.24)/.23)*sm((.76-v)/.23)*1.04*c;
      const knee=add(p.hip[move],rotate(V(.04*c,-Math.cos(ang),Math.sin(ang)).normalize(),Y,open),.435);
      p.knee[move]=knee;foot(move,add(knee,V(.017*c,-1,-.076).normalize(),.435),open,.172*a)
    }else if(onClock){
      const part=Math.floor(v*3),f=v*3-part,r=wave(f);
      const x=.15*c+c*r*(part===1?.31:.055),z=[.316,0,-.324][part]*r;
      leg(move,V(x,.147+.06*Math.sin(TAU*f)**2,z),.1*c,.404);
    }else if(onTap){
      const a=wave(v);leg(move,V(.125*c,.085+.12*a+.052*Math.sin(v*TAU)**2,-.477*a),0,.861*a)
    }else leg(move,V(.094*c,.085+.145*a,-.146*a),0,.26*a);
    if(!onTap){handle(stand,.48,.135,1.016);relax(move,c)}else{p.prop={type:'counter',z:.399,y:1.04};both((i,c)=>hand(i,V(.19*c,1.085,.399),V(c*.55,-.77,-1),Z))}break
  }
  case 'side':{
    const a=k*k;
    core(V(.302*k,.085+Math.sqrt(.854**2-(.335+.302*Math.abs(k))**2-(.114+.065*a)**2),-.114-.065*a),.29+.215*a);
    standing(.433);both(guard);break
  }
  case 'hinge':{
    core(V(0,.949-.088*w,-.231*w),.061+1.01*w,0,0,0,.044+.93*w);
    standing(.159);
    both((i,c)=>arm(i,V(.142*c,-1,.034-.41*w),V(.06*c,-1,.241-.691*w)));break
  }
  case 'circles':{
    const angle=TAU*t*(iSide?1:-1);
    both((i,c)=>arm(i,V(c,.287*Math.sin(angle),.287*Math.cos(angle)),V(.95*c,.32*Math.sin(angle),.095+.32*Math.cos(angle))));break
  }
  case 'forearm':{
    both((i,c)=>arm(i,V(.078*c,-1,0),V(.146*c,.09,1),V(.098*c,.06,1)));
    p.palmUp=both((i,c)=>rotate(Y,p.palm[i],(Math.PI*w)*c));break
  }
  case 'reach':case 'slides':{
    const slide=id==='slides',a=wave(t);
    core(V(0,.946,.01),slide?.046:.116+.108*a);
    both((i,c)=>{
      if(slide){
        const z=.305,x=c*(.178+.085*a);
        const ey=1.302+.365*a;p.shoulder[i].z=z-Math.sqrt(.31**2-(p.shoulder[i].y-ey)**2-(x-p.shoulder[i].x)**2);p.elbow[i]=V(x,ey,z);p.wrist[i]=V(x+.014*c,ey+.269,z+.01);p.palm[i]=Y.clone()
      }else{
        p.shoulder[i].z-=.056*a;
        hand(i,V(.191*c,1.433,.644),V(.42*c,-1,-.084),Y)
      }
    });p.prop={type:'wall',z:slide?.358:.687};break
  }
  case 'turn':case 'arch':{
    const arch=id==='arch',ang=arch?0:k*.695;core(V(0,.542,-.09),.028,ang,0);
    both((i,c)=>{
      leg(i,V(.152*c,.085,.34-(arch&&i!==iSide?.39:0)),.09*c,0,V(0,1,1));
      if(arch)hand(i,V(.186*c,.658,.185),V(.58*c,0,-1),V(0,-.16,1).normalize());
      else hand(i,add(p.shoulder[1-i],rotate(V(c*.074,i?.008:-.076,.119),Y,ang)),rotate(V(.76*c,-1,.68),Y,ang),rotate(V(-c,.34,0).normalize(),Y,ang));
    });
    if(arch){p.bare=true;p.arch[iSide]=hold(t,.34,.61)}
    p.prop={type:'chair',x:0,z:-.135,y:.435};break
  }
  case 'pivot':case 'swing':{
    const hit=id==='swing',d=Math.sin(TAU*t),turn=d*(hit?.885:.886);
    core(V(.149*d,.887-.021*d*d,0),hit?.188:.05,turn,.72*turn);
    both((i,c)=>{
      const heel=Math.max(0,-c*d),theta=.752*heel,l=.68*turn*heel;
      const ball=V(c*.246,.029,.156);
      const offset=rotate(V(0,.056*Math.cos(theta)+.156*Math.sin(theta),.056*Math.sin(theta)-.156*Math.cos(theta)),Y,l);
      leg(i,add(ball,offset),l,theta,rotate(Z,Y,l));
      if(hit){
        const swing=rotate(V(c*.238+.137*d,-.279+.076*d*d,.435),Y,turn);
        hand(i,add(mid(...p.shoulder),swing),rotate(V(c*.63,-1,-.44),Y,turn),rotate(V(.33*c,.5,1).normalize(),Y,turn));
      }else guard(i,c)
    });break
  }
  }
  return p;
}
