// Body coordinates in metres. Facing +Z. The athlete's left is +X.
// Camera presets: azimuth, elevation, aim Y, height, aim Z, seconds per cycle, minimum width.
const SHOTS={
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
