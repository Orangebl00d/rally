/* One WebGL context shared across all demonstration canvases. */
function studio(){
  const src=document.createElement('canvas');
  const ctx=src.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
  let renderer,scene,cam,model,props,mat,shadows,propKey='',floorGroup;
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
    model=createAthlete(THREE);scene.add(model.group);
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
    if(p.type==='chair'){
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
    const shot=SHOTS[id],p=pose(id,t,side),az=((side===0&&['arch','gate','ankle','split','row','clock','hip','balance'].includes(id))?-1:1)*shot[0]+rot;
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
    model.update(p);setProps(p.prop);
    mat.visible=['rock','bird','hip','bridge','plank'].includes(id);
    mat.rotation.y=id==='plank'?Math.PI/2:0;
    mat.position.set(0,0,id==='bird'?.087:id==='plank'?-.123:-.02);
    let i=0;
    function shadow(pt,a,b,op){
      let o=shadows[i++];o.visible=true;o.position.set(pt.x,.0018,pt.z);o.scale.set(a,b,1);o.material.opacity=op;
    }
    shadow(mid(...p.hip),1.38,1.25,.10);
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
