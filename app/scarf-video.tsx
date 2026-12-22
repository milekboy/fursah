"use client";

import { useEffect, useRef, useState } from "react";
import Scarf from "./scarf";
import { SCARF_START_FRAME, SCARF_END_FRAME, SCARF_FPS } from "./scarf-timeline";

const VERTEX = `
attribute vec2 position;
varying vec2 uv;
void main(){
  gl_Position=vec4(position,0.,1.);
  uv=vec2((position.x+1.)*.5,(1.-position.y)*.5);
}`;
const FRAGMENT = `
precision mediump float;
uniform sampler2D frame;
uniform vec2 contentScale;
varying vec2 uv;
void main(){
  vec2 p=(uv-.5)/contentScale+.5;
  if(p.x<0.||p.x>1.||p.y<0.||p.y>1.){gl_FragColor=vec4(0.);return;}
  vec3 rgb=texture2D(frame,p).rgb;
  float excess=rgb.g-max(rgb.r,rgb.b);
  float alpha=1.-smoothstep(.055,.32,excess);
  rgb.g=mix(rgb.g,min(rgb.g,max(rgb.r,rgb.b)*.97),smoothstep(.02,.20,excess));
  gl_FragColor=vec4(rgb*alpha,alpha);
}`;

export default function ScarfVideo({source,progress}:{source:string;progress:React.RefObject<number>}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const [status,setStatus]=useState<"loading"|"ready"|"failed">("loading");

  useEffect(()=>{
    const element=canvas.current;
    if(!element)return;
    const gl=element.getContext("webgl",{alpha:true,premultipliedAlpha:true});
    if(!gl){setStatus("failed");return;}
    const program=gl.createProgram()!;
    function compile(type:number,sourceCode:string){
      const shader=gl!.createShader(type)!;
      gl!.shaderSource(shader,sourceCode);
      gl!.compileShader(shader);
      if(!gl!.getShaderParameter(shader,gl!.COMPILE_STATUS))throw new Error(gl!.getShaderInfoLog(shader)||"Could not compile video keyer");
      gl!.attachShader(program,shader);
      gl!.deleteShader(shader);
    }
    try{
      compile(gl.VERTEX_SHADER,VERTEX);
      compile(gl.FRAGMENT_SHADER,FRAGMENT);
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error("Could not link video keyer");
    }catch{
      gl.deleteProgram(program);
      setStatus("failed");
      return;
    }
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const position=gl.getAttribLocation(program,"position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const contentScale=gl.getUniformLocation(program,"contentScale");
    const video=document.createElement("video");
    video.muted=true;
    video.playsInline=true;
    video.preload="auto";
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf=0, dirty=true, ready=false, lastTime=-1, target=0;
    function paint(){
      if(video.readyState<2||!video.videoWidth||!element||!gl)return;
      const width=Math.max(1,Math.round(element.clientWidth*Math.min(devicePixelRatio,2)));
      const height=Math.max(1,Math.round(element.clientHeight*Math.min(devicePixelRatio,2)));
      if(element.width!==width||element.height!==height){
        element.width=width;element.height=height;
        gl.viewport(0,0,width,height);
      }
      const aspect=video.videoWidth/video.videoHeight;
      const screen=width/height;
      gl.uniform2f(contentScale,Math.min(1,aspect/screen),Math.min(1,screen/aspect));
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      lastTime=video.currentTime;
      dirty=false;
      if(!ready){ready=true;setStatus("ready");}
    }
    function update(){
      if(Number.isFinite(video.duration)&&video.duration>0){
        const rawProgress=reduced.matches?1:progress.current;
        const normalized=Math.max(0,Math.min(1,rawProgress));
        const start=Math.min(SCARF_START_FRAME/SCARF_FPS,Math.max(0,video.duration-.035));
        const end=Math.min(SCARF_END_FRAME/SCARF_FPS,Math.max(0,video.duration-.035));
        target=start+normalized*(end-start);
        if(!video.seeking&&Math.abs(video.currentTime-target)>.02)video.currentTime=target;
        if(!video.seeking&&(dirty||Math.abs(video.currentTime-lastTime)>.001))paint();
      }
      raf=requestAnimationFrame(update);
    }
    const invalidate=()=>{dirty=true;};
    const fail=()=>setStatus("failed");
    const resize=new ResizeObserver(invalidate);
    resize.observe(element);
    video.addEventListener("loadeddata",invalidate);
    video.addEventListener("seeked",invalidate);
    video.addEventListener("error",fail);
    video.src=source;
    raf=requestAnimationFrame(update);
    return()=>{
      cancelAnimationFrame(raf);
      resize.disconnect();
      video.removeEventListener("loadeddata",invalidate);
      video.removeEventListener("seeked",invalidate);
      video.removeEventListener("error",fail);
      video.removeAttribute("src");video.load();
      gl.deleteTexture(texture);gl.deleteBuffer(buffer);gl.deleteProgram(program);
    };
  },[source,progress]);

  return <>
    {status!=="ready"&&<Scarf progress={progress}/>}
    <canvas ref={canvas} className="scarf-canvas" role="img" aria-label="Fursah scarf draping animation controlled by scrolling" style={{visibility:status==="ready"?"visible":"hidden"}}/>
  </>;
}
