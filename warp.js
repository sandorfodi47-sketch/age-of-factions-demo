import * as T from 'three';
export function createWarp({renderer,canvas,sprite,liveSetup,shellReady}){
 let key,L;
 const camera=new T.PerspectiveCamera(36,1,.01,1e5),tau=Math.PI*2;
 const stars=Array.from({length:1050},(_,i)=>[i*2.399963,(i*421%1051)/1051,(i*73%101)/101]);
 function ease(a,b,p){let t=Math.max(0,Math.min(1,(p-a)/(b-a)));return t*t*(3-2*t)}
 return function warp(g,w,h,id,hide,p,from,to){
 if(!sprite(id,hide)||!shellReady(id,hide))return false;
 if(key!==id+'|'+hide){L=liveSetup(id,hide);key=id+'|'+hide}
 const m=Math.min(w,h),x=w/2,y=h*.425,s=ease(.03,.34,p)*(1-ease(.78,1,p)),d=m*(.64-.19*s),cy=h*(.55+.10*s);
 const a=L.cam.top,c=L.pivot.position;
 camera.position.set(-3.65*a,(3.4-2.25*s)*a,1.3*a*Math.cos(p*Math.PI)).add(c);
 camera.lookAt(c);L.mixer.setTime(p*3);L.pivot.rotation.x=.13*Math.sin(tau*p);
 renderer.render(L.scene,camera);
 g.save();try{
 g.setTransform(g.canvas.width/w,0,0,g.canvas.height/h,0,0);
 g.globalAlpha=ease(0,.085,p);
 function glow(X,Y,r,col){const b=g.createRadialGradient(X,Y,0,X,Y,r);b.addColorStop(0,col);b.addColorStop(1,'transparent');g.fillStyle=b;g.fillRect(X-r,Y-r,r*2,r*2)}
 g.fillStyle='#030919';g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';
 glow(x,y,w*.65,'#143682');glow(x,y,m*.42,'#0eb6bf');glow(x,y,m*.14,'#fff6b8');
 for(const [angle,z,k] of stars){
 const q=(z+.18*p+2.7*(p*p*(3-2*p)))%1,r=m*.038/(1.02-q),b=angle+.35*q+.15*p;
 if(r>Math.hypot(w,h))continue;
 const X=Math.cos(b),Y=Math.sin(b),l=r*(.008+s*(.13+.31*k));
 g.strokeStyle=k>.93?'#ffe89a':k>.6?'#90faff':'#768cff';g.globalAlpha=q*q*(.18+.65*k)*ease(0,.1,p);
 g.lineWidth=.4+k*q*1.5;g.beginPath();g.moveTo(x+X*r,y+Y*r);g.lineTo(x+X*(r+l),y+Y*(r+l));g.stroke()
 }
 for(let i=0;i<12;i++){
 let t=(i/12+p*1.6)%1,R=m*.047/(1.03-t);
 g.globalAlpha=.23*s*t;g.lineWidth=R*.025;g.strokeStyle='#37e5ff';
 g.beginPath();g.arc(x,y,R,i+p*2,i+p*2+4);g.stroke()
 }
 let seal=1-ease(.19,.36,p)+ease(.76,.94,p);
 g.globalAlpha=seal*ease(0,.06,p);g.save();g.translate(x,y);
 let scale=m*(.002+.009*ease(.16,.38,p)+.006*ease(.79,1,p));g.scale(scale,scale);
 g.strokeStyle='#b8fff0';g.lineWidth=3;
 for(let i=0;i<3;i++){g.stroke(new Path2D('M-54 -38 L0 -69 54 -38 54 -13 31 -26 0 -45 -31 -26'));g.rotate(tau/3)}
 g.fillStyle='#ffdc73';g.fill(new Path2D('M0 -34 9 -9 24 0 9 9 0 34 -9 9 -24 0 -9 -9Z'));g.restore();
 g.globalCompositeOperation='source-over';g.globalAlpha=ease(0,.09,p);
 g.drawImage(canvas,x-d/2,cy-d/2,d,d);
 g.globalCompositeOperation='lighter';
 L.pivot.traverse(o=>{if(/^engine_/.test(o.name)){let v=o.getWorldPosition(new T.Vector3()).project(camera);glow(x+v.x*d/2,cy-v.y*d/2,d*.083,'#55eaff')}});
 g.globalCompositeOperation='source-over';g.textAlign='center';g.fillStyle='white';g.font='600 '+Math.min(19,w/22,h/20)+'px system-ui';g.fillText(from+'   →   '+to,x,h*.91,w*.88);
 g.fillStyle='#95f6ff';g.fillRect(w*.3,h*.95,w*.4*p,2);
 g.globalAlpha=ease(.91,1,p);g.fillStyle='#e2ffff';g.fillRect(0,0,w,h);
 }finally{g.restore()}return true
 }
}
