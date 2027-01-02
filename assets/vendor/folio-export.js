// Folio 1.1.0 | generated from src/export/index.ts | npm run build

function Q(e){return/^(?:con|prn|aux|nul|conin\$|conout\$|(?:com|lpt)[1-9¹²³]) *(?:\.|$)/i.test(e)}function D(e){return e.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g," ").replace(/ {2,}/g," ").trimStart().slice(0,80).replace(/[\ud800-\udbff]$/,"").replace(/[\s.]+$/,"")}function F(e,t="画页"){let n=D(e)||D(t)||"画页";return Q(n)?"_"+n:n}function P(e,t){let n=document.createElement("a");n.href=URL.createObjectURL(e),n.download=t,document.body.append(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(n.href),3e4)}var W="/dsh-folio/fonts/";var V=/^(?:GreatVibes-Regular|NotoSansCJKsc-(?:Regular|Light|Bold)|MaShanZheng-Regular|LXGWWenKaiGBLite-(?:Regular|Light))-Subset\.woff2$/;async function ee(e,t){let n=AbortSignal.timeout(6500),o=await fetch(e,{signal:t?AbortSignal.any([t,n]):n,redirect:"error"});if(!o.ok||o.redirected)throw Error("字体不可用");if(e.startsWith(W)&&o.headers.get("X-Folio-Bundled")!=="1")throw Error("导出时只能嵌入画页内置字体");let i=await o.arrayBuffer();if(i.byteLength>16*1024*1024)throw Error("字体过大");return new Promise((r,s)=>{let a=new FileReader;a.onerror=s,a.onload=()=>r(String(a.result)),a.readAsDataURL(new Blob([i],{type:"font/woff2"}))})}async function O(e,t){let n=/url\(\s*(['"]?)(\/dsh-folio\/(?:fonts\/[\w-]+|vendor\/fonts\/KaTeX_[\w-]+)\.woff2)\1\s*\)/g,o=new Set(Array.from(e.matchAll(n),r=>r[2]).filter(r=>r.startsWith("/dsh-folio/vendor/fonts/")||V.test(r.slice(W.length)))),i=new Map;return await Promise.all([...o].map(async r=>{try{i.set(r,await ee(r,t))}catch{t?.throwIfAborted()}})),{css:e.replace(n,(r,s,a)=>i.has(a)?"url("+i.get(a)+")":'local("")'),skipped:i.size!==o.size,licensed:i.size>0||e.includes("FolioKaTeX_")}}var z=`Folio · 画页 | Font and math rendering notices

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
`;async function L(e,t,n=!1){if(!e||!e.isConnected)throw Error("卡片尚未就绪");let o=document,i=!n&&e===o.body;if(i){let h=performance.now()+800;for(;!(e.offsetWidth||e.scrollWidth)||!(e.offsetHeight||e.scrollHeight);){if(!e.isConnected||performance.now()>=h)throw Error("交互卡片尚未显示",{cause:"layout"});await new Promise(d=>setTimeout(d,40))}}let r=[e,...e.querySelectorAll("*")];if(r.length>12e3)throw Error("内容过长，请下载 HTML");o.fonts&&await Promise.race([o.fonts.ready,new Promise(h=>setTimeout(h,1500))]);let s=Math.max(e.scrollWidth,e.offsetWidth),a=Math.max(e.scrollHeight,e.offsetHeight);if(s<1||a<1)throw Error("请切换到渲染视图后再导出",{cause:"layout"});let c=Math.min(2,8192/s,(n?16384:8192)/a,Math.sqrt(16e6/(s*a)));if(c<.35)throw Error("卡片尺寸过大，请下载 HTML");let f=o.implementation.createHTMLDocument(""),l=f.importNode(e,!0),u=[l,...l.querySelectorAll("*")],m=!1,g=[],y="fill fill-rule fill-opacity stroke stroke-width stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset stroke-opacity text-anchor dominant-baseline stop-color stop-opacity paint-order marker-start marker-mid marker-end vector-effect shape-rendering clip-rule mask-image".split(" "),b="display visibility opacity transform transform-origin transform-box color clip-path filter isolation font-family font-size font-weight font-style letter-spacing word-spacing text-decoration writing-mode white-space text-shadow direction text-transform width height".split(" ").concat(y),w="display position top bottom left right z-index isolation box-sizing width height min-width min-height max-width max-height margin padding float clear overflow overflow-wrap white-space vertical-align visibility opacity transform transform-origin background background-clip box-shadow border border-radius border-top border-right border-bottom border-left outline outline-offset table-layout border-spacing border-collapse text-align text-decoration text-indent text-shadow font-family font-size font-weight font-style font-variant-numeric line-height letter-spacing word-spacing word-break list-style-type list-style-position writing-mode text-orientation text-transform direction color text-overflow -webkit-text-fill-color flex flex-flow justify-content justify-items align-content align-items align-self justify-self order gap grid-template-columns grid-template-rows grid-auto-flow grid-column grid-row object-fit object-position aspect-ratio clip-path filter".split(" ").concat(y);function R(h,d,p=w){for(let v of p){let x=h.getPropertyValue(v);if(!(!x||x==="none"&&["filter","box-shadow","text-shadow","clip-path","transform","mask-image"].includes(v))){if(x.includes("url(")&&(x=x.replace(/url\(["']?[^"')#]*#([^"')]+)["']?\)/g,"url(#$1)"),/url\(["']?(?!#|data:image\/)[a-z/]/i.test(x))){m=!0;continue}d.setProperty(v,x)}}}for(let h=0;h<r.length;h++){let d=r[h],p=u[h],v=d.localName;if(d.hasAttribute("data-folio-inspect")||d.classList.contains("vcp-mermaid-toolbar")||/^(?:script|style|link|base|meta|object|embed|iframe|frame|noscript|template|audio|source)$/i.test(v)){v==="iframe"&&(m=!0),p.remove();continue}if(!p.style||!d.isConnected)continue;if(d instanceof HTMLImageElement||d instanceof HTMLCanvasElement||d instanceof HTMLVideoElement){let E=f.createElement("img");try{let A=d instanceof HTMLImageElement?d.naturalWidth:d instanceof HTMLVideoElement?d.videoWidth:d.width,k=d instanceof HTMLImageElement?d.naturalHeight:d instanceof HTMLVideoElement?d.videoHeight:d.height;if(!A||!k||A*k>16e6)throw Error("image size");if(d instanceof HTMLImageElement&&/^data:image\/jpeg;base64,\/9j\//i.test(d.currentSrc))E.src=d.currentSrc;else{let N=o.createElement("canvas");try{N.width=A,N.height=k,N.getContext("2d").drawImage(d,0,0),E.src=N.toDataURL("image/png")}finally{N.width=N.height=0}}}catch{m=!0,E.alt=d.getAttribute("alt")||"图片未嵌入"}p.replaceWith(E),p=E}for(let E of p.getAttributeNames()){let A=p.getAttribute(E)||"";(/^(?:on|style$|srcdoc$|srcset$|autofocus$|nonce$|action$|formaction$)/i.test(E)||/^(?:src|href|xlink:href)$/i.test(E)&&!/^(?:#|data:image\/)/i.test(A))&&(v==="image"&&(m=!0),p.removeAttribute(E))}d instanceof HTMLInputElement?(p.setAttribute("value",d.type==="password"||d.type==="file"?"":d.value),p.toggleAttribute("checked",d.checked)):d instanceof HTMLTextAreaElement?p.textContent=d.value:d instanceof HTMLOptionElement&&p.toggleAttribute("selected",d.selected);let x=getComputedStyle(d),M=d instanceof SVGElement;if(R(x,p.style,M&&v!=="svg"?b:w),h===0&&(p.style.margin="0",p.style.position="relative",p.style.inset="auto",p.style.transform="none",(s>e.offsetWidth||a>e.offsetHeight)&&(p.style.overflow="visible")),!(v==="canvas"||v==="img"||M))for(let E of["::before","::after"]){let A=getComputedStyle(d,E);if(!A.content||A.content==="none"||A.content==="normal"||A.content.includes("url("))continue;let k=f.createElement("span").style;k.content=A.content,R(A,k),p.setAttribute("data-png-el",String(h)),g.push('[data-png-el="'+h+'"]'+E+"{"+k.cssText+"}")}}let T=f.createElement("div"),S=f.createElement("style");if(S.textContent=(t||"")+g.join(`
`),l.localName==="body"){let h=f.createElement("div");h.style.cssText=l.style.cssText,h.append(...Array.from(l.childNodes)),T.append(S,h)}else T.append(S,l);let I=new XMLSerializer().serializeToString(T);if(I.length>32e6)throw Error("内容过长，请下载 HTML");async function C(h){let d='<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.max(1,Math.floor(s*h))+'" height="'+Math.max(1,Math.floor(a*h))+'" viewBox="0 0 '+s+" "+a+'"><foreignObject x="0" y="0" width="100%" height="100%">'+I+"</foreignObject></svg>",p=new Image;p.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(d),await p.decode();let v=o.createElement("canvas");try{v.width=p.naturalWidth,v.height=p.naturalHeight;let x=v.getContext("2d");if(!x)throw new DOMException("浏览器无法生成图片","InvalidStateError");x.drawImage(p,0,0);let M=await new Promise(E=>v.toBlob(E,"image/png"));if(!M)throw new DOMException("浏览器无法生成图片","EncodingError");return{blob:M,skipped:m}}finally{v.width=v.height=0}}if(i)for(let h=0;;h++)try{return await C(c)}catch(d){if(h||!(d instanceof DOMException)||!["EncodingError","InvalidStateError","AbortError"].includes(d.name))throw Error("交互卡片绘制失败",{cause:"raster"});await new Promise(p=>setTimeout(p,60))}if(n&&a*c>8192)try{return await C(c)}catch{return C(8192/a)}return C(c)}async function K(e,t){let n=e.contentWindow;if(!n||!e.isConnected||t.aborted)throw Error("交互卡片已关闭");let o=new MessageChannel,i=o.port1,r=0,s;try{return await new Promise((a,c)=>{s=()=>c(new Error("交互卡片已关闭")),t.addEventListener("abort",s,{once:!0}),r=window.setTimeout(()=>c(new Error("交互卡片导出超时，请重试")),12e3),i.onmessage=function(f){let{blob:l,skipped:u,error:m}=f.data||{};if(!e.isConnected||e.contentWindow!==n)return s();if(m==="layout")return c(new Error("交互卡片尚未显示，请重试"));if(m==="raster")return c(new Error("交互卡片绘制失败，请重试"));if(m==="capture")return c(new Error("交互卡片截图失败，请下载 HTML"));!(l instanceof Blob)||l.type!=="image/png"||!l.size||l.size>64e6?c(new Error("无法导出交互卡片，请下载 HTML")):a({blob:l,skipped:!!u})},n.postMessage({vcp:"snapshot"},"*",[o.port2])})}finally{window.clearTimeout(r),t.removeEventListener("abort",s),i.close()}}var G=`MIT License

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
`;function H(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function _(e){let t="margin:1rem;font:13px/1.6 system-ui,sans-serif",n=o=>'<pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+H(o)+"</pre>";return'<details data-folio-code-license style="'+t+'"><summary>画页代码许可</summary><p>以下 MIT 许可仅适用于画页随文件提供的代码和样式，不涵盖作品内容或第三方资源。</p>'+n(G)+"</details>"+(e?'<details data-folio-licenses style="'+t+'"><summary>字体与公式排版许可</summary>'+n(e)+"</details>":"")}function oe(e){window.addEventListener("message",async t=>{if(t.source!==parent||t.data?.vcp!=="snapshot"||t.ports.length!==1)return;let n=t.ports[0];try{n.postMessage(await e(document.body,""))}catch(o){let i=o instanceof Error?o.cause:void 0;n.postMessage({error:i==="layout"||i==="raster"?i:"capture"})}finally{n.close()}}),Object.defineProperty(window,"input",{configurable:!0,writable:!0,value:t=>{typeof t=="string"&&t.length<=2e3&&parent.postMessage({vcp:"input",text:t},"*")}}),addEventListener("DOMContentLoaded",()=>{let t=0,n=()=>{let o=document.body;if(!o)return;let i=Math.ceil(Math.max(o.scrollHeight,o.getBoundingClientRect().height));i!==t&&parent.postMessage({vcp:"size",height:i},"*"),t=i};n(),window.ResizeObserver&&document.body&&new ResizeObserver(n).observe(document.body),window.addEventListener("load",n)})}function ne(e,t){return'<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob: https:; font-src data:; media-src data: blob:; base-uri 'none'; form-action 'none'"+'"><meta name="referrer" content="no-referrer"><style>body{margin:0;display:flow-root;font:16px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}:where(body:has(> #vcp-root)){container:folio-card / inline-size}img,canvas,svg{max-width:100%}'+t+"</style><script>("+oe.toString()+")("+L.toString()+")<\/script>"+e.replace(/^\s*<!doctype[^>]*>/i,"")}function q(e,t){if(e.length<2||e.length>12)throw Error("请选择 2 至 12 张卡片");if(!Number.isInteger(t)||t<0||t>64)throw Error("请调整卡片间距");let n=0,o=t*(e.length-1);for(let c of e){if(![c.width,c.height].every(f=>Number.isSafeInteger(f)&&f>0))throw Error("有卡片无法获取尺寸，请重新选择");n=Math.max(n,c.width),o+=c.height}let i=Math.min(2,8192/n,8192/o,Math.sqrt(16e6/(n*o)));if(i<.5)throw Error("长图尺寸过大，请减少卡片或缩小间距");let r=c=>Math.floor(c*i),s=0,a=e.map(c=>{let f=r(s),l=r(c.width),u=r(s+c.height)-f;if(!l||!u)throw Error("有卡片缩小后无法显示，请减少卡片");return s+=c.height+t,{x:Math.floor((r(n)-l)/2),y:f,width:l,height:u}});return{width:r(n),height:r(o),scale:i,slots:a}}var ce=/^data-(?:value|previous|total|x|folio-(?:bars|trend|metric|aggregate|issue|bind|item|for|key|static)|vcp-(?:style|preset|title|accent|grid|metric|mode|movement|number|soul|track))$/;function U(e,t){let n=e.staticCard(t.source,t.page,!0);for(let r of[n,...n.querySelectorAll("*")])for(let s of r.getAttributeNames())s.startsWith("data-")&&!ce.test(s)&&r.removeAttribute(s);let o=n.cloneNode(!0);for(let r of o.querySelectorAll("style"))r.remove();if(!o.textContent?.trim()&&!o.querySelector("svg,img[src],hr"))throw Error("这张卡需要脚本或外部资源，无法保存可阅读的静态副本。");let i=t.personal&&!/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(t.personal.css)?{label:t.personal.label,css:t.personal.css}:void 0;return{root:n,frame:{source:n.outerHTML,override:t.override||"",personal:i,streaming:!1,page:!1}}}async function X(e,t){let n=e.shadowRoot,o=n?.getElementById("vcp-root");if(!n||!o)return;let i=document.createElement("style");i.dataset.folioLayer="still",i.textContent="@layer folio-still { *,*::before,*::after,*::marker { animation:none!important;transition:none!important;scroll-behavior:auto!important } }",n.prepend(i);for(let r of[o,...o.querySelectorAll("[style]")])for(let s of Array.from(r.style||[]))/^(?:-webkit-)?(?:animation|transition)(?:-|$)/.test(s)&&r.style.removeProperty(s);for(let r of o.querySelectorAll("marquee")){let s=document.createElement("div");for(let a of r.attributes)/^(class|id|style|title|dir|lang|role|aria-[\w-]+)$/.test(a.name)&&s.setAttribute(a.name,a.value);s.append(...r.childNodes),r.replaceWith(s)}for(let r of o.querySelectorAll("img[src]"))if(/^data:image\/(?:gif|png|webp);base64,/i.test(r.src)){if(!/image\/gif;/i.test(r.src))try{let s=atob(r.src.slice(r.src.indexOf(",")+1));if(!s.includes("acTL")&&!s.includes("ANIM")&&!s.startsWith("GIF8"))continue}catch{}t.throwIfAborted(),r.loading="eager";try{await r.decode(),t.throwIfAborted();let{naturalWidth:s,naturalHeight:a}=r;if(!s||!a||s*a>16e6||Math.max(s,a)>16384)throw Error("图片过大。");let c=document.createElement("canvas");c.width=s,c.height=a;let f=c.getContext("2d");if(!f)throw Error("无法固定图片。");f.drawImage(r,0,0),r.src=c.toDataURL(),c.width=c.height=0,await r.decode()}catch{t.throwIfAborted(),r.alt||="此图片无法静态显示",r.removeAttribute("src")}}}function $({read:e,engine:t,catalog:n,signal:o},i){let r;return async function(a,c){o.throwIfAborted();let f=await e(a);o.throwIfAborted();let l=U(t,f),u=l.root.querySelectorAll("details:not([open])");if(i&&u.length){for(let S of u)S.setAttribute("open","");l.frame.source=l.root.outerHTML}let m=document.createElement("div"),g="",y=!1,b=t.mount(m,{call:async()=>{throw Error("导出仅使用离线内容。")},reply:()=>!1},S=>{g=S.failure||"",y||=S.warnings.length>0},{readOnly:!0,offline:!0,collect:()=>{}}),w=0,R,T=new Promise((S,I)=>{R=()=>I(o.reason),o.addEventListener("abort",R,{once:!0}),w=window.setTimeout(()=>I(Error("静态排版超时，请重试。")),15e3)});try{b.update({...l.frame,catalog:n}),await Promise.race([b.settle(),T]),o.throwIfAborted();let S=m.shadowRoot,I=S.getElementById("vcp-root");if(g||!I)throw Error("有作品未能生成静态卡面。");if(I.querySelectorAll("*").length>=12e3)throw Error("单张作品过长，请减少内容后重试。");let C=S.querySelector('style[data-folio-layer="media"]'),h=/@font-face\s*\{[^}]*\}/g,d=C.textContent||"",p=d.match(h)?.join(`
`);p&&(C.textContent=d.replace(h,""),r??=await O(p,o),y||=r.skipped),await Promise.race([X(m,o),T]),o.throwIfAborted();let v=p&&r?r.css:"";return await Promise.race([c({root:I,shadow:S,expandable:!!u.length,fonts:v,skipped:y}),T])}finally{clearTimeout(w),o.removeEventListener("abort",R),b.destroy(),m.remove()}}}async function le(e,t,n,o="poster"){let{items:i,signal:r}=e,s=$(e,t);if(i.length<2||i.length>12||new Set(i.map(f=>f.id)).size!==i.length)throw Error("请选择 2 至 "+12+" 张不同的卡片");let a=new Map,c=0;for(let f of i){let l=await s(f,async({root:u,shadow:m,fonts:g,expandable:y,skipped:b})=>{let w=m.host;w.style.cssText="position:fixed;left:-16000px;top:0;width:760px;max-width:none;contain:layout paint;pointer-events:none;color:#1c2c34;color-scheme:light",w.inert=!0,document.body.append(w);for(let I of u.querySelectorAll("img[src]"))I.loading="eager",await I.decode().catch(()=>{}),r.throwIfAborted();let R=Math.max(u.scrollWidth,u.offsetWidth),T=Math.max(u.scrollHeight,u.offsetHeight);if(!R||!T)throw Error("有卡片没有可显示的静态内容，请重新选择");if(Math.max(R,T)>16384||R*T>64e6)throw Error("单张卡片过大，请重新选择");let S=await L(u,g,o==="pdf").catch(()=>{throw Error("卡片无法生成图片，请检查内容或尺寸")});return{...S,width:R,height:T,expandable:y,skipped:b||S.skipped}});if(r.throwIfAborted(),c+=l.blob.size,c>32*1024*1024)throw Error("图片占用空间过大，请减少卡片");a.set(f.id,l),n(a.size)}return a}async function de(e,t,n){n.throwIfAborted();let{width:o,height:i,slots:r,scale:s}=q(e,t),a=document.createElement("canvas");a.width=o,a.height=i;try{let c=a.getContext("2d",{alpha:!1});if(!c)throw Error("浏览器无法合并图片");c.fillStyle="#fff",c.fillRect(0,0,o,i),c.imageSmoothingQuality="high";for(let[l,u]of r.entries()){let m=await createImageBitmap(e[l].blob);try{n.throwIfAborted(),c.drawImage(m,u.x,u.y,u.width,u.height)}finally{m.close()}}let f=await new Promise(l=>a.toBlob(l,"image/png"));if(n.throwIfAborted(),!f)throw Error("浏览器无法生成图片，请减少卡片");return{blob:f,width:o,height:i,scaled:s<2,skipped:e.some(l=>l.skipped)}}finally{a.width=a.height=0}}function Z(e){let t=e.cloneNode(!0),n="input,textarea,option",o=e.querySelectorAll(n);t.querySelectorAll(n).forEach((i,r)=>{let s=o[r];s instanceof HTMLInputElement?(i.setAttribute("value",["password","file"].includes(s.type)?"":s.value),i.toggleAttribute("checked",s.checked)):s instanceof HTMLTextAreaElement?i.textContent=s.value:i.toggleAttribute("selected",s.selected)}),t.querySelectorAll("[data-folio-inspect]").forEach(i=>i.remove());for(let i of t.querySelectorAll("[data-folio-linked]"))i.removeAttribute("data-folio-linked");return t.querySelectorAll(".vcp-mermaid-toolbar,[data-folio-reply]").forEach(i=>{i.classList.contains("vcp-mermaid-toolbar")?i.remove():i.removeAttribute("data-folio-reply")}),t.outerHTML}function B(e,t,n,{interactive:o=!1,licensed:i=!1}={}){return'<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">'+(o?"":'<meta http-equiv="Content-Security-Policy" content="'+"script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; font-src data:"+'">')+"<title>"+H(e)+"</title><style>body{margin:0}"+n.replace(/<\/style/gi,"\\3c /style")+"</style></head><body><div data-folio-stage>"+t+"</div>"+_(i?z:void 0)+"</body></html>"}function J(e,t,n){let o=[];for(let i of e.children){if(!(i instanceof HTMLStyleElement))continue;let r=i.dataset.folioLayer;if(!r||r==="controls")continue;let s=i.textContent||"";if(r==="media"||r==="personal-fonts")s=s.replace(/@font-face\s*\{[^}]*\}/g,a=>(n.add(a),""));else if(t==="png")continue;o.push(s)}return o.join(`
`)}async function Rt(e,t,n,o,i){let r=n.trim()||"画页",s=e.querySelector("iframe"),a=e.shadowRoot,c=a?.getElementById("vcp-root"),f=!1,l;if(s)if(t==="png"){let u=await K(s,o);l=u.blob,f=u.skipped}else{let u=s.cloneNode(!1);u.style.cssText="width:100%;height:100dvh;display:block;border:none",l=new Blob([B(r,u.outerHTML,"",{interactive:!0})],{type:"text/html;charset=utf-8"})}else if(a&&c){let u=new Set,m=J(a,t,u),g=await O([...u].join(`
`),o),y=g.css+`
`+m;if(o.aborted)return!1;if(f=g.skipped,t==="png"){let b=await L(c,y);l=b.blob,f||=b.skipped}else l=new Blob([B(r,Z(c),y,{licensed:g.licensed})],{type:"text/html;charset=utf-8"})}else throw Error("卡片尚未就绪");return!e.isConnected||o.aborted||i&&(await i(),!e.isConnected||o.aborted)?!1:(P(l,F(r)+"."+t),f)}async function Ct(e,t,n,o){let i=n.trim()||"画页",r=new Set,s=e.map(({host:m,title:g})=>{let y=m.shadowRoot,b=y?.getElementById("vcp-root");if(!y||!b)throw Error("原卡尚未就绪");return{root:b,title:g,rules:J(y,t,r)}}),a=await O([...r].join(`
`),o);if(o.aborted)return!1;let c=a.skipped,f=[],l=[],u=e[0].host.getBoundingClientRect().top<e[1].host.getBoundingClientRect().top-20;try{for(let{root:g,title:y,rules:b}of s){if(o.aborted)return!1;if(t==="html"){let w=b.replace(/<\/style/gi,"\\3c /style");f.push("<article><h2>"+H(y)+'</h2><div><template shadowrootmode="open"><style>'+w+"</style><div data-folio-stage>"+Z(g)+"</div></template></div></article>")}else{let w=await L(g,a.css+`
`+b);if(o.aborted)return!1;c||=w.skipped,l.push(await createImageBitmap(w.blob))}}let m=t==="html"?new Blob([B(i,"<main>"+f.join("")+"</main>",a.css+`
body{background:#f1f5f5;color:#1c2c34;font:14px/1.6 system-ui}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;padding:16px}article{display:block;background:white;border-radius:12px;padding:16px;overflow:auto}h2{overflow-wrap:anywhere;font-size:16px;margin:0 0 16px;color:#12695f}@media(max-width:720px){main{grid-template-columns:minmax(0,1fr)}}`,{licensed:a.licensed})],{type:"text/html;charset=utf-8"}):await ue(l,e,u);return!o.aborted&&e.every(g=>g.host.isConnected)&&P(m,F(i)+"."+t),c}finally{l.forEach(m=>m.close())}}async function ue(e,t,n){let[r,s]=e,a=n?Math.max(r.width,s.width)+64:r.width+s.width+96,c=n?r.height+s.height+144+96:Math.max(r.height,s.height)+72+64,f=Math.min(1,8192/a,8192/c,Math.sqrt(16e6/(a*c))),l=document.createElement("canvas");l.width=Math.ceil(a*f),l.height=Math.ceil(c*f);try{let u=l.getContext("2d");if(!u)throw Error("浏览器无法合并图片");u.scale(f,f),u.fillStyle="#fff",u.fillRect(0,0,a,c),u.font="600 28px system-ui, sans-serif";let m=32,g=32;for(let[b,w]of e.entries())u.fillStyle=b?"#096c62":"#53667a",u.fillText(t[b].title,m,g+40,w.width),u.drawImage(w,m,g+72),n?g+=w.height+32+72:m+=w.width+32;let y=await new Promise(b=>l.toBlob(b,"image/png"));if(!y)throw Error("浏览器无法生成图片");return y}finally{l.width=l.height=0}}export{ne as frameDocument,le as posterCards,de as posterPng,Rt as save,Ct as savePair};
