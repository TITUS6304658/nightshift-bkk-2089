'use strict';
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const districts=['เยาวราช','สาทร','อโศก'];
const course=4800, sector=course/3, nitroTime=3.25;
const padded=n=>String(Math.floor(n)).padStart(6,'0');
class Run {
  constructor(emit,random=Math.random){
    this.emit=emit;this.random=random;
    this.x=0;this.target=0;this.tilt=0;
    this.t=0;this.distance=0;this.speed=0;this.zone=0;this.armor=3;this.nitro=.5;
    this.boost=0;this.grace=0;this.shake=0;this.nflash=0;this.score=0;
    this.passed=0;this.streak=0;this.multi=1;this.done=false;
    this.objects=[];this.nextWave=61;this.wave=0;this.prevFree=0;
    this.pickup(0,22);this.pickup(0,33);this.populate();
  }
  pickup(lane,z){this.objects.push({lane,z,type:-1,used:false})}
  populate(){
    while(this.nextWave<275){
      const z=this.nextWave, k=this.wave++, r=this.random;
      let free=Math.floor(r()*3)-1;
      if(k<3)free=[1,0,-1][k];
      if(Math.abs(free-this.prevFree)>1)free=0;
      let blocked=[-1,0,1].filter(a=>a!==free);
      if(k===0)blocked=[0];
      else if(k===1)blocked=[1];
      else if(k>=4 && r()>.38+this.zone*.21)blocked.splice(Math.floor(r()*2),1);
      if(k===2)blocked=[0,1];
      blocked.forEach((lane,i)=>this.objects.push({lane,z:z+i*2,type:Math.floor(r()*4),used:false}));
      if(k%2===0||r()<.26)this.pickup(free,z-4);
      if(k%5===2)this.pickup(free,z+7);
      this.prevFree=free;
      this.nextWave+= (this.zone===0?54:this.zone===1?52:49)+r()*12;
    }
  }
  steer(dir){
    if(this.done)return;
    let lane=clamp(this.target+dir,-1,1);
    if(lane!==this.target){this.target=lane;this.emit('turn')}
  }
  fire(){
    if(this.done)return;
    if(this.nitro<1||this.boost>0){if(this.boost<=0)this.emit('empty');return}
    this.boost=nitroTime;this.nitro=0;this.emit('boost');
  }
  charge(n){
    const old=this.nitro;
    this.nitro=Math.min(1,this.nitro+n);
    if(old<1&&this.nitro>=1&&!this.boost)this.emit('ready');
  }
  tick(dt){
    if(this.done)return;
    this.t+=dt;
    this.boost=Math.max(0,this.boost-dt);
    this.grace=Math.max(0,this.grace-dt);this.shake=Math.max(0,this.shake-dt*1.7);
    this.nflash=Math.max(0,this.nflash-dt*3);
    const delta=this.target-this.x;
    const dx=clamp(delta,-dt*5.3,dt*5.3);
    this.x+=dx;
    this.tilt+=(dx/dt/5.3-this.tilt)*(1-Math.exp(-dt*13));
    const limit=this.boost?91:54+this.zone*6+4*(this.distance%sector)/sector;
    this.speed+=clamp(limit-this.speed,-dt*26,dt*(this.boost?70:23));
    const ds=Math.min(course-this.distance,this.speed*dt);
    this.distance+=ds;
    if(!this.boost)this.charge(dt*.019);
    this.score+=ds*(this.boost?4:2);
    const z=Math.min(2,Math.floor(this.distance/sector));
    if(z>this.zone){
      this.zone=z;
      const recovered=this.armor<3;
      if(recovered)this.armor++;
      this.score+=1500;
      this.emit('zone',recovered);
    }
    const rel=ds*Math.max(.55,1-16/Math.max(1,this.speed));
    this.nextWave-=rel;
    for(const o of this.objects){
      o.z-=rel;
      if(o.used)continue;
      if(this.distance+o.z>course-8){o.used=true;o.hit=true;continue;}
      const apart=Math.abs(o.lane-this.x);
      if(o.type===-1){
        if(o.z<1.8 && o.z> -1.2 && apart<.52){
          o.used=true;this.nflash=1;
          this.score+=this.boost?600:300;
          this.emit('pickup',this.boost?600:300);
          this.charge(.225);
        }
        continue;
      }
      if(o.z<2.3 && o.z> -1.45 && apart<.605 && this.grace<=0&&!this.boost){
        this.shake=1;this.grace=2.05;this.armor--;this.streak=0;this.multi=1;
        this.speed*=.45;
        o.used=true;o.hit=true;
        this.emit('crash');
        if(this.armor===0){this.done=true;this.emit('lost');return}
      } else if(o.z<=-1.45){
        o.used=true;this.passed++;this.streak++;
        this.multi=Math.min(5,1+Math.floor(this.streak/4));
        const reward=(this.boost?200:100)*this.multi;
        this.score+=reward;this.emit('pass',reward);
        if(!this.boost)this.charge(.026);
      }
    }
    this.objects=this.objects.filter(o=>o.z> -8 && (!o.used||o.type!==-1));
    this.populate();
    if(this.distance>=course){
      this.score+=this.armor*1000+Math.max(0,Math.floor((100-this.t)*100));
      this.done=true;this.emit('finish')
    }
  }
}
