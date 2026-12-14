/* One WebGL context shared across all demonstration canvases. */
function studio(){
  const src=document.createElement('canvas');
  const ctx=src.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
  let renderer,scene,cam,model,gear,props,mat,shadows,propKey='',floorGroup;
  function softBlob(){
    const img=document.createElement('canvas');img.width=img.height=128;
    const c=img.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'rgba(12,42,33,0.96)');g.addColorStop(.45,'rgba(12,42,33,0.33)');g.addColorStop(1,'rgba(12,42,33,0)');
    c.fillStyle=g;c.fillRect(0,0,128,128);return new THREE.CanvasTexture(img);
  }
  function box(group,width,height,depth,x,y,z,color,r=.009,op=1){
    const geometry=r?new RoundedBoxGeometry(width,height,depth,2,r):new THREE.BoxGeometry(width,height,depth);
    const part=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial({color,transparent:op<1,opacity:op,depthWrite:op>=1}));
    part.position.set(x,y,z);part.castShadow=op>=1;part.receiveShadow=true;group.add(part);return part;
  }
  function make(){
    renderer=new THREE.WebGLRenderer({canvas:src,context:ctx,alpha:true,antialias:true});
    renderer.setClearColor(0x000000,0);
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
    cam=new THREE.OrthographicCamera(-1,1,1,-1,.02,24);scene=new THREE.Scene();
    const sky=new THREE.HemisphereLight(0xfffdfa,0xeaf6f5,1.77),key=new THREE.DirectionalLight(0xfff4dc,2.16);
    key.position.set(-2.8,5.4,3.4);key.castShadow=true;
    Object.assign(key.shadow.camera,{left:-1.78,right:1.78,top:2.14,bottom:-1.42,far:14,near:.15});
    key.shadow.bias=-.00028;key.shadow.normalBias=.008;key.shadow.mapSize.set(512,512);
    const back=new THREE.DirectionalLight(0xeef6ff,1.46);back.position.set(2.2,2,-4.8);
    const floor=new THREE.Mesh(new THREE.PlaneGeometry(16,16),new THREE.ShadowMaterial({opacity:.12,color:0x284b46}));
    floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;floor.position.y=-.009;
    floorGroup=new THREE.Group();
    scene.add(sky,key,back,floor,floorGroup);
    model=createAthlete(THREE);gear=createTrainingGear(model);scene.add(model.group,gear.group);
    mat=new THREE.Group();
    box(mat,.841,.02,2.19,0,-.011,.04,0x83a9a0,.013);
    for(let c of [-1,1]){
      box(mat,.797,.0009,.008,0,.0006,.04+1.024*c,0xc5ded0,0);
      box(mat,.008,.0009,2.045,.397*c,.0006,.04,0xc5ded0,0);
    }
    scene.add(mat);
    const tex=softBlob();shadows=Array.from({length:14},()=>{
      const o=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
      o.rotation.x=-Math.PI/2;scene.add(o);return o
    });
    props=new THREE.Group();scene.add(props);
    src.addEventListener('webglcontextlost',ev=>ev.preventDefault());
  }
  function setProps(p){
    const key=JSON.stringify(p);if(key===propKey)return;
    propKey=key;props.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});props.clear();
    if(!p)return;
    const bar=(...args)=>box(props,...args),{x,y,z}=p,wood=0xd2ab79,frame=0x435e59;
    if(p.type==='bench'){
      bar(.72,.052,.443,x,y-.026,z,wood,.024);
      for(const c of [-1,1]){
        bar(.075,y-.052,.332,x+.26*c,(y-.052)/2,z,frame,.01);
        bar(.11,.026,.386,x+.26*c,.013,z,0x29493f,.008);
      }
    }else if(p.type==='chair'){
      bar(.482,.052,.443,x,y-.026,z,wood,.024);
      for(const c of [-1,1]){
        for(const d of [-1,1])bar(.037,y-.01,.036,x+.194*c,y/2-.005,z+.171*d,frame);
        bar(.036,.405,.031,x+.194*c,y+.187,z-.193,frame);
      }
      bar(.461,.18,.04,x,y+.312,z-.193,wood,.019)
    }else if(p.type==='wall'){
      bar(1.32,2.154,.012,0,1.077,z,0xa8c9bf,0,.29);
      for(const c of [-1,1])bar(.012,2.154,.012,.66*c,1.077,z,0xb7cec4,.001,.8);
      for(let i=1;i<8;i++)bar(1.32,.003,.009,0,i*.27,z,0xf3fff6,0,.67);
      bar(1.32,.041,.019,0,.02,z,0x9fb5a7,0,.57);
    }else{
      const rail=p.type==='rail',w=rail?.216:1.012,d=rail?.532:.347,cz=z+(rail?0:.112),cx=x||0;
      bar(w,.052,d,cx,y-.026,cz,wood,.019);
      for(const h of [-1,1]){
        const x0=cx+(rail?0:.383*h),z0=cz+(rail?.202*h:0);
        bar(.039,y-.042,.039,x0,y/2-.024,z0,frame);
        bar(rail?.216:.041,.024,rail?.041:.342,x0,.014,z0,frame);
      }
    }
  }
  function render(canvas,id,t,side=1,rot=0,mini=false,zoom=1,tilt=0){
    const w=canvas.width,h=canvas.height;if(!w||!h)return;
    const shot=SHOTS[id],p=pose(id,t,side),az=((side===0&&['arch','gate','ankle','split','row','clock','hip','balance','carry','singleBridge','airplane','bulgarian'].includes(id))?-1:1)*shot[0]+rot;
    let el=clip(shot[1]+tilt,1,72),aim=V(0,shot[2],shot[4]);
    if(id==='arch')aim=add(p.ankle[side],V(0,.038,.06));
    if(id==='plank')aim.x=-sign(side)*.16;
    let dy=Math.max(shot[3],(shot[6]||1.5)/(w/h))/(mini?1:zoom);
    if(id==='bird'||id==='rock')dy+=Math.max(0,(el-shot[1])*.021);
    if(!ctx||ctx.isContextLost())return drawFallback(canvas,p,id,az,el,aim,dy);
    if(!renderer)make();
    const dx=dy*w/h;
    Object.assign(cam,{left:-dx/2,right:dx/2,top:dy/2,bottom:-dy/2});
    cam.position.copy(rotate(rotate(Z,X,-el*rad),Y,az*rad)).multiplyScalar(6).add(aim);
    cam.lookAt(aim);cam.updateProjectionMatrix();
    model.update(p);gear.update(p,id);setProps(p.prop);
    mat.visible=['rock','bird','hip','bridge','plank','floorPush','pike','fullPlank','hollow','bear','ninety','singleBridge'].includes(id);
    mat.rotation.y=['plank','fullPlank','ninety'].includes(id)?Math.PI/2:0;
    mat.scale.x=id==='ninety'?1.65:1;
    mat.position.set(0,0,id==='bird'?.087:id==='plank'?-.123:id==='fullPlank'?0:id==='ninety'?.1:-.02);
    let i=0;
    function shadow(pt,a,b,op){
      let o=shadows[i++];o.visible=true;o.position.set(pt.x,.0018,pt.z);o.scale.set(a,b,1);o.material.opacity=op;
    }
    shadow(mid(...p.hip),1.38,1.25,.10);
    if(p.load?.bell){const q=add(p.load.bell.top,p.load.bell.up,-.151);shadow(q,.42,.42,.74*clip(1-q.y*2.2))}
    for(let j of [0,1]){
      shadow(add(p.ankle[j],p.foot[j],.052),.244,.482,.46*clip(1.49-p.ankle[j].y*6.5));
      for(let key of ['wrist','knee','elbow','hip','shoulder']){
        const pt=p[key][j];if(pt.y<.266)shadow(pt,.327,.382,.376*clip(1.14-pt.y*4.3))
      }
    }
    for(;i<shadows.length;i++)shadows[i].visible=false;
    if(w!==src.width||h!==src.height)renderer.setSize(w,h,false);
    renderer.shadowMap.enabled=!mini;
    renderer.render(scene,cam);
    const out=canvas.getContext('2d',{alpha:true});out.clearRect(0,0,w,h);out.drawImage(src,0,0,w,h);
  }
  return {render}
}

// Animated equipment is built once. Only transforms change between frames.
// Handle coordinates and the wrist targets come from the same pose.
function createTrainingGear(model){
  const group=new THREE.Group(),bell=new THREE.Group(),band=new THREE.Group();
  group.name='Training gear';bell.name='Kettlebell';band.name='Resistance band';
  group.add(bell,band);
  const metal=(color,metalness=.12,roughness=.61)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
  const iron=metal(0x263942,.31,.52),edge=metal(0x162a33,.12,.62),grip=metal(0x30434d,.34,.47);
  const orange=metal(0xff8442,.08,.51),elastic=metal(0xe44e28,.01,.77);
  const skin=metal(0xd2936d,0,.84),finger=metal(0xd89a73,0,.84);
  function part(parent,geometry,material,x=0,y=0,z=0){
    const mesh=new THREE.Mesh(geometry,material);
    mesh.castShadow=mesh.receiveShadow=true;
    mesh.position.set(x,y,z);parent.add(mesh);return mesh;
  }
  const orb=new THREE.SphereGeometry(1,16,12);
  function oval(parent,material,rx,ry,rz,x,y,z){
    const mesh=part(parent,orb,material,x,y,z);mesh.scale.set(rx,ry,rz);return mesh
  }
  // A flattened base, rounded cast shell, rolled bail and enamel rings.
  const profile=[[0,-.236],[.054,-.236],[.061,-.233],[.075,-.219],[.088,-.197],
    [.096,-.174],[.098,-.152],[.096,-.13],[.089,-.11],[.075,-.09],[.061,-.077],
    [.039,-.068],[.018,-.064],[0,-.064]];
  part(bell,new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)),40),iron);
  part(bell,new THREE.CylinderGeometry(.065,.058,.008,36),edge,0,-.232,0);
  const bar=[[-.065,-.103],[-.085,-.079],[-.096,-.05],[-.095,-.021],[-.077,-.003],
    [-.054,0],[0,0],[.054,0],[.077,-.003],[.095,-.021],[.096,-.05],[.085,-.079],[.065,-.103]];
  part(bell,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bar.map(([x,y])=>V(x,y,0))),44,.0155,12,false),grip);
  for(const s of [-1,1]){
    part(bell,new THREE.CylinderGeometry(.018,.018,.012,18),orange,.088*s,-.071,0).rotation.z=-s*.41;
    const inset=part(bell,new THREE.CylinderGeometry(.035,.035,.005,32),edge,0,-.15,.095*s);
    inset.rotation.x=Math.PI/2;
    part(bell,new THREE.TorusGeometry(.031,.0027,8,36),orange,0,-.15,.098*s);
    for(const k of [-1,0,1])oval(bell,grip,.0035,.012-.003*Math.abs(k),.002,k*.01,-.15,.098*s);
  }
  // Stretch the same band segments between the under-foot and hand anchors.
  const rods=Array.from({length:7},()=>part(band,new THREE.CylinderGeometry(.0095,.0095,1,10),elastic));
  const ends=Array.from({length:2},()=>oval(band,orange,.012,.012,.012,0,0,0));
  const original=['Left hand','Right hand'].map(name=>model.group.getObjectByName(name));
  const fists=[1,-1].map(s=>{
    const f=new THREE.Group();group.add(f);
    oval(f,skin,.043,.031,.039,0,.008,-.012);
    for(let n=0;n<4;n++){
      const x=s*(n-1.5)*.019;
      oval(f,finger,.0106,.026,.014,x,.002,.019-.002*n).rotation.x=-.21;
      oval(f,skin,.0097,.011,.018,x,-.019,.008-.002*n).rotation.x=.32;
    }
    oval(f,skin,.013,.015,.031,-s*.035,-.013,-.004).rotation.y=.24*s;
    const join=oval(group,skin,.028,.027,.043,0,0,0);
    return {f,join};
  });
  const m=new THREE.Matrix4(),x=V(),y=V(),z=V(),d=V();
  function place(obj,pos,right,up){
    x.copy(right).normalize();z.crossVectors(x,up).normalize();y.crossVectors(z,x);
    obj.position.copy(pos);obj.quaternion.setFromRotationMatrix(m.makeBasis(x,y,z));
  }
  function segment(o,a,b){
    d.subVectors(b,a);o.scale.y=d.length();o.position.lerpVectors(a,b,.5);
    o.quaternion.setFromUnitVectors(Y,d.normalize());
  }
  function update(p,id){
    const load=p.load;
    group.visible=!!load;
    for(let i=0;i<2;i++)original[i].visible=!load?.grips[i];
    if(!load)return;
    const weight=load.bell, points=load.band;
    bell.visible=!!weight;band.visible=!!points;
    if(weight)place(bell,weight.top,weight.axis,weight.up);
    if(points){
      const tail=id==='bandRow'?.094:.121;
      const a=add(points[0],V(.042,-tail,.015)),b=add(points[points.length-1],V(-.042,-tail,.015));
      const path=[a,...points,b];
      for(let j=0;j<rods.length;j++){
        rods[j].visible=j+1<path.length;
        if(rods[j].visible)segment(rods[j],path[j],path[j+1]);
      }
      ends[0].position.copy(a);ends[1].position.copy(b);
    }
    for(let i=0;i<2;i++){
      const {f,join}=fists[i],q=load.grips[i];
      f.visible=join.visible=!!q;
      if(!q)continue;
      const forward=dir(p.wrist[i],q);
      const across=id==='goblet'?p.up:id==='carry'?Z:id==='bandRow'?Z:id==='pullApart'?axis(Y,forward):X;
      place(f,q,across,axis(forward,across));
      join.position.lerpVectors(p.wrist[i],q,.46);
      join.quaternion.setFromUnitVectors(Z,forward);
    }
  }
  return {group,update};
}
