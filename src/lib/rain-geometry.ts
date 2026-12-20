export type Circle={x:number;y:number;r:number;active:boolean};
export type Point={x:number;y:number};
// First entry into a circle along the travelled segment, not just its endpoint.
export function circleEntry(from:Point,to:Point,c:Circle):Point|null {
 if(!c.active)return null;
 const x=from.x-c.x,y=from.y-c.y,dx=to.x-from.x,dy=to.y-from.y;
 const a=dx*dx+dy*dy,b=2*(x*dx+y*dy),q=x*x+y*y-c.r*c.r;
 if(q<=0||a===0)return null;
 const disc=b*b-4*a*q;if(disc<0)return null;
 const t=(-b-Math.sqrt(disc))/(2*a);
 return t>=0&&t<=1?{x:from.x+t*dx,y:from.y+t*dy}:null;
}
