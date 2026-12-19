import {it,expect} from 'vitest'
import {fresh,setup,tally,config,offers} from './run'
import {World,strike,Event} from './physics'
it('first shot is playable across seeds',()=>{
 for(let i=0;i<30;i++){
 let g=fresh(i*123457);setup(g)
 let b=g.B[0],c=g.B[1],ev:Event[]=[]
 strike(b,Math.atan2(c.y-b.y,c.x-b.x),.058*52,0,0)
 let w=new World(g.B,config(g),e=>ev.push(e))
 while(w.step()){}
 expect(c.out).toBe(true)
 expect(b.out).toBe(false)
 expect(tally(g,ev,52).n).toBeGreaterThan(0)
 }
})
it('reproduces a full seeded itinerary with distinct store offers',()=>{
 let a=fresh(5),b=fresh(5)
 for(let level=0;level<24;level++){
 for(let g of [a,b]){g.level=level;setup(g);offers(g)}
 expect(a).toEqual(b)
 expect(new Set(a.offer).size).toBe(5)
 }
})
