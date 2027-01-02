// Folio 1.1.0 | generated from src/export/index.ts | npm run build

function J(t){return/^(?:con|prn|aux|nul|conin\$|conout\$|(?:com|lpt)[1-9¹²³]) *(?:\.|$)/i.test(t)}function B(t){return t.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g," ").replace(/ {2,}/g," ").trimStart().slice(0,80).replace(/[\ud800-\udbff]$/,"").replace(/[\s.]+$/,"")}function M(t,r="画页"){let o=B(t)||B(r)||"画页";return J(o)?"_"+o:o}function H(t,r){let o=document.createElement("a");o.href=URL.createObjectURL(t),o.download=r,document.body.append(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(o.href),3e4)}var P="/dsh-folio/fonts/";var D=/^(?:GreatVibes-Regular|NotoSansCJKsc-(?:Regular|Light|Bold)|MaShanZheng-Regular|LXGWWenKaiGBLite-(?:Regular|Light))-Subset\.woff2$/;async function Q(t,r){let o=AbortSignal.timeout(6500),n=await fetch(t,{signal:r?AbortSignal.any([r,o]):o,redirect:"error"});if(!n.ok||n.redirected)throw Error("字体不可用");if(t.startsWith(P)&&n.headers.get("X-Folio-Bundled")!=="1")throw Error("导出时只能嵌入画页内置字体");let i=await n.arrayBuffer();if(i.byteLength>16*1024*1024)throw Error("字体过大");return new Promise((e,s)=>{let a=new FileReader;a.onerror=s,a.onload=()=>e(String(a.result)),a.readAsDataURL(new Blob([i],{type:"font/woff2"}))})}async function N(t,r){let o=/url\(\s*(['"]?)(\/dsh-folio\/(?:fonts\/[\w-]+|vendor\/fonts\/KaTeX_[\w-]+)\.woff2)\1\s*\)/g,n=new Set(Array.from(t.matchAll(o),e=>e[2]).filter(e=>e.startsWith("/dsh-folio/vendor/fonts/")||D.test(e.slice(P.length)))),i=new Map;return await Promise.all([...n].map(async e=>{try{i.set(e,await Q(e,r))}catch{r?.throwIfAborted()}})),{css:t.replace(o,(e,s,a)=>i.has(a)?"url("+i.get(a)+")":'local("")'),skipped:i.size!==n.size,licensed:i.size>0||t.includes("FolioKaTeX_")}}var V=`Folio · 画页 | Font and math rendering notices

These notices cover the fonts and KaTeX resources that Folio may include
in a card. The resources actually used depend on the card. The SIL Open
Font License applies to the fonts and the KaTeX glyphs identified below.
The KaTeX stylesheet has a separate MIT license. Both texts follow.

Text fonts — WOFF2 subsets
==========================

The seven text fonts below are subsets derived from the indicated versions.
Folio distributes them with a -Subset suffix in their filenames. The notices
preserve the copyright statements from both the embedded font metadata
and the corresponding upstream licenses where those differ.

Great Vibes 1.103
  GreatVibes-Regular-Subset.woff2
  Copyright 2010 The Great Vibes Pro Project Authors (https://github.com/googlefonts/great-vibes)
  Copyright 2015 The Great Vibes Pro Project Authors (https://github.com/googlefonts/great-vibes)
  https://github.com/googlefonts/great-vibes/blob/v1.103/OFL.txt

Ma Shan Zheng 2.003
  MaShanZheng-Regular-Subset.woff2
  Copyright 2018 The MaShanZheng Project Authors (https://github.com/googlefonts/mashanzheng)
  Copyright 2018 The Ma Shan Zheng Project Authors (https://github.com/googlefonts/mashanzheng)
  Trademark of zhongqifont shanghai
  https://github.com/googlefonts/mashanzheng/blob/72c50ec001cea63d223d35562eeb2ba42f0fe67a/OFL.txt

Noto Sans CJK SC 2.004
  NotoSansCJKsc-Regular-Subset.woff2
  NotoSansCJKsc-Light-Subset.woff2
  NotoSansCJKsc-Bold-Subset.woff2
  © 2014-2021 Adobe (http://www.adobe.com/).
  Noto is a trademark of Google Inc.
  https://github.com/notofonts/noto-cjk/blob/Sans2.004/LICENSE

LXGW WenKai GB Lite 1.522
  LXGWWenKaiGBLite-Regular-Subset.woff2
  LXGWWenKaiGBLite-Light-Subset.woff2
  Copyright 2022-2026 LXGW (https://github.com/lxgw/LxgwWenKaiGB-Lite)
  Copyright 2024-2026 LXGW (https://github.com/lxgw/LxgwWenkaiGB-Lite)
  Copyright 2020 The Klee Project Authors (https://github.com/fontworks-fonts/Klee)
  https://github.com/lxgw/LxgwWenKaiGB-Lite/blob/v1.522/OFL.txt

KaTeX 0.19.1 — unmodified WOFF2 files and adapted SVG glyphs
===========================================================

The twenty font files come from the katex distribution, dist/fonts.
https://github.com/KaTeX/KaTeX/tree/v0.19.1/src/fonts

Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2018 Khan Academy (<www.khanacademy.org>),
with Reserved Font Names KaTeX_AMS, KaTeX_Caligraphic, KaTeX_Fraktur,
KaTeX_Main, KaTeX_Math, KaTeX_SansSerif, KaTeX_Script, KaTeX_Size1,
KaTeX_Size2, KaTeX_Size3, KaTeX_Size4, KaTeX_Typewriter.

KaTeX also adapts some SVG images from these fonts.
Copyright (c) 2009-2010, Design Science, Inc. (<www.mathjax.org>)
Copyright (c) 2014-2017 Khan Academy (<www.khanacademy.org>)
https://github.com/KaTeX/KaTeX/blob/v0.19.1/src/stretchy.ts#L72-L76

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://openfontlicense.org

-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

KaTeX 0.19.1 — software and stylesheet
======================================

Folio adapts the KaTeX stylesheet for scoped font families and WOFF2 URLs.
https://github.com/KaTeX/KaTeX/blob/v0.19.1/LICENSE

The MIT License (MIT)

Copyright (c) 2013-2020 Khan Academy and other contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;async function k(t,r,o=!1){if(!t||!t.isConnected)throw Error("卡片尚未就绪");let n=document,i=[t,...t.querySelectorAll("*")];if(i.length>12e3)throw Error("内容过长，请下载 HTML");n.fonts&&await Promise.race([n.fonts.ready,new Promise(b=>setTimeout(b,1500))]);let e=Math.max(t.scrollWidth,t.offsetWidth),s=Math.max(t.scrollHeight,t.offsetHeight);if(e<1||s<1)throw Error("请切换到渲染视图后再导出");let a=Math.min(2,8192/e,(o?16384:8192)/s,Math.sqrt(16e6/(e*s)));if(a<.35)throw Error("卡片尺寸过大，请下载 HTML");let l=n.implementation.createHTMLDocument(""),u=l.importNode(t,!0),f=[u,...u.querySelectorAll("*")],c=!1,m=[],h="fill fill-rule fill-opacity stroke stroke-width stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset stroke-opacity text-anchor dominant-baseline stop-color stop-opacity paint-order marker-start marker-mid marker-end vector-effect shape-rendering clip-rule mask-image".split(" "),w="display visibility opacity transform transform-origin transform-box color clip-path filter isolation font-family font-size font-weight font-style letter-spacing word-spacing text-decoration writing-mode white-space text-shadow direction text-transform width height".split(" ").concat(h),g="display position top bottom left right z-index isolation box-sizing width height min-width min-height max-width max-height margin padding float clear overflow overflow-wrap white-space vertical-align visibility opacity transform transform-origin background background-clip box-shadow border border-radius border-top border-right border-bottom border-left outline outline-offset table-layout border-spacing border-collapse text-align text-decoration text-indent text-shadow font-family font-size font-weight font-style font-variant-numeric line-height letter-spacing word-spacing word-break list-style-type list-style-position writing-mode text-orientation text-transform direction color text-overflow -webkit-text-fill-color flex flex-flow justify-content justify-items align-content align-items align-self justify-self order gap grid-template-columns grid-template-rows grid-auto-flow grid-column grid-row object-fit object-position aspect-ratio clip-path filter".split(" ").concat(h);function v(b,d,p=g){for(let y of p){let E=b.getPropertyValue(y);if(!(!E||E==="none"&&["filter","box-shadow","text-shadow","clip-path","transform","mask-image"].includes(y))){if(E.includes("url(")&&(E=E.replace(/url\(["']?[^"')#]*#([^"')]+)["']?\)/g,"url(#$1)"),/url\(["']?(?!#|data:image\/)[a-z/]/i.test(E))){c=!0;continue}d.setProperty(y,E)}}}for(let b=0;b<i.length;b++){let d=i[b],p=f[b],y=d.localName;if(d.hasAttribute("data-folio-inspect")||d.classList.contains("vcp-mermaid-toolbar")||/^(?:script|style|link|base|meta|object|embed|iframe|frame|noscript|template|audio|source)$/i.test(y)){y==="iframe"&&(c=!0),p.remove();continue}if(!p.style||!d.isConnected)continue;if(d instanceof HTMLImageElement||d instanceof HTMLCanvasElement||d instanceof HTMLVideoElement){let I=l.createElement("img");try{let R=d instanceof HTMLImageElement?d.naturalWidth:d instanceof HTMLVideoElement?d.videoWidth:d.width,C=d instanceof HTMLImageElement?d.naturalHeight:d instanceof HTMLVideoElement?d.videoHeight:d.height;if(!R||!C||R*C>16e6)throw Error("image size");if(d instanceof HTMLImageElement&&/^data:image\/jpeg;base64,\/9j\//i.test(d.currentSrc))I.src=d.currentSrc;else{let L=n.createElement("canvas");try{L.width=R,L.height=C,L.getContext("2d").drawImage(d,0,0),I.src=L.toDataURL("image/png")}finally{L.width=L.height=0}}}catch{c=!0,I.alt=d.getAttribute("alt")||"图片未嵌入"}p.replaceWith(I),p=I}for(let I of p.getAttributeNames()){let R=p.getAttribute(I)||"";(/^(?:on|style$|srcdoc$|srcset$|autofocus$|nonce$|action$|formaction$)/i.test(I)||/^(?:src|href|xlink:href)$/i.test(I)&&!/^(?:#|data:image\/)/i.test(R))&&(y==="image"&&(c=!0),p.removeAttribute(I))}d instanceof HTMLInputElement?(p.setAttribute("value",d.type==="password"||d.type==="file"?"":d.value),p.toggleAttribute("checked",d.checked)):d instanceof HTMLTextAreaElement?p.textContent=d.value:d instanceof HTMLOptionElement&&p.toggleAttribute("selected",d.selected);let E=getComputedStyle(d),O=d instanceof SVGElement;if(v(E,p.style,O&&y!=="svg"?w:g),b===0&&(p.style.margin="0",p.style.position="relative",p.style.inset="auto",p.style.transform="none",(e>t.offsetWidth||s>t.offsetHeight)&&(p.style.overflow="visible")),!(y==="canvas"||y==="img"||O))for(let I of["::before","::after"]){let R=getComputedStyle(d,I);if(!R.content||R.content==="none"||R.content==="normal"||R.content.includes("url("))continue;let C=l.createElement("span").style;C.content=R.content,v(R,C),p.setAttribute("data-png-el",String(b)),m.push('[data-png-el="'+b+'"]'+I+"{"+C.cssText+"}")}}let x=l.createElement("div"),A=l.createElement("style");if(A.textContent=(r||"")+m.join(`
`),u.localName==="body"){let b=l.createElement("div");b.style.cssText=u.style.cssText,b.append(...Array.from(u.childNodes)),x.append(A,b)}else x.append(A,u);let S=new XMLSerializer().serializeToString(x);if(S.length>32e6)throw Error("内容过长，请下载 HTML");async function T(b){let d='<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.max(1,Math.floor(e*b))+'" height="'+Math.max(1,Math.floor(s*b))+'" viewBox="0 0 '+e+" "+s+'"><foreignObject x="0" y="0" width="100%" height="100%">'+S+"</foreignObject></svg>",p=new Image;p.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(d),await p.decode();let y=n.createElement("canvas");try{y.width=p.naturalWidth,y.height=p.naturalHeight,y.getContext("2d").drawImage(p,0,0);let E=await new Promise(O=>y.toBlob(O,"image/png"));if(!E)throw Error("浏览器无法生成图片");return{blob:E,skipped:c}}finally{y.width=y.height=0}}if(o&&s*a>8192)try{return await T(a)}catch{return T(8192/s)}return T(a)}async function z(t){let r=t.contentWindow;if(!r||!t.isConnected)throw Error("交互卡片已关闭");let o=new MessageChannel,n=o.port1;try{return await new Promise((i,e)=>{let s=window.setTimeout(()=>e(new Error("交互卡片导出超时，请重试")),12e3);n.onmessage=function(a){window.clearTimeout(s);let{blob:l,skipped:u}=a.data||{};!t.isConnected||t.contentWindow!==r||!(l instanceof Blob)||l.type!=="image/png"||!l.size||l.size>64e6?e(new Error("无法导出交互卡片，请下载 HTML")):i({blob:l,skipped:!!u})},r.postMessage({vcp:"snapshot"},"*",[o.port2])})}finally{n.close()}}var K=`MIT License

Copyright (c) 2026 Lanxi / dsh-raw-html-v2 contributors
Copyright (c) 2026 Duuck-D

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
`;function F(t){return t.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function G(t){let r="margin:1rem;font:13px/1.6 system-ui,sans-serif",o=n=>'<pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+F(n)+"</pre>";return'<details data-folio-code-license style="'+r+'"><summary>画页代码许可</summary><p>以下 MIT 许可仅适用于画页随文件提供的代码和样式，不涵盖作品内容或第三方资源。</p>'+o(K)+"</details>"+(t?'<details data-folio-licenses style="'+r+'"><summary>字体与公式排版许可</summary>'+o(t)+"</details>":"")}function re(t){window.addEventListener("message",async r=>{if(r.source!==parent||r.data?.vcp!=="snapshot"||r.ports.length!==1)return;let o=r.ports[0];try{o.postMessage(await t(document.body,""))}catch{o.postMessage({error:!0})}finally{o.close()}}),Object.defineProperty(window,"input",{configurable:!0,writable:!0,value:r=>{typeof r=="string"&&r.length<=2e3&&parent.postMessage({vcp:"input",text:r},"*")}}),addEventListener("DOMContentLoaded",()=>{let r=0,o=()=>{let n=document.body;if(!n)return;let i=Math.ceil(Math.max(n.scrollHeight,n.getBoundingClientRect().height));i!==r&&parent.postMessage({vcp:"size",height:i},"*"),r=i};o(),window.ResizeObserver&&document.body&&new ResizeObserver(o).observe(document.body),window.addEventListener("load",o)})}function oe(t,r){return'<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob: https:; font-src data:; media-src data: blob:; base-uri 'none'; form-action 'none'"+'"><meta name="referrer" content="no-referrer"><style>body{margin:0;display:flow-root;font:16px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}:where(body:has(> #vcp-root)){container:folio-card / inline-size}img,canvas,svg{max-width:100%}'+r+"</style><script>("+re.toString()+")("+k.toString()+")<\/script>"+t.replace(/^\s*<!doctype[^>]*>/i,"")}function _(t,r){if(t.length<2||t.length>12)throw Error("请选择 2 至 12 张卡片");if(!Number.isInteger(r)||r<0||r>64)throw Error("请调整卡片间距");let o=0,n=r*(t.length-1);for(let l of t){if(![l.width,l.height].every(u=>Number.isSafeInteger(u)&&u>0))throw Error("有卡片无法获取尺寸，请重新选择");o=Math.max(o,l.width),n+=l.height}let i=Math.min(2,8192/o,8192/n,Math.sqrt(16e6/(o*n)));if(i<.5)throw Error("长图尺寸过大，请减少卡片或缩小间距");let e=l=>Math.floor(l*i),s=0,a=t.map(l=>{let u=e(s),f=e(l.width),c=e(s+l.height)-u;if(!f||!c)throw Error("有卡片缩小后无法显示，请减少卡片");return s+=l.height+r,{x:Math.floor((e(o)-f)/2),y:u,width:f,height:c}});return{width:e(o),height:e(n),scale:i,slots:a}}var ae=/^data-(?:value|previous|total|x|folio-(?:bars|trend|metric|aggregate|issue|bind|item|for|key|static)|vcp-(?:style|preset|title|accent|grid|metric|mode|movement|number|soul|track))$/;function q(t,r){let o=t.staticCard(r.source,r.page,!0);for(let e of[o,...o.querySelectorAll("*")])for(let s of e.getAttributeNames())s.startsWith("data-")&&!ae.test(s)&&e.removeAttribute(s);let n=o.cloneNode(!0);for(let e of n.querySelectorAll("style"))e.remove();if(!n.textContent?.trim()&&!n.querySelector("svg,img[src],hr"))throw Error("这张卡需要脚本或外部资源，无法保存可阅读的静态副本。");let i=r.personal&&!/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(r.personal.css)?{label:r.personal.label,css:r.personal.css}:void 0;return{root:o,frame:{source:o.outerHTML,override:r.override||"",personal:i,streaming:!1,page:!1}}}async function U(t,r){let o=t.shadowRoot,n=o?.getElementById("vcp-root");if(!o||!n)return;let i=document.createElement("style");i.dataset.folioLayer="still",i.textContent="@layer folio-still { *,*::before,*::after,*::marker { animation:none!important;transition:none!important;scroll-behavior:auto!important } }",o.prepend(i);for(let e of[n,...n.querySelectorAll("[style]")])for(let s of Array.from(e.style||[]))/^(?:-webkit-)?(?:animation|transition)(?:-|$)/.test(s)&&e.style.removeProperty(s);for(let e of n.querySelectorAll("marquee")){let s=document.createElement("div");for(let a of e.attributes)/^(class|id|style|title|dir|lang|role|aria-[\w-]+)$/.test(a.name)&&s.setAttribute(a.name,a.value);s.append(...e.childNodes),e.replaceWith(s)}for(let e of n.querySelectorAll("img[src]"))if(/^data:image\/(?:gif|png|webp);base64,/i.test(e.src)){if(!/image\/gif;/i.test(e.src))try{let s=atob(e.src.slice(e.src.indexOf(",")+1));if(!s.includes("acTL")&&!s.includes("ANIM")&&!s.startsWith("GIF8"))continue}catch{}r.throwIfAborted(),e.loading="eager";try{await e.decode(),r.throwIfAborted();let{naturalWidth:s,naturalHeight:a}=e;if(!s||!a||s*a>16e6||Math.max(s,a)>16384)throw Error("图片过大。");let l=document.createElement("canvas");l.width=s,l.height=a;let u=l.getContext("2d");if(!u)throw Error("无法固定图片。");u.drawImage(e,0,0),e.src=l.toDataURL(),l.width=l.height=0,await e.decode()}catch{r.throwIfAborted(),e.alt||="此图片无法静态显示",e.removeAttribute("src")}}}function X({read:t,engine:r,catalog:o,signal:n},i){let e;return async function(a,l){n.throwIfAborted();let u=await t(a);n.throwIfAborted();let f=q(r,u),c=f.root.querySelectorAll("details:not([open])");if(i&&c.length){for(let S of c)S.setAttribute("open","");f.frame.source=f.root.outerHTML}let m=document.createElement("div"),h="",w=!1,g=r.mount(m,{call:async()=>{throw Error("导出仅使用离线内容。")},reply:()=>!1},S=>{h=S.failure||"",w||=S.warnings.length>0},{readOnly:!0,offline:!0,collect:()=>{}}),v=0,x,A=new Promise((S,T)=>{x=()=>T(n.reason),n.addEventListener("abort",x,{once:!0}),v=window.setTimeout(()=>T(Error("静态排版超时，请重试。")),15e3)});try{g.update({...f.frame,catalog:o}),await Promise.race([g.settle(),A]),n.throwIfAborted();let S=m.shadowRoot,T=S.getElementById("vcp-root");if(h||!T)throw Error("有作品未能生成静态卡面。");if(T.querySelectorAll("*").length>=12e3)throw Error("单张作品过长，请减少内容后重试。");let b=S.querySelector('style[data-folio-layer="media"]'),d=/@font-face\s*\{[^}]*\}/g,p=b.textContent||"",y=p.match(d)?.join(`
`);y&&(b.textContent=p.replace(d,""),e??=await N(y,n),w||=e.skipped),await Promise.race([U(m,n),A]),n.throwIfAborted();let E=y&&e?e.css:"";return await Promise.race([l({root:T,shadow:S,expandable:!!c.length,fonts:E,skipped:w}),A])}finally{clearTimeout(v),n.removeEventListener("abort",x),g.destroy(),m.remove()}}}async function le(t,r,o,n="poster"){let{items:i,signal:e}=t,s=X(t,r);if(i.length<2||i.length>12||new Set(i.map(u=>u.id)).size!==i.length)throw Error("请选择 2 至 "+12+" 张不同的卡片");let a=new Map,l=0;for(let u of i){let f=await s(u,async({root:c,shadow:m,fonts:h,expandable:w,skipped:g})=>{let v=m.host;v.style.cssText="position:fixed;left:-16000px;top:0;width:760px;max-width:none;contain:layout paint;pointer-events:none;color:#1c2c34;color-scheme:light",v.inert=!0,document.body.append(v);for(let T of c.querySelectorAll("img[src]"))T.loading="eager",await T.decode().catch(()=>{}),e.throwIfAborted();let x=Math.max(c.scrollWidth,c.offsetWidth),A=Math.max(c.scrollHeight,c.offsetHeight);if(!x||!A)throw Error("有卡片没有可显示的静态内容，请重新选择");if(Math.max(x,A)>16384||x*A>64e6)throw Error("单张卡片过大，请重新选择");let S=await k(c,h,n==="pdf").catch(()=>{throw Error("卡片无法生成图片，请检查内容或尺寸")});return{...S,width:x,height:A,expandable:w,skipped:g||S.skipped}});if(e.throwIfAborted(),l+=f.blob.size,l>32*1024*1024)throw Error("图片占用空间过大，请减少卡片");a.set(u.id,f),o(a.size)}return a}async function ce(t,r,o){o.throwIfAborted();let{width:n,height:i,slots:e,scale:s}=_(t,r),a=document.createElement("canvas");a.width=n,a.height=i;try{let l=a.getContext("2d",{alpha:!1});if(!l)throw Error("浏览器无法合并图片");l.fillStyle="#fff",l.fillRect(0,0,n,i),l.imageSmoothingQuality="high";for(let[f,c]of e.entries()){let m=await createImageBitmap(t[f].blob);try{o.throwIfAborted(),l.drawImage(m,c.x,c.y,c.width,c.height)}finally{m.close()}}let u=await new Promise(f=>a.toBlob(f,"image/png"));if(o.throwIfAborted(),!u)throw Error("浏览器无法生成图片，请减少卡片");return{blob:u,width:n,height:i,scaled:s<2,skipped:t.some(f=>f.skipped)}}finally{a.width=a.height=0}}function Y(t){let r=t.cloneNode(!0),o="input,textarea,option",n=t.querySelectorAll(o);r.querySelectorAll(o).forEach((i,e)=>{let s=n[e];s instanceof HTMLInputElement?(i.setAttribute("value",["password","file"].includes(s.type)?"":s.value),i.toggleAttribute("checked",s.checked)):s instanceof HTMLTextAreaElement?i.textContent=s.value:i.toggleAttribute("selected",s.selected)}),r.querySelectorAll("[data-folio-inspect]").forEach(i=>i.remove());for(let i of r.querySelectorAll("[data-folio-linked]"))i.removeAttribute("data-folio-linked");return r.querySelectorAll(".vcp-mermaid-toolbar,[data-folio-reply]").forEach(i=>{i.classList.contains("vcp-mermaid-toolbar")?i.remove():i.removeAttribute("data-folio-reply")}),r.outerHTML}function W(t,r,o,{interactive:n=!1,licensed:i=!1}={}){return'<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">'+(n?"":'<meta http-equiv="Content-Security-Policy" content="'+"script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; font-src data:"+'">')+"<title>"+F(t)+"</title><style>body{margin:0}"+o.replace(/<\/style/gi,"\\3c /style")+"</style></head><body><div data-folio-stage>"+r+"</div>"+G(i?V:void 0)+"</body></html>"}function Z(t,r,o){let n=[];for(let i of t.children){if(!(i instanceof HTMLStyleElement))continue;let e=i.dataset.folioLayer;if(!e||e==="controls")continue;let s=i.textContent||"";if(e==="media"||e==="personal-fonts")s=s.replace(/@font-face\s*\{[^}]*\}/g,a=>(o.add(a),""));else if(r==="png")continue;n.push(s)}return n.join(`
`)}async function At(t,r,o,n,i){let e=o.trim()||"画页",s=t.querySelector("iframe"),a=t.shadowRoot,l=a?.getElementById("vcp-root"),u=!1,f;if(s)if(r==="png"){let c=await z(s);f=c.blob,u=c.skipped}else{let c=s.cloneNode(!1);c.style.cssText="width:100%;height:100dvh;display:block;border:none",f=new Blob([W(e,c.outerHTML,"",{interactive:!0})],{type:"text/html;charset=utf-8"})}else if(a&&l){let c=new Set,m=Z(a,r,c),h=await N([...c].join(`
`),n),w=h.css+`
`+m;if(n.aborted)return!1;if(u=h.skipped,r==="png"){let g=await k(l,w);f=g.blob,u||=g.skipped}else f=new Blob([W(e,Y(l),w,{licensed:h.licensed})],{type:"text/html;charset=utf-8"})}else throw Error("卡片尚未就绪");return!t.isConnected||n.aborted||i&&(await i(),!t.isConnected||n.aborted)?!1:(H(f,M(e)+"."+r),u)}async function Rt(t,r,o,n){let i=o.trim()||"画页",e=new Set,s=t.map(({host:m,title:h})=>{let w=m.shadowRoot,g=w?.getElementById("vcp-root");if(!w||!g)throw Error("原卡尚未就绪");return{root:g,title:h,rules:Z(w,r,e)}}),a=await N([...e].join(`
`),n);if(n.aborted)return!1;let l=a.skipped,u=[],f=[],c=t[0].host.getBoundingClientRect().top<t[1].host.getBoundingClientRect().top-20;try{for(let{root:h,title:w,rules:g}of s){if(n.aborted)return!1;if(r==="html"){let v=g.replace(/<\/style/gi,"\\3c /style");u.push("<article><h2>"+F(w)+'</h2><div><template shadowrootmode="open"><style>'+v+"</style><div data-folio-stage>"+Y(h)+"</div></template></div></article>")}else{let v=await k(h,a.css+`
`+g);if(n.aborted)return!1;l||=v.skipped,f.push(await createImageBitmap(v.blob))}}let m=r==="html"?new Blob([W(i,"<main>"+u.join("")+"</main>",a.css+`
body{background:#f1f5f5;color:#1c2c34;font:14px/1.6 system-ui}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;padding:16px}article{display:block;background:white;border-radius:12px;padding:16px;overflow:auto}h2{overflow-wrap:anywhere;font-size:16px;margin:0 0 16px;color:#12695f}@media(max-width:720px){main{grid-template-columns:minmax(0,1fr)}}`,{licensed:a.licensed})],{type:"text/html;charset=utf-8"}):await de(f,t,c);return!n.aborted&&t.every(h=>h.host.isConnected)&&H(m,M(i)+"."+r),l}finally{f.forEach(m=>m.close())}}async function de(t,r,o){let[e,s]=t,a=o?Math.max(e.width,s.width)+64:e.width+s.width+96,l=o?e.height+s.height+144+96:Math.max(e.height,s.height)+72+64,u=Math.min(1,8192/a,8192/l,Math.sqrt(16e6/(a*l))),f=document.createElement("canvas");f.width=Math.ceil(a*u),f.height=Math.ceil(l*u);try{let c=f.getContext("2d");if(!c)throw Error("浏览器无法合并图片");c.scale(u,u),c.fillStyle="#fff",c.fillRect(0,0,a,l),c.font="600 28px system-ui, sans-serif";let m=32,h=32;for(let[g,v]of t.entries())c.fillStyle=g?"#096c62":"#53667a",c.fillText(r[g].title,m,h+40,v.width),c.drawImage(v,m,h+72),o?h+=v.height+32+72:m+=v.width+32;let w=await new Promise(g=>f.toBlob(g,"image/png"));if(!w)throw Error("浏览器无法生成图片");return w}finally{f.width=f.height=0}}export{oe as frameDocument,le as posterCards,ce as posterPng,At as save,Rt as savePair};
