/* A three-dimensional bundle of periodic cubic B-splines. */
(() => {
  const header = document.querySelector('.site-header');
  const compact = () => header.classList.toggle('compact', scrollY > 24);
  compact();
  addEventListener('scroll', compact, {passive:true});
  const canvas = document.querySelector('.art canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const tau = Math.PI*2, {sin,cos} = Math;
  const variant = ['home','company','services','planning','roadmap','contact'].findIndex(name=>document.body.classList.contains(name+'-page'));
  // Set data-scene on .art to a local Spline export to override the default artwork.
  const stage = canvas.parentElement;
  const scene = stage.dataset.scene;
  if (scene && !motion.matches && !navigator.connection?.saveData) {
    const viewer = document.createElement('spline-viewer');
    viewer.setAttribute('url', scene);
    viewer.setAttribute('loading', 'lazy');
    viewer.style.opacity = '0';
    viewer.addEventListener('load', () => {
      viewer.style.opacity = '1';
      canvas.hidden = true;
      canvas.style.display = 'none';
    }, {once:true});
    import('https://cdn.jsdelivr.net/npm/@splinetool/viewer@2.0.75/build/spline-viewer.js')
      .then(() => stage.append(viewer))
      .catch(() => viewer.remove());
  }
  const lines = [];
  for(let j=0;j<80;j++){
    const u = j/80*tau;
    const controls = Array.from({length:48},(_,i)=>{
      const a = i/48*tau;
      const b = 3*a + u;
      const r = 181 + 39*cos(b);
      return [r*cos(2*a)+43*cos(a), r*sin(2*a)+43*sin(a), 106*sin(3*a)+40*sin(b)];
    });
    const points = Array.from({length:240},(_,i)=>{
      const n=Math.floor(i/5), t=i%5/5;
      const w=[(1-t)**3,4-6*t*t+3*t**3,1+3*t+3*t*t-3*t**3,t**3];
      return [0,1,2].map(k=>w.reduce((sum,v,m)=>sum+controls[(n+m)%48][k]*v/6,0));
    });
    lines.push(points);
  }
  let x=0,y=0,dx=0,dy=0,visible=false,frame=0,last=0,clock=0;
  const paint=()=>{
    ctx.setTransform(1.8,0,0,1.8,540,540);
    ctx.clearRect(-300,-300,600,600);
    ctx.rotate(-.45+variant*.54+sin(clock*.27)*.12+x);
    const pitch=.78+.17*sin(clock*.42)+y, yaw=clock*.12+variant*.3;
    const c=cos(pitch),s=sin(pitch),h=cos(yaw),k=sin(yaw);
    ctx.globalCompositeOperation='lighter';
    const gold=ctx.createLinearGradient(-215,-135,200,170);
    ['#609eff','#66ede7','#ffe8af','#e69b4c','#fff3cc'].forEach((v,i)=>gold.addColorStop(i/4,v));
    ctx.strokeStyle=gold;
    for(let j=0;j<lines.length;j++){
      ctx.lineWidth=j%10===0?1.3:.72;
      ctx.globalAlpha=j%10===0?.87:.38;
      ctx.beginPath();
      for(const [a,b,z] of lines[j]){
        const xx=a*h-b*k,yy=a*k+b*h;
        const p=900/(900-yy*s-z*c);
        ctx.lineTo(xx*p,(yy*c-z*s)*p);
      }
      ctx.closePath();ctx.stroke();
    }
    for(let i=0;i<3;i++){
      ctx.rotate(1.09);
      const w=272-i*8, r=125+i*35, a=clock*(.21+i*.05)+i*4;
      ctx.beginPath();ctx.ellipse(0,0,w,r,0,0,tau);
      ctx.globalAlpha=.24;ctx.lineWidth=.7;ctx.stroke();
      ctx.fillStyle=i===1?'#76fff7':'#ffda8a';
      for(const size of [13,7,3]){
        ctx.globalAlpha=size===3?1:.1;
        ctx.beginPath();ctx.arc(w*cos(a),r*sin(a),size,0,tau);ctx.fill();
      }
    }
  };
  function animate(now){
    frame=0;
    if(!visible||document.hidden||motion.matches)return;
    if(now-last>=32){
      clock+=Math.min(50,now-last)/1000;last=now;
      x+=(dx-x)*.08;y+=(dy-y)*.08;paint();
    }
    frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(motion.matches){x=y=0;paint();return;}
    if(visible&&!document.hidden) frame=requestAnimationFrame(animate);
  }
  canvas.addEventListener('pointermove',e=>{
    if(e.pointerType!=='mouse')return;
    dx=(e.offsetX/canvas.clientWidth-.5)*.7;
    dy=(e.offsetY/canvas.clientHeight-.5)*.75;
  });
  canvas.addEventListener('pointerleave',()=>{dx=dy=0});
  motion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  paint();
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(canvas);
})();
