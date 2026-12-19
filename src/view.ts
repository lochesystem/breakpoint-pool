import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {W,H,R,holes,preview,Ball,Rules} from './physics'
const V=T.Vector3, PI=Math.PI
const palette=['#fffbea','#ffb615','#177bff','#ff304a','#a65dfa','#ff7023','#05da82','#af1d48','#141222']
const magic=['','#a1b7df','#80edff','#ffbf26','#ff4888','#ff5d23','#48dbff','#b31557','#bd6eff']
function paint(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void){
 let el=document.createElement('canvas');el.width=w;el.height=h
 draw(el.getContext('2d')!)
 let map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map
}
function skin(n:number,m:number){
 return paint(512,256,c=>{
 let col=magic[m]||palette[n>8?n-8:n]
 c.fillStyle=n>8?'#fff6df':col;c.fillRect(0,0,512,256)
 if(!n)return
 c.fillStyle=col;c.fillRect(0,62,512,132)
 for(let x of [128,384]){
 c.fillStyle='#fff8e5';c.beginPath();c.arc(x,128,50,0,PI*2);c.fill()
 c.fillStyle='#14112b';c.font='bold 63px Arial';c.textAlign='center';c.fillText(String(n),x,151)
 if(m){c.strokeStyle=col;c.lineWidth=6;c.stroke()}}
 })
}
export class Table{
 gl=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'high-performance'})
 scene=new T.Scene();cam=new T.PerspectiveCamera(24,1,.01,40)
 cloth=new T.MeshStandardMaterial({color:0x127865,roughness:.9})
 cue=new T.Group();guides=new T.Group();rack=new T.Group();sparks=new T.Group()
 mesh:T.Mesh[]=[];shadows:T.Mesh[]=[];rings:T.Mesh[]=[];caps:T.Mesh[]=[]
 atlas=new Map<string,T.Material>();sphere=new T.SphereGeometry(R,32,24)
 yaw=0;pitch=1.28;zoom=1;mode=0;quality=0;key='';focus=false
 pad=new T.Mesh(new T.CylinderGeometry(.055,.055,.065,36),new T.MeshStandardMaterial({color:0xff3182}))
 constructor(){
 let {scene,gl,cloth}=this
 document.body.prepend(gl.domElement)
 scene.add(this.cue,this.guides,this.rack,this.sparks,this.pad)
 let light=new T.DirectionalLight(0xfff3e1,2.15);light.position.set(-1,3,1)
 let rim=new T.DirectionalLight(0x88ccff,1.25);rim.position.set(0,1,-2)
 scene.add(light,rim,new T.HemisphereLight(0xffffff,0x614b88,1.45))
 let wood=new T.MeshStandardMaterial({color:0x42243a,roughness:.43}),brass=new T.MeshStandardMaterial({color:0xe4ab61,metalness:.35,roughness:.33}),rail=new T.MeshStandardMaterial({color:0x0d594e}),dark=new T.MeshStandardMaterial({color:0x120e21}),neon=new T.MeshBasicMaterial({color:0x52ffcf})
 const box=(w:number,h:number,d:number,x:number,y:number,z:number,mat:T.Material,rad=.008)=>{
 let obj=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,rad),mat);obj.position.set(x,y,z);scene.add(obj);return obj}
 cloth.map=paint(2048,1024,c=>{
 let g=c.createRadialGradient(1024,512,100,1024,512,1140);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#999ba9')
 c.fillStyle=g;c.fillRect(0,0,2048,1024)
 for(let i=0;i<220000;i++){c.fillStyle=i%2?'#ffffff16':'#0000001c';c.fillRect(Math.random()*2048,Math.random()*1024,2,2)}
 c.fillStyle='#ffffff21';c.fillRect(512,0,2,1024)
 for(let x of [512,1536]){c.beginPath();c.arc(x,512,6,0,PI*2);c.fill()}
 c.fillStyle='#08243828';c.textAlign='center';c.font='italic 900 86px sans-serif';c.fillText('BREAKPOINT',1024,542)
 c.strokeStyle='#02252b55';c.lineWidth=14;c.strokeRect(0,0,2048,1024)
 })
 box(2*W+.21,.19,2*H+.21,0,-.119,0,dark,.07)
 box(2*W+.215,.012,2*H+.215,0,-.077,0,neon,.005)
 box(2*W+.23,.12,2*H+.23,0,-.066,0,wood,.05)
 let felt=new T.Mesh(new T.PlaneGeometry(W*2,H*2),cloth);felt.rotation.x=-PI/2;scene.add(felt)
 // The perimeter surrounds an open playing bed.
 let floor=paint(512,256,c=>{
 let g=c.createRadialGradient(256,128,30,256,128,266)
 g.addColorStop(0,'#06040be8');g.addColorStop(.7,'#020309a0');g.addColorStop(1,'#0fb5ad00')
 c.fillStyle=g;c.fillRect(0,0,512,256)})
 let shadow=new T.Mesh(new T.PlaneGeometry(4.2,2.45),new T.MeshBasicMaterial({map:floor,transparent:true,depthWrite:false}))
 shadow.position.set(0,-.222,0);shadow.rotation.x=-PI/2;scene.add(shadow)
 wood.map=paint(512,64,c=>{c.fillStyle='#eee2ec';c.fillRect(0,0,512,64)
 for(let i=0;i<160;i++){c.fillStyle='rgba(36,12,1,.085)';c.fillRect(Math.random()*512,Math.random()*64,Math.random()*220,1)}})
 wood.color.set(0x763e3e)
 for(let x of [-1.1,1.1])for(let z of [-.49,.49]){
 let leg=new T.Mesh(new T.CylinderGeometry(.104,.073,.54,18),wood)
 leg.position.set(x,-.46,z);scene.add(leg)}
 for(let a of [-1,1]){
 for(let b of [-1,1]){
 let x=a*(W/2-.007),z=b*H
 box(W-.136,.087,.087,x,.008,z+b*.069,wood)
 box(W-.16,.052,.05,x,.018,z+b*.019,rail)
 box(W-.14,.006,.005,x,.052,z+b*.047,brass)
 box(.18,.09,.18,a*(W+.025),-.005,b*(H+.025),dark,.045)
 box(.124,.01,.007,a*(W+.015),.041,b*(H+.102),brass,.003)
 box(.007,.01,.124,a*(W+.102),.041,b*(H+.015),brass,.003)
 }
 box(.087,.087,H*2-.16,a*(W+.069),.008,0,wood)
 box(.05,.052,H*2-.18,a*(W+.019),.018,0,rail)
 box(.005,.006,H*2-.16,a*(W+.047),.052,0,brass)
 for(let i=-3;i<=3;i++){
 let x=i*W/4
 if(i)box(.015,.003,.015,x,.052,a*(H+.078),neon).rotation.y=PI/4
 if(Math.abs(i)<2)box(.015,.003,.015,a*(W+.078),.052,x,neon).rotation.y=PI/4
 }}
 for(let [x,z] of holes){
 let r=x?.071:.064
 let pocket=new T.Mesh(new T.CylinderGeometry(r,r,.056,40),new T.MeshBasicMaterial({color:0x050411}))
 pocket.position.set(x,.017,z);scene.add(pocket)
 let lip=new T.Mesh(new T.TorusGeometry(r,.006,8,48),brass);lip.position.set(x,.045,z);lip.rotation.x=PI/2;scene.add(lip)
 let cap=new T.Mesh(new T.CylinderGeometry(r,r,.05,32),new T.MeshStandardMaterial({color:0xf82663}));cap.position.set(x,.013,z);scene.add(cap);this.caps.push(cap)
 }
 let shade=paint(96,96,c=>{let g=c.createRadialGradient(48,48,4,48,48,48);g.addColorStop(0,'#000e');g.addColorStop(.54,'#0006');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,96,96)})
 let sm=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
 for(let i=0;i<24;i++){
 let o=new T.Mesh(this.sphere);this.mesh.push(o)
 let s=new T.Mesh(new T.PlaneGeometry(.092,.092),sm);s.rotation.x=-PI/2;this.shadows.push(s)
 let ring=new T.Mesh(new T.TorusGeometry(.038,.002,6,32),new T.MeshBasicMaterial());ring.rotation.x=-PI/2;this.rings.push(ring)
 this.rack.add(o,s,ring)}
 for(let [lo,hi,r1,r2,color] of [[0,.012,.007,.007,0x55ccee],[.012,.05,.007,.008,0xfff9ce],[.05,.42,.008,.012,0xd99e55],[.42,.45,.012,.012,0x49feda],[.45,.84,.012,.016,0x2b1735],[.84,.88,.016,.016,0xd8a249],[.88,1.4,.016,.019,0x1b1125]]){
 let o=new T.Mesh(new T.CylinderGeometry(r2,r1,hi-lo,18),new T.MeshStandardMaterial({color}))
 o.rotation.z=PI/2;o.position.x=-(lo+hi)/2;this.cue.add(o)}
 this.resize()
 }
 resize(){
 let w=innerWidth,h=innerHeight
 this.gl.setPixelRatio(Math.min(devicePixelRatio,[1.7,1,1.4,2][this.quality]))
 this.gl.setSize(w,h);this.cam.aspect=w/h;this.key=''
 }
 point(x:number,y:number){
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),this.cam)
 return ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-R),new V())
 }
 frame(b:Ball,a:number){
 let c=this.cam,portrait=innerHeight>innerWidth,yaw=this.yaw+(portrait?PI/2:0),pitch=this.pitch
 if(this.mode===2){yaw=-a-PI/2;pitch=.31}
 let center=(this.mode===2||this.focus)?new V(b.x,0,b.y):new V()
 let dir=new V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 c.position.copy(center).addScaledVector(dir,5);c.lookAt(center);c.updateMatrixWorld()
 let d=0,tan=Math.tan(c.fov*PI/360),avail=1-(innerHeight<540?96:portrait?184:146)/innerHeight
 for(let x of [-1.39,1.39])for(let z of [-.756,.756]){
 let v=new V(x,.05,z).applyMatrix4(c.matrixWorldInverse)
 d=Math.max(d,5+v.z+Math.max(Math.abs(v.x)/(.97*c.aspect),Math.abs(v.y)/Math.max(.45,avail))/tan)}
 c.position.copy(center).addScaledVector(dir,(this.mode===2?1.38:d)/this.zoom)
 c.updateProjectionMatrix();c.updateMatrixWorld()
 }
 guide(B:Ball[],r:Rules,a:number,f:number,top:number,side:number,limit:number){
 let k=[a,f,top,side,limit,B.map(b=>[b.x,b.y,b.out])].join('/')
 if(this.key===k)return
 this.key=k
 for(let o of this.guides.children as T.Line[]){o.geometry.dispose();(o.material as T.Material).dispose()}
 this.guides.clear()
 let {lines,ghost}=preview(B,r,a,f,top,side,limit)
 lines.forEach((v,i)=>{
 if(v.length<6)return
 let geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(v,3))
 let l=new T.Line(geom,new T.LineDashedMaterial({color:i?0xffdc77:0xffffff,dashSize:.022,gapSize:.009,transparent:true,opacity:.9}))
 l.computeLineDistances();this.guides.add(l)})
 if(ghost.length){let g=new T.Mesh(new T.SphereGeometry(R,16,12),new T.MeshBasicMaterial({transparent:true,opacity:.32}));g.position.set(ghost[0],R,ghost[1]);this.guides.add(g)}
 }
 burst(x:number,y:number,color:number,count=12){
 for(let i=0;i<count;i++){let o=new T.Mesh(new T.OctahedronGeometry(.009),new T.MeshBasicMaterial({color}));o.position.set(x,.06,y);o.userData.v=new V(Math.random()-.5,Math.random()*.72,Math.random()-.5);this.sparks.add(o)}
 }
 draw(B:Ball[],r:Rules,a:number,f:number,ready:boolean,elapsed:number,pull:number){
 this.frame(B[0],a)
 this.pad.visible=r.bumper
 this.cloth.color.set([0x0c7866,0x175d84,0x663980,0x8a334e,0x116d70,0x614892,0x17578a,0x813567,0x244678][r.boss+1])
 this.caps.forEach((o,j)=>o.visible=r.boss===0&&j%3===r.turn%3)
 this.mesh.forEach((o,i)=>{
 let b=B[i],s=this.shadows[i],ring=this.rings[i]
 s.visible=ring.visible=false
 if(!b||b.out){
 if(b&&o.visible&&o.scale.x>.05){o.scale.multiplyScalar(Math.max(0,1-elapsed*12));o.position.y-=elapsed*.13}else o.visible=false
 return}
 let k=b.n+'-'+b.m
 if(!this.atlas.has(k))this.atlas.set(k,new T.MeshPhongMaterial({map:skin(b.n,b.m),specular:0xaaaaaa,shininess:55}))
 o.material=this.atlas.get(k)!;o.visible=s.visible=true;o.scale.setScalar(1)
 o.position.set(b.x,R,b.y);s.position.set(b.x+.006,.001,b.y-.005)
 if(o.userData.ball!==b){o.rotation.set(-PI/2,0,0);o.userData.ball=b}
 let axis=new V(b.v,b.s,-b.u),len=axis.length()
 if(len)o.rotateOnWorldAxis(axis.normalize(),elapsed*len/R)
 if(b.m||r.locked===i||b.mag>0){
 ring.visible=true;ring.position.set(b.x,.003,b.y);(ring.material as T.MeshBasicMaterial).color.set(r.locked===i?'#ffff55':magic[b.m]||'#ff4595')}
 })
 for(let o of [...this.sparks.children] as T.Mesh[]){o.position.addScaledVector(o.userData.v,elapsed);o.userData.v.y-=elapsed*2.2;o.scale.multiplyScalar(1-elapsed*2);if(o.position.y<0){this.sparks.remove(o);o.geometry.dispose();(o.material as T.Material).dispose()}}
 this.guides.visible=ready;this.cue.visible=ready||pull>0
 let b=B[0],d=R+.004+f*.009+pull
 this.cue.position.set(b.x-d*Math.cos(a),R+.007,b.y-d*Math.sin(a));this.cue.rotation.order='YXZ';this.cue.rotation.y=-a;this.cue.rotation.z=-.075
 this.gl.render(this.scene,this.cam)
 }
}
