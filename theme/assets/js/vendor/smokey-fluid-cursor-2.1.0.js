"use strict";var SmokeyFluid=(()=>{var ne=Object.defineProperty;var ft=Object.getOwnPropertyDescriptor;var dt=Object.getOwnPropertyNames;var mt=Object.prototype.hasOwnProperty;var vt=(d,a)=>{for(var p in a)ne(d,p,{get:a[p],enumerable:!0})},pt=(d,a,p,s)=>{if(a&&typeof a=="object"||typeof a=="function")for(let F of dt(a))!mt.call(d,F)&&F!==p&&ne(d,F,{get:()=>a[F],enumerable:!(s=ft(a,F))||s.enumerable});return d};var ht=d=>pt(ne({},"__esModule",{value:!0}),d);var Tt={};vt(Tt,{characterNames:()=>Ae,getPreset:()=>Ce,initFluid:()=>yt,paletteNames:()=>Be,presetNames:()=>_e,presets:()=>H});var we={Spectrum:null,Sunset:["#ff4ecd","#ff8a4e","#ffd24e"],Ocean:["#4ea8ff","#4effd2","#7c4dff"],Mono:["#ffffff"],Aurora:["#3affa3","#38d9ff","#8f7bff"],Ember:["#ff5722","#ff9100","#ffc400"],Lagoon:["#00c2a8","#00a3ff","#0057d9"],Candy:["#ff8fd0","#ffa9f0","#c79bff"],Toxic:["#b6ff00","#4dff88","#00ffc8"],Royal:["#5b2bff","#8f4dff","#c44dff"],Sakura:["#ffc2dd","#ff8fb1","#ff6f91"],Mint:["#9cffd6","#5ef2c0","#2fd6a5"],Copper:["#ff9a5a","#e2703a","#b34700"],Ultraviolet:["#7b2cff","#b429ff","#ff29f0"],Ice:["#c9f0ff","#8ad4ff","#4fb3ff"],Magma:["#ff2d2d","#ff6a00","#ffb300"],Forest:["#2f9e44","#69db7c","#a9e34b"],Dusk:["#3b3b98","#7158e2","#cd84f1"],Cyber:["#00fff0","#ff00e0","#fffb00"],Pastel:["#ffd6e0","#c7ceea","#b5ead7"]},Pe={Calm:{curl:3,splatForce:4200,splatRadius:.45,densityDissipation:4.6,velocityDissipation:2.6,pressureIteration:16,colorUpdateSpeed:6},Flow:{curl:10,splatForce:6e3,splatRadius:.5,densityDissipation:3.5,velocityDissipation:2,pressureIteration:20,colorUpdateSpeed:10},Swirl:{curl:24,splatForce:7200,splatRadius:.55,densityDissipation:3,velocityDissipation:1.6,pressureIteration:24,colorUpdateSpeed:12},Storm:{curl:40,splatForce:9500,splatRadius:.65,densityDissipation:2.2,velocityDissipation:1.2,pressureIteration:28,colorUpdateSpeed:16},Wisp:{curl:6,splatForce:3200,splatRadius:.32,densityDissipation:6.5,velocityDissipation:3.4,pressureIteration:12,colorUpdateSpeed:8}},gt=()=>{let d={};for(let[a,p]of Object.entries(we))for(let[s,F]of Object.entries(Pe)){let k=`${a} ${s}`;d[k]={...F,palette:p?[...p]:null,colorIntensity:p===null?.15:.18}}return d},H=gt(),_e=Object.keys(H),Be=Object.keys(we),Ae=Object.keys(Pe),Ce=d=>H[d];var xt={simResolution:128,dyeResolution:1440,captureResolution:512,densityDissipation:3.5,velocityDissipation:2,pressure:.1,pressureIteration:20,curl:10,splatRadius:.5,splatForce:6e3,shading:!0,colorUpdateSpeed:10,paused:!1,backColor:{r:0,g:0,b:0},transparent:!0,id:"smokey-fluid-canvas",position:"fixed",zIndex:-9999,pointerEvents:!1,maxDpr:2,pauseOnHidden:!0,respectReducedMotion:!0,palette:null,colorIntensity:.15},Ue=d=>{var a;return d?typeof d!="string"?d:(a=document.querySelector(d))!=null?a:document.getElementById(d):null},bt=d=>{let a=d.trim().replace(/^#/,"");return a.length===3&&(a=a[0]+a[0]+a[1]+a[1]+a[2]+a[2]),/^[0-9a-f]{6}$/i.test(a)?{r:parseInt(a.slice(0,2),16)/255,g:parseInt(a.slice(2,4),16)/255,b:parseInt(a.slice(4,6),16)/255}:null},Rt=d=>{var s;if(d>=0||typeof document=="undefined"||typeof process!="undefined"&&((s=process.env)==null?void 0:s.NODE_ENV)==="production")return;let a=window.getComputedStyle(document.body).backgroundColor;a&&a!=="transparent"&&!/rgba\(\s*0\s*,\s*0\s*,\s*0\s*,\s*0\s*\)/.test(a)&&console.warn("[smokey-fluid-cursor] <body> has an opaque background ("+a+") and the canvas sits at z-index "+d+`, so the effect will be painted over and stay invisible.
Move the background to <html>, or give the canvas a zIndex above your background.`)},Et=()=>typeof window!="undefined"&&typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches,oe={dispose:()=>{},pause:()=>{},resume:()=>{},isPaused:()=>!0,setConfig:()=>{},splat:()=>{},canvas:null},yt=(d={})=>{var Se,De,Le;let a={...xt,...d};if(typeof document=="undefined")return oe;let p=!1,s=(Se=Ue(a.canvas))!=null?Se:document.getElementById(a.id);if(!s){let e=(De=Ue(a.container))!=null?De:document.body;if(!e)return oe;s=document.createElement("canvas"),s.id=a.id,e.appendChild(s),p=!0}a.className&&s.classList.add(...a.className.split(/\s+/));let F=a.position==="fixed"||a.position==="absolute";Object.assign(s.style,{position:a.position,...F?{top:"0",left:"0",width:"100%",height:"100%"}:{},display:"block",pointerEvents:a.pointerEvents?"auto":"none",zIndex:String(a.zIndex)}),Rt(a.zIndex),G();class k{constructor(){this.id=-1;this.texcoordX=0;this.texcoordY=0;this.prevTexcoordX=0;this.prevTexcoordY=0;this.deltaX=0;this.deltaY=0;this.down=!1;this.moved=!1;this.color=[30,0,300]}}let L=[];L.push(new k);let t,y;try{({gl:t,ext:y}=Ge(s))}catch(e){typeof console!="undefined"&&console.warn("[smokey-fluid-cursor] WebGL is unavailable; the cursor effect is disabled.",e);let r=s,n=p;return{...oe,dispose:()=>{n&&r.remove()},setConfig:o=>{o.zIndex!==void 0&&(r.style.zIndex=String(o.zIndex)),o.pointerEvents!==void 0&&(r.style.pointerEvents=o.pointerEvents?"auto":"none")},get canvas(){return r}}}y.supportLinearFiltering||(a.dyeResolution=512,a.shading=!1);function Ge(e){let r={alpha:!0,depth:!1,stencil:!1,antialias:!1,preserveDrawingBuffer:!1},n=e.getContext("webgl2",r),o=!!n;if(o||(n=e.getContext("webgl",r)||e.getContext("experimental-webgl",r)),!n)throw new Error("WebGL not supported");let i=null,c,u;if(o){let f=n;f.getExtension("EXT_color_buffer_float"),c=!!f.getExtension("OES_texture_float_linear"),u=f.HALF_FLOAT}else{let f=n;if(i=f.getExtension("OES_texture_half_float"),c=!!f.getExtension("OES_texture_half_float_linear"),!i)throw new Error("OES_texture_half_float not supported on WebGL1");u=i.HALF_FLOAT_OES}n.clearColor(0,0,0,1);let m=null,v=null,D=null;if(o){let f=n;m=w(f,f.RGBA16F,f.RGBA,u),v=w(f,f.RG16F,f.RG,u),D=w(f,f.R16F,f.RED,u)}else{let f=n;m=w(f,f.RGBA,f.RGBA,u),v=w(f,f.RGBA,f.RGBA,u),D=w(f,f.RGBA,f.RGBA,u)}return{gl:n,ext:{formatRGBA:m,formatRG:v,formatR:D,halfFloatTexType:u,supportLinearFiltering:c,isWebGL2:o}}}function w(e,r,n,o){if(!Me(e,r,n,o)){if(e.RGBA16F!==void 0){let i=e;switch(r){case i.R16F:return w(i,i.RG16F,i.RG,o);case i.RG16F:return w(i,i.RGBA16F,i.RGBA,o);default:return null}}return null}return{internalFormat:r,format:n}}function Me(e,r,n,o){let i=e.createTexture();if(!i)return!1;e.bindTexture(e.TEXTURE_2D,i),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texImage2D(e.TEXTURE_2D,0,r,4,4,0,n,o,null);let c=e.createFramebuffer();if(!c)return!1;e.bindFramebuffer(e.FRAMEBUFFER,c),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,i,0);let u=e.checkFramebufferStatus(e.FRAMEBUFFER);return e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(c),e.deleteTexture(i),u===e.FRAMEBUFFER_COMPLETE}class ze{constructor(r,n){this.vertexShader=r,this.fragmentShaderSource=n,this.programs={},this.activeProgram=null,this.uniforms={}}setKeywords(r){let n=0;for(let i=0;i<r.length;i++)n+=ct(r[i]);let o=this.programs[n];if(!o){let i=R(t,t.FRAGMENT_SHADER,se(this.fragmentShaderSource,r));o=ie(t,this.vertexShader,i),this.programs[n]=o}o!==this.activeProgram&&(this.uniforms=ae(t,o),this.activeProgram=o)}bind(){this.activeProgram&&t.useProgram(this.activeProgram)}}class S{constructor(r,n){this.program=ie(t,r,n),this.uniforms=ae(t,this.program)}bind(){this.program&&t.useProgram(this.program)}}function ie(e,r,n){let o=e.createProgram();return e.attachShader(o,r),e.attachShader(o,n),e.bindAttribLocation(o,0,"aPosition"),e.linkProgram(o),e.getProgramParameter(o,e.LINK_STATUS)||console.trace(e.getProgramInfoLog(o)),o}function ae(e,r){let n={},o=e.getProgramParameter(r,e.ACTIVE_UNIFORMS);for(let i=0;i<o;i++){let c=e.getActiveUniform(r,i);if(!c)continue;let u=c.name,m=e.getUniformLocation(r,u);m&&(n[u]=m)}return n}function R(e,r,n){let o=e.createShader(r);return e.shaderSource(o,n),e.compileShader(o),e.getShaderParameter(o,e.COMPILE_STATUS)||console.trace(e.getShaderInfoLog(o)),o}function se(e,r){if(!r||r.length===0)return e;let n="";return r.forEach(o=>{n+="#define "+o+`
`}),n+e}let T=R(t,t.VERTEX_SHADER,`precision highp float;
attribute vec2 aPosition;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform vec2 texelSize;
void main () {
vUv = aPosition * 0.5 + 0.5;
vL = vUv - vec2(texelSize.x, 0.0);
vR = vUv + vec2(texelSize.x, 0.0);
vT = vUv + vec2(0.0, texelSize.y);
vB = vUv - vec2(0.0, texelSize.y);
gl_Position = vec4(aPosition, 0.0, 1.0);
}`),Ie=R(t,t.FRAGMENT_SHADER,`precision mediump float;
precision mediump sampler2D;
varying highp vec2 vUv;
uniform sampler2D uTexture;
void main () {
gl_FragColor = texture2D(uTexture, vUv);
}`),Ne=R(t,t.FRAGMENT_SHADER,`precision mediump float;
precision mediump sampler2D;
varying highp vec2 vUv;
uniform sampler2D uTexture;
uniform float value;
void main () {
gl_FragColor = value * texture2D(uTexture, vUv);
}`),Oe=`precision highp float;
precision highp sampler2D;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uTexture;
uniform vec2 texelSize;
void main () {
vec3 c = texture2D(uTexture, vUv).rgb;
#ifdef shading
vec3 lc = texture2D(uTexture, vL).rgb;
vec3 rc = texture2D(uTexture, vR).rgb;
vec3 tc = texture2D(uTexture, vT).rgb;
vec3 bc = texture2D(uTexture, vB).rgb;
float dx = length(rc) - length(lc);
float dy = length(tc) - length(bc);
vec3 n = normalize(vec3(dx, dy, length(texelSize)));
vec3 l = vec3(0.0, 0.0, 1.0);
float diffuse = clamp(dot(n, l) + 0.7, 0.7, 1.0);
c *= diffuse;
#endif
float a = max(c.r, max(c.g, c.b));
gl_FragColor = vec4(c, a);
}`,Xe=R(t,t.FRAGMENT_SHADER,`precision highp float;
precision highp sampler2D;
varying vec2 vUv;
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
void main () {
vec2 p = vUv - point.xy;
p.x *= aspectRatio;
vec3 splat = exp(-dot(p, p) / radius) * color;
vec3 base = texture2D(uTarget, vUv).xyz;
gl_FragColor = vec4(base + splat, 1.0);
}`),Ye=R(t,t.FRAGMENT_SHADER,se(`precision highp float;
precision highp sampler2D;
varying vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform vec2 dyeTexelSize;
uniform float dt;
uniform float dissipation;
vec4 bilerp (sampler2D sam, vec2 uv, vec2 tsize) {
vec2 st = uv / tsize - 0.5;
vec2 iuv = floor(st);
vec2 fuv = fract(st);
vec4 a = texture2D(sam, (iuv + vec2(0.5, 0.5)) * tsize);
vec4 b = texture2D(sam, (iuv + vec2(1.5, 0.5)) * tsize);
vec4 c = texture2D(sam, (iuv + vec2(0.5, 1.5)) * tsize);
vec4 d = texture2D(sam, (iuv + vec2(1.5, 1.5)) * tsize);
return mix(mix(a, b, fuv.x), mix(c, d, fuv.x), fuv.y);
}
void main () {
#ifdef MANUAL_FILTERING
vec2 coord = vUv - dt * bilerp(uVelocity, vUv, texelSize).xy * texelSize;
vec4 result = bilerp(uSource, coord, dyeTexelSize);
#else
vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
vec4 result = texture2D(uSource, coord);
#endif
float decay = 1.0 + dissipation * dt;
gl_FragColor = result / decay;
}`,y.supportLinearFiltering?null:["MANUAL_FILTERING"])),We=R(t,t.FRAGMENT_SHADER,`precision mediump float;
precision mediump sampler2D;
varying highp vec2 vUv;
varying highp vec2 vL;
varying highp vec2 vR;
varying highp vec2 vT;
varying highp vec2 vB;
uniform sampler2D uVelocity;
void main () {
float L = texture2D(uVelocity, vL).x;
float R = texture2D(uVelocity, vR).x;
float T = texture2D(uVelocity, vT).y;
float B = texture2D(uVelocity, vB).y;
vec2 C = texture2D(uVelocity, vUv).xy;
if (vL.x < 0.0) { L = -C.x; }
if (vR.x > 1.0) { R = -C.x; }
if (vT.y > 1.0) { T = -C.y; }
if (vB.y < 0.0) { B = -C.y; }
float div = 0.5 * (R - L + T - B);
gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
}`),He=R(t,t.FRAGMENT_SHADER,`precision mediump float;
precision mediump sampler2D;
varying highp vec2 vUv;
varying highp vec2 vL;
varying highp vec2 vR;
varying highp vec2 vT;
varying highp vec2 vB;
uniform sampler2D uVelocity;
void main () {
float L = texture2D(uVelocity, vL).y;
float R = texture2D(uVelocity, vR).y;
float T = texture2D(uVelocity, vT).x;
float B = texture2D(uVelocity, vB).x;
float vorticity = R - L - T + B;
gl_FragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}`),ke=R(t,t.FRAGMENT_SHADER,`precision highp float;
precision highp sampler2D;
varying vec2 vUv;
varying vec2 vL;
varying vec2 vR;
varying vec2 vT;
varying vec2 vB;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curl;
uniform float dt;
void main () {
float L = texture2D(uCurl, vL).x;
float R = texture2D(uCurl, vR).x;
float T = texture2D(uCurl, vT).x;
float B = texture2D(uCurl, vB).x;
float C = texture2D(uCurl, vUv).x;
vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
force /= length(force) + 0.0001;
force *= curl * C;
force.y *= -1.0;
vec2 velocity = texture2D(uVelocity, vUv).xy;
velocity += force * dt;
velocity = min(max(velocity, -1000.0), 1000.0);
gl_FragColor = vec4(velocity, 0.0, 1.0);
}`),Ve=R(t,t.FRAGMENT_SHADER,`precision mediump float;
precision mediump sampler2D;
varying highp vec2 vUv;
varying highp vec2 vL;
varying highp vec2 vR;
varying highp vec2 vT;
varying highp vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
void main () {
float L = texture2D(uPressure, vL).x;
float R = texture2D(uPressure, vR).x;
float T = texture2D(uPressure, vT).x;
float B = texture2D(uPressure, vB).x;
float C = texture2D(uPressure, vUv).x;
float divergence = texture2D(uDivergence, vUv).x;
float pressure = (L + R + B + T - divergence) * 0.25;
gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
}`),je=R(t,t.FRAGMENT_SHADER,`precision mediump float;
precision mediump sampler2D;
varying highp vec2 vUv;
varying highp vec2 vL;
varying highp vec2 vR;
varying highp vec2 vT;
varying highp vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
void main () {
float L = texture2D(uPressure, vL).x;
float R = texture2D(uPressure, vR).x;
float T = texture2D(uPressure, vT).x;
float B = texture2D(uPressure, vB).x;
vec2 velocity = texture2D(uVelocity, vUv).xy;
velocity.xy -= vec2(R - L, T - B);
gl_FragColor = vec4(velocity, 0.0, 1.0);
}`),x=(()=>{let e=t.createBuffer();t.bindBuffer(t.ARRAY_BUFFER,e),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,-1,1,1,1,1,-1]),t.STATIC_DRAW);let r=t.createBuffer();return t.bindBuffer(t.ELEMENT_ARRAY_BUFFER,r),t.bufferData(t.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,0,2,3]),t.STATIC_DRAW),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0),t.enableVertexAttribArray(0),(n,o=!1)=>{n==null?(t.viewport(0,0,t.drawingBufferWidth,t.drawingBufferHeight),t.bindFramebuffer(t.FRAMEBUFFER,null)):(t.viewport(0,0,n.width,n.height),t.bindFramebuffer(t.FRAMEBUFFER,n.fbo)),o&&(t.clearColor(0,0,0,1),t.clear(t.COLOR_BUFFER_BIT)),t.drawElements(t.TRIANGLES,6,t.UNSIGNED_SHORT,0)}})(),h,l,V,j,P,ue=new S(T,Ie),q=new S(T,Ne),_=new S(T,Xe),E=new S(T,Ye),K=new S(T,We),$=new S(T,He),B=new S(T,ke),M=new S(T,Ve),z=new S(T,je),I=new ze(T,Oe);function J(){let e=Ee(a.simResolution),r=Ee(a.dyeResolution),n=y.halfFloatTexType,o=y.formatRGBA,i=y.formatRG,c=y.formatR,u=y.supportLinearFiltering?t.LINEAR:t.NEAREST;t.disable(t.BLEND),h==null?h=Z(r.width,r.height,o.internalFormat,o.format,n,u):h=ce(h,r.width,r.height,o.internalFormat,o.format,n,u),l==null?l=Z(e.width,e.height,i.internalFormat,i.format,n,u):l=ce(l,e.width,e.height,i.internalFormat,i.format,n,u),V=A(e.width,e.height,c.internalFormat,c.format,n,t.NEAREST),j=A(e.width,e.height,c.internalFormat,c.format,n,t.NEAREST),P=Z(e.width,e.height,c.internalFormat,c.format,n,t.NEAREST)}function A(e,r,n,o,i,c){t.activeTexture(t.TEXTURE0);let u=t.createTexture();t.bindTexture(t.TEXTURE_2D,u),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,c),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,c),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texImage2D(t.TEXTURE_2D,0,n,e,r,0,o,i,null);let m=t.createFramebuffer();t.bindFramebuffer(t.FRAMEBUFFER,m),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,u,0),t.viewport(0,0,e,r),t.clear(t.COLOR_BUFFER_BIT);let v=1/e,D=1/r;return{texture:u,fbo:m,width:e,height:r,texelSizeX:v,texelSizeY:D,attach(f){return t.activeTexture(t.TEXTURE0+f),t.bindTexture(t.TEXTURE_2D,u),f}}}function Z(e,r,n,o,i,c){let u=A(e,r,n,o,i,c),m=A(e,r,n,o,i,c);return{width:e,height:r,texelSizeX:u.texelSizeX,texelSizeY:u.texelSizeY,get read(){return u},set read(v){u=v},get write(){return m},set write(v){m=v},swap(){let v=u;u=m,m=v}}}function qe(e,r,n,o,i,c,u){let m=A(r,n,o,i,c,u);return ue.bind(),t.uniform1i(ue.uniforms.uTexture,e.attach(0)),x(m),m}function ce(e,r,n,o,i,c,u){return e.width===r&&e.height===n||(e.read=qe(e.read,r,n,o,i,c,u),e.write=A(r,n,o,i,c,u),e.width=r,e.height=n,e.texelSizeX=1/r,e.texelSizeY=1/n),e}function Ke(){let e=[];a.shading&&e.push("shading"),I.setKeywords(e)}Ke(),J();let Q=Date.now(),N=0,ee=0;function le(){let e=$e();G()&&J(),Je(e),Ze(),a.paused||Qe(e),fe(null),ee=requestAnimationFrame(le)}function $e(){let e=Date.now(),r=(e-Q)/1e3;return r=Math.min(r,.016666),Q=e,r}function G(){let e=b(s.clientWidth),r=b(s.clientHeight);return s.width!==e||s.height!==r?(s.width=e,s.height=r,!0):!1}function Je(e){N+=e*a.colorUpdateSpeed,N>=1&&(N=ut(N,0,1),L.forEach(r=>{r.color=Re(O())}))}function Ze(){L.forEach(e=>{e.moved&&(e.moved=!1,tt(e))})}function Qe(e){t.disable(t.BLEND),$.bind(),t.uniform2f($.uniforms.texelSize,l.texelSizeX,l.texelSizeY),t.uniform1i($.uniforms.uVelocity,l.read.attach(0)),x(j),B.bind(),t.uniform2f(B.uniforms.texelSize,l.texelSizeX,l.texelSizeY),t.uniform1i(B.uniforms.uVelocity,l.read.attach(0)),t.uniform1i(B.uniforms.uCurl,j.attach(1)),t.uniform1f(B.uniforms.curl,a.curl),t.uniform1f(B.uniforms.dt,e),x(l.write),l.swap(),K.bind(),t.uniform2f(K.uniforms.texelSize,l.texelSizeX,l.texelSizeY),t.uniform1i(K.uniforms.uVelocity,l.read.attach(0)),x(V),q.bind(),t.uniform1i(q.uniforms.uTexture,P.read.attach(0)),t.uniform1f(q.uniforms.value,a.pressure),x(P.write),P.swap(),M.bind(),t.uniform2f(M.uniforms.texelSize,l.texelSizeX,l.texelSizeY),t.uniform1i(M.uniforms.uDivergence,V.attach(0));for(let n=0;n<a.pressureIteration;n++)t.uniform1i(M.uniforms.uPressure,P.read.attach(1)),x(P.write),P.swap();z.bind(),t.uniform2f(z.uniforms.texelSize,l.texelSizeX,l.texelSizeY),t.uniform1i(z.uniforms.uPressure,P.read.attach(0)),t.uniform1i(z.uniforms.uVelocity,l.read.attach(1)),x(l.write),l.swap(),E.bind(),t.uniform2f(E.uniforms.texelSize,l.texelSizeX,l.texelSizeY),y.supportLinearFiltering||t.uniform2f(E.uniforms.dyeTexelSize,l.texelSizeX,l.texelSizeY);let r=l.read.attach(0);t.uniform1i(E.uniforms.uVelocity,r),t.uniform1i(E.uniforms.uSource,r),t.uniform1f(E.uniforms.dt,e),t.uniform1f(E.uniforms.dissipation,a.velocityDissipation),x(l.write),l.swap(),y.supportLinearFiltering||t.uniform2f(E.uniforms.dyeTexelSize,h.texelSizeX,h.texelSizeY),t.uniform1i(E.uniforms.uVelocity,l.read.attach(0)),t.uniform1i(E.uniforms.uSource,h.read.attach(1)),t.uniform1f(E.uniforms.dissipation,a.densityDissipation),x(h.write),h.swap()}function fe(e){t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.enable(t.BLEND),et(e)}function et(e){let r=e==null?t.drawingBufferWidth:e.width,n=e==null?t.drawingBufferHeight:e.height;I.bind(),a.shading&&t.uniform2f(I.uniforms.texelSize,1/r,1/n),t.uniform1i(I.uniforms.uTexture,h.read.attach(0)),x(e)}function tt(e){let r=e.deltaX*a.splatForce,n=e.deltaY*a.splatForce,o=at(e.color);te(e.texcoordX,e.texcoordY,r,n,o)}function de(e){let r=O();r.r*=10,r.g*=10,r.b*=10;let n=10*(Math.random()-.5),o=30*(Math.random()-.5);te(e.texcoordX,e.texcoordY,n,o,r)}function te(e,r,n,o,i){_.bind(),t.uniform1i(_.uniforms.uTarget,l.read.attach(0)),t.uniform1f(_.uniforms.aspectRatio,s.width/s.height),t.uniform2f(_.uniforms.point,e,r),t.uniform3f(_.uniforms.color,n,o,0),t.uniform1f(_.uniforms.radius,rt(a.splatRadius/100)),x(l.write),l.swap(),t.uniform1i(_.uniforms.uTarget,h.read.attach(0)),t.uniform3f(_.uniforms.color,i.r,i.g,i.b),x(h.write),h.swap()}function rt(e){let r=s.width/s.height;return r>1&&(e*=r),e}let me=e=>{let r=L[0],n=s.getBoundingClientRect(),o=b(e.clientX-n.left),i=b(e.clientY-n.top);xe(r,-1,o,i),de(r)},ve=e=>{let r=L[0],n=s.getBoundingClientRect(),o=b(e.clientX-n.left),i=b(e.clientY-n.top),c=r.color;be(r,o,i,c)},pe=e=>{let r=e.targetTouches,n=s.getBoundingClientRect(),o=L[0];for(let i=0;i<r.length;i++){let c=b(r[i].clientX-n.left),u=b(r[i].clientY-n.top);xe(o,r[i].identifier,c,u),de(o)}},he=e=>{e.preventDefault();let r=e.targetTouches,n=s.getBoundingClientRect(),o=L[0];for(let i=0;i<r.length;i++){let c=b(r[i].clientX-n.left),u=b(r[i].clientY-n.top);be(o,c,u,o.color)}},ge=e=>{let r=e.changedTouches,n=L[0];for(let o=0;o<r.length;o++)nt(n)};window.addEventListener("mousedown",me),window.addEventListener("mousemove",ve),window.addEventListener("touchstart",pe),window.addEventListener("touchmove",he,{passive:!1}),window.addEventListener("touchend",ge);function xe(e,r,n,o){e.id=r,e.down=!0,e.moved=!1,e.texcoordX=n/s.width,e.texcoordY=1-o/s.height,e.prevTexcoordX=e.texcoordX,e.prevTexcoordY=e.texcoordY,e.deltaX=0,e.deltaY=0,e.color=Re(O())}function be(e,r,n,o){e.prevTexcoordX=e.texcoordX,e.prevTexcoordY=e.texcoordY,e.texcoordX=r/s.width,e.texcoordY=1-n/s.height,e.deltaX=ot(e.texcoordX-e.prevTexcoordX),e.deltaY=it(e.texcoordY-e.prevTexcoordY),e.moved=Math.abs(e.deltaX)>0||Math.abs(e.deltaY)>0,e.color=o}function nt(e){e.down=!1}function ot(e){let r=s.width/s.height;return r<1&&(e*=r),e}function it(e){let r=s.width/s.height;return r>1&&(e/=r),e}function O(){let e=a.colorIntensity,r=a.palette;if(r&&r.length>0){let o=r[Math.floor(Math.random()*r.length)],i=bt(o);if(i)return{r:i.r*e,g:i.g*e,b:i.b*e}}let n=st(Math.random(),1,1);return n.r*=e,n.g*=e,n.b*=e,n}function Re(e){return[e.r,e.g,e.b]}function at(e){return{r:e[0],g:e[1],b:e[2]}}function st(e,r,n){let o=0,i=0,c=0,u=Math.floor(e*6),m=e*6-u,v=n*(1-r),D=n*(1-m*r),f=n*(1-(1-m)*r);switch(u%6){case 0:o=n,i=f,c=v;break;case 1:o=D,i=n,c=v;break;case 2:o=v,i=n,c=f;break;case 3:o=v,i=D,c=n;break;case 4:o=f,i=v,c=n;break;case 5:o=n,i=v,c=D;break}return{r:o,g:i,b:c}}function ut(e,r,n){let o=n-r;return o===0?r:(e-r)%o+r}function Ee(e){let r=t.drawingBufferWidth/t.drawingBufferHeight;r<1&&(r=1/r);let n=Math.round(e),o=Math.round(e*r);return t.drawingBufferWidth>t.drawingBufferHeight?{width:o,height:n}:{width:n,height:o}}function b(e){let r=Math.min(window.devicePixelRatio||1,Math.max(1,a.maxDpr));return Math.floor(e*r)}function ct(e){if(e.length===0)return 0;let r=0;for(let n=0;n<e.length;n++)r=(r<<5)-r+e.charCodeAt(n),r|=0;return r}function lt(){var e,r;re||(re=!0,W(),window.removeEventListener("mousedown",me),window.removeEventListener("mousemove",ve),window.removeEventListener("touchstart",pe),window.removeEventListener("touchmove",he),window.removeEventListener("touchend",ge),window.removeEventListener("resize",Te),document.removeEventListener("visibilitychange",ye),(e=g==null?void 0:g.removeEventListener)==null||e.call(g,"change",Fe),C==null||C.disconnect(),p&&(s==null||s.remove()),(r=t.getExtension("WEBGL_lose_context"))==null||r.loseContext())}let re=!1,X=!1;function Y(){X||re||(X=!0,Q=Date.now(),ee=requestAnimationFrame(le))}function W(){X=!1,cancelAnimationFrame(ee)}let ye=()=>{a.pauseOnHidden&&(document.hidden?W():U||Y())},Te=()=>G(),C=typeof ResizeObserver!="undefined"?new ResizeObserver(()=>G()):null;C==null||C.observe(s);let g=typeof window.matchMedia=="function"?window.matchMedia("(prefers-reduced-motion: reduce)"):null,Fe=()=>{a.respectReducedMotion&&(g!=null&&g.matches?W():U||Y())},U=!1;return window.addEventListener("resize",Te),document.addEventListener("visibilitychange",ye),(Le=g==null?void 0:g.addEventListener)==null||Le.call(g,"change",Fe),a.respectReducedMotion&&Et()?(U=!0,fe(null)):Y(),{dispose:lt,pause(){U=!0,W()},resume(){U=!1,Y()},isPaused:()=>U||!X,setConfig(e){let r=e.simResolution!==void 0&&e.simResolution!==a.simResolution||e.dyeResolution!==void 0&&e.dyeResolution!==a.dyeResolution;Object.assign(a,e),e.maxDpr!==void 0&&G(),r&&J(),e.zIndex!==void 0&&(s.style.zIndex=String(e.zIndex)),e.pointerEvents!==void 0&&(s.style.pointerEvents=e.pointerEvents?"auto":"none")},splat(e,r,n){let o=s.getBoundingClientRect(),i=b(e),c=b(r),u=n!=null?n:O();te(i,s.height-c,0,0,u)},get canvas(){return s}}};return ht(Tt);})();
