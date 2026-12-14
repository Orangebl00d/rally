// Orthographic canvas renderer for hardware where a WebGL context is unavailable.
function drawFallback(canvas,p,id,azimuth,elevation,aim,scale){
  const c=canvas.getContext('2d'), w=canvas.width, h=canvas.height, zoom=h/scale, parts=[];
  const rad=Math.PI/180, a=azimuth*rad, b=elevation*rad, V=p.up.constructor;
  const view=new V(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b));
  const right=new V(Math.cos(a),0,-Math.sin(a)), top=new V().crossVectors(view,right);
  const pt=v=>{const q=v.clone().sub(aim);return [q.dot(right),-q.dot(top)]};
  const go=(q,d,t)=>q.clone().addScaledVector(d,t), mix=(q,r,t=.5)=>q.clone().lerp(r,t);
  const layer=(q,paint,delta=0)=>parts.push([q.dot(view)+delta,paint]);
  const navy='#263651', fern='#11685d', lime='#c9e85e', hair='#332b29', tan='#ce8b64', gray='#7c9595';
  c.save(); c.setTransform(1,0,0,1,0,0); c.clearRect(0,0,w,h);
  c.translate(w/2,h/2); c.scale(zoom,zoom); c.lineJoin=c.lineCap='round';
  function line(points,col,d,fill=false){
    c.beginPath();
    points.forEach((q,i)=>i?c.lineTo(...pt(q)):c.moveTo(...pt(q)));
    if(fill){c.closePath();c.fillStyle=col;c.fill()}
    c.lineWidth=d; c.strokeStyle=col; c.stroke();
  }
  // Tapered, rounded capsules are ordered along the camera axis.
  function limb(from,to,r1,r2,color,delta=0){
    const [x,y]=pt(from),[u,v]=pt(to),angle=Math.atan2(v-y,u-x);
    layer(mix(from,to),()=>{
      c.beginPath(); c.arc(x,y,r1,angle+Math.PI/2,angle+1.5*Math.PI);
      c.arc(u,v,r2,angle-Math.PI/2,angle+Math.PI/2); c.closePath();
      c.fillStyle=color; c.fill(); c.strokeStyle='rgba(15,34,45,.10)';
      c.lineWidth=Math.min(.003,1.25/zoom); c.stroke();
    },delta)
  }
  const prop=p.prop, at=(x,y,z)=>new V(x,y,z);
  if(prop){
    const {type,y,z}=prop, x=prop.x||0;
    c.globalAlpha=.65;
    if(type==='wall'){
      const wall=[at(-.47,0,z),at(.47,0,z),at(.47,2,z),at(-.47,2,z)];
      line(wall,'#b9d1cd65',.003,true);
      for(let y=.4;y<=2;y+=.4)line([at(-.47,y,z),at(.47,y,z)],'#99b9b670',.004);
    }else{
      const half=type==='rail'?.046:type==='chair'?.228:type==='bench'?.36:.46;
      const depth=type==='chair'?.19:type==='bench'?.22:type==='rail'?.13:.092;
      for(const dx of [x-half,x+half])for(const dz of [z-depth,z+depth])line([at(dx,0,dz),at(dx,y,dz)],gray,.024);
      line([at(x-half,y,z-depth),at(x+half,y,z-depth),at(x+half,y,z+depth),at(x-half,y,z+depth)],gray,.035,true);
      if(type==='chair')for(const dx of [x-half,x+half])line([at(dx,y,z-depth),at(dx,y+.39,z-depth),at(x,y+.39,z-depth)],gray,.024);
    }
    c.globalAlpha=1;
  }
  const load=p.load;
  if(load?.bell){
    const {top:handle,axis,up}=load.bell;
    const point=(x,y)=>go(go(handle,axis,x),up,y);
    layer(handle,()=>{
      line([point(-.064,-.106),point(-.095,-.05),point(-.095,-.02),point(-.073,0),
        point(.073,0),point(.095,-.02),point(.095,-.05),point(.064,-.106)],'#273d45',.031);
      for(const s of [1,-1])line([point(s*.091,-.065),point(s*.088,-.073)],'#ff8442',.036)
    });
    const body=point(0,-.151);
    layer(body,()=>{
      const [x,y]=pt(body);
      c.beginPath();c.arc(x,y,.094,0,Math.PI*2);
      c.fillStyle='#263942';c.fill();
      c.beginPath();c.arc(x,y,.035,0,Math.PI*2);
      c.strokeStyle='#ff8442';c.lineWidth=.007;c.stroke();
    });
  }
  if(load?.band){
    const path=load.band;
    for(let j=1;j<path.length;j++){
      const a=path[j-1],b=path[j];
      layer(mix(a,b),()=>line([a,b],'#e14c26',.019),.025);
    }
    for(let i=0;i<2;i++){
      const grip=load.grips[i],tail=go(grip,at((1-2*i)*.042,id==='bandRow'?-.094:-.121,.015),1);
      layer(grip,()=>line([grip,tail],'#e14c26',.019));
    }
  }
  const H=mix(...p.hip), S=mix(...p.shoulder), N=go(S,p.headUp,.123), F=go(S,p.headUp,.206);
  const lateral=new V().crossVectors(p.up,p.front), spread=Math.sqrt(Math.max(0,1-lateral.dot(view)**2));
  limb(H,mix(H,S,.06),.107,.12,navy);
  limb(mix(H,S,.32),mix(H,S,.79),.098+.04*spread,.105+.078*spread,fern);
  limb(...p.shoulder,.07,.07,fern);
  limb(S,N,.063,.057,tan,-.035); limb(N,F,.053,.095,tan);
  layer(F,()=>{
    const crown=go(F,p.headUp,.05),brow=go(crown,p.headFront,.043);
    const side=new V().crossVectors(p.headUp,view).normalize();
    line([go(crown,side,-.04),go(crown,p.headUp,.011),go(crown,side,.04)],hair,.09);
    line([go(crown,p.headFront,-.051),brow],hair,.082);
    if(view.dot(p.headFront)>-.24){
      line([go(F,p.headFront,.062),go(go(F,p.headUp,-.035),p.headFront,.102)],tan,.021);
      const face=go(go(F,p.headUp,-.004),p.headFront,.061);
      const axis=new V().crossVectors(p.headUp,p.headFront);
      for(const s of [1,-1])if(s*axis.dot(view)>-.53)
        line([go(face,axis,s*.026),go(face,axis,s*.032)],hair,.012);
    }
  },.065);
  for(let i=0;i<2;i++){
    const s=1-2*i, skin=s*lateral.dot(view)<0?'#b47556':tan;
    const hip=p.hip[i],knee=p.knee[i],ankle=p.ankle[i],sh=p.shoulder[i],el=p.elbow[i],wr=p.wrist[i];
    limb(hip,mix(hip,knee,.46),.099,.093,navy);
    limb(mix(hip,knee,.53),knee,.077,.053,skin);
    limb(knee,mix(knee,ankle,.29),.052,.058,skin);
    limb(mix(knee,ankle,.29),ankle,.058,.034,skin);
    const foot=(z,y)=>go(go(ankle,p.foot[i],z),p.upFoot[i],y), arch=p.arch?.[i]||0;
    if(!p.bare)limb(mix(knee,ankle,.82),ankle,.036,.041,'#bdd1ce',.083);
    layer(ankle,()=>{
      const across=new V().crossVectors(p.upFoot[i],p.foot[i]).normalize();
      const width=.043*(1-Math.abs(across.dot(view)));
      const outline=[[-.048,.003],[.022,.014],[.103,-.032],[.177,-.05],[.189,-.069],[.159,-.081],
        [.11,-.082],[.087,-.078+arch*.008],[.068,-.074+arch*.016],[.051,-.073+arch*.018],
        [.032,-.075+arch*.015],[.015,-.079+arch*.007],[-.035,-.082],[-.057,-.068],[-.059,-.029]];
      const color=p.bare?skin:'#aec6c9';
      if(width>.004)line([go(foot(.12,-.05),across,width),go(foot(.12,-.05),across,-width)],color,.057);
      line(outline.map(q=>foot(...q)),color,.007,true);
      if(!p.bare){
        line([foot(-.052,-.07),foot(.105,-.08),go(foot(.178,-.072),across,-width),go(foot(.178,-.072),across,width)],navy,.012);
        line([foot(.001,-.006),foot(.094,-.043)],'#f1f7f5',.019);
      }
      if(id==='arch'&&s*view.x<0)line([foot(.005,-.064),foot(.029,-.059+arch*.012),foot(.051,-.057+arch*.018),foot(.072,-.06+arch*.013),foot(.096,-.065)],fern,.005)
    },.093);
    limb(sh,mix(sh,el,.35),.07,.064,fern);
    limb(mix(sh,el,.39),el,.055,.041,skin);limb(el,wr,.044,.026,skin);
    layer(mix(sh,el,.4),()=>line([mix(sh,el,.38),mix(sh,el,.405)],lime,.037),.065);
    if(load?.grips[i]){
      const grip=load.grips[i];
      limb(wr,grip,.028,.039,skin,.055);
      layer(grip,()=>line([go(grip,p.palm[i],.014),go(grip,p.palm[i],.019)],'#e1a47c',.037),.071);
      continue;
    }
    const dir=p.palm[i], axis=lateral.clone().multiplyScalar(s);
    if(p.palmUp)axis.copy(p.palmUp[i]); else if(p.twist)axis.applyAxisAngle(dir,p.twist[i]);
    const edge=new V().crossVectors(axis,dir).normalize(), palm=go(wr,dir,.063);
    limb(wr,palm,.027,.036,skin);
    const up=axis.dot(view)<0;
    for(let j=-1.5;j<2;j++)limb(go(palm,edge,j*.016),go(go(palm,edge,j*.021),dir,.083-.008*Math.abs(j)),
      .01,.008,(p.palmUp||p.twist)&&up?'#f1b995':skin,.012);
    limb(go(wr,dir,.033),go(palm,edge,-s*.055),.015,.012,skin,.01);
  }
  parts.sort((a,b)=>a[0]-b[0]).forEach(entry=>entry[1]());
  c.restore();
}
if(typeof window!=='undefined')window.drawFallback=drawFallback;
