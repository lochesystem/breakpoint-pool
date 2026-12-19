// Original step sequencer and modal synthesis. No streamed audio.
export class Sound{
 ctx?:AudioContext;music=.34;fx=.7;step=0;boss=-1;heat=0;next=0
 start(){
 if(!this.ctx){
 this.ctx=new AudioContext()
 this.next=this.ctx.currentTime
 setInterval(()=>this.tick(),60)}
 if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})
 }
 tone(freq:number,vol:number,len:number,type:OscillatorType='sine',pan=0,time=0,end=freq,music=false){
 let ctx=this.ctx;if(!ctx||!vol)return
 let t=time||ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner()
 o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(Math.max(.00001,vol*(music?this.music:this.fx)),t+(music?.009:.001));g.gain.exponentialRampToValueAtTime(.00001,t+len)
 p.pan.value=Math.max(-1,Math.min(1,pan));o.connect(g).connect(p).connect(ctx.destination);o.start(t);o.stop(t+len+.01)
 }
 hit(speed:number,x:number,rail=false){
 let v=Math.min(.26,.055*speed),f=(rail?185:940)+Math.min(6,speed)*44
 this.tone(f,v,.064,'triangle',x,0,f*.42)
 this.tone(f*2.33,v*.52,.029,'sine',x)
 this.tone(128,v,.09,'sine',x,0,72)
 }
 pot(n:number,x:number){
 let t=this.ctx?.currentTime||0
 this.tone(235,.28,.25,'triangle',x,0,56)
 ;[0,7,12].forEach((k,i)=>this.tone(330*2**((k+n*2)/12),.13,.55,'sine',x,t+.055*i))
 }
 tick(){
 let c=this.ctx;if(!c||c.state!=='running'||document.hidden)return
 if(this.next<c.currentTime)this.next=c.currentTime+.01
 while(this.next<c.currentTime+.16){
 let s=this.step++,i=s%16,root=[45,41,48,43][Math.floor(s/16)%4]+(this.boss<0?0:[-2,2,3,-4,1,-5,-1,5][this.boss])
 let t=this.next,play=(k:number,v:number,d:number,w:OscillatorType='sine',p=0)=>this.tone(440*2**((root+k-69)/12),v,d,w,p,t,440*2**((root+k-69)/12),true)
 if(i%4===0||i===11)this.tone(113,.26,.29,'sine',0,t,38,true)
 if([0,3,6,10,12,14].includes(i))play(i===6?7:0,.21,.45,'triangle')
 if(!i||i===9)for(let k of [12,19,22,26])play(k,.043,1.7,'sine',k%3*.35-.35)
 if(i%4===2)this.tone(5400,.022,.046,'triangle',.3,t,1700,true)
 if([2,5,11,15].includes(i)||this.heat&&i%2===1)play([24,31,34,36,38,31,27,22][(s+Math.floor(s/16))%8],.054,.48,'sine',-.24)
 this.next+=this.boss<0?.176:.149
 }}
}
