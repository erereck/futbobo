import * as T from "three";
import { PlayerFigure, FIGURE_HEIGHT, idleIntent, retainSharedFigureResources, releaseSharedFigureResources } from "../botao/three/character";
import { soccerBallTexture } from "../botao/three/ball";
import { DEFAULT_PLAYER_APPEARANCE } from "../player-appearance";
import { rivals, weapons } from "./campaign";
import { END, POST, WIDTH, type Match } from "./match";

function painted(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  paint(canvas.getContext("2d")!);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

function grass() {
  return painted(768, 1152, c => {
    for (let i = 0; i < 12; i++) {
      c.fillStyle = i % 2 ? "#096864" : "#0f7269";
      c.fillRect(0, 96*i, 768, 96);
    }
    for (let i = 0; i < 46000; i++) {
      c.fillStyle = i % 2 ? "#91ffc41c" : "#020f321f";
      c.fillRect(Math.random()*768, Math.random()*1152, 1, 3);
    }
    const vignette = c.createRadialGradient(384,576,160,384,576,680);
    vignette.addColorStop(0,"#65f58922");
    vignette.addColorStop(1,"#010e48bb");
    c.fillStyle = vignette;
    c.fillRect(0,0,768,1152);
    c.translate(384,576);
    c.scale(48,48);
    c.strokeStyle = "#bcffefcd";
    c.lineWidth = .075;
    c.strokeRect(-7.93,-11.93,15.86,23.86);
    c.beginPath(); c.arc(0,0,2.85,0,Math.PI*2); c.stroke();
    c.fillStyle = "#cefff5";
    c.fillRect(-8,-.04,16,.08);
    for (const side of [-1,1]) {
      c.save();
      c.scale(1,side);
      c.strokeRect(-5,7.8,10,4.16);
      c.strokeRect(-3.5,10.3,7,1.66);
      c.beginPath(); c.arc(0,9.1,2.32,Math.PI*1.19,Math.PI*1.81); c.stroke();
      for (const z of [0,9.1]) { c.beginPath(); c.arc(0,z,.12,0,7); c.fill(); }
      c.restore();
    }
  });
}

function panels() {
  return painted(1024, 256, c => {
    c.fillStyle = "#071127"; c.fillRect(0,0,1024,256);
    for (let i=0; i<16; i++) {
      c.fillStyle = i%2 ? "#142344" : "#1a3054";
      c.fillRect(i*64,0,62,190);
      c.fillStyle = "#07132a"; c.fillRect(i*64+6,24,50,75);
      c.fillStyle = "#2455ad"; c.fillRect(i*64,114,60,4);
      c.shadowBlur = 16; c.shadowColor = "#37abff"; c.fillStyle = "#a7faff";
      for (let j=0; j<4; j++) c.fillRect(i*64+6+13*j,50,10,21);
      c.shadowBlur = 0;
      c.fillStyle = "#2df8ff"; c.fillRect(i*64,193,62,5);
    }
    c.font = "italic 900 36px Arial";
    c.textAlign = "center"; c.fillStyle = "#8ecfff";
    c.fillText("///   FUTBOBO     •     PROJETO  09     •     FUTBOBO   ///",512,240);
  });
}

// Faixas triangulares em uma única geometria dinâmica por aura.
function aura(scene: T.Scene, color: string, reduced: boolean) {
  const count = reduced ? 5 : 16;
  const vertices = new T.BufferAttribute(new Float32Array(count * 9),3);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position",vertices);
  const material = new T.MeshBasicMaterial({ color, side: T.DoubleSide, transparent: true, depthWrite: false, blending: T.AdditiveBlending });
  material.forceSinglePass = true;
  const mesh = new T.Mesh(geo,material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  return (x: number,z: number,t: number,strength: number,vx: number,vz: number) => {
    mesh.position.set(x,.04,z);
    material.opacity = .48 + strength * .48;
    for (let i=0; i<count; i++) {
      const phase = reduced ? .4 : (t*1.65 + i*.618)%1;
      const a = i*2.4 + (reduced ? 0 : t*1.7);
      const dx = Math.sin(a), dz = Math.cos(a);
      const r = .6 + .32*phase;
      const w = (.095 + strength*.18) * (1-phase*.8);
      const h = (.4 + phase*1.65) * (.65 + strength);
      vertices.setXYZ(i*3,dx*r-dz*w,phase*.35,dz*r+dx*w);
      vertices.setXYZ(i*3+1,dx*r+dz*w,phase*.35,dz*r-dx*w);
      vertices.setXYZ(i*3+2,dx*(r+.18)+dz*.22-vx*.1,h,dz*(r+.18)-dx*.22-vz*.1);
    }
    vertices.needsUpdate = true;
  };
}

const looks = [
  [6,19,"#eeeaff"], [3,24,"#ff7027"], [7,28,"#c085e9"], [1,2,"#178e53"],
  [7,16,"#f2c348"], [1,32,"#ea217b"], [2,29,"#41205f"],
] as const;

export function makeArena(canvas: HTMLCanvasElement, game: Match) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: "low-power" });
  const scene = new T.Scene();
  scene.background = new T.Color("#040a1a");
  const camera = new T.PerspectiveCamera(22,1,.1,150);
  camera.position.set(0,51,43);
  camera.lookAt(0,0,.42);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sun = new T.DirectionalLight(0xfff2df,2.1);
  sun.position.set(-6,10,4);
  scene.add(sun,new T.HemisphereLight(0xf4faff,0x909fcd,1.95));
  const box = new T.BoxGeometry();
  const white = new T.MeshBasicMaterial({color:"#e4fbff"});
  const cyan = new T.MeshBasicMaterial({color:"#3eeaff"});
  const red = new T.MeshBasicMaterial({color:"#ff4271"});
  const navy = new T.MeshBasicMaterial({color:"#101f3e"});
  function block(x:number,y:number,z:number,w:number,h:number,d:number,material:T.Material) {
    const obj = new T.Mesh(box,material);
    obj.scale.set(w,h,d);
    obj.position.set(x,y,z);
    scene.add(obj);
    return obj;
  }
  block(0,-.14,0,48,.2,42,new T.MeshBasicMaterial({color:"#091736"}));
  const pitch = new T.Mesh(new T.PlaneGeometry(WIDTH*2,END*2),new T.MeshBasicMaterial({map:grass()}));
  pitch.rotation.x = -Math.PI/2;
  scene.add(pitch);
  const wall = new T.MeshBasicMaterial({map:panels()});
  const net = painted(256,128,c=>{
    c.fillStyle = "#c2f1ff88";
    for (let i=0;i<256;i+=12) { c.fillRect(i,0,1,128); c.fillRect(0,i,256,1); }
  });
  const meshNet = new T.MeshBasicMaterial({map:net,transparent:true,depthWrite:false,side:T.DoubleSide});
  retainSharedFigureResources();
  const keepers = [-1,1].map(side=>{
    const fig = new PlayerFigure({
      appearance:{...DEFAULT_PLAYER_APPEARANCE,skin:4,hairStyle:18,kitPattern:1,eyewear:2},
      primary:"#16244a",secondary:"#0a163a",keeper:true,keeperColor:side<0?"#ff9140":"#caff33",number:1,performance:true,
    });
    fig.root.scale.setScalar(1.97/FIGURE_HEIGHT);
    fig.snapYaw(side<0?0:Math.PI);
    scene.add(fig.root);
    const line = block(0,.05,side*(END-.38),1.95,.06,.24,side<0?red:cyan);
    return {fig,line,side,intent:idleIntent({state:"keeper",faceYaw:side<0?0:Math.PI})};
  });
  for (const side of [-1,1]) {
    const ink = side === -1 ? red : cyan;
    const z = side * END;
    if (side < 0) block(0,2,-14.1,32,4,.2,wall);
    block(side*9.1,2,0,.25,4,31,wall);
    block(side*8.23,.21,0,.4,.46,25,navy);
    block(side*8.23,.46,0,.24,.06,25,cyan);
    for (const edge of [-1,1]) {
      block(edge*5.7,.18,z+side*.25,5.1,.4,.48,navy);
      block(edge*5.7,.4,z+side*.25,5.1,.06,.24,ink);
      block(edge*POST,1,z,.13,2,.13,white);
      block(edge*POST,1,z+side*.65,.065,2,1.3,meshNet);
    }
    block(0,2,z,6.13,.13,.13,white);
    block(0,1,z+side*1.3,6,2,.04,meshNet);
    block(0,2,z+side*.65,6,.04,1.3,meshNet);
    block(0,.04,z+side*1.3,6,.08,.12,ink);

  }

  const ball = new T.Mesh(new T.SphereGeometry(.38,16,12),new T.MeshStandardMaterial({ map:soccerBallTexture(256,128) }));
  const activeColor = weapons[game.save.weapon].color;
  const ring = new T.Mesh(new T.RingGeometry(.84,.94,36),new T.MeshBasicMaterial({color:activeColor}));
  ring.rotation.x = -Math.PI/2;
  const glow = new T.Mesh(new T.PlaneGeometry(4.4,4.4),new T.MeshBasicMaterial({
    map:painted(128,128,c=>{
      const fade=c.createRadialGradient(64,64,2,64,64,64);
      fade.addColorStop(0,"#ffffff11");
      fade.addColorStop(.38,"#ffffffff");
      fade.addColorStop(1,"#ffffff00");
      c.fillStyle=fade; c.fillRect(0,0,128,128);
    }),color:activeColor,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  }));
  glow.rotation.x = -Math.PI/2;
  scene.add(glow);
  const arrow = new T.Mesh(new T.ConeGeometry(.28,.4,4),cyan);
  arrow.rotation.z = Math.PI;
  scene.add(ball,ring,arrow);
  const blueAura = aura(scene,activeColor,reduced);
  const enemyColor = rivals[game.level].color;
  const rivalAura = aura(scene,enemyColor,reduced);
  const trailMaterial = new T.MeshBasicMaterial({color:activeColor,transparent:true,opacity:.78,depthWrite:false,blending:T.AdditiveBlending});
  const trail = new T.Mesh(new T.ConeGeometry(.36,1,8),trailMaterial);
  const direction = new T.Vector3();
  const up = new T.Vector3(0,1,0);
  scene.add(trail);

  const figures = game.players.map((p,i) => {
    const [skin,hairStyle,customHairColor] = looks[p.id+1] ?? [i%7, i%5, "#2a203b"];
    const fig = new PlayerFigure({
      appearance: { ...DEFAULT_PLAYER_APPEARANCE, skin, hairStyle, customHairColor, kitPattern: 6, brow:2, face:3, eyewear:p.id===2?1:0 },
      primary:p.home?"#1854ff":"#f32344", secondary:p.home?"#81ebff":"#340d28",
      number:p.id===-1?9:p.id+10, performance:true,
    });
    fig.root.scale.setScalar(2.05/FIGURE_HEIGHT);
    fig.snapYaw(p.heading);
    scene.add(fig.root);
    return { fig, p, kicks:0, intent:idleIntent() };
  });

  let resolution = Math.min(window.devicePixelRatio,1.65);
  function resize() {
    const w = Math.max(1,canvas.clientWidth), h = Math.max(1,canvas.clientHeight);
    renderer.setPixelRatio(Math.min(resolution,Math.sqrt(1100000/(w*h))));
    renderer.setSize(w,h,false);
    const height = Math.max(23.8,19.2*h/w);
    camera.aspect = w/h;
    camera.fov = 2*Math.atan(height/(2*camera.position.length()))*180/Math.PI;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  let slow = 0, time = 0;
  return {
    draw(dt:number) {
      if (dt > .039 && resolution > .92) {
        if (++slow > 25) { resolution *= .82; resize(); slow = 0; }
      }
      time += dt;
      const { active, ball:b, flight:f, away, flow } = game;
      for (const {fig,line,side,intent} of keepers) {
        const x = game.keeper(side<0);
        intent.shuffle = Math.sign(x-line.position.x)*.45;
        fig.root.position.set(x,0,side*(END-.45));
        line.position.x = x;
        fig.update(dt,intent);
      }
      ring.position.set(active.x,.025,active.z);
      glow.position.copy(ring.position);
      glow.material.opacity = .22 + flow*.004;
      arrow.position.set(active.x,2.56+(reduced?0:.09*Math.sin(time*6)),active.z);
      blueAura(active.x,active.z,time,active.dash>0 || game.cutIn>0 ? 1 : flow/100,active.vx,active.vz);
      const rival = away[0];
      rivalAura(rival.x,rival.z,time,game.owner === rival ? .65 : .32,rival.vx,rival.vz);
      for (const entry of figures) {
        const {fig,p,intent} = entry;
        const speed = Math.hypot(p.vx,p.vz);
        if (p.kicks !== entry.kicks) { fig.triggerKick(); entry.kicks = p.kicks; }
        fig.root.position.set(p.x,0,p.z);
        fig.setHighlight(p === active ? .6 : p === rival ? .5 : 0,p.home?activeColor:enemyColor);
        intent.state = game.celebration>0 ? (p.home===(game.scored===0)?"celebrate":"sad") : p.stun>0?"pushed":speed>.2?"run":"ready";
        intent.faceYaw = intent.heading = p.heading;
        intent.speed = speed*19;
        fig.update(dt,intent);
      }
      ball.rotation.x += (b.z-ball.position.z)*2.7;
      ball.rotation.z -= (b.x-ball.position.x)*2.7;
      // Deslocamento visual para o pé direito quando o corpo encobre a bola.
      const offset = !f && game.celebration<=0 ? Math.max(0,-Math.cos(game.owner.heading))*.76 : 0;
      ball.position.set(b.x+offset,b.y,b.z);
      trail.visible = !!f;
      if (f) {
        const length = Math.min(f.age*25, f.power?5:f.to?1:2.3);
        direction.set(f.vx,0,f.vz).normalize();
        trail.quaternion.setFromUnitVectors(up,direction.negate());
        trail.scale.set(f.power?1.7:.72,length,f.power?1.7:.72);
        trail.position.copy(ball.position).addScaledVector(direction,length/2);
        trailMaterial.color.set(f.from.home?activeColor:enemyColor);
      }
      renderer.render(scene,camera);
    },
    dispose() {
      observer.disconnect();
      for (const { fig } of [...figures,...keepers]) { scene.remove(fig.root); fig.dispose(); }
      releaseSharedFigureResources();
      const materials = new Set<T.Material>();
      scene.traverse(o=>{
        if (o instanceof T.Mesh) { o.geometry.dispose(); materials.add(o.material); }
      });
      for (const m of materials) {
        if (m instanceof T.MeshBasicMaterial || m instanceof T.MeshStandardMaterial) m.map?.dispose();
        m.dispose();
      }
      renderer.dispose();
    },
  };
}
