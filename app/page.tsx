import { existsSync } from "node:fs";
import path from "node:path";
import Home from "./home";

export default function Page() {
  const animationPath = "/campaign/scarf-animation.mp4";
  const animationExists = existsSync(path.join(process.cwd(), "public", animationPath.replace(/^\//, "")));
  const framesExist = existsSync(path.join(process.cwd(), "public/campaign/scarf-frames/0192.webp"));
  return <Home animationSource={animationExists ? animationPath : undefined} frameCount={framesExist ? 193 : undefined} />;
}
