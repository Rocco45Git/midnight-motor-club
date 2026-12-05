/** Procedural, asset-free cockpit for a WebXR city-driving game. */
export function createCar(THREE, kind = 'golf', transmission = 'manual5') {
  if (!THREE) throw new TypeError('createCar requires Three.js');
  const T=THREE, model=kind==='supra'?'supra':'golf', trans=['manual5','manual6','auto'].includes(transmission)?transmission:'manual5', auto=trans==='auto';
  const group=new T.Group(); group.name=`car-${model}-${trans}`;
  const mat=(color,roughness=.75,metalness=.04)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const body=mat(model==='supra'?0xd74427:0x2d6481,.34,.4), trim=mat(0x24282a,.55,.14), cabin=mat(0x202426,.92), leather=mat(0x292b2b,.92), hi=mat(0x41403c,.9), rubber=mat(0x17191a,.95), metal=mat(0x92999a,.32,.7), screen=mat(0x101a20,.3,.1), skin=mat(0xc8916e,.83), clothes=mat(0x34485a,.94), pants=mat(0x272d32,.94), red=mat(0xb63729,.52), white=mat(0xd9d3c5,.45);
  const add=(geo,material,parent=group,name='')=>{const o=new T.Mesh(geo,material); if(name)o.name=name; o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;};
  const box=(p,x,y,z,sx,sy,sz,m,n='')=>{const o=add(new T.BoxGeometry(sx,sy,sz),m,p,n);o.position.set(x,y,z);return o;};
  const sph=(p,x,y,z,sx,sy,sz,m,n='')=>{const o=add(new T.SphereGeometry(1,12,8),m,p,n);o.position.set(x,y,z);o.scale.set(sx,sy,sz);return o;};
  const cyl=(p,x,y,z,rt,rb,h,m,seg=12,n='')=>{const o=add(new T.CylinderGeometry(rt,rb,h,seg),m,p,n);o.position.set(x,y,z);return o;};
  const link=(p,a,b,r,m)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);const o=add(new T.CylinderGeometry(r*.88,r,d.length(),9),m,p);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());sph(p,...a,r,r,r,m);sph(p,...b,r*.9,r*.9,r*.9,m);return o;};
  const tor=(p,x,y,z,r,t,m,n='')=>{const o=add(new T.TorusGeometry(r,t,8,28),m,p,n);o.position.set(x,y,z);return o;};
  // Ground-centred chassis, body panels, hood and bumpers.
  box(group,0,.42,.05,1.68,.22,3.72,trim,'underbody'); box(group,0,.56,.32,1.72,.28,2.78,body,'body-sills');
  box(group,0,.57,-1.35,1.78,.25,1.05,body,'front-fenders'); box(group,0,.56,1.58,1.78,.28,.86,body,'rear-quarter');
  box(group,0,.49,-1.98,1.78,.2,.2,trim,'front-bumper'); box(group,0,.50,1.98,1.78,.22,.2,trim,'rear-bumper');
  box(group,0,.72,-1.55,1.46,.18,.86,body,'hood'); box(group,0,.815,-1.55,1.36,.012,.72,trim,'hood-inset');
  // Roof and open window apertures. Windshield itself is intentionally absent.
  box(group,0,1.86,model==='supra'?.52:.72,1.44,.14,model==='supra'?.98:1.16,trim,'roof');
  if(model==='supra'){box(group,0,1.29,1.73,1.12,.045,.18,trim,'supra-rear-spoiler');link(group,[-.38,1.18,1.62],[-.38,1.29,1.68],.018,metal);link(group,[.38,1.18,1.62],[.38,1.29,1.68],.018,metal);}
  link(group,[-.78,.68,-1.02],[-.64,1.82,-.10],.055,trim);link(group,[.78,.68,-1.02],[.64,1.82,-.10],.055,trim);
  link(group,[-.69,.65,1.18],[-.64,1.82,1.14],.055,trim);link(group,[.69,.65,1.18],[.64,1.82,1.14],.055,trim);
  box(group,0,1.78,-.08,1.32,.075,.10,cabin,'windshield-header');box(group,0,1.76,1.14,1.30,.09,.12,cabin,'rear-header');
  for(const s of [-1,1]){box(group,s*.80,.73,.18,.09,.13,1.62,body,'door-sill');box(group,s*.79,1.31,.15,.055,.045,1.48,trim,'window-beltline');box(group,s*.82,.95,.13,.055,.36,1.55,cabin,'door-inner');box(group,s*.785,1,-.32,.045,.055,.22,metal,'door-handle');box(group,s*.79,.86,.28,.065,.035,.48,hi,'armrest');}
  // Mirrors and lights.
  for(const s of [-1,1]){link(group,[s*.78,1.12,-.78],[s*.98,1.22,-.72],.035,trim);sph(group,s*1.00,1.22,-.72,.15,.08,.12,trim,'side-mirror');sph(group,s*1.005,1.22,-.72,.115,.053,.09,screen,'mirror-face');box(group,s*.56,.71,-2.045,.42,.12,.025,white,'headlamp');box(group,s*.61,.68,2.025,.30,.14,.035,red,'tail-lamp');}
  // Four visible road wheels and simplified five-spoke alloy hubs.
  for(const x of [-.86,.86])for(const z of [-1.22,1.26]){const tire=cyl(group,x,.43,z,.35,.35,.22,rubber,20,'road-wheel');tire.rotation.z=Math.PI/2;const ox=x+Math.sign(x)*.116;const rim=cyl(group,ox,.43,z,.225,.225,.026,metal,16,'wheel-rim');rim.rotation.z=Math.PI/2;const hub=cyl(group,ox+Math.sign(x)*.016,.43,z,.07,.07,.03,trim,12,'wheel-hub');hub.rotation.z=Math.PI/2;for(let i=0;i<5;i++){const spoke=box(group,ox+Math.sign(x)*.018,.43,z,.035,.30,.045,trim,'rim-spoke');spoke.rotation.x=i*Math.PI*2/5;spoke.rotation.y=Math.PI/2;}}
  // Cabin floor, two sculpted seats and rails.
  box(group,0,.70,.31,1.48,.11,1.48,cabin,'cabin-floor');const seat=new T.Vector3(-.38,1.27,.25);
  for(const x of [-.38,.38]){box(group,x,.77,.57,.48,.13,.56,leather,'seat-cushion');const b=box(group,x,1.12,.86,.49,.67,.20,leather,'seat-back');b.rotation.x=-.10;box(group,x,1.53,.91,.31,.22,.17,hi,'headrest');for(const sx of [-.15,.15])box(group,x+sx,.64,.47,.045,.20,.07,metal,'seat-rail');for(let i=-1;i<=1;i++)box(group,x+i*.12,1.13,.752,.012,.45,.012,hi,'seat-stitch');}
  // Dashboard, instrument cluster and center display.
  box(group,0,1.015,-.76,1.52,.20,.43,cabin,'dashboard');box(group,0,1.13,-.78,1.45,.045,.36,hi,'dash-top');box(group,0,.91,-.72,1.42,.10,.30,trim,'dash-lower');box(group,0,1.025,-.513,1.34,.035,.018,metal,'dash-trim');
  box(group,.43,.92,-.515,.46,.19,.026,trim,'glovebox');box(group,.43,.918,-.494,.31,.012,.016,metal,'glovebox-latch');box(group,.08,1.08,-.515,.27,.15,.025,screen,'infotainment-screen');box(group,-.42,1.13,-.49,.48,.22,.14,trim,'instrument-binnacle');
  for(const [x,r] of [[-.54,.075],[-.39,.075],[-.25,.043]]){add(new T.CircleGeometry(r,20),screen).position.set(x,1.13,-.408);tor(group,x,1.13,-.397,r,.009,metal,'instrument-rim');const n=box(group,x,1.13+r*.30,-.387,.006,r*.72,.008,red,'dial-needle');n.rotation.z=x<-.45?-.55:.35;}
  for(const x of [-.03,.20,.43]){box(group,x,1.18,-.51,.15,.04,.025,trim,'air-vent');for(let i=-1;i<=1;i++)box(group,x,1.18+i*.009,-.491,.12,.003,.008,metal,'vent-slat');}
  for(let i=0;i<3;i++){const k=cyl(group,.08+i*.13,.91,-.50,.025,.025,.035,metal,10,'climate-knob');k.rotation.x=Math.PI/2;}
  // Steering wheel lies in XY plane. Rotate wheel.rotation.z for steering.
  const wheel=new T.Group();wheel.name='steering-wheel';wheel.position.set(-.38,1.04,-.48);wheel.rotation.x=.10;group.add(wheel);
  add(new T.TorusGeometry(.235,.025,10,36),leather,wheel,'steering-rim');const wh=cyl(wheel,0,0,0,.063,.063,.075,trim,16,'steering-hub');wh.rotation.x=Math.PI/2;wh.position.z=.025;
  for(const angle of [Math.PI/2,Math.PI*.82,Math.PI*1.18]){const sp=box(wheel,Math.cos(angle)*.12,Math.sin(angle)*.12,.018,.024,.17,.025,metal,'steering-spoke');sp.rotation.z=angle-Math.PI/2;}
  sph(wheel,0,0,.069,.075,.057,.015,trim,'wheel-center-badge');for(const s of [-1,1])box(wheel,s*.115,.02,.036,.045,.05,.018,cabin,'wheel-button');
  link(group,[-.38,.98,-.36],[-.38,.88,-.10],.047,trim);box(group,-.38,.89,-.20,.18,.08,.13,trim,'column-shroud');
  // Center console, selector whose model and labels follow the requested transmission.
  box(group,.13,.82,.15,.39,.18,1.03,trim,'center-console');box(group,.13,.92,-.05,.34,.035,.37,hi,'console-top');
  for(const z of [.28,.52]){cyl(group,.18,.934,z,.075,.068,.018,rubber,16,'cup-holder');tor(group,.18,.945,z,.073,.008,metal,'cup-holder-rim');}
  const shifter=new T.Group();shifter.name=auto?'automatic-selector':'manual-shifter';shifter.position.set(.12,.93,.02);group.add(shifter);
  let gearLabels=null;
  if(auto){box(shifter,0,.018,0,.17,.035,.21,rubber,'selector-gaiter');link(shifter,[0,.035,.055],[0,.22,-.025],.026,metal);sph(shifter,0,.235,-.03,.065,.055,.061,leather,'selector-knob');box(group,.31,.905,-.02,.18,.08,.33,screen,'gear-indicator');gearLabels=labelPlate(T,['P','R','N','D','S']);gearLabels.name='automatic-gear-labels';gearLabels.position.set(.31,.91,-.012);group.add(gearLabels);}
  else{box(shifter,0,.018,0,.18,.04,.20,rubber,'shift-boot');link(shifter,[0,.035,.045],[0,.23,-.015],.025,metal);sph(shifter,0,.245,-.02,.064,.055,.060,leather,'gear-knob');const labels=trans==='manual6'?['R','1','3','5','2','4','6']:['R','1','3','2','4','5'];gearLabels=labelPlate(T,labels);gearLabels.name='gear-pattern-labels';gearLabels.position.set(.12,.944,-.095);group.add(gearLabels);gearLabels.userData.pattern=labels;}
  function labelPlate(THREE,labels){
    const holder=new THREE.Group();
    if(typeof document!=='undefined'&&document.createElement){const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;const c=canvas.getContext('2d');if(c){c.fillStyle='#171a1b';c.fillRect(0,0,256,128);c.strokeStyle='#8e9698';c.lineWidth=5;c.font='bold 25px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#f1eee3';
      if(labels.length===5){labels.forEach((v,i)=>c.fillText(v,128,16+i*24));}
      else{const six=labels.length===7, cols=six?[35,97,159,221]:[46,112,178], rows=six?[24,88]:[30,92];c.beginPath();for(const y of rows){c.moveTo(cols[0],y);c.lineTo(cols[cols.length-1],y);}for(const x of cols){c.moveTo(x,rows[0]);c.lineTo(x,rows[1]);}c.stroke();const coords=six?[[35,24],[97,24],[159,24],[221,24],[97,88],[159,88],[221,88]]:[[46,30],[112,30],[178,30],[112,92],[178,92],[244,92]];labels.forEach((v,i)=>c.fillText(v,coords[i][0],coords[i][1]));}
      const tex=new THREE.CanvasTexture(canvas);if(THREE.SRGBColorSpace)tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide});const p=add(new THREE.PlaneGeometry(labels.length===5?.14:.26,labels.length===5?.25:.14),m,holder,'gear-label-texture');p.rotation.x=labels.length===5?0:-Math.PI/2;p.position.z=labels.length===5?.002:0;holder.userData.texture=tex;return holder;}}
    // Headless fallback still exposes exact selector pattern to integrators.
    const p=box(holder,0,0,0,labels.length===5?.14:.26,.012,labels.length===5?.25:.14,screen,'gear-label-plate');p.rotation.x=labels.length===5?0:-.05;holder.userData.labels=labels.slice();return holder;
  }
  // Handbrake lever and ignition markers/key (key starts at cup holder).
  const handbrake=new T.Group();handbrake.name='handbrake';handbrake.position.set(-.12,.91,.35);group.add(handbrake);box(handbrake,0,.015,0,.14,.04,.25,rubber,'handbrake-boot');link(handbrake,[0,.035,.06],[0,.22,-.02],.018,metal);sph(handbrake,0,.23,-.02,.027,.03,.055,leather,'handbrake-grip');box(handbrake,0,.23,-.068,.018,.025,.025,metal,'handbrake-button');
  const keySlot=new T.Object3D();keySlot.name='ignition-key-slot';keySlot.position.set(-.53,.91,-.29);keySlot.rotation.x=-.15;group.add(keySlot);
  const bezel=cyl(group,-.53,.91,-.295,.046,.046,.018,metal,16,'ignition-bezel');bezel.rotation.x=Math.PI/2;const slot=cyl(group,-.53,.91,-.283,.022,.022,.012,rubber,12,'ignition-slot');slot.rotation.x=Math.PI/2;
  const key=new T.Group();key.name='ignition-key';group.add(key);cyl(key,0,.035,0,.009,.009,.10,metal,8,'key-blade');box(key,0,.095,0,.038,.035,.022,metal,'key-teeth');tor(key,0,.14,0,.027,.006,metal,'key-ring');box(key,0,.19,0,.095,.085,.045,trim,'key-fob');sph(key,0,.195,.026,.012,.012,.006,red,'key-fob-button');key.position.set(.18,.95,.28);key.rotation.x=-.12;
  // Driver mannequin without a head; hands are separate, movable groups.
  const driver=new T.Group();driver.name='driver-body';group.add(driver);const torso=box(driver,-.38,.99,.58,.42,.52,.25,clothes,'driver-torso');torso.rotation.x=-.10;box(driver,-.38,1.225,.58,.33,.035,.26,hi,'shoulder-belt');
  for(const s of [-1,1]){const hx=-.38+s*.13;link(driver,[hx,.82,.65],[hx+s*.015,.69,.19],.095,pants);link(driver,[hx+s*.015,.69,.19],[hx+s*.02,.73,-.31],.073,pants);box(driver,hx+s*.02,.69,-.39,.12,.09,.25,leather,'driver-shoe');}
  const hands={left:new T.Group(),right:new T.Group()}, handPos={left:[-.56,1.055,-.49],right:[-.20,1.055,-.49]};hands.left.name='left-hand';hands.right.name='right-hand';
  for(const side of ['left','right']){const p=handPos[side],s=side==='left'?-1:1, sx=-.38+s*.18;link(driver,[sx,1.18,.55],[sx+s*.10,1.08,.05],.071,clothes);link(driver,[sx+s*.10,1.08,.05],[p[0],p[1],p[2]+.045],.052,clothes);hands[side].position.set(...p);group.add(hands[side]);sph(hands[side],0,0,0,.057,.045,.043,skin,'driver-hand');for(let f=0;f<3;f++){const finger=sph(hands[side],(f-1)*.022,-.025,-.005,.012,.026,.018,skin,'hand-finger');finger.rotation.z=(f-1)*.14;}}
  for(const x of [-.56,-.37,-.16]){const pedal=box(group,x,.80,-.43,.09,.16,.035,metal,'pedal');pedal.rotation.x=-.25;}
  // Public contract: caller can parent/move the car, animate controls, and reposition hands.
  return {group,wheel,shifter,handbrake,key,keySlot,driver,hands,seat,dash:group.getObjectByName('dashboard'),gearLabels};
}
