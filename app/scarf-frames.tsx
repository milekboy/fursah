"use client";

import { useEffect, useRef, useState } from "react";
import ScarfVideo from "./scarf-video";
import { SCARF_START_FRAME, SCARF_END_FRAME } from "./scarf-timeline";

export default function ScarfFrames({source,frameCount,progress}:{
  source:string;
  frameCount:number;
  progress:React.RefObject<number>;
}){
  const canvas=useRef<HTMLCanvasElement>(null);
  const [status,setStatus]=useState<"loading"|"ready"|"failed">("loading");

  useEffect(()=>{
    const element=canvas.current;
    const context=element?.getContext("2d",{alpha:true});
    if(!element||!context){setStatus("failed");return;}
    const activeCanvas=element,ctx=context;
    const cache=new Map<number,ImageBitmap>();
    const pending=new Map<number,AbortController>();
    const failures=new Set<number>();
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    const startFrame=Math.min(SCARF_START_FRAME,frameCount-1);
    const endFrame=Math.min(SCARF_END_FRAME,frameCount-1);
    let alive=true,raf=0,shown=-1,wanted=startFrame,previous=startFrame,direction=1,dirty=true,ready=false;

    function load(index:number){
      if(index<startFrame||index>endFrame||cache.has(index)||pending.has(index)||failures.has(index))return;
      const controller=new AbortController();
      pending.set(index,controller);
      const file=String(index).padStart(4,"0")+".webp";
      fetch("/campaign/scarf-frames/"+file,{signal:controller.signal})
        .then(response=>{if(!response.ok)throw new Error("Frame unavailable");return response.blob();})
        .then(blob=>createImageBitmap(blob))
        .then(bitmap=>{
          if(!alive){bitmap.close();return;}
          cache.set(index,bitmap);
          dirty=true;
        })
        .catch(()=>{
          if(!controller.signal.aborted){
            failures.add(index);
            if(index===wanted&&!ready)setStatus("failed");
          }
        })
        .finally(()=>pending.delete(index));
    }

    function draw(){
      wanted=startFrame+Math.round((reduced.matches?1:progress.current)*(endFrame-startFrame));
      if(wanted!==previous){direction=wanted>previous?1:-1;previous=wanted;dirty=true;}
      if(!cache.has(wanted)&&!pending.has(wanted)){
        if(pending.size>=6){
          const farthest=Array.from(pending.entries()).sort((a,b)=>Math.abs(b[0]-wanted)-Math.abs(a[0]-wanted))[0];
          farthest?.[1].abort();
        }
        load(wanted);
      }
      for(let distance=1;distance<=18&&pending.size<6;distance++){
        load(wanted+distance*direction);
        if(distance<=8&&pending.size<6)load(wanted-distance*direction);
      }
      if(cache.size>48){
        const distant=Array.from(cache.keys()).sort((a,b)=>Math.abs(b-wanted)-Math.abs(a-wanted));
        for(const index of distant.slice(0,cache.size-48)){cache.get(index)?.close();cache.delete(index);}
      }

      const width=Math.max(1,Math.round(activeCanvas.clientWidth*Math.min(devicePixelRatio,2)));
      const height=Math.max(1,Math.round(activeCanvas.clientHeight*Math.min(devicePixelRatio,2)));
      if(activeCanvas.width!==width||activeCanvas.height!==height){
        activeCanvas.width=width;activeCanvas.height=height;dirty=true;
      }
      let index=wanted;
      if(!cache.has(index)){
        index=Array.from(cache.keys()).reduce((best,candidate)=>Math.abs(candidate-wanted)<Math.abs(best-wanted)?candidate:best,Infinity);
      }
      const bitmap=cache.get(index);
      if(bitmap&&(dirty||shown!==index)){
        const scale=Math.min(width/bitmap.width,height/bitmap.height);
        const drawWidth=bitmap.width*scale,drawHeight=bitmap.height*scale;
        ctx.clearRect(0,0,width,height);
        ctx.imageSmoothingQuality="high";
        // During the wide sweep, align the source edge with the stage edge.
        // The same framing curve reverses with the animation.
        const scrollFrame=(index-startFrame)/Math.max(1,endFrame-startFrame);
        const smooth=(value:number)=>{const t=Math.max(0,Math.min(1,value));return t*t*(3-2*t);};
        const settle=smooth((scrollFrame-.06)/.62);
        const x=(width-drawWidth)*.36*settle;
        ctx.drawImage(bitmap,x,height-drawHeight,drawWidth,drawHeight);
        shown=index;dirty=false;
        if(!ready){ready=true;setStatus("ready");}
      }
      raf=requestAnimationFrame(draw);
    }
    raf=requestAnimationFrame(draw);
    return()=>{
      alive=false;cancelAnimationFrame(raf);
      pending.forEach(controller=>controller.abort());
      cache.forEach(bitmap=>bitmap.close());
    };
  },[frameCount,progress]);

  if(status==="failed")return <ScarfVideo source={source} progress={progress}/>;
  return <canvas ref={canvas} className="scarf-canvas generated-frame-canvas" role="img"
    aria-label="The Dantil scarf sweeps across a fashion model’s head and settles over her shoulders as you scroll."
    data-ready={status==="ready"}/>;
}
