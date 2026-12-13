'use strict';
// Synthesis and sequencing stay local. Audio starts on the first interaction.
class NightRadio{
  constructor(){
    this.tracks=['Midnight Drive','Plasma City','Afterglow'];
    this.index=0;this.ctx=null;this.on=true;this.music=true;this.beat=0;this.gain=0;this.paused=false;
  }
  unlock(){
    if(!window.AudioContext&&!window.webkitAudioContext)return;
    if(!this.ctx){
      const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)();
      const gain=()=>c.createGain();
      const compressor=c.createDynamicsCompressor();compressor.connect(c.destination);
      this.bus=gain();this.bus.gain.value=this.on?.58:0;this.bus.connect(compressor);
      this.song=gain();this.song.gain.value=this.music?.52:0;this.song.connect(this.bus);
      this.noise=c.createBuffer(1,c.sampleRate,c.sampleRate);
      const d=this.noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      this.engine=gain();this.engine.gain.value=0;this.engine.connect(this.bus);
      this.motor=c.createOscillator();this.motor.type='sawtooth';this.filter=c.createBiquadFilter();this.filter.type='lowpass';this.filter.Q.value=2;
      this.motor.connect(this.filter);this.filter.connect(this.engine);this.motor.start();
      this.next=c.currentTime+.05;
      setInterval(()=>this.schedule(),45);
    }
    if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});
  }
  control(){
    const c=this.ctx;if(!c)return;
    this.bus.gain.setTargetAtTime(this.on&&!this.paused?.58:0,c.currentTime,.025);
    this.song.gain.setTargetAtTime(this.music?.55:0,c.currentTime,.03);
  }
  rev(speed,boost){
    const c=this.ctx;if(!c)return;
    let gear=Math.floor(speed/17);
    this.engine.gain.setTargetAtTime(speed>0?.076:0,c.currentTime,.07);
    this.motor.frequency.setTargetAtTime(32+speed*1.5-gear*14+(boost?12:0),c.currentTime,.055);
    this.filter.frequency.setTargetAtTime(100+speed*4.4+(boost?280:0),c.currentTime,.04);
  }
  tone(f,to,d,v,type='sine',at,output){
    const c=this.ctx;if(!c||!this.on)return;
    const t=at??c.currentTime, a=c.createGain(), o=c.createOscillator();
    o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);
    a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(v,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+d);
    o.connect(a);a.connect(output||this.bus);o.start(t);o.stop(t+d+.01)
  }
  noiseHit(f,end,d,v,at,song=false){
    const c=this.ctx;if(!c||!this.on)return;
    let t=at??c.currentTime,b=c.createBufferSource(),filter=c.createBiquadFilter(),a=c.createGain();
    b.buffer=this.noise;b.loop=true;filter.type='bandpass';
    filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(end,t+d);
    a.gain.setValueAtTime(v,t);a.gain.exponentialRampToValueAtTime(.0001,t+d);
    b.connect(filter);filter.connect(a);a.connect(song?this.song:this.bus);b.start(t);b.stop(t+d+.02)
  }
  schedule(){
    const c=this.ctx;
    if(!this.on||!this.music||this.paused||c.state!=='running')return;
    if(this.next<c.currentTime-.08)this.next=c.currentTime+.02;
    const i=this.index, step=60/[117,140,100][i]/4;
    const freq=n=>440*2**((n-69)/12);
    while(this.next<c.currentTime+.1){
      let b=this.beat%64,s=b%16,m=Math.floor(b/16),t=this.next;
      const root=[[42,38,45,40],[40,40,36,38],[45,41,36,43]][i][m];
      const note=(n,d,g,type='triangle',delay=0)=>this.tone(freq(n),freq(n),d,g,type,t+delay,this.song);
      if(!(b%4)){this.tone(138,46,.27,.53,'sine',t,this.song);this.noiseHit(900,200,.04,.14,t,true)}
      if(b%8===4){this.noiseHit(2200,750,.26,.24,t,true);this.tone(195,130,.13,.18,'triangle',t,this.song)}
      if(b%2===0||i===1)this.noiseHit(8400,5900,.092,b%4===2?.13:.045,t,true);
      if([0,3,6,8,10,14].includes(s))note(root-12+(s===14?12:0),step*2.8,.39);
      if(s===0||s===8){
        const third=(m===0||i===1&&m===1)?3:4;
        [0,7,12+third].forEach(n=>note(root+n,step*12,.095));
      }
      const seq=[[0,7,12,19,15,12,7,10],[12,7,0,12,0,7,19,7],[0,12,7,19,14,12,7,12]][i];
      if((b%2===0&&i!==1)||(b%2===1&&i===1)){
        let offset=seq[Math.floor(s/2)];
        if(offset===15&&m>0)offset=16;
        note(root+12+offset,step*3.2,.09);
        note(root+12+offset,step*4,.037,'sine',step*3);
      }
      this.beat++;this.next+=step;
    }
  }
  fx(name){
    const c=this.ctx;if(!c)return;
    const t=c.currentTime;
    const arp=(notes,d=.08,v=.2)=>notes.forEach((n,i)=>this.tone(n,n,.34,v,'triangle',t+d*i));
    switch(name){
      case 'click':this.tone(500,940,.11,.18);break;
      case 'tick':this.tone(510,490,.2,.22);break;
      case 'go':arp([330,660,990],.065);break;
      case 'turn':this.noiseHit(1100,450,.2,.12);break;
      case 'pass':this.noiseHit(580,160,.39,.24);break;
      case 'pickup':arp([660,990],.066,.17);break;
      case 'ready':arp([495,740,990]);break;
      case 'crash':this.noiseHit(2100,100,.78,1.2);this.tone(110,23,.75,.5,'triangle');break;
      case 'boost':this.noiseHit(650,4200,1.7,.73);this.tone(58,345,.65,.26,'triangle');break;
      case 'empty':this.tone(180,140,.19,.13,'triangle');break;
      case 'zone':arp([330,440,659,880]);break;
      case 'finish':arp([330,415,495,659,830,990,1320],.11,.24);break;
      case 'lost':arp([330,294,220,165],.17);break;
    }
  }
}
