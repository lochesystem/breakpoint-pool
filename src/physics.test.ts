import {it,expect} from 'vitest'
import {World,make,strike,free,preview,rules,R} from './physics'
it('transfers impulse without tunneling',()=>{
 let B=[make(-.4,0),make(.2,0,1)],w=new World(B)
 strike(B[0],0,8,0,0)
 while(w.step()&&w.first===-1){}
 expect(B[1].vx).toBeGreaterThan(7)
 expect(B[0].vx).toBeLessThan(.3)
})
it('predicts contact and pockets the target',()=>{
 let B=[make(0,.28),make(0,0,1)],w=new World(B)
 expect(preview(B,rules(),-Math.PI/2,2,0,0,600).ghost[1]).toBeCloseTo(R*2,2)
 strike(B[0],-Math.PI/2,2,0,0)
 while(w.step()){}
 expect(B[1].out).toBe(true)
 expect(free(B,B[0].x,B[0].y)).toBe(false)
})
