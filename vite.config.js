/* eslint-env node */
import { defineConfig,loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({mode})=>{
  const env=loadEnv(mode,process.cwd(),"");
  const stage=process.env.BRANCH==="dev" || process.env.SITE_NAME==="dev-happy-tummy-app";
  const remote=stage ? "https://dev-happy-tummy-backend.onrender.com" : "https://happy-tummy-backend.onrender.com";
  const localTarget=(env.VITE_REACT_APP_API_URL||"http://localhost:5000").replace(/\/api\/?$/,"");
  const redirects={
    name:"happy-tummy-api-proxy",
    generateBundle() {
      this.emitFile({type:"asset",fileName:"_redirects",source:`/api/* ${remote}/api/:splat 200!\n/activate /index.html 200\n`});
    }
  };
  return {
    plugins:[react(),redirects,VitePWA({registerType:"autoUpdate",devOptions:{enabled:true,type:"module"},manifest:false,workbox:{navigateFallbackDenylist:[/^\/api\//],runtimeCaching:[]}})],
    server:{proxy:{"/api":{target:localTarget,changeOrigin:true,secure:true}}},
    preview:{proxy:{"/api":{target:localTarget,changeOrigin:true,secure:true}}}
  };
});
