{
const $=s=>document.querySelector(s),T=window.THREE,diam=matchMedia('(prefers-reduced-motion:reduce)');
// ---------- isi: nama, fungsi, ukuran, geser saat diurai, titik label
const BAGIAN={
 sensor:['Sensor warna TCS3200','Menyinari kotak strip dengan empat LED putih, lalu mengubah pantulannya menjadi frekuensi untuk merah, hijau, dan biru.','28,4 × 28,4 mm',[0,0,84],[35,-13,28.5]],
 ruang:['Ruang kedap cahaya','Menghalangi cahaya luar. Cawan di dalamnya punya lubang 4 mm, sehingga sensor hanya melihat satu kotak.','49 × 34 × 18,6 mm',[0,0,46],[19,-40,20]],
 esp32:['ESP32','Mengatur pembacaan sensor, menjalankan Neural Network, dan mengirim hasil ke layar tanpa komputer atau internet.','52 × 28 mm',[0,0,60],[-36,8,13]],
 strip:['Strip dipstik','Berisi sepuluh kotak reagen yang berubah warna sesuai kandungan urin.','120 × 5 mm',[0,0,0],[112,-24,8.4]],
 acuan:['Acuan putih dan hitam','Dibaca sebelum strip untuk mengalibrasi sensor.','5,6 × 9,8 mm tiap acuan',[0,0,0],[14,-24,8.9]],
 baki:['Baki geser','Membawa strip ke bawah sensor. Takik di sisinya menandai 12 posisi baca.','157 × 35 × 14 mm',[0,0,0],[134,-35,8]],
 pengunci:['Pengunci posisi','Bola berpegas yang masuk ke takik baki, sehingga tiap kotak berhenti tepat di bawah sensor.','Ø 4 mm',[0,0,0],[60,-9.5,8.5]],
 lcd:['LCD 16×2','Menampilkan petunjuk langkah dan hasil tiap parameter.','80 × 36 mm',[0,0,108],[-52,12,53.5]],
 tombol:['Tombol kalibrasi, baca, dan hasil','Tiga tombol untuk menjalankan alat. Coba klik tombolnya di model.','Ø 12 mm',[0,0,108],[54,14,56]],
 baterai:['Baterai 18650','Sumber daya agar alat bisa dibawa.','65 × 18 mm',[0,0,34],[34,37,21.5]],
 pengisi:['Modul pengisi daya','Mengisi baterai lewat USB-C di sisi kiri alat.','28 × 17 mm',[0,0,34],[-57,31,9]],
 sakelar:['Sakelar daya','Menyalakan dan mematikan alat, di sisi belakang.','22 × 15 mm',[0,46,0],[-32,42,26]],
 tutup:['Tutup atas','Memegang layar dan tombol. Dikunci empat sekrup M3 dari bawah.','150 × 104 × 22 mm',[0,0,146],[70,-30,50]],
 badan:['Badan bawah','Menahan semua komponen dan menjadi rel untuk baki.','150 × 104 × 36 mm',[0,0,0],[-75,-20,20]],
 kabel:['Kabel','Menghubungkan sensor, ESP32, dan sumber daya.','',[0,0,0],[0,0,25]]};
const LABEL={utuh:['tutup','lcd','tombol','badan','strip','baki'],buka:['sensor','ruang','esp32','baterai','pengisi','sakelar','pengunci','baki'],urai:['tutup','lcd','tombol','sensor','ruang','esp32','baterai','pengisi','sakelar','badan','acuan','strip','baki'],
 potong:[['sensor','Lensa sensor',[35,-24,21]],['sensor','LED putih',[44.6,-14.4,24]],['ruang','Lubang fokus 4 mm',[37.2,-24,16.2]],['ruang','Dinding ruang kedap cahaya',[20,-24,19]],['strip','Strip dipstik',null],['badan','Badan bawah',[-60,-24,1.3]],['lcd','LCD 16×2',[-50,-4,45.8]]]};
const DALAM=['sensor','ruang','esp32','baterai','pengisi','sakelar','pengunci','kabel','acuan'];
const KAMERA={utuh:[-52,34,500,[26,-14,12]],buka:[-66,50,540,[30,-8,14]],urai:[-60,20,720,[22,0,88]],potong:[-90,5,330,[34,-24,38]]};
// ---------- daftar komponen dan strip pengendali
$('#daftar').innerHTML=Object.entries(BAGIAN).filter(([k])=>k!='kabel').map(([k,b])=>`<li><button data-p="${k}"><h3>${b[0]}</h3><em>${b[2]}</em><span>${b[1]}</span></button></li>`).join('');
const srgb=c=>c.map(x=>Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055)));
const WARNA=[[255,255,255],[16,18,20],...Array.from({length:10},(_,i)=>srgb(MODEL.mats['Kotak '+(i+1)][0]))];
const NAMA=k=>k<0?'Baki ditarik keluar':k==0?'Acuan putih':k==1?'Acuan hitam':'Kotak '+(k-1);
$('#strip').innerHTML=WARNA.map((c,k)=>`<button data-k="${k}" aria-pressed="false" aria-label="${NAMA(k)}" style="background:rgb(${c})">${k==0?'P':k==1?'H':k-1}</button>`).join('');
let mode='utuh',langkah=-1,pilih=null,hover=null,jalan=0,selesai=false,urai=1,layar;
const posX=k=>k<0?52:24-7*k;

function tulis(a,b){layar=[a,b];gambarLCD&&gambarLCD()}
let gambarLCD=null;
function pasang(k,hasil){
 langkah=k;selesai=!!hasil;
 document.querySelectorAll('#strip button').forEach((b,i)=>{b.setAttribute('aria-pressed',i==k);b.classList.toggle('lewat',i<k||selesai)});
 const c=k<0?[251,251,246]:WARNA[k];$('#baca i').style.background=`rgb(${c})`;$('#baca strong').textContent=selesai?'Selesai dibaca':NAMA(k);
 $('#baca span').textContent=selesai?'Hasil ada di layar alat':k<0?'Strip siap dipasang':k<2?'Untuk kalibrasi sensor':'RGB contoh '+c.join(', ');
 if(selesai)tulis('LEU:1+  NIT:NEG','PRO:2+  GLU:NEG');else if(k<0)tulis('Pasang strip','lalu tekan BACA');else if(k==0)tulis('Kalibrasi putih','');else if(k==1)tulis('Kalibrasi hitam','');else tulis(`Baca kotak ${k-1}/10`,k<11?'Lalu geser baki':'');
 bangun();
}
function tombolJalan(){$('#jalan span').textContent=jalan?'Hentikan':selesai?'Ulangi simulasi':'Jalankan simulasi';$('#jalan path').setAttribute('d',jalan?'M2 2h12v12H2z':'M3 1l12 7-12 7z')}
function henti(){clearTimeout(jalan);jalan=0;tombolJalan()}
function mulai(){
 henti();let k=-1;const maju=()=>{k++;if(k>11){jalan=0;pasang(11,true);tombolJalan();return}pasang(k);jalan=setTimeout(maju,k<2?1300:950);tombolJalan()};
 pasang(-1);jalan=setTimeout(maju,500);tombolJalan();
}
$('#jalan').onclick=()=>jalan?henti():mulai();
$('#strip').onclick=e=>{const b=e.target.closest('button');if(b){henti();pasang(+b.dataset.k);tombolJalan()}};
function info(p){
 pilih=p;const i=$('#info');i.hidden=!p;if(p){const b=BAGIAN[p];i.querySelector('h3').textContent=b[0];i.querySelector('p').textContent=b[1];i.querySelector('b').textContent=b[2]?'Ukuran '+b[2]:''}
 $('#jarak').hidden=mode!='urai'||!!p;bangun();
}
$('#tutupinfo').onclick=()=>info(null);
let bangun=()=>{};

function mulai3D(){
 if(!T)throw Error('three.js tidak termuat');
 const box=$('#panggung'),R=new T.WebGLRenderer({antialias:true,alpha:true}),el=R.domElement,S=new T.Scene(),C=new T.PerspectiveCamera(28,1,5,4000);
 el.tabIndex=0;el.setAttribute('aria-label','Model 3D alat. Geser untuk memutar, atau pakai tombol panah.');el.setAttribute('role','img');
 box.insertBefore(el,$('#garis'));R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;C.up.set(0,0,1);
 // pantulan studio sederhana
 {const s=new T.Scene(),p=(x,y,z,w,h,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color().setScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};s.add(new T.Mesh(new T.SphereGeometry(20,24,12),new T.MeshBasicMaterial({color:new T.Color().setScalar(.55),side:1})));p(0,0,12,12,12,4);p(-12,-8,5,8,10,2.5);p(13,-3,4,5,10,1.8);const g=new T.PMREMGenerator(R);S.environment=g.fromScene(s,.03).texture;g.dispose()}
 const L=new T.DirectionalLight(0xffffff,1.1);L.position.set(-170,-230,360);L.target.position.set(30,0,20);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-230,right:230,top:230,bottom:-230,near:50,far:900});L.shadow.bias=-.0006;L.shadow.normalBias=.5;L.shadow.radius=5;S.add(L,L.target);
 const lantai=new T.Mesh(new T.PlaneGeometry(3000,3000),new T.ShadowMaterial({color:0x0c2b2f,opacity:.26}));lantai.position.z=-1.5;lantai.receiveShadow=true;S.add(lantai);
 // bangun mesh
 const biner=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer,G={},M=[],baki=new T.Group(),mats={};S.add(baki);
 for(const k in BAGIAN){G[k]=new T.Group();(['baki','acuan','strip'].includes(k)?baki:S).add(G[k])}
 for(const m of MODEL.mesh){
  const g=new T.BufferGeometry(),P=new Int16Array(biner(m.p)),F=new Float32Array(P.length);for(let i=0;i<P.length;i++)F[i]=P[i]/50;
  g.setAttribute('position',new T.BufferAttribute(F,3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(biner(m.n)),3,true));const I=biner(m.i);g.setIndex(new T.BufferAttribute(F.length/3>65535?new Uint32Array(I):new Uint16Array(I),1));
  const id=m.part+'|'+m.mat,d=MODEL.mats[m.mat];
  if(!mats[id]){const c=new T.Color().setRGB(...d[0]);mats[id]=new T.MeshStandardMaterial({color:c,roughness:Math.max(d[1],.25),metalness:d[2],envMapIntensity:d[2]?1.1:.5});if(m.mat=='LED')mats[id].userData.led=true}
  const o=new T.Mesh(g,mats[id]);o.castShadow=o.receiveShadow=true;o.userData={part:m.part,v:m.v};G[m.part].add(o);M.push(o);
 }
 // layar LCD
 const kv=document.createElement('canvas');kv.width=768;kv.height=188;const x=kv.getContext('2d'),tx=new T.CanvasTexture(kv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
 const pl=new T.Mesh(new T.PlaneGeometry(64.2,15.7),new T.MeshBasicMaterial({map:tx}));pl.position.set(-18,14,53.16);pl.userData={part:'lcd',v:'b'};G.lcd.add(pl);M.push(pl);mats['lcd|x']=pl.material;
 gambarLCD=()=>{x.fillStyle='#2348d6';x.fillRect(0,0,768,188);x.font='700 66px "Courier New",monospace';x.textAlign='center';x.textBaseline='middle';for(let r=0;r<2;r++)for(let c=0;c<16;c++){const X=24+c*45+22,Y=50+r*88;x.fillStyle='#1d3fc4';x.fillRect(X-20,Y-38,40,76);x.fillStyle='#fff';x.fillText(layar[r][c]||'',X,Y+3)}tx.needsUpdate=true;bangun()};
 // cahaya pada tampilan potongan
 const cahaya=new T.Group();S.add(cahaya);
 for(const s of[-1,1]){const q=new T.Mesh(new T.CylinderGeometry(.22,.22,1,8),new T.MeshBasicMaterial({color:0xffc23a}));const a=new T.Vector3(35+s*9.6,-14.4,22.6),b=new T.Vector3(35,-24,8.9);q.position.copy(a).lerp(b,.5);q.scale.y=a.distanceTo(b);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());cahaya.add(q)}
 {const mt=new T.MeshBasicMaterial({color:0xe4502a}),q=new T.Mesh(new T.CylinderGeometry(.3,.3,8,10),mt),t=new T.Mesh(new T.ConeGeometry(.95,2,16),mt);q.rotation.x=t.rotation.x=Math.PI/2;q.position.set(35,-24.2,12.9);t.position.set(35,-24.2,17.6);cahaya.add(q,t)}
 // ---------- keadaan yang dianimasikan
 const kini={e:0,tutup:0,x:52,az:-75,el:26,d:560,tx:24,ty:-12,tz:8},tuju={...kini};let kotor=true,berjalan=false,lalu=0,W=1,H=1;
 const lebar=()=>W<760?1:0;
 const skala=m=>Math.min(3.5,Math.max(1,(m=='urai'?1:m=='potong'?1.6:lebar()?1.18:1.5)/(W/H)));let skalaKini=1;
 function kamera(m){const k=KAMERA[m];let az=lebar()?{utuh:-34,buka:-40}[m]||k[0]:k[0];while(az-kini.az>180)az-=360;while(az-kini.az<-180)az+=360;const f=skalaKini=skala(m);Object.assign(tuju,{az,el:k[1],d:k[2]*f,tx:k[3][0],ty:k[3][1],tz:k[3][2]})}
 function aturMode(m){
  mode=m;document.querySelectorAll('.mode button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m==m));
  tuju.e=m=='urai'?urai:0;tuju.tutup=m=='buka'?1:0;const c=m=='potong';for(const o of M)o.visible=o.userData.v=='b'||(o.userData.v=='c')==c;cahaya.visible=c;
  if(m=='potong'&&langkah<0){pasang(4)}kamera(m);$('#jarak').hidden=m!='urai'||!!pilih;buatLabel();bangun();
 }
 // ---------- label dengan garis penunjuk
 let tag=[];
 function buatLabel(){
  tag.forEach(t=>{t.b.remove();t.g.remove()});tag=LABEL[mode].map(l=>{const[p,t,a]=typeof l=='string'?[l,BAGIAN[l][0].replace('Tombol kalibrasi, baca, dan hasil','Tombol'),BAGIAN[l][4]]:l,b=document.createElement('button'),g=document.createElementNS('http://www.w3.org/2000/svg','g');b.className='tag';b.textContent=t;b.dataset.p=p;b.onclick=()=>info(pilih==p?null:p);g.innerHTML='<path/><circle r="3.5"/>';box.append(b);$('#garis').append(g);return{p,b,g,a,w:b.offsetWidth}});
 }
 const v=new T.Vector3();
 function letak(){
  const kecil=lebar(),r=box.getBoundingClientRect(),cr=el.getBoundingClientRect(),oy=cr.top-r.top,ref=$('.judul').getBoundingClientRect(),atasKiri=ref.bottom-r.top+30,batasTeks=ref.left-r.left+300,kiri=[],kanan=[],tepi=Math.max(.05*W,16);
  for(const t of tag){const gr=G[t.p];if(t.a)v.set(...t.a);else v.set(35-kini.x,-24,8.4);if(t.p=='strip'&&mode=='potong')v.set(35+14-kini.x,-24,8.2);gr.localToWorld(v);v.project(C);t.x=(v.x+1)/2*W;t.y=(1-v.y)/2*H;const on=pilih==t.p||hover==t.p;t.b.classList.toggle('on',on);t.g.classList.toggle('on',on);t.b.classList.toggle('titik',!!kecil);
   const ada=t.x>4&&t.x<W-4&&t.y>4&&t.y<H-4&&!(mode=='utuh'&&(t.p=='strip'&&kini.x<-35||kecil));t.b.style.visibility=t.g.style.visibility=ada?'':'hidden';
   if(kecil){t.b.style.left=t.x+'px';t.b.style.right='';t.b.style.top=t.y+oy+'px';t.g.style.visibility='hidden'}else if(ada)(t.x<W*.5?kiri:kanan).push(t)}
  if(kecil)return;
  const iB=$('#info').hidden?0:$('#info').offsetHeight+16;
  for(const[k,mn,mx]of[[kiri,atasKiri,H-24-iB],[kanan,Math.max(100,0),H-90]]){
   k.sort((a,b)=>a.y-b.y);const j=Math.min(40,(mx-mn)/Math.max(1,k.length-1));k.forEach((t,i)=>t.Y=Math.max(mn,Math.min(mx,t.y),i?k[i-1].Y+j:0));for(let i=k.length-1,b=mx;i>=0;i--){k[i].Y=Math.min(k[i].Y,b);b=k[i].Y-j}
   for(const t of k){const s=k==kiri,X=s?tepi+t.w+6:W-tepi-t.w-6;t.b.style.top=t.Y+'px';t.b.style.left=s?tepi+'px':'';t.b.style.right=s?'':tepi+'px';t.g.firstChild.setAttribute('d',`M${X} ${t.Y}H${s?(t.y<t.Y-4?Math.max(X+14,Math.min(t.x-14,batasTeks)):X+14):X-14}L${t.x} ${t.y}`);t.g.lastChild.setAttribute('cx',t.x);t.g.lastChild.setAttribute('cy',t.y)}}
 }
 // ---------- gambar bila perlu saja
 function terap(){
  baki.position.x=kini.x;for(const k in BAGIAN){const o=BAGIAN[k][3];G[k].position.set(o[0]*kini.e,o[1]*kini.e,o[2]*kini.e)}
  const naik=kini.tutup;for(const k of['tutup','lcd','tombol']){G[k].position.z+=70*naik;G[k].visible=naik<.97}
  for(const id in mats){const p=id.split('|')[0],m=mats[id],t=['tutup','lcd','tombol'].includes(p)&&naik>.01;if(m.transparent!=t){m.transparent=t;m.needsUpdate=true}m.opacity=t?1-naik:1;
   if(m.emissive){const on=pilih==p||hover==p;m.emissive.set(on?0xe4502a:m.userData.led?0xffffff:0);m.emissiveIntensity=on?(pilih==p?.42:.2):m.userData.led?(langkah>=0&&!selesai?1:.25):0}}
  G.kabel.visible=kini.e<.03;for(const o of G.tutup.children)o.castShadow=kini.e<.4&&naik<.05;const a=kini.az*Math.PI/180,l=kini.el*Math.PI/180;C.position.set(kini.tx+kini.d*Math.cos(l)*Math.cos(a),kini.ty+kini.d*Math.cos(l)*Math.sin(a),kini.tz+kini.d*Math.sin(l));C.lookAt(kini.tx,kini.ty,kini.tz);C.updateMatrixWorld();S.updateMatrixWorld();
 }
 function bingkai(t){
  const dt=Math.max(.004,Math.min(.05,(t-lalu)/1000));lalu=t;let sisa=0;const f=diam.matches?1:1-Math.exp(-dt*6.5);
  for(const k in kini){const s=tuju[k]-kini[k];if(Math.abs(s)>.0015*Math.max(1,Math.abs(tuju[k]))){kini[k]+=s*f;sisa++}else kini[k]=tuju[k]}
  terap();R.render(S,C);letak();if(sisa||kotor){kotor=false;requestAnimationFrame(bingkai)}else berjalan=false;
 }
 bangun=()=>{tuju.x=posX(langkah);kotor=true;if(!berjalan){berjalan=true;lalu=performance.now();requestAnimationFrame(bingkai)}};
 let pertama=true;const ro=new ResizeObserver(()=>{const w=el.clientWidth,h=el.clientHeight;if(w<120||h<120)return;W=w;H=h;R.setSize(W,H,false);C.aspect=W/H;if(lebar())C.clearViewOffset();else C.setViewOffset(W,H,-W*.055,-H*.02,W,H);C.updateProjectionMatrix();if(pertama){pertama=false;kamera(mode);kini.d=tuju.d*1.25}else{const f=skala(mode),q=f/skalaKini;skalaKini=f;tuju.d*=q;kini.d*=q}bangun()});ro.observe(el);
 // ---------- kendali
 const J=new Map();let gerak=0,cubit=0;const ray=new T.Raycaster(),ptr=new T.Vector2();
 const batas=()=>{tuju.el=Math.max(-8,Math.min(88,tuju.el));tuju.d=Math.max(110,Math.min(1700,tuju.d))};
 const kena=e=>{const r=el.getBoundingClientRect();ptr.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(ptr,C);return ray.intersectObjects(M.filter(o=>o.visible&&o.parent.visible),false)[0]};
 el.onpointerdown=e=>{J.set(e.pointerId,[e.clientX,e.clientY]);el.setPointerCapture(e.pointerId);if(J.size==1)gerak=0;el.classList.add('geser')};
 let hv=0;
 el.onpointermove=e=>{
  const p=J.get(e.pointerId);
  if(!p){if(e.pointerType=='mouse'&&!hv)hv=requestAnimationFrame(()=>{hv=0;const h=kena(e),n=h?h.object.userData.part:null;el.classList.toggle('pilih',!!n);if(n!=hover){hover=n;bangun()}});return}
  const dx=e.clientX-p[0],dy=e.clientY-p[1];p[0]=e.clientX;p[1]=e.clientY;gerak+=Math.abs(dx)+Math.abs(dy);
  if(J.size==2){const[a,b]=[...J.values()],s=Math.hypot(a[0]-b[0],a[1]-b[1]);if(cubit)tuju.d*=cubit/s;cubit=s}else{tuju.az-=dx*.38;tuju.el+=dy*.3;kini.az=tuju.az;kini.el=Math.max(-8,Math.min(88,tuju.el))}
  batas();bangun()};
 el.onpointerup=el.onpointercancel=e=>{const klik=J.size==1&&gerak<6&&e.type=='pointerup';J.delete(e.pointerId);cubit=0;if(!J.size)el.classList.remove('geser');
  if(klik){const h=kena(e),p=h&&h.object.userData.part;if(p=='tombol'){const y=h.point.y;if(y>23){henti();pasang(0);tombolJalan()}else if(y>5)mulai();else{henti();pasang(11,true);tombolJalan()}info(null)}else info(p&&p!=pilih?p:null)}};
 el.onpointerleave=()=>{if(hover){hover=null;bangun()}};
 el.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();tuju.d*=Math.exp(e.deltaY*.006);batas();bangun()},{passive:false});
 el.onkeydown=e=>{const k={ArrowLeft:[12,0],ArrowRight:[-12,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];if(k){e.preventDefault();tuju.az+=k[0];tuju.el+=k[1];batas();bangun()}};
 $('#dekat').onclick=()=>{tuju.d/=1.25;batas();bangun()};$('#jauh').onclick=()=>{tuju.d*=1.25;batas();bangun()};$('#ulang').onclick=()=>{kamera(mode);bangun()};
 document.querySelectorAll('.mode button').forEach(b=>b.onclick=()=>{if(pilih)info(null);aturMode(b.dataset.m)});
 $('#geserurai').oninput=e=>{urai=e.target.value/100;tuju.e=urai;bangun()};
 $('#daftar').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=b.dataset.p;if(DALAM.includes(p)&&(mode=='utuh'||mode=='potong'))aturMode(p=='acuan'?'urai':'buka');else if(['tutup','lcd','tombol'].includes(p)&&mode!='utuh')aturMode('utuh');info(p);$('#model').scrollIntoView()};
 aturMode('utuh');gambarLCD();$('#poster').style.opacity=0;setTimeout(()=>$('#poster').remove(),450);
}
layar=['',''];
try{mulai3D()}catch(e){console.error(e);$('.judul p').textContent='Browser ini tidak bisa menampilkan 3D, jadi yang terlihat adalah gambarnya. Coba buka di Chrome, Edge, atau Safari terbaru.';document.querySelectorAll('.mode,.zoom').forEach(n=>n.remove());$('#daftar').onclick=e=>{const b=e.target.closest('button');if(b)info(b.dataset.p)}}
pasang(-1);tombolJalan();
}
