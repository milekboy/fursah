"use client";

import { useEffect, useRef } from "react";

const projection = `
uniform float aspect;
vec4 project(vec3 p) {
  float perspective=3.9/(4.6-p.z);
  return vec4(p.x*perspective*.86/aspect,p.y*perspective*.86,-p.z*.35,1.);
}
`;

const scarfVertex = `
attribute vec2 uv;
uniform float progress, time;
varying vec2 vUv;
varying vec3 vNormal;
${projection}
float modelX(){return .08+2.25*(1.-smoothstep(.025,.32,progress));}
vec3 settled(vec2 q) {
  float s=q.x, w=q.y-.5;
  float headY=.69;
  float top=.415*w*2.;
  vec3 left=vec3(-.33-.055*sin(s*9.)+w*.37,-.83+s*6.0,.27+sin(s*5.)*.08);
  float a=mix(-1.27,-5.01,clamp((s-.23)/.45,0.,1.));
  float y=headY+top;
  float r=sqrt(max(.025,1.-pow((y-headY)/.435,2.)));
  vec3 head=vec3(.333*r*sin(a),y,.31*r*cos(a));
  head.z-=.045;
  head.z+=.045*smoothstep(.77,1.,q.y);
  vec3 right=vec3(.30+w*.43-.32*smoothstep(.73,1.,s),.73-(s-.68)*5.13,.13+.34*sin((s-.68)*4.1)+w*.045);
  vec3 p=mix(left,head,smoothstep(.18,.27,s));
  p=mix(p,right,smoothstep(.62,.73,s));
  p.x+=modelX();
  float folds=sin(q.y*19.+q.x*7.)*.009;
  p.z+=folds;
  return p;
}
vec3 loose(vec2 q) {
  float s=q.x,w=q.y-.5;
  float a=s*5.7+time*.17;
  float spread=1.-smoothstep(.1,.65,progress)*.24;
  return vec3(-.06+spread*(.67*sin(a-.75)+.12*cos(s*13.+time*.3))+w*(.34+.18*cos(a)),
    1.12-2.24*s+.14*sin(a+time*.15)+w*.36*sin(a),
    .27+.35*cos(a)+w*.46+.045*sin(q.y*24.+s*11.+time*.5));
}
vec3 fabric(vec2 q) {
  float advance=mix(-.16,1.17,clamp((progress-.09)/.86,0.,1.));
  float winding=smoothstep(q.x-.19,q.x+.16,advance);
  vec3 target=settled(q);
  vec3 free=loose(q);
  float front=clamp(advance,0.,1.);
  float d=max(0.,q.x-front);
  vec3 anchor=settled(vec2(front,.5));
  float side=2.*smoothstep(.36,.64,front)-1.;
  float outward=side*(.88*sin(d*2.7)+.2*d);
  float lift=mix(1.10,-1.30,smoothstep(.12,.36,front));
  vec3 tail=anchor+vec3(outward,(lift*sin(d*2.25)-.19*d),.42*sin(d*2.8));
  tail.x+=(q.y-.5)*(.32+.12*sin(d*4.));
  tail.y+=(q.y-.5)*.12*sin(d*5.);
  tail.z+=(q.y-.5)*.21*cos(d*4.)+.02*sin(q.y*22.+d*8.);
  float guide=smoothstep(.12,.26,progress);
  free=mix(free,tail,guide);
  return mix(free,target,winding);
}
void main(){
  vUv=uv;
  vec3 p=fabric(uv);
  vec3 du=fabric(uv+vec2(.002,0.))-p;
  vec3 dv=fabric(uv+vec2(0.,.002))-p;
  vNormal=normalize(cross(du,dv));
  gl_Position=project(p);
}`;

const scarfFragment = `
precision mediump float;
varying vec2 vUv;
varying vec3 vNormal;
uniform sampler2D lace;
void main(){
  vec3 n=normalize(vNormal);
  float diffuse=.57+.56*abs(dot(n,normalize(vec3(-.55,.65,.8))));
  float sheen=pow(abs(dot(n,normalize(vec3(.1,.45,1.)))),13.)*.12;
  vec3 red=vec3(.70,.061,.068);
  float grain=sin(vUv.x*840.)*sin(vUv.y*370.)*.011;
  float edge=smoothstep(.68,.75,vUv.y);
  vec3 detail=texture2D(lace,vec2(1.-abs(mod(vUv.x*13.,2.)-1.),1.-abs(mod((vUv.y-.68)*4.,2.)-1.))).rgb;
  red=mix(red,detail*.86,edge);
  gl_FragColor=vec4(red*(diffuse+grain)+sheen*vec3(1.,.38,.32),1.);
}`;

const figureVertex = `
attribute vec3 position, normal, color;
uniform float progress;
varying vec3 vNormal,vColor,vPosition;
${projection}
void main(){
  vec3 p=position;
  p.x+=.08+2.25*(1.-smoothstep(.025,.32,progress));
  vNormal=normal;
  vColor=color;
  vPosition=p;
  gl_Position=project(p);
}`;
const figureFragment = `
precision mediump float;
varying vec3 vNormal,vColor,vPosition;
void main(){
  vec3 n=normalize(vNormal);
  vec3 light=normalize(vec3(-.65,.8,1.));
  float diffuse=max(0.,dot(n,light));
  float rim=pow(1.-abs(n.z),3.)*.13;
  float softness=pow(max(0.,dot(n,normalize(vec3(-.3,.4,1.)))),18.)*.06;
  gl_FragColor=vec4(vColor*(.48+.62*diffuse)+rim*vColor+softness,1.);
}`;

type Vec3 = [number, number, number];
function figureGeometry(){
  const positions:number[]=[],normals:number[]=[],colors:number[]=[];
  const skin:Vec3=[.32,.16,.105], dress:Vec3=[.22,.135,.105];
  function ellipsoid(center:Vec3,size:Vec3,color:Vec3,rotation=0,face=false){
    const grid:Vec3[][]=[];
    for(let y=0;y<=42;y++){
      const phi=Math.PI*y/42;
      const row:Vec3[]=[];
      for(let x=0;x<=62;x++){
        const theta=Math.PI*2*x/62;
        const px=size[0]*Math.sin(phi)*Math.sin(theta);
        const py=size[1]*Math.cos(phi);
        let pz=size[2]*Math.sin(phi)*Math.cos(theta);
        if(face&&pz>0){
          pz+=.065*Math.exp(-(px*px/.003+(py+.018)**2/.006));
          pz+=.022*Math.exp(-(px*px/.011+(py+.13)**2/.0025));
          const eyeDepth=.022*Math.exp(-((Math.abs(px)-.105)**2/.002+(py-.055)**2/.0025));
          pz-=eyeDepth;
        }
        const c=Math.cos(rotation),s=Math.sin(rotation);
        row.push([center[0]+c*px+s*pz,center[1]+py,center[2]-s*px+c*pz]);
      }
      grid.push(row);
    }
    function vertex(p:Vec3){
      positions.push(...p);
      const c=Math.cos(rotation),s=Math.sin(rotation);
      const x=p[0]-center[0],y=p[1]-center[1],z=p[2]-center[2];
      const dx=(c*x-s*z)/(size[0]*size[0]), dy=y/(size[1]*size[1]),dz=(s*x+c*z)/(size[2]*size[2]);
      const nx=c*dx+s*dz,nz=-s*dx+c*dz,len=Math.hypot(nx,dy,nz)||1;
      normals.push(nx/len,dy/len,nz/len);colors.push(...color);
    }
    for(let y=0;y<42;y++)for(let x=0;x<62;x++){
      [grid[y][x],grid[y+1][x],grid[y][x+1],grid[y][x+1],grid[y+1][x],grid[y+1][x+1]].forEach(vertex);
    }
  }
  // Sculptural head and shoulders, dressed in a matte chocolate top.
  ellipsoid([0,-.62,-.02],[.51,.77,.25],dress);
  ellipsoid([-.43,-.57,-.01],[.18,.57,.20],dress,.1);
  ellipsoid([.43,-.57,-.01],[.18,.57,.20],dress,-.1);
  ellipsoid([0,.27,-.015],[.138,.27,.15],skin);
  ellipsoid([0,.69,-.045],[.255,.365,.245],skin,-.23,true);
  ellipsoid([-.242,.67,-.055],[.047,.092,.045],skin,-.23);
  ellipsoid([.225,.67,-.07],[.047,.092,.045],skin,-.23);
  // Small sculpted facial details on the front plane.
  const rotatePoint=(x:number,y:number,z:number):Vec3=>[Math.cos(-.23)*x+Math.sin(-.23)*z,.69+y,-.045-Math.sin(-.23)*x+Math.cos(-.23)*z];
  const deep:Vec3=[.20,.095,.061], lips:Vec3=[.30,.135,.105];
  for(const side of [-1,1]){
    ellipsoid(rotatePoint(side*.095,.057,.222),[.041,.006,.009],deep,-.23);
    ellipsoid(rotatePoint(side*.092,.101,.226),[.048,.006,.008],deep,-.23);
  }
  ellipsoid(rotatePoint(0,-.125,.237),[.068,.017,.014],lips,-.23);
  ellipsoid(rotatePoint(0,-.14,.238),[.058,.011,.012],lips,-.23);
  return {positions,normals,colors};
}

export default function Scarf({ progress }: { progress: React.RefObject<number> }) {
  const canvas=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const el=canvas.current;
    if(!el)return;
    const gl=el.getContext("webgl",{alpha:true,antialias:true});
    if(!gl)return;
    function makeProgram(v:string,f:string){
      const program=gl!.createProgram()!;
      for(const [src,type] of [[v,gl!.VERTEX_SHADER],[f,gl!.FRAGMENT_SHADER]] as const){
        const shader=gl!.createShader(type)!;
        gl!.shaderSource(shader,src);gl!.compileShader(shader);
        if(!gl!.getShaderParameter(shader,gl!.COMPILE_STATUS))throw new Error(gl!.getShaderInfoLog(shader)||"Shader compilation failed");
        gl!.attachShader(program,shader);gl!.deleteShader(shader);
      }
      gl!.linkProgram(program);
      if(!gl!.getProgramParameter(program,gl!.LINK_STATUS))throw new Error(gl!.getProgramInfoLog(program)||"Program link failed");
      return program;
    }
    const figureProgram=makeProgram(figureVertex,figureFragment);
    const scarfProgram=makeProgram(scarfVertex,scarfFragment);
    const allBuffers:WebGLBuffer[]=[];
    function buffer(data:number[],target:number=gl!.ARRAY_BUFFER){
      const b=gl!.createBuffer()!;allBuffers.push(b);gl!.bindBuffer(target,b);
      gl!.bufferData(target,target===gl!.ELEMENT_ARRAY_BUFFER?new Uint16Array(data):new Float32Array(data),gl!.STATIC_DRAW);
      return b;
    }
    const figure=figureGeometry();
    const figureBuffers=[buffer(figure.positions),buffer(figure.normals),buffer(figure.colors)];
    const points:number[]=[],indices:number[]=[];
    const cols=135,rows=46;
    for(let y=0;y<=rows;y++)for(let x=0;x<=cols;x++)points.push(x/cols,y/rows);
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){const i=y*(cols+1)+x;indices.push(i,i+1,i+cols+1,i+1,i+cols+2,i+cols+1);}
    const vb=buffer(points),ib=buffer(indices,gl.ELEMENT_ARRAY_BUFFER);
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([175,19,30,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const photo=new window.Image();
    photo.onload=()=>{gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photo);};
    photo.src="/campaign/lace.jpg";
    const setup=(program:WebGLProgram,attrs:string[],buffers:WebGLBuffer[],sizes:number[])=>{
      gl.useProgram(program);
      attrs.forEach((name,i)=>{const loc=gl.getAttribLocation(program,name);gl.bindBuffer(gl.ARRAY_BUFFER,buffers[i]);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,sizes[i],gl.FLOAT,false,0,0);});
    };
    const uniform=(program:WebGLProgram,name:string,value:number)=>gl.uniform1f(gl.getUniformLocation(program,name),value);
    gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
    const motion=window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0;
    function draw(){
      const width=Math.round(el!.clientWidth*Math.min(devicePixelRatio,2)),height=Math.round(el!.clientHeight*Math.min(devicePixelRatio,2));
      if(width&&height){
        if(el!.width!==width||el!.height!==height){el!.width=width;el!.height=height;gl!.viewport(0,0,width,height);}
        gl!.clear(gl!.COLOR_BUFFER_BIT|gl!.DEPTH_BUFFER_BIT);
        const p=motion.matches?1:progress.current;
        setup(figureProgram,["position","normal","color"],figureBuffers,[3,3,3]);
        uniform(figureProgram,"progress",p);uniform(figureProgram,"aspect",width/height);
        gl!.drawArrays(gl!.TRIANGLES,0,figure.positions.length/3);
        for(const name of ["position","normal","color"])gl!.disableVertexAttribArray(gl!.getAttribLocation(figureProgram,name));
        setup(scarfProgram,["uv"],[vb],[2]);gl!.bindBuffer(gl!.ELEMENT_ARRAY_BUFFER,ib);
        uniform(scarfProgram,"progress",p);uniform(scarfProgram,"aspect",width/height);
        // Tie the fabric motion to scroll, so reversing scroll reverses the exact pose.
        uniform(scarfProgram,"time",p*4.2);
        gl!.drawElements(gl!.TRIANGLES,indices.length,gl!.UNSIGNED_SHORT,0);
        gl!.disableVertexAttribArray(gl!.getAttribLocation(scarfProgram,"uv"));
      }
      frame=requestAnimationFrame(draw);
    }
    frame=requestAnimationFrame(draw);
    return()=>{cancelAnimationFrame(frame);photo.onload=null;gl.deleteTexture(texture);allBuffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(figureProgram);gl.deleteProgram(scarfProgram);};
  },[progress]);
  return <canvas ref={canvas} className="scarf-canvas" aria-label="Interactive 3D scarf wrapping around a mannequin as you scroll" role="img"/>;
}
