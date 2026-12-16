import React,{useEffect,useRef} from 'react'
import * as T from 'three'

export default function Treats(){
 const ref=useRef(null)
 useEffect(()=>{
  const canvas=ref.current
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
  if(!context)return
  const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-5,5,1,-1,.1,30)
  camera.position.z=8
  const light=new T.DirectionalLight(0xffefcf,2.5)
  light.position.set(-3,5,5)
  scene.add(light,new T.HemisphereLight(0xfff8eb,0xffc08c,1.8))
  const cookie=new T.Group(), donut=new T.Group()
  scene.add(cookie,donut)
  function mesh(group,geometry,color,x=0,y=0,z=0){
   const obj=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.54}))
   obj.position.set(x,y,z)
   group.add(obj)
   return obj
  }
  mesh(cookie,new T.CylinderGeometry(.68,.68,.23,48),0xca6926).rotation.x=Math.PI/2
  const ball=new T.SphereGeometry(1,20,12)
  mesh(cookie,ball,0xf5a345,0,0,.09).scale.set(.68,.68,.14)
  for(let i=1;i<=60;i++){
   const a=i*2.4,r=.61*Math.sqrt(i/60),s=i%3===1?.075:.026
   mesh(cookie,ball,s>.04?0x542011:0xd27b30,r*Math.cos(a),r*Math.sin(a),.09+.14*Math.sqrt(1-(r/.68)**2)).scale.set(s,s*.88,s*.63)
  }
  mesh(donut,new T.TorusGeometry(.46,.245,24,64),0xd4772a)
  mesh(donut,new T.TorusGeometry(.46,.237,24,64),0xff7399,0,0,.085)
  const sprinkle=new T.CapsuleGeometry(.021,.078,3,6)
  for(let i=0;i<34;i++){
   const a=i*2.4,r=.46+.15*Math.sin(i*4)
   mesh(donut,sprinkle,[0xffed83,0xfff4de,0xa11c21,0x673222][i%4],r*Math.cos(a),r*Math.sin(a),.09+Math.sqrt(.237**2-(r-.46)**2)).rotation.z=i*5
  }
  let pointer=0,visible=false
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  function draw(time=0){
   const t=motion.matches?0:time*.001
   cookie.rotation.set(.31,-.42+Math.sin(t)*.13+pointer,-.35)
   donut.rotation.set(-.35,.46+Math.sin(t)*.14+pointer,.32+t*.08)
   cookie.position.y=.12+Math.sin(t*1.3)*.09
   donut.position.y=-cookie.position.y
   renderer.render(scene,camera)
  }
  function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight
   if(!h)return
   renderer.setSize(w,h,false)
   camera.right=w/h;camera.left=-w/h;camera.updateProjectionMatrix()
   donut.position.x=w/h-.85;cookie.position.x=-donut.position.x
   draw()
  }
  function animate(){renderer.setAnimationLoop(visible&&!motion.matches?draw:null);draw()}
  function move(e){pointer=motion.matches?0:(e.clientX/innerWidth-.5)*.3}
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;animate()})
  observer.observe(canvas)
  motion.addEventListener('change',animate)
  window.addEventListener('pointermove',move)
  window.addEventListener('resize',resize)
  resize()
  return ()=>{
   observer.disconnect();renderer.setAnimationLoop(null)
   window.removeEventListener('pointermove',move)
   window.removeEventListener('resize',resize)
   motion.removeEventListener('change',animate)
   scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
   renderer.dispose()
  }
 },[])
 return <canvas className="treats" aria-hidden="true" ref={ref}/>
}
