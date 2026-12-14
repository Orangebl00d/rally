/* A metre-scale, pose-driven athlete. Local coordinates use +X on the
   athlete's left and +Z anterior. All surface geometry is built once. */
function createAthlete(THREE) {
  const T = THREE, V = T.Vector3;
  const group = new T.Group();
  group.name = 'Athlete';
  const mat = new T.MeshStandardMaterial({
    vertexColors: true, metalness: 0, roughness: 0.84
  });
  const skin = 0xd2936d, cheek = 0xcd8864, lip = 0x955749, nail = 0xe5b39a;
  const hair = 0x302b2a, hairLight = 0x433b38, ink = 0x302725;
  const shirt = 0x11635b, rib = 0x0b4d49, seam = 0x298177, lime = 0xd0ee63;
  const short = 0x23334c, hem = 0x18273e, piping = 0x3d5066;
  const white = 0xf4f7f4, canvas = 0xd3e0df, rubber = 0x253744;
  const tau = 2*Math.PI;
  const clamp = (v,lo=0,hi=1) => Math.min(hi,Math.max(lo,v));
  const pow = (v,n) => Math.sign(v) * Math.pow(Math.abs(v),n);
  const sq = v => v*v;
  const xyz = a => new V(...a);
  function node(name, parent=group) {
    const obj = new T.Group();
    obj.name = name;
    parent.add(obj);
    return obj;
  }
  function attach(parent, geo, name) {
    const mesh = new T.Mesh(geo,mat);
    mesh.name = name;
    mesh.receiveShadow = mesh.castShadow = true;
    parent.add(mesh);
    return mesh;
  }
  // A closed surface sampled along a series of oval cross sections. Each row
  // gives the longitudinal position, half width, half depth and optional
  // depth and side offsets. The foot and hand sections run along +Z.
  function sweep(rows, n=20, slices=2, alongZ=false, exponent=1, adjust=null) {
    const coords=[], index=[];
    const end=rows.length-1, count=end*slices;
    const at=(i,k)=>rows[Math.max(0, Math.min(end,i))][k] || 0;
    for(let i=0; i<=count; i++){
      const j=Math.min(end-1,Math.floor(i/slices)),f=i/slices-j;
      const value=k=>{
        const a=at(j-1,k), b=at(j,k), c=at(j+1,k), d=at(j+2,k);
        if(k===0) return b+(c-b)*f;
        return b+0.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)));
      };
      const h=value(0),w=Math.max(.00015,value(1)),d=Math.max(.00015,value(2));
      const offset=value(3), lateral=value(4);
      for(let k=0; k<n; k++){
        const a=tau*k/n, u=Math.sin(a), v=Math.cos(a);
        const x=lateral+w*pow(u,exponent),z=offset+d*pow(v,exponent);
        const p=alongZ?new V(x,offset-d*pow(v,exponent),h):new V(x,h,z);
        if(adjust) adjust(p,u,v,h,i/count);
        coords.push(p.x,p.y,p.z);
        if(i<count) {
          const A=i*n+k,B=i*n+(k+1)%n;
          index.push(A,B,A+n,B,B+n,A+n);
        }
      }
    }
    for(let i=1;i<n-1;i++){
      index.push(0,i+1,i,count*n,count*n+i,count*n+i+1);
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    geo.setIndex(index);
    geo.computeVertexNormals();
    return geo;
  }
  // Batch all rigid detail attached to a single bone. Colour is stored per
  // vertex, so panels, laces, hair and facial detail cost no extra draws.
  function sculpt(parent, build) {
    const pos=[],norm=[],col=[],ids=[];
    function add(color,geo) {
      const start=pos.length/3,c=new T.Color(color);
      const p=geo.getAttribute('position'), v=geo.getAttribute('normal');
      for(let i=0;i<p.count;i++){
        pos.push(p.getX(i),p.getY(i),p.getZ(i));
        norm.push(v.getX(i),v.getY(i),v.getZ(i));
        col.push(c.r,c.g,c.b);
      }
      for(const i of geo.index.array) ids.push(start+i);
      geo.dispose();
    }
    function oval(color,center,radii,rot=[0,0,0],n=14) {
      const g=new T.SphereGeometry(1,n,Math.max(6,Math.round(n*.65)));
      g.scale(...radii);
      if(rot[0])g.rotateX(rot[0]);
      if(rot[1])g.rotateY(rot[1]);
      if(rot[2])g.rotateZ(rot[2]);
      g.translate(...center);
      add(color,g);
    }
    function line(color,points,radius,segments=8) {
      const path=new T.CatmullRomCurve3(points.map(xyz));
      add(color,new T.TubeGeometry(path,segments,radius,6,false));
    }
    const form=(color,...args)=>add(color,sweep(...args));
    build({oval,line,form,add});
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setIndex(ids);
    return attach(parent,g,parent.name+' surface');
  }
  const torso=node('Jersey'), pelvis=node('Shorts'), neck=node('Neck'), head=node('Head');
  sculpt(torso,({form,line})=>{
    form(shirt,[
      [.039,.133,.094,.002],[.046,.157,.107,.001],[.067,.16,.105,.001],
      [.088,.158,.104],[.10,.16,.106],[.134,.154,.103],[.205,.144,.098,.004],
      [.277,.152,.103,.008],[.34,.171,.114,.009],[.395,.185,.123,.009],
      [.445,.198,.124,.006],[.487,.208,.11,-.002],[.518,.206,.086,-.009],
      [.541,.168,.071,-.012],[.563,.112,.062,-.012],[.575,.068,.057,-.008],
      [.578,.044,.042,-.003]
    ],32,3,false,.93,(p,u,v,h)=>{
      const chest=Math.exp(-sq((h-.431)/.056));
      if(v>0)p.z+=.010*chest*Math.exp(-sq((Math.abs(p.x)-.079)/.067))*v;
      if(v<0)p.z+=.009*Math.exp(-sq(u/.16))*Math.exp(-sq((h-.364)/.171));
      p.y+=.0035*Math.sin(21*p.x+3*v)*Math.exp(-sq((h-.09)/.055));
    });
    form(rib,[[.048,.157,.104],[.054,.160,.108],[.063,.161,.107],[.066,.159,.104]],28);
    form(rib,[[.559,.081,.067,.001],[.569,.078,.067,.001],[.579,.072,.064,.002],[.582,.067,.06,.002]],28,2,false,1,(p,u,v)=>{
      p.y-=.018*Math.max(0,v);
    });
    for(const side of [-1,1]){
      const path=[[.152,.091],[.139,.191],[.143,.263],[.166,.34],[.18,.391]];
      line(seam,path.map(([x,y])=>[side*x,y,.035]),.0016,14);
    }
    line(lime,[[.085,.468,.122],[.096,.478,.113],[.104,.484,.106]],.003,6);
    line(lime,[[.096,.466,.119],[.104,.473,.111]],.0018,3);
  });
  sculpt(pelvis,({form})=>{
    form(short,[[-.101,.065,.068,-.025],[-.083,.123,.088,-.024],[-.05,.155,.107,-.022],
      [-.01,.17,.122,-.014],[.036,.17,.119,-.01],[.071,.16,.106,-.004],[.092,.145,.094]],28,3,false,.94,
      (p,u,v,h)=>{if(v<0)p.z+=.012*Math.exp(-sq(u/.13))*clamp((.056-h)/.08)});
  });
  sculpt(neck,({form})=>{
    form(skin,[[-.02,.067,.045],[.026,.063,.043],[.055,.061,.051],
      [.099,.054,.054],[.136,.059,.058],[.165,.054,.05]],20);
  });
  // Head origin is the base of the neck at the shoulder midpoint.
  sculpt(head,({form,oval,line})=>{
    form(skin,[
      [.085,.011,.021,.065],[.089,.028,.037,.055],[.099,.047,.059,.035],
      [.119,.064,.077,.017],[.148,.073,.085,.013],[.168,.079,.091,.009],
      [.182,.079,.091,.006],[.196,.078,.09,.005],[.211,.079,.094,.005],
      [.238,.077,.091,.002],[.26,.068,.079,-.002],[.28,.047,.06,-.004],
      [.292,.02,.029,-.004],[.294,.001,.001]
    ],32,3,false,.92,(p,u,v,h)=>{
      if(v>0){
        p.z-=.004*Math.exp(-sq((Math.abs(p.x)-.033)/.02)-sq((h-.188)/.012));
        p.z+=.002*Math.exp(-sq((h-.138)/.014));
      }
    });
    // The bridge merges into the brow. A rounder lower profile forms the tip.
    form(skin,[[.149,.004,.004,.098],[.154,.0125,.009,.101],
      [.161,.011,.013,.105],[.168,.009,.011,.104],[.19,.007,.008,.096],
      [.205,.009,.006,.095],[.21,.004,.003,.094]],16,2);
    for(const s of [-1,1]){
      oval(skin,[s*.078,.17,-.001],[.0135,.027,.016],[.1,0,-s*.17]);
      oval(cheek,[s*.087,.17,.002],[.005,.018,.01],[.15,0,-s*.17]);
      oval(skin,[s*.088,.164,.009],[.004,.008,.005]);
      oval(cheek,[s*.009,.155,.103],[.006,.004,.006]);
      oval(ink,[s*.031,.1873,.0872],[.006,.0055,.003],[0,s*.39,0],12);
      line(hair,[[s*.015,.2,.097],[s*.031,.204,.0925],[s*.044,.202,.084],[s*.05,.198,.077]],.0028,8);
      line(cheek,[[s*.02,.181,.094],[s*.033,.179,.088],[s*.043,.181,.081]],.0011,6);
    }
    line(lip,[[-.023,.134,.0945],[-.012,.132,.098],[0,.132,.099],[.012,.132,.098],[.023,.134,.0945]],.0016,10);
    oval(cheek,[0,.128,.097],[.013,.0023,.002]);
    // A single curved cap with a higher hairline over the forehead and lower
    // nape, plus short swept locks in subtly different tones.
    form(hair,[
      [.193,.080,.097,-.001],[.202,.083,.1,-.001],[.222,.084,.103,-.002],
      [.251,.082,.1,-.003],[.272,.074,.093,-.004],[.291,.058,.076,-.003],
      [.303,.036,.047,.001],[.308,.009,.012,.001],[.309,.001,.001]
    ],34,3,false,.98,(p,u,v,h)=>{
      const w=clamp((.286-h)/.093);
      const brow=.049*clamp((v+.015)/.76)+.007*u-.005*sq(Math.cos(3*u));
      p.y+=w*(v>=0?brow:.046*v);
      p.x-=.012*clamp((h-.245)/.065);
      p.z+=.024*w*w*Math.max(0,-v);
    });
    for(const s of [-1,1]) {
      oval(hair,[s*.076,.209,.029],[.006,.022,.013],[.12,s*.25,0]);
      oval(hairLight,[s*.079,.211,.025],[.003,.014,.005],[.17,s*.25,0]);
    }
    for(let i=-3;i<=3;i++){
      const x=i*.017;
      oval(i%3===0?hairLight:hair,[x,.277-.016*sq(i/3),.052-.016*sq(i/3)],
        [.024,.024,.045],[.38,.08,-.42],14);
    }
  });
  const limbs=[];
  for(const s of [1,-1]){
    const label=s===1?'Left ':'Right ';
    const upper=node(label+'upper arm'), fore=node(label+'forearm'), hand=node(label+'hand');
    const thigh=node(label+'thigh'), shin=node(label+'shin'), ankle=node(label+'ankle');
    const shoe=node(label+'trainer',ankle), bare=node(label+'foot',ankle);
    const sock=node(label+'sock',shin);
    sculpt(upper,({form,line})=>{
      form(skin,[[-.348,.007,.011,.002],[-.339,.031,.032,.001],
        [-.317,.042,.044,-.003],[-.292,.043,.046,-.003],
        [-.244,.046,.049,.001],[-.191,.054,.063,.003],
        [-.144,.056,.065,.004],[-.089,.06,.062,.001],
        [-.03,.065,.073],[.02,.049,.057]],18,2);
      form(shirt,[[-.143,.06,.065,.002],[-.141,.064,.071,.002],
        [-.107,.065,.074],[-.053,.072,.085],[-.02,.076,.088,-.005],
        [.011,.071,.079,-.009,-s*.005],[.029,.056,.067,-.008,-s*.012],
        [.042,.032,.041,-.009,-s*.022],[.049,.001,.001,-.009,-s*.032]],24,3);
      form(rib,[[-.148,.059,.065,.002],[-.147,.064,.071,.002],[-.136,.065,.072,.002],
        [-.134,.063,.07,.002]],22);
      line(lime,[[s*.054,-.138,.042],[s*.063,-.138,.018],[s*.065,-.138,-.004],[s*.061,-.138,-.024]],.0017);
    });
    sculpt(fore,({form})=>{
      form(skin,[[-.294,.012,.012],[-.279,.027,.025],[-.261,.032,.026],
        [-.23,.031,.028],[-.19,.034,.034],[-.14,.04,.042],
        [-.095,.047,.048],[-.063,.05,.05],[-.031,.046,.047],
        [0,.042,.043],[.024,.031,.033],[.036,.008,.01]],18,3);
    });
    sculpt(hand,({form,oval})=>{
      form(skin,[[-.025,.019,.016,.001],[0,.031,.026,-.004],[.027,.039,.023,-.012],
        [.057,.042,.02,-.017],[.081,.039,.017,-.021],[.09,.032,.011,-.023]],18,2,true,.85);
      const lengths=[.065,.074,.068,.05];
      for(let k=0;k<4;k++){
        const x=s*(k-1.5)*.0189, r=.0094-.0005*Math.abs(k-1),len=lengths[k];
        form(skin,[[.068,r,r,-.021,x],[.082,r*1.06,r,-.023,x],
          [.077+len*.49,r,r*.98,-.028,1.1*x],[.077+len*.79,r*.89,r*.91,-.033,1.17*x],
          [.077+len*.93,r*.77,r*.77,-.035,1.19*x],[.077+len,.001,.001,-.036,1.20*x]],10,2,true,.97);
        oval(nail,[1.18*x,-.0268,.077+.82*len],[.005,.0013,.0065],[.2,0,.02],10);
      }
      oval(skin,[-s*.041,-.025,.048],[.014,.016,.034],[.20,-s*.64,0]);
      oval(skin,[-s*.059,-.031,.073],[.011,.011,.022],[.13,-s*.51,0]);
    });
    sculpt(thigh,({form,line})=>{
      form(skin,[[-.481,.006,.009],[-.47,.036,.044,.004],
        [-.449,.05,.059,.004],[-.417,.055,.063,.004],[-.389,.056,.065,.006],
        [-.35,.062,.069,.007],[-.292,.07,.077,.007],[-.219,.08,.089,.006],
        [-.145,.087,.097,.002],[-.068,.089,.098],[.01,.079,.085],
        [.061,.04,.043]],20,3,false,.99);
      form(short,[[-.245,.083,.089,.004],[-.241,.091,.1,.003],
        [-.215,.092,.103,.003],[-.16,.094,.106,.001],[-.086,.098,.115,-.009],
        [-.022,.095,.119,-.014,-s*.006],[.02,.087,.111,-.012,-s*.011],
        [.045,.072,.092,-.008,-s*.014],[.069,.049,.058,-.004,-s*.02]],24,3,false,.9);
      form(hem,[[-.249,.085,.094,.003],[-.247,.091,.1,.003],[-.235,.092,.102,.003],[-.233,.09,.099,.003]],22,2,false,.9);
      line(piping,[[s*.084,.014,-.023],[s*.097,-.074,-.015],[s*.095,-.146,-.005],[s*.092,-.23,.01]],.0023,12);
      line(lime,[[s*.092,-.225,.01],[s*.092,-.204,.007]],.0026,4);
    });
    sculpt(shin,({form})=>{
      form(skin,[[-.469,.012,.014,-.01],[-.452,.029,.035,-.008],
        [-.431,.036,.041,-.007],[-.409,.036,.039,-.006],[-.38,.032,.037,-.006],
        [-.333,.033,.039,-.007],[-.27,.039,.046,-.009],[-.209,.047,.057,-.012],
        [-.155,.056,.066,-.016],[-.12,.058,.069,-.016],[-.077,.054,.062,-.01],
        [-.037,.049,.055,-.001],[.004,.052,.055,.002],[.027,.041,.046],[.041,.011,.014]],20,3);
    });
    sculpt(sock,({form})=>{
      form(white,[[-.466,.032,.034,-.007],[-.441,.039,.044,-.006],
        [-.42,.041,.045,-.006],[-.37,.037,.042,-.006],[-.337,.038,.044,-.007],
        [-.334,.037,.043,-.007],[-.332,.034,.04,-.007]],22,2);
      form(short,[[-.355,.0375,.043,-.006],[-.352,.038,.044,-.006],[-.35,.0375,.043,-.006]],22,1);
    });
    sculpt(shoe,({form,line,oval})=>{
      const outer=[[-.067,.012],[-.06,.033],[-.045,.042],[-.01,.046],
        [.042,.044],[.089,.051],[.124,.055],[.157,.049],[.18,.034],[.193,.008]];
      const sole=(color,center,depth)=>form(color,outer.map(([z,w])=>[
        z,w,depth,center+clamp((z-.14)/.05)**2*.012-clamp((-z-.04)/.03)*-.004,
        -s*clamp((z-.13)/.05)*.008
      ]),20,2,true,.42);
      sole(rubber,-.079,.006);
      sole(canvas,-.068,.009);
      form(white,[[-.065,.021,.022,-.034],[-.053,.038,.036,-.025],
        [-.026,.044,.044,-.016],[.012,.044,.046,-.015],
        [.039,.042,.043,-.02],[.077,.045,.036,-.028],[.113,.052,.027,-.038],
        [.145,.051,.024,-.04],[.168,.042,.021,-.041,-s*.003],[.184,.028,.016,-.041,-s*.006],
        [.19,.011,.009,-.041,-s*.009]],24,2,true,.79);
      oval(canvas,[0,.012,.044],[.03,.008,.061],[.51,0,0]);
      for(let k=0;k<5;k++){
        const z=.046+.013*k,y=.020-.55*(z-.046);
        line(white,[[-.025,y-.006,z],[0,y+.003,z+.002],[.025,y-.006,z]],.0026,5);
      }
      for(const face of [-1,1]){
        line(shirt,[[face*.043,-.023,.009],[face*.042,-.035,.037],[face*.046,-.047,.071]],.0056);
        line(rib,[[face*.044,-.022,-.006],[face*.044,-.037,.017],[face*.045,-.05,.048]],.003);
        line(canvas,[[face*.04,-.004,-.03],[face*.044,.002,.001],[face*.041,.002,.028]],.002);
      }
      line(lime,[[0,-.023,-.066],[0,-.011,-.062],[0,.001,-.058]],.005);
    });
    // Bone-local morph target lifts the medial longitudinal arch. The heel,
    // metatarsal heads and five individual toes stay in contact with the floor.
    const footShape=lift=>sweep([
      [-.064,.005,.01,-.052],[-.06,.019,.024,-.05],[-.049,.029,.038,-.043],
      [-.028,.035,.053,-.032],[-.005,.037,.059,-.026],
      [.012,.037,.053,-.03],[.033,.036,.045,-.036],
      [.053,.036,.037,-.044],[.074,.04,.032,-.051],
      [.099,.046,.028,-.057],[.117,.048,.025,-.06],
      [.135,.044,.021,-.063,-s*.002],[.149,.032,.014,-.066,-s*.009],
      [.155,.019,.008,-.066,-s*.013],[.157,.003,.004,-.066,-s*.018]
    ],32,4,true,.85,(p,u,v,z)=>{
      const medial=clamp(.64-.69*s*u);
      const arch=Math.exp(-sq((z-.053)/.038))*clamp((z+.01)/.03)*clamp((.115-z)/.03);
      const plantar=clamp(.55+.95*v);
      p.y+=arch*(.006*medial*plantar+lift*(.004+.014*plantar)*medial);
      p.y=Math.max(p.y,-.085);
      p.x+=s*lift*.004*arch*medial;
    });
    const rest=footShape(0),high=footShape(1),c=new T.Color(skin);
    const tint=new Float32Array(rest.attributes.position.count*3);
    for(let k=0;k<tint.length;k+=3)c.toArray(tint,k);
    rest.setAttribute('color',new T.BufferAttribute(tint,3));
    rest.morphAttributes.position=[high.attributes.position];
    rest.morphAttributes.normal=[high.attributes.normal];
    const arch=attach(bare,rest,label+'medial arch');
    sculpt(bare,({oval})=>{
      const toes=[[-.033,.174,.014,.018],[-.0105,.171,.010,.019],
        [.007,.165,.009,.017],[.023,.157,.0083,.016],[.037,.147,.008,.014]];
      toes.forEach(([x,z,r,l],k)=>{
        const h=k===0?.014:.011;
        oval(skin,[s*x,-.085+h,z-l*.52],[r,h,l*1.5],[0,s*(k-2)*.036,0],16);
        oval(nail,[s*x,-.085+h*1.94,z+l*.29],[r*.62,.00125,l*.41],[.17,0,0],12);
      });
      oval(skin,[s*.034,-.005,-.006],[.007,.012,.012]);
      oval(skin,[-s*.034,.004,.002],[.007,.012,.012]);
    });
    limbs.push({upper,fore,hand,thigh,shin,ankle,shoe,bare,sock,arch,s});
  }
  const x=new V(), y=new V(), z=new V(), aux=new V(), mat4=new T.Matrix4();
  const hipCenter=new V(),shoulderCenter=new V(),bodyX=new V(),hipX=new V();
  const yWorld=new V(0,1,0), zWorld=new V(0,0,1);
  function place(obj,pos) {
    obj.position.copy(pos);
    obj.quaternion.setFromRotationMatrix(mat4.makeBasis(x,y,z));
  }
  function orient(obj,pos,up,front) {
    y.copy(up).normalize();
    x.crossVectors(y,front).normalize();
    z.crossVectors(x,y);
    place(obj,pos);
  }
  function bone(obj,start,end,lateral,length) {
    y.subVectors(start,end);
    obj.scale.y=y.length()/length;
    y.normalize();
    z.crossVectors(lateral,y);
    if(z.lengthSq()<.001)z.crossVectors(yWorld,y);
    if(z.lengthSq()<.001)z.crossVectors(zWorld,y);
    z.normalize();
    x.crossVectors(y,z);
    place(obj,start);
  }
  function update(p) {
    hipCenter.lerpVectors(p.hip[0],p.hip[1],.5);
    shoulderCenter.lerpVectors(p.shoulder[0],p.shoulder[1],.5);
    bodyX.subVectors(p.shoulder[0],p.shoulder[1]).normalize();
    hipX.subVectors(p.hip[0],p.hip[1]).normalize();
    aux.subVectors(shoulderCenter,hipCenter);
    torso.scale.y=aux.length()/.515;
    orient(torso,hipCenter,aux,p.front);
    x.copy(hipX);
    z.crossVectors(x,p.up).normalize();
    y.crossVectors(z,x);
    place(pelvis,hipCenter);
    orient(head,shoulderCenter,p.headUp,p.headFront);
    aux.lerpVectors(p.up,p.headUp,.7);
    orient(neck,shoulderCenter,aux,p.headFront);
    for(let i=0;i<2;i++){
      const b=limbs[i];
      bone(b.upper,p.shoulder[i],p.elbow[i],bodyX,.31);
      bone(b.fore,p.elbow[i],p.wrist[i],bodyX,.27);
      bone(b.thigh,p.hip[i],p.knee[i],hipX,.435);
      bone(b.shin,p.knee[i],p.ankle[i],hipX,.435);
      orient(b.ankle,p.ankle[i],p.upFoot[i],p.foot[i]);
      b.bare.visible=!!p.bare;
      b.shoe.visible=b.sock.visible=!p.bare;
      b.arch.morphTargetInfluences[0]=clamp(p.arch?.[i]||0);
      z.copy(p.palm[i]).normalize();
      const rail=p.prop?.type==='counter'||p.prop?.type==='rail';
      if(p.palmUp?.[i])aux.copy(p.palmUp[i]);
      else if(p.wrist[i].y<.10 || (rail && z.z>.98 && Math.abs(z.y)<.05) || (p.bare&&p.prop?.type==='chair'))aux.copy(yWorld);
      else if(p.prop?.type==='wall')aux.copy(p.front).negate();
      else if(p.prop?.type==='chair' && Math.abs(bodyX.dot(z))>.8)aux.copy(p.front);
      else aux.copy(bodyX).multiplyScalar(b.s);
      if(p.twist?.[i])aux.applyAxisAngle(z,p.twist[i]);
      x.crossVectors(aux,z);
      if(x.lengthSq()<.01)x.crossVectors(yWorld,z);
      if(x.lengthSq()<.01)x.crossVectors(zWorld,z);
      x.normalize(); y.crossVectors(z,x);
      place(b.hand,p.wrist[i]);
    }
  }
  return {group,update};
}
if(typeof window!=='undefined')window.createAthlete=createAthlete;
