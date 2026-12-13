'use strict';
function painted(w,h,draw){
  const tile=document.createElement('canvas');tile.width=w;tile.height=h;
  draw(tile.getContext('2d'),w,h);
  return tile;
}
function glowAsset(rgb){
  return painted(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    [[0,.98],[.12,.66],[.35,.25],[.73,.056],[1,0]].forEach(([p,a])=>g.addColorStop(p,'rgba('+rgb+','+a+')'));
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
}
function quad(c,color,x0,y0,x1,y1,x2,y2,x3,y3){
  c.fillStyle=color;c.beginPath();c.moveTo(x0,y0);c.lineTo(x1,y1);c.lineTo(x2,y2);c.lineTo(x3,y3);c.closePath();c.fill();
}
function oval(c,color,x,y,w,h){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
}
function imageLoad(src){
  const img=new Image();
  img.src='art/'+src+'.webp';return img;
}
function smear(c,obj,x,y,w,h=w){c.drawImage(obj,x-w*.5,y-h*.5,w,h)}
function lantern(c,x,y,u,side,glow){
  const sign=side===1?'#ff4fc7':'#51dbff';
  c.save();c.translate(x,y);c.scale(-side*u,u);
  quad(c,'#14172d',-.024,0,.032,0,.032,-1.42,-.021,-1.4);
  quad(c,'#303b58',-.021,-1.4,.032,-1.42,.65,-1.61,.62,-1.57);
  c.fillStyle=sign;c.fillRect(.015,-1.36,.008,1.26);
  c.save();c.translate(.46,-1.526);c.rotate(-.31);
  c.fillStyle='#10162c';c.fillRect(-.25,-.044,.53,.08);
  c.fillStyle=sign;c.fillRect(-.25,0,.53,.035);
  c.fillStyle='white';c.fillRect(-.23,.003,.49,.016);
  c.globalCompositeOperation='lighter';smear(c,glow,0,0,1.85,.8);
  c.restore();c.restore()
}
function asphalt(){
  return painted(1100,630,(c,w,h)=>{
    let data=c.createImageData(w,h),d=data.data;
    const line=(p,k,width)=>Math.exp(-Math.abs(p-k)/width);
    for(let y=0,i=0;y<h;y++){
      const v=y/h;
      let jitter=(Math.random()-.5)*.018*v, gain=.8+Math.random()*.4;
      for(let x=0;x<w;x++){
        const r=Math.random(),u=x/w+jitter+r*.009;
        const grime=(.28+.85*r)*gain*(.9-.24*Math.cos(u*6*Math.PI))*(.9+.3*Math.sin(y*.55));
        const cyan=grime*(line(u,.16,.06)+line(u,.097,.028)+line(u,.73,.025)*.3);
        const pink=grime*(line(u,.88,.08)+line(u,.8,.03)+line(u,.54,.047)*.3);
        let base=8+r*(7+v*13)+6*(1-v)+3*Math.sin(u*15);
        const center=line(u,.47,.22)*Math.pow(1-v,5)*100;
        d[i++]=base+pink*113+center*.48;
        d[i++]=base+cyan*90+center*.68;
        d[i++]=base*1.83+pink*76+cyan*120+center;
        d[i++]=255;
      }
    }
    c.putImageData(data,0,0);
  });
}
function createCoin(){
  return painted(200,220,c=>{
    c.fillStyle='#08122b';c.strokeStyle='#dcff27';c.lineWidth=8;
    c.beginPath();c.moveTo(100,25);c.lineTo(173,67);c.lineTo(173,150);c.lineTo(100,192);c.lineTo(27,150);c.lineTo(27,67);c.closePath();
    c.shadowColor='#d8ff20';c.shadowBlur=24;c.fill();c.stroke();
    c.fillStyle='#efff52';c.beginPath();c.moveTo(116,49);c.lineTo(58,119);c.lineTo(95,119);c.lineTo(82,166);c.lineTo(143,94);c.lineTo(106,94);c.closePath();c.fill()
  })
}
function signPanel(zone,finish){
  return painted(1050,150,(c,w,h)=>{
    const hue=finish?'#e2ff2b':['#56edff','#ff57bd','#cf98ff'][zone];
    c.fillStyle='#040c20';c.fillRect(0,0,w,h);
    c.fillStyle=finish?'#242a1a':'#0b2137';c.fillRect(8,8,w-16,h-16);
    c.strokeStyle=hue;c.lineWidth=4;c.strokeRect(15,15,w-30,h-30);
    c.fillStyle='white';c.textAlign='center';
    c.font='bold 64px Thai,sans-serif';
    c.fillText(finish?'FINISH':districts[zone],w*.5,85);
    c.font='22px Mono,monospace';
    c.fillStyle=hue;c.fillText(finish?'B A N G K O K   2 0 8 9':['Y A O W A R A T','S A T H O N','A S O K'][zone],w*.5,122);
    for(let dir of [-1,1]){
      let p=dir===1?68:w-68;
      for(let i=0;i<4;i++){
        let x=p+dir*i*55;
        if(finish){
          for(let y=0;y<3;y++){c.fillStyle=(y+i)%2?'#fff':'#07081b';c.fillRect(x-25,27+y*32,52,32)}
        }else{
          c.strokeStyle=hue;c.lineWidth=16;c.beginPath();c.moveTo(x,37);c.lineTo(x+dir*32,75);c.lineTo(x,113);c.stroke()
        }
      }
    }
  })
}
// Foreground towers move faster than the skyline beyond the viaduct.
function tower(seed){
  return painted(256,600,(c,w,h)=>{
    let r=seed+42;const rand=()=>((r=r*1664525+1013904223>>>0)/4294967296);
    const cols=['#0feaff','#fb328f','#ad92ff','#557bff'];
    const accent=cols[seed%4],start=35+Math.floor(rand()*32);
    const grad=c.createLinearGradient(0,0,w,0);
    grad.addColorStop(0,'#141d36');grad.addColorStop(.3,'#182038');grad.addColorStop(.31,'#0b1128');grad.addColorStop(1,'#22213d');
    c.fillStyle='#091832';c.fillRect(33,start-17,180,40);
    for(let i=0;i<5;i++){
      let x=48+rand()*124,y=rand()*28;
      c.fillStyle='#0c1a2c';c.fillRect(x,y+1,3,start);
      c.fillStyle='#ff637f';c.fillRect(x,y,4,4)
    }
    c.fillStyle=grad;c.fillRect(1,start,254,h);
    for(let y=start+12;y<h;y+=12){
      c.fillStyle='#090f2177';c.fillRect(0,y-3,w,2);
      let tint=rand()>.6?accent:'#7cafff',g=rand();
      for(let x=5;x<w-7;x+=10){
        if(rand()<.5)continue;
        c.fillStyle=tint;c.globalAlpha=g*rand()*.91;
        c.fillRect(x,y,7,3+rand()*4);
      }
      c.globalAlpha=1;
    }
    c.shadowBlur=12;c.shadowColor=accent;c.fillStyle=accent;
    c.fillRect(0,start+4,w,3);
    if(seed%3===0){for(let j=0;j<6;j++)c.fillRect(0,start+36+j*18,79,3)}
    else c.fillRect(seed%2?3:249,start,3,340);
    if(seed%4===2)c.fillRect(3,start+126,252,6);
  })
}
function billboard(n){
  return painted(432,246,(c,w,h)=>{
    const col=['#ff368d','#5cf7ff','#e5ff26','#c8a4ff'][n];
    c.fillStyle='#050a21';c.fillRect(0,0,w,h);
    c.fillStyle=col;c.fillRect(6,5,w-12,h-10);
    c.fillStyle='#0a0927';c.fillRect(13,13,w-26,h-26);
    c.save();c.translate(210,148);c.transform(1,0,-.19,1,0,0);c.fillStyle=col;c.textAlign='center';
    c.font='bold 94px Thai, sans-serif';c.shadowBlur=15;c.shadowColor=col;
    c.fillText(['กรุงเทพฯ','แสงสี','ซิ่ง','นีออน'][n],0,0,337);
    c.shadowBlur=0;c.fillStyle='white';c.font='bold 20px Mono,monospace';
    c.fillText(['B A N G K O K','C I T Y   L I G H T S','S P E E D   C L U B','R A D I O   8 9'][n],0,50);
    c.restore();c.fillStyle='#0004';for(let i=0;i<h;i+=5)c.fillRect(0,i,w,2)
  })
}
// Each district gets its own colour grade of the skyline (Yaowarat: original, Sathon: amber, Asok: ice blue).
function gradeSky(img,deg,sat,bright){
  const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;
  const c=cv.getContext('2d');c.drawImage(img,0,0);
  const data=c.getImageData(0,0,cv.width,cv.height),d=data.data;
  const a=deg*Math.PI/180,co=Math.cos(a),si=Math.sin(a);
  const m=[.213+co*.787-si*.213,.715-co*.715-si*.715,.072-co*.072+si*.928,
           .213-co*.213+si*.143,.715+co*.285+si*.140,.072-co*.072-si*.283,
           .213-co*.213-si*.787,.715-co*.715+si*.715,.072+co*.928+si*.072];
  for(let i=0;i<d.length;i+=4){
    const r=d[i],g=d[i+1],b=d[i+2];
    let R=m[0]*r+m[1]*g+m[2]*b,G=m[3]*r+m[4]*g+m[5]*b,B=m[6]*r+m[7]*g+m[8]*b;
    const L=.299*R+.587*G+.114*B;
    d[i]=(L+(R-L)*sat)*bright;d[i+1]=(L+(G-L)*sat)*bright;d[i+2]=(L+(B-L)*sat)*bright;
  }
  c.putImageData(data,0,0);return cv;
}
const shell=document.getElementById('road'),canvasCtx=shell.getContext('2d',{alpha:false});
class Expressway{
  constructor(){
    this.sky=imageLoad('sky');this.skies=[this.sky,this.sky,this.sky];this.skyFrom=0;this.skyZone=0;this.skyMix=1;
    this.sky.addEventListener('load',()=>{try{this.skies=[this.sky,gradeSky(this.sky,48,1.15,1.05),gradeSky(this.sky,-62,1.1,.98)]}catch(e){}});this.car=imageLoad('rx');this.traffic=[0,1,2,3].map(a=>imageLoad('traffic'+a));
    this.blur=['0,193,255','255,0,148','255,12,38','218,255,30','124,81,255','174,236,255','1,0,18'].map(glowAsset);
    this.towers=Array.from({length:10},(_,k)=>tower(k));this.coins=createCoin();this.panels=[];this.adverts=[];this.ground=asphalt();
    this.rain=[];this.bits=[];this.c=canvasCtx;
    for(let i=0;i<180;i++)this.rain.push({p:Math.random(),x:Math.random(),y:Math.random(),speed:.3+Math.random()*.9});
    this.updateSigns();document.fonts.ready.then(()=>this.updateSigns());
    this.resize()
  }
  updateSigns(){
    this.panels=[0,1,2,3].map(n=>signPanel(n,n===3));
    this.adverts=[0,1,2,3].map(billboard);
  }
  resize(){
    const w=innerWidth,h=innerHeight;
    const ratio=Math.min(2,devicePixelRatio||1,Math.sqrt(2400000/(w*h)));
    shell.width=Math.round(w*ratio);shell.height=Math.round(h*ratio);
    this.w=shell.width;this.h=shell.height;
  }
  burst(n,good){
    for(let i=0;i<n;i++)this.bits.push({x:(Math.random()-.5)*.5,y:-.2,dx:(Math.random()-.5)*3,dy:Math.random()*2.2-1.3,life:.16+Math.random()*.47,good})
  }
  // The camera follows the player partway between lanes. All road features
  // and vehicles project from the same distance coordinate in metres.
  slice(z){
    const p=this.eye/(this.eye+z), a=1-p;
    return {x:this.w*.5+this.bend*a*a-this.cam*p, y:this.hz+this.dy*p, u:this.unit*p,p}
  }
  paint(run,dt){
    const c=this.c, W=this.w,H=this.h;
    const s=run.distance,t=run.t,z=run.zone,hot=run.boost>0, b=hot?Math.min(1,(nitroTime-run.boost)*3,run.boost*3):0;
    this.eye=8.2-.9*b;
    const skinny=W/H<.95;
    this.hz=H*(skinny?.482:.462);
    this.dy=H*(skinny?.264:.394);
    this.unit=Math.min(H*1.72,W*1.15)/3*(1-.09*b);
    this.cam=run.x*this.unit*(skinny?.56:.57);
    this.bend=Math.min(W,H*1.75)*(.12*Math.sin(s/138)+.056*Math.sin(s/69+.7));
    const left=this.blur[z===2?4:0],right=this.blur[z===1?3:1];
    const leftCol=z===2?'#af85ff':'#48edff',rightCol=z===1?'#ffe15e':'#ff42ab';
    c.save();
    if(run.shake>0)c.translate((Math.random()-.5)*12*run.shake,(Math.random()-.5)*12*run.shake);
    c.fillStyle='#0e1032';c.fillRect(-12,-12,W+24,H+24);
    const base=this.hz;
    const sw=Math.max(W*1.105,H*(skinny?1.46:1.74)),sh=H*(skinny?.739:.81);
    let skyX=(W-sw)*.5+this.bend*.16-this.cam*.08+(skinny?sw*(z===0?-.10:z===1?.125:-.16):0);
    skyX=clamp(skyX,W-sw+8,-8);
    if(run.distance<1&&z===0){this.skyZone=0;this.skyMix=1}
    if(z!==this.skyZone){this.skyFrom=this.skyZone;this.skyZone=z;this.skyMix=0}
    this.skyMix=Math.min(1,this.skyMix+(dt||.016)/1.6);
    if(this.sky.naturalWidth){
      if(this.skyMix<1)c.drawImage(this.skies[this.skyFrom],skyX,-H*.014,sw,sh);
      c.globalAlpha=this.skyMix;c.drawImage(this.skies[z],skyX,-H*.014,sw,sh);c.globalAlpha=1;
    }
    const haze=c.createLinearGradient(0,.32*H,0,.81*H);
    haze.addColorStop(0,'#11183200');haze.addColorStop(.35,['#38178349','#b80d3859','#1a24a25a'][z]);haze.addColorStop(1,'#09162c');
    c.fillStyle=haze;c.fillRect(-12,0,W+24,H);
    for(let side of [-1,1]){
      for(let n=Math.floor((s+315)/18);n>=Math.ceil((s+6)/18);n--){
        const depth=n*18-s,offset=side===1?5:0,idx=(n+offset)%10;
        const p=13/(depth+12), w=p*Math.min(H*1.07,W*.88),h=w*(1.55+.145*idx);
        const px=W*.5+this.bend*(1-p)**2+side*(2.64+idx%3*.48)*this.unit*p-this.cam*p;
        if(px+w<0||px-w>W)continue;
        c.globalAlpha=clamp((315-depth)/110,0,1)*(.38+Math.min(1,p*5)*.55);
        const y=base+H*.022-p*H*(.19+.33*Math.sin(idx*8));
        c.drawImage(this.towers[idx],px-.5*w,y,w,h);
      }
    }
    c.globalAlpha=1;
    if(z!==0){c.fillStyle=z===1?'#ff194720':'#243bff35';c.fillRect(0,0,W,H)}
    // A few crossing lights in the distance.
    for(let i=0;i<6;i++){
      const x=W*((i*.283+t*.019*(i+1))%1),y=H*(.115+(i*73%17)*.014);
      c.fillStyle='#bde7ff';c.fillRect(x,y,.012*H,1.25);smear(c,this.blur[i%2],x,y,.075*H,.009*H)
    }

    const groundHeight=H-base+14;
    // Scanline bands give the wet road texture the same turning perspective.
    let last=null;
    for(let i=0;i<=60;i++){
      let v=i/60, p=Math.max(.001,groundHeight*v/this.dy);
      const y=base+v*groundHeight, x=W/2+this.bend*(1-p)**2-this.cam*p, u=this.unit*p;
      if(i>0){
        const l=last;
        const half=(u+l.u)*.941;
        c.drawImage(this.ground,0,(i-1)*10.5,1100,10.5,(l.x+x)*.5-half,l.y-1,half*2,Math.ceil(y-l.y)+1)
      }
      last={x,y,u}
    }
    // Asphalt seams, concrete verges and continuous light strips.
    const maxP=(groundHeight+4)/this.dy;
    const strips=[[-1.575,-1.495,'#232444'],[1.495,1.575,'#32213f'],[-1.48,-1.457,'#aff4ffdc'],[1.457,1.48,'#ffbbd6e0'],[-1.269,-1.245,'#0003234d'],[1.245,1.269,'#0003234d'],[-.516,-.483,'#090b1a7a'],[.483,.516,'#090b1a7a']];
    let A=this.slice(500);
    for(let i=1;i<=29;i++){
      let B=this.slice(this.eye*(1/(maxP*i/29)-1));
      const roadStrip=(aa,bb,col)=>quad(c,col,A.x+A.u*aa,A.y-.5,A.x+A.u*bb,A.y-.5,B.x+B.u*bb,B.y+.6,B.x+B.u*aa,B.y+.6);
      for(let j=0;j<strips.length;j++){const a=strips[j];roadStrip(a[0],a[1],a[2])}
      for(let r of [-1,1]){
        const x=A.x+A.u*1.575*r,X=B.x+B.u*1.575*r;
        const wall=(h1,h2,col)=>quad(c,col,x,A.y-h2*A.u-.65,x,A.y-h1*A.u-.65,X,B.y-h1*B.u+1,X,B.y-h2*B.u+1);
        wall(0,.215,'#0a1024');wall(.17,.202,r<0?'#26629b':'#782653');
        wall(.075,.091,r<0?'#2477ab':'#b12d77');wall(.20,.218,r<0?leftCol:rightCol);
        roadStrip(r*1.58,r*1.54,r<0?'#09bcffc4':'#fe3393df');
      }
      A=B;
    }
    // Lane markings and light reflections move at the player's actual speed.
    for(let n=Math.floor((s+245)/10);n>=Math.floor((s-9)/10);n--){
      const d=n*10-s;
      if(d+4<-5.6)continue;
      const a=this.slice(d+4),bb=this.slice(Math.max(-5.6,d));
      for(let side of [-1,1]){
        const xa=a.x+side*.5*a.u,xb=bb.x+side*.5*bb.u;
        quad(c,'#e5ebffda',xa-.014*a.u,a.y,xa+.014*a.u,a.y,xb+.014*bb.u,bb.y,xb-.014*bb.u,bb.y);
        const xr=a.x+side*1.568*a.u,cl=side<0?left:right;
        c.fillStyle=side<0?'#acfdff':'#ffc6ef';
        c.fillRect(xr-.019*a.u,a.y-a.u*.187,a.u*.04,a.u*.10);
        if(d<135){
          c.globalCompositeOperation='lighter';
          smear(c,cl,xr,a.y-.173*a.u,a.u*.58,a.u*.24);
          smear(c,cl,a.x+side*1.39*a.u,a.y+.068*a.u,a.u*.32,a.u*.32);
          c.globalCompositeOperation='source-over';
        }
      }
    }
    // Broken specular fragments on the rain-polished tarmac.
    for(let i=0;i<340;i++){
      const v=this.rain[i%180],p=this.eye/(this.eye+((v.p*32+(i>179?16:0)-s%32+32)%32)-4.5);
      const y=base+p*this.dy,u=this.unit*p;
      const x=W/2+this.bend*(1-p)**2-this.cam*p+(v.x-.5)*3.04*u*(i>179?-1:1);
      c.fillStyle=i%5?'#b6d7ff21':'#04081e5e';c.fillRect(x,y,u*(.006+v.y*.051),Math.max(.7,p*1.65))
    }
    c.save();c.globalCompositeOperation='lighter';
    smear(c,this.blur[0],W*.5+this.bend,base,H*.66,H*.23);
    c.restore();
    const items=[];
    for(let n=Math.floor((s-4)/29);n<=(s+240)/29;n++){
      let z=n*29-s;
      if(z> -4.5)items.push({z,kind:'lamp',n});
    }
    for(let j=0;j<4;j++){
      const d=(j===0?110:j*sector)-s;
      if(d>-4&&d<300)items.push({z:d,kind:'gate',n:j})
    }
    // Two stretches of elevated transit line in Sathorn and the Asok ring.
    for(let start of [540,1240,1830,2320,2840,3390,3960,4510]){
      if(start-s>220||start-s< -280)continue;
      let count=start<1600?2:start<3200?10:7;
      let step=start<1600?12:start<3200?22:32;
      for(let i=0;i<count;i++){
        const d=start+i*step-s;
        if(d>-4&&d<220)items.push({z:d,kind:'arch',n:start<1600?0:start<3200?1:2})
      }
    }
    for(let o of run.objects)if(o.z> -4.8&&o.z<230&&!o.hit)items.push(o);
    items.push({z:0,kind:'me'});
    items.sort((x,y)=>y.z-x.z);
    for(const o of items){
      const a=this.slice(o.z);
      if(o.kind==='lamp'){
        if(o.z< -2.5)continue;
        for(let r of [-1,1]){
          let x=a.x+1.715*r*a.u;
          if(x< -a.u||x>W+a.u)continue;
          if((o.n+(r===1?2:0))%4===0&&a.p<1.48){
            let u=a.u*.95;
            c.fillStyle='#181938';c.fillRect(x-.023*u,a.y-1.29*u,.046*u,u);
            c.drawImage(this.adverts[Math.abs(Math.floor(o.n/2))%4],x-(r<0?1.29:.05)*u,a.y-1.33*u,u*1.3,u*.74);
          }else lantern(c,x,a.y,a.u,r,r<0?left:right);
        }
      }else if(o.kind==='arch'){
        this.arch(a,o.n)
      }else if(o.kind==='gate'){
        this.gate(a,o.n)
      }else if(o.kind==='me'){
        this.player(run,a,b,dt)
      }else if(o.type===-1){
        if(o.z> -1.2)this.token(a,o,t)
      }else if(!o.hit){
        this.rival(a,o,run)
      }
    }
    if(run.shake>.1){
      c.fillStyle='rgba(255,15,52,'+run.shake*.29+')';c.fillRect(0,0,W,H);
    }
    this.weather(run,b);
    c.restore()
  }
  arch(a,n){
    const c=this.c,u=a.u,x=a.x;
    const height=Math.max(1.42,this.dy/this.unit+.79),y=a.y-height*u;
    const color=['#49ceff','#ff5496','#b4a0ff'][n],glow=this.blur[[0,1,4][n]];
    c.save();
    for(let side of [-1,1]){
      let edge=x+1.65*u*side;
      c.fillStyle='#101126';c.fillRect(edge-u*.081,y,u*.162,u*height);
      c.fillStyle='#382747';c.fillRect(edge-u*.056,y,u*.101,u*height);
      c.fillStyle=color;c.fillRect(edge-u*.014,y,u*.028,u*(height-.19));
      quad(c,'#0b1328',edge,y,edge-.61*u*side,y,edge,y+.56*u,edge,y);
      quad(c,color,edge,y+.45*u,edge-.475*u*side,y,edge-.50*u*side,y,edge,y+.475*u);
      if(a.p>.094){
        c.globalCompositeOperation='lighter';smear(c,glow,edge,a.y-.41*u,.44*u,.99*u);c.globalCompositeOperation='source-over'
      }
    }
    c.fillStyle='#090b1c';c.fillRect(x-1.78*u,y-u*.22,3.56*u,.23*u);
    c.fillStyle='#2a2547';c.fillRect(x-1.78*u,y-u*.18,3.56*u,.034*u);
    c.fillStyle=color;c.fillRect(x-1.61*u,y-u*.03,3.22*u,.03*u);
    for(let k=-1;k<=1;k++){
      c.fillStyle='#eaffff';c.fillRect(x+k*u-u*.25,y-u*.07,.5*u,.028*u);
      c.globalCompositeOperation='lighter';smear(c,glow,x+k*u,y-u*.05,u*1.36,u*.36);c.globalCompositeOperation='source-over'
    }
    c.restore()
  }
  gate(a,n){
    const c=this.c,u=a.u;
    const h=Math.max(1.18,this.dy/this.unit+.52);
    let y=a.y-h*u;
    for(let side of [-1,1]){
      const x=a.x+1.61*side*u;
      c.fillStyle='#13192c';c.fillRect(x-.05*u,y,.093*u,h*u);
      c.fillStyle='#88d1ff';c.fillRect(x-.016*u,y,.012*u,h*u);
    }
    c.drawImage(this.panels[n],a.x-u*1.677,y-.46*u,u*3.354,.484*u);
    for(let k=-1;k<=1;k++){
      c.fillStyle='#ddff63';c.fillRect(a.x+k*u-.12*u,y+.03*u,.24*u,.029*u);
      smear(c,this.blur[3],a.x+k*u,y+.037*u,u*.7,u*.2)
    }
  }
  token(a,o,t){
    const c=this.c,x=a.x+o.lane*a.u;
    let w=a.u*(.425+.022*Math.sin(t*4+o.lane)),y=a.y-w*(.71+.09*Math.sin(t*5+a.p));
    c.globalCompositeOperation='lighter';smear(c,this.blur[3],x,a.y,w*1.75,w*.33);smear(c,this.blur[3],x,y,w*1.4,w*1.4);c.globalCompositeOperation='source-over';
    c.drawImage(this.coins,x-w*.5,y-w*.55,w,w*1.1)
  }
  rival(a,o,run){
    const c=this.c,x=a.x+o.lane*a.u;
    let img=this.traffic[o.type];if(!img.naturalWidth)return;
    let w=a.u*(o.type===2?.703:.676),h=w*img.height/img.width;
    if(x< -w||x>this.w+w)return;
    c.save();
    if(Math.abs(run.x-o.lane)<.68&&(run.boost||run.grace>0||o.z<=0)&&o.z<10){
      c.globalAlpha=clamp((o.z+.4)/10,0,1)
    }
    let y=a.y;
    smear(c,this.blur[6],x,y,w*1.6,h*.5);
    oval(c,'#010210b8',x,y-.023*h,w*.51,h*.079);
    c.drawImage(img,x-w*.5,y-h,w,h);
    c.globalCompositeOperation='lighter';
    for(let r of [-1,1]){
      let xp=x+r*w*.342;
      smear(c,this.blur[2],xp,y-h*(o.type===2?.45:.54),w*.46,h*.35);
      smear(c,this.blur[2],xp,y+h*.1,w*.24,h*.62);
      if(a.p>.17)smear(c,this.blur[2],xp,y+h*.11,w*.46,h*.13);
    }
    c.restore()
  }
  player(run,a,b,dt){
    if(!this.car.naturalWidth)return;
    const c=this.c,s=run.distance,w=a.u*.73,h=w*this.car.height/this.car.width,y=a.y,x=a.x+run.x*a.u;
    const steer=run.tilt;
    c.save();c.translate(x,y);
    c.globalAlpha=.76;smear(c,this.blur[6],0,0,w*2.5,h*.86);
    oval(c,'#000018',0,0,w*.54,h*.087);
    c.globalCompositeOperation='lighter';
    smear(c,this.blur[4],0,-.035*h,w*1.83,h*.59);
    smear(c,this.blur[1],0,.14*h,w*1.46,h*.55);
    for(let side of [-1,1]){
      const x=side*w*.366;
      smear(c,this.blur[2],x,h*.23,.25*w,h*.94);
      smear(c,this.blur[2],x,h*.05,.63*w,h*.2);
      c.globalAlpha=.25;
      smear(c,this.blur[5],side*.5*w,h*.16,.29*w,.53*h);
      c.globalAlpha=.82;
    }
    c.globalCompositeOperation='source-over';
    c.save();
    c.transform(1,steer*.042,-steer*.22,1,0,(Math.sin(s*.9)+Math.sin(s*2))*.003*h);
    if(run.grace>0)c.globalAlpha=.56+Math.sin(run.t*22)*.2;
    else c.globalAlpha=1;
    c.drawImage(this.car,-w*.5,-h,w,h);
    c.globalCompositeOperation='lighter';
    smear(c,this.blur[2],0,-h*.44,w*1.13,h*.107);
    smear(c,this.blur[2],-.348*w,-h*.455,w*.34,h*.172);
    smear(c,this.blur[2],.348*w,-h*.455,w*.34,h*.172);
    if(run.nflash>0){c.globalAlpha=.48*run.nflash;smear(c,this.blur[3],0,-h*.45,w*2,h*2)}
    c.restore();
    c.globalCompositeOperation='lighter';
    if(b>0)for(let side of [-1,1]){
      let x=side*w*.041;
      let tail=h*b*(.6+Math.random()*.26);
      let flame=c.createLinearGradient(0,-.1*h,0,tail);
      flame.addColorStop(0,'#fff');flame.addColorStop(.16,'#6affff');
      flame.addColorStop(.45,'#2693ff');flame.addColorStop(1,'#b133ff00');
      quad(c,flame,x-w*.03,-h*.095,x+w*.027,-h*.095,x*2.5+w*.05,tail,x*2.5-w*.05,tail);
      smear(c,this.blur[0],x,-h*.06,w*.49,h*.41);
      smear(c,this.blur[5],x,-h*.07,w*.18,h*.28);
    }
    let spray=run.speed/90;
    for(let i=0;i<62;i++){
      let r=this.rain[i],side=i%2?1:-1,p=(r.p+s*.056)%1,xx=side*w*(.42+p*r.x*.45),yy=h*p*(.6-r.y);
      c.globalAlpha=spray*(1-p)*.81;
      c.fillStyle=i%3?'#c1c7fa':'#ff4771';
      c.fillRect(xx,yy,side*w*p*.021,w*.003)
    }
    for(let q of this.bits){
      const color=q.good?'#edff5b':'#ff7733';
      c.globalAlpha=clamp(q.life*3,0,1);c.fillStyle=color;c.fillRect(q.x*w,q.y*h,w*.013,h*.034);
      q.x+=q.dx*dt;q.y+=q.dy*dt;q.dy+=dt*3;q.life-=dt;
    }
    this.bits=this.bits.filter(q=>q.life>0);
    c.restore()
  }
  weather(run,b){
    const c=this.c,W=this.w,H=this.h;
    c.save();c.globalCompositeOperation='lighter';
    c.lineWidth=W*.00086;
    c.strokeStyle='rgba(175,214,255,'+(.13+.21*b)+')';
    c.beginPath();
    for(let i=0;i<115;i++){
      const r=this.rain[i],p=(r.p+run.distance*r.speed*.017)%1;
      const x=(r.x-.5)*W,y=(r.y-.5)*H;
      const k=.45+p*.91, l=.007+p*.022+b*.128;
      if(Math.abs(x)<W*.264&&Math.abs(y)<H*.34)continue;
      c.moveTo(W*.5+x*k,H*.46+y*k);
      c.lineTo(W*.5+x*(k+l),H*.46+y*(k+l)+H*.009);
    }
    c.stroke();
    if(b>0){
      c.globalAlpha=b*.65;smear(c,this.blur[0],0,H*.55,W*.55,H*1.7);smear(c,this.blur[4],W,H*.55,W*.65,H*1.7)
    }
    c.restore()
  }
}
