// Folio 1.0.1 | generated from src/export/index.ts | npm run build

function q(t){return/^(?:con|prn|aux|nul|conin\$|conout\$|(?:com|lpt)[1-9¹²³]) *(?:\.|$)/i.test(t)}function F(t){return t.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g," ").replace(/ {2,}/g," ").trimStart().slice(0,80).replace(/[\ud800-\udbff]$/,"").replace(/[\s.]+$/,"")}function C(t,e="画页"){let r=F(t)||F(e)||"画页";return q(r)?"_"+r:r}function L(t,e){let r=document.createElement("a");r.href=URL.createObjectURL(t),r.download=e,document.body.append(r),r.click(),r.remove(),setTimeout(()=>URL.revokeObjectURL(r.href),3e4)}var O="/dsh-folio/fonts/";var H=/^(?:GreatVibes-Regular|NotoSansCJKsc-(?:Regular|Light|Bold)|MaShanZheng-Regular|LXGWWenKaiGBLite-(?:Regular|Light))-Subset\.woff2$/;var P=`Folio · 画页 | Font and math rendering notices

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
`;async function I(t,e){if(!t||!t.isConnected)throw Error("卡片尚未就绪");let r=document,n=[t,...t.querySelectorAll("*")];if(n.length>12e3)throw Error("内容过长，请下载 HTML");r.fonts&&await Promise.race([r.fonts.ready,new Promise(h=>setTimeout(h,1500))]);let i=Math.max(t.scrollWidth,t.offsetWidth),o=Math.max(t.scrollHeight,t.offsetHeight);if(i<1||o<1)throw Error("请切换到渲染视图后再导出");let s=Math.min(2,8192/i,8192/o,Math.sqrt(16e6/(i*o)));if(s<.35)throw Error("卡片尺寸过大，请下载 HTML");let l=r.implementation.createHTMLDocument(""),a=l.importNode(t,!0),u=[a,...a.querySelectorAll("*")],d=!1,c=[],m="display position top bottom left right z-index isolation box-sizing width height min-width min-height max-width max-height margin padding float clear overflow overflow-wrap white-space vertical-align visibility opacity transform transform-origin background background-clip box-shadow border border-radius border-top border-right border-bottom border-left outline outline-offset table-layout border-spacing border-collapse text-align text-decoration text-indent text-shadow font-family font-size font-weight font-style font-variant-numeric line-height letter-spacing word-spacing word-break list-style-type list-style-position writing-mode text-orientation text-transform direction color text-overflow flex flex-flow justify-content align-content align-items align-self justify-self order gap grid-template-columns grid-template-rows grid-auto-flow grid-column grid-row object-fit object-position aspect-ratio clip-path filter fill fill-rule fill-opacity stroke stroke-width stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset stroke-opacity text-anchor dominant-baseline stop-color stop-opacity paint-order".split(" ");function b(h,f){for(let p of m){let y=h.getPropertyValue(p);if(!(!y||y==="none"&&["filter","box-shadow","text-shadow","clip-path","transform"].includes(p))){if(y.includes("url(")&&(y=y.replace(/url\(["']?[^"')#]*#([^"')]+)["']?\)/g,"url(#$1)"),/url\(["']?(?!#|data:image\/)[a-z/]/i.test(y))){d=!0;continue}f.setProperty(p,y)}}}for(let h=0;h<n.length;h++){let f=n[h],p=u[h],y=f.localName;if(f.hasAttribute("data-folio-inspect")||f.classList.contains("vcp-mermaid-toolbar")||/^(?:script|style|link|base|meta|object|embed|iframe|frame|noscript|template|audio|source)$/i.test(y)){y==="iframe"&&(d=!0),p.remove();continue}if(!p.style||!f.isConnected)continue;if(f instanceof HTMLImageElement||f instanceof HTMLCanvasElement||f instanceof HTMLVideoElement){let S=l.createElement("img");try{let E=f instanceof HTMLImageElement?f.naturalWidth:f instanceof HTMLVideoElement?f.videoWidth:f.width,T=f instanceof HTMLImageElement?f.naturalHeight:f instanceof HTMLVideoElement?f.videoHeight:f.height;if(!E||!T||E*T>16e6)throw Error("image size");let R=r.createElement("canvas");R.width=E,R.height=T,R.getContext("2d").drawImage(f,0,0),S.src=R.toDataURL("image/png")}catch{d=!0,S.alt=f.getAttribute("alt")||"图片未嵌入"}p.replaceWith(S),p=S}for(let S of p.getAttributeNames()){let E=p.getAttribute(S)||"";(/^(?:on|style$|srcdoc$|srcset$|autofocus$|nonce$|action$|formaction$)/i.test(S)||/^(?:src|href|xlink:href)$/i.test(S)&&!/^(?:#|data:image\/)/i.test(E))&&(y==="image"&&(d=!0),p.removeAttribute(S))}f instanceof HTMLInputElement?(p.setAttribute("value",f.type==="password"||f.type==="file"?"":f.value),p.toggleAttribute("checked",f.checked)):f instanceof HTMLTextAreaElement?p.textContent=f.value:f instanceof HTMLOptionElement&&p.toggleAttribute("selected",f.selected);let X=getComputedStyle(f);if(b(X,p.style),h===0&&(p.style.margin="0",p.style.position="relative",p.style.inset="auto",p.style.transform="none",(i>t.offsetWidth||o>t.offsetHeight)&&(p.style.overflow="visible")),!(y==="canvas"||y==="img"||y==="svg"))for(let S of["::before","::after"]){let E=getComputedStyle(f,S);if(!E.content||E.content==="none"||E.content==="normal"||E.content.includes("url("))continue;let T=l.createElement("span").style;T.content=E.content,b(E,T),p.setAttribute("data-png-el",String(h)),c.push('[data-png-el="'+h+'"]'+S+"{"+T.cssText+"}")}}let w=l.createElement("div"),g=l.createElement("style");if(g.textContent=(e||"")+c.join(`
`),a.localName==="body"){let h=l.createElement("div");h.style.cssText=a.style.cssText,h.append(...Array.from(a.childNodes)),w.append(g,h)}else w.append(g,a);let v=new XMLSerializer().serializeToString(w);if(v.length>32e6)throw Error("内容过长，请下载 HTML");let j='<svg xmlns="http://www.w3.org/2000/svg" width="'+Math.round(i*s)+'" height="'+Math.round(o*s)+'" viewBox="0 0 '+i+" "+o+'"><foreignObject x="0" y="0" width="100%" height="100%">'+v+"</foreignObject></svg>",x=new Image;x.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(j),await x.decode();let A=r.createElement("canvas");A.width=x.naturalWidth,A.height=x.naturalHeight,A.getContext("2d").drawImage(x,0,0);let k=await new Promise(h=>A.toBlob(h,"image/png"));if(!k)throw Error("浏览器无法生成图片");return{blob:k,skipped:d}}async function W(t){let e=t.contentWindow;if(!e||!t.isConnected)throw Error("交互卡片已关闭");let r=new MessageChannel,n=r.port1;try{return await new Promise((i,o)=>{let s=window.setTimeout(()=>o(new Error("交互卡片导出超时，请重试")),12e3);n.onmessage=function(l){window.clearTimeout(s);let{blob:a,skipped:u}=l.data||{};!t.isConnected||t.contentWindow!==e||!(a instanceof Blob)||a.type!=="image/png"||!a.size||a.size>64e6?o(new Error("无法导出交互卡片，请下载 HTML")):i({blob:a,skipped:!!u})},e.postMessage({vcp:"snapshot"},"*",[r.port2])})}finally{n.close()}}var B=`MIT License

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
`;function N(t){return t.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function D(t){let e="margin:1rem;font:13px/1.6 system-ui,sans-serif",r=n=>'<pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+N(n)+"</pre>";return'<details data-folio-code-license style="'+e+'"><summary>画页代码许可</summary><p>以下 MIT 许可仅适用于画页随文件提供的代码和样式，不涵盖作品内容或第三方资源。</p>'+r(B)+"</details>"+(t?'<details data-folio-licenses style="'+e+'"><summary>字体与公式排版许可</summary>'+r(t)+"</details>":"")}function Z(t){window.addEventListener("message",async e=>{if(e.source!==parent||e.data?.vcp!=="snapshot"||e.ports.length!==1)return;let r=e.ports[0];try{r.postMessage(await t(document.body,""))}catch{r.postMessage({error:!0})}finally{r.close()}}),Object.defineProperty(window,"input",{configurable:!0,writable:!0,value:e=>{typeof e=="string"&&e.length<=2e3&&parent.postMessage({vcp:"input",text:e},"*")}}),addEventListener("DOMContentLoaded",()=>{let e=0,r=()=>{let n=document.body;if(!n)return;let i=Math.ceil(Math.max(n.scrollHeight,n.getBoundingClientRect().height));i!==e&&parent.postMessage({vcp:"size",height:i},"*"),e=i};r(),window.ResizeObserver&&document.body&&new ResizeObserver(r).observe(document.body),window.addEventListener("load",r)})}function J(t,e){return'<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="'+"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob: https:; font-src data:; media-src data: blob:; base-uri 'none'; form-action 'none'"+'"><meta name="referrer" content="no-referrer"><style>body{margin:0;display:flow-root;font:16px/1.6 system-ui,sans-serif;overflow-wrap:anywhere}:where(body:has(> #vcp-root)){container:folio-card / inline-size}img,canvas,svg{max-width:100%}'+e+"</style><script>("+Z.toString()+")("+I.toString()+")<\/script>"+t.replace(/^\s*<!doctype[^>]*>/i,"")}function z(t,e){if(t.length<2||t.length>12)throw Error("请选择 2 至 12 张卡片");if(!Number.isInteger(e)||e<0||e>64)throw Error("请调整卡片间距");let r=0,n=e*(t.length-1);for(let a of t){if(![a.width,a.height].every(u=>Number.isSafeInteger(u)&&u>0))throw Error("有卡片无法获取尺寸，请重新选择");r=Math.max(r,a.width),n+=a.height}let i=Math.min(2,8192/r,8192/n,Math.sqrt(16e6/(r*n)));if(i<.5)throw Error("长图尺寸过大，请减少卡片或缩小间距");let o=a=>Math.floor(a*i),s=0,l=t.map(a=>{let u=o(s),d=o(a.width),c=o(s+a.height)-u;if(!d||!c)throw Error("有卡片缩小后无法显示，请减少卡片");return s+=a.height+e,{x:Math.floor((o(r)-d)/2),y:u,width:d,height:c}});return{width:o(r),height:o(n),scale:i,slots:l}}async function V(t,e){let r=t.shadowRoot,n=r?.getElementById("vcp-root");if(!r||!n)return;let i=document.createElement("style");i.dataset.folioLayer="still",i.textContent="@layer folio-still { *,*::before,*::after,*::marker { animation:none!important;transition:none!important;scroll-behavior:auto!important } }",r.prepend(i);for(let o of[n,...n.querySelectorAll("[style]")])for(let s of Array.from(o.style||[]))/^(?:-webkit-)?(?:animation|transition)(?:-|$)/.test(s)&&o.style.removeProperty(s);for(let o of n.querySelectorAll("marquee")){let s=document.createElement("div");for(let l of o.attributes)/^(class|id|style|title|dir|lang|role|aria-[\w-]+)$/.test(l.name)&&s.setAttribute(l.name,l.value);s.append(...o.childNodes),o.replaceWith(s)}for(let o of n.querySelectorAll("img[src]"))if(/^data:image\/(?:gif|png|webp);base64,/i.test(o.src)){if(!/image\/gif;/i.test(o.src))try{let s=atob(o.src.slice(o.src.indexOf(",")+1));if(!s.includes("acTL")&&!s.includes("ANIM")&&!s.startsWith("GIF8"))continue}catch{}e.throwIfAborted(),o.loading="eager";try{await o.decode(),e.throwIfAborted();let{naturalWidth:s,naturalHeight:l}=o;if(!s||!l||s*l>16e6||Math.max(s,l)>16384)throw Error("图片过大。");let a=document.createElement("canvas");a.width=s,a.height=l;let u=a.getContext("2d");if(!u)throw Error("无法固定图片。");u.drawImage(o,0,0),o.src=a.toDataURL(),a.width=a.height=0,await o.decode()}catch{e.throwIfAborted(),o.alt||="此图片无法静态显示",o.removeAttribute("src")}}}var oe=/^data-(?:value|previous|total|x|folio-(?:bars|trend|metric|aggregate|issue|bind|item|for|key|static)|vcp-(?:style|preset|title|accent|grid|metric|mode|movement|number|soul|track))$/;function K(t,e){let r=t.staticCard(e.source,e.page,!0);for(let o of[r,...r.querySelectorAll("*")])for(let s of o.getAttributeNames())s.startsWith("data-")&&!oe.test(s)&&o.removeAttribute(s);let n=r.cloneNode(!0);for(let o of n.querySelectorAll("style"))o.remove();if(!n.textContent?.trim()&&!n.querySelector("svg,img[src],hr"))throw Error("这张卡需要脚本或外部资源，无法保存可阅读的静态副本。");let i=e.personal&&!/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(e.personal.css)?{label:e.personal.label,css:e.personal.css}:void 0;return{root:r,frame:{source:r.outerHTML,override:e.override||"",personal:i,streaming:!1,page:!1}}}async function ne(t,{engine:e,catalog:r,signal:n},i){let o=K(e,t),s=o.root.querySelectorAll("details:not([open])");if(i&&s.length){for(let c of s)c.setAttribute("open","");o.frame.source=o.root.outerHTML}let l=document.createElement("div");l.style.cssText="position:fixed;left:-16000px;top:0;width:760px;max-width:none;contain:layout paint;pointer-events:none;color:#1c2c34;color-scheme:light",l.inert=!0;let a="",u=e.mount(l,{call:async()=>{throw Error("长图仅使用离线内容")},reply:()=>!1},c=>{a=c.failure||""},{readOnly:!0,collect:()=>{}});function d(){u.destroy(),l.remove()}document.body.append(l),n.addEventListener("abort",d,{once:!0});try{u.update({...o.frame,catalog:r,streaming:!0}),await u.settle(),n.throwIfAborted();let c=l.shadowRoot.getElementById("vcp-root");if(a||!c)throw Error("卡片无法生成长图，请重新选择");await V(l,n);for(let g of c.querySelectorAll("img[src]"))g.loading="eager",await g.decode().catch(()=>{}),n.throwIfAborted();let m=Math.max(c.scrollWidth,c.offsetWidth),b=Math.max(c.scrollHeight,c.offsetHeight);if(!m||!b)throw Error("有卡片没有可显示的静态内容，请重新选择");if(Math.max(m,b)>16384||m*b>64e6||c.querySelectorAll("*").length>=12e3)throw Error("单张卡片过大，请重新选择");let w=await I(c,"").catch(()=>{throw Error("卡片无法生成图片，请检查内容或尺寸")});return n.throwIfAborted(),{...w,width:m,height:b,expandable:!!s.length}}finally{n.removeEventListener("abort",d),n.aborted||d()}}async function ie(t,e,r){let{items:n,read:i,signal:o}=t;if(n.length<2||n.length>12||new Set(n.map(a=>a.id)).size!==n.length)throw Error("请选择 2 至 "+12+" 张不同的卡片");let s=new Map,l=0;for(let a of n){o.throwIfAborted();let u=await i(a);o.throwIfAborted();let d=await ne(u,t,e);if(o.throwIfAborted(),l+=d.blob.size,l>32*1024*1024)throw Error("图片占用空间过大，请减少卡片");s.set(a.id,d),r(s.size)}return s}async function se(t,e,r){r.throwIfAborted();let{width:n,height:i,slots:o,scale:s}=z(t,e),l=document.createElement("canvas");l.width=n,l.height=i;try{let a=l.getContext("2d",{alpha:!1});if(!a)throw Error("浏览器无法合并图片");a.fillStyle="#fff",a.fillRect(0,0,n,i),a.imageSmoothingQuality="high";for(let[d,c]of o.entries()){let m=await createImageBitmap(t[d].blob);try{r.throwIfAborted(),a.drawImage(m,c.x,c.y,c.width,c.height)}finally{m.close()}}let u=await new Promise(d=>l.toBlob(d,"image/png"));if(r.throwIfAborted(),!u)throw Error("浏览器无法生成图片，请减少卡片");return{blob:u,width:n,height:i,scaled:s<2,skipped:t.some(d=>d.skipped)}}finally{l.width=l.height=0}}async function ae(t){let e=await fetch(t,{signal:AbortSignal.timeout(6500)});if(!e.ok||e.redirected)throw Error("字体不可用");if(t.startsWith(O)&&e.headers.get("X-Folio-Bundled")!=="1")throw Error("导出时只能嵌入画页内置字体");let r=await e.arrayBuffer();if(r.byteLength>16*1024*1024)throw Error("字体过大");return new Promise((n,i)=>{let o=new FileReader;o.onerror=i,o.onload=()=>n(String(o.result)),o.readAsDataURL(new Blob([r],{type:"font/woff2"}))})}async function le(t){let e=/url\(\s*(['"]?)(\/dsh-folio\/(?:fonts\/[\w-]+|vendor\/fonts\/KaTeX_[\w-]+)\.woff2)\1\s*\)/g,r=new Set(Array.from(t.matchAll(e),i=>i[2]).filter(i=>i.startsWith("/dsh-folio/vendor/fonts/")||H.test(i.slice(O.length)))),n=new Map;return await Promise.all([...r].map(async i=>{try{n.set(i,await ae(i))}catch{}})),{css:t.replace(e,(i,o,s)=>n.has(s)?"url("+n.get(s)+")":'local("")'),skipped:n.size!==r.size,licensed:n.size>0||t.includes("FolioKaTeX_")}}function _(t){let e=t.cloneNode(!0),r="input,textarea,option",n=t.querySelectorAll(r);e.querySelectorAll(r).forEach((i,o)=>{let s=n[o];s instanceof HTMLInputElement?(i.setAttribute("value",["password","file"].includes(s.type)?"":s.value),i.toggleAttribute("checked",s.checked)):s instanceof HTMLTextAreaElement?i.textContent=s.value:i.toggleAttribute("selected",s.selected)}),e.querySelectorAll("[data-folio-inspect]").forEach(i=>i.remove());for(let i of e.querySelectorAll("[data-folio-linked]"))i.removeAttribute("data-folio-linked");return e.querySelectorAll(".vcp-mermaid-toolbar,[data-folio-reply]").forEach(i=>{i.classList.contains("vcp-mermaid-toolbar")?i.remove():i.removeAttribute("data-folio-reply")}),e.outerHTML}function M(t,e,r,{interactive:n=!1,licensed:i=!1}={}){return'<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">'+(n?"":'<meta http-equiv="Content-Security-Policy" content="'+"script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; font-src data:"+'">')+"<title>"+N(t)+"</title><style>body{margin:0}"+r.replace(/<\/style/gi,"\\3c /style")+"</style></head><body><div data-folio-stage>"+e+"</div>"+D(i?P:void 0)+"</body></html>"}async function U(t,e){let r=t.querySelectorAll("style[data-folio-layer]"),n=Array.from(r).filter(i=>i.dataset.folioLayer!=="controls"&&(e!=="png"||["media","personal-fonts"].includes(i.dataset.folioLayer||""))).map(i=>i.textContent).join(`
`);return le(n)}async function yt(t,e,r,n,i){let o=r.trim()||"画页",s=t.querySelector("iframe"),l=t.shadowRoot,a=l?.getElementById("vcp-root"),u=!1,d;if(s)if(e==="png"){let c=await W(s);d=c.blob,u=c.skipped}else{let c=s.cloneNode(!1);c.style.cssText="width:100%;height:100dvh;display:block;border:none",d=new Blob([M(o,c.outerHTML,"",{interactive:!0})],{type:"text/html;charset=utf-8"})}else if(l&&a){let c=await U(l,e);if(n.aborted)return!1;if(u=c.skipped,e==="png"){let m=await I(a,c.css);d=m.blob,u||=m.skipped}else d=new Blob([M(o,_(a),c.css,{licensed:c.licensed})],{type:"text/html;charset=utf-8"})}else throw Error("卡片尚未就绪");return!t.isConnected||n.aborted||i&&(await i(),!t.isConnected||n.aborted)?!1:(L(d,C(o)+"."+e),u)}async function wt(t,e,r,n){let i=r.trim()||"画页",o=!1,s=!1,l=[],a=[],u=t[0].host.getBoundingClientRect().top<t[1].host.getBoundingClientRect().top-20;try{for(let{host:c,title:m}of t){let b=c.shadowRoot,w=b?.getElementById("vcp-root");if(!b||!w)throw Error("原卡尚未就绪");let g=await U(b,e);if(n.aborted)return!1;if(o||=g.skipped,e==="html"){s||=g.licensed;let v=g.css.replace(/<\/style/gi,"\\3c /style");l.push("<article><h2>"+N(m)+'</h2><div><template shadowrootmode="open"><style>'+v+"</style><div data-folio-stage>"+_(w)+"</div></template></div></article>")}else{let v=await I(w,g.css);if(n.aborted)return!1;o||=v.skipped,a.push(await createImageBitmap(v.blob))}}let d=e==="html"?new Blob([M(i,"<main>"+l.join("")+"</main>","body{background:#f1f5f5;color:#1c2c34;font:14px/1.6 system-ui}main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;padding:16px}article{display:block;background:white;border-radius:12px;padding:16px;overflow:auto}h2{overflow-wrap:anywhere;font-size:16px;margin:0 0 16px;color:#12695f}@media(max-width:720px){main{grid-template-columns:minmax(0,1fr)}}",{licensed:s})],{type:"text/html;charset=utf-8"}):await ce(a,t,u);return!n.aborted&&t.every(c=>c.host.isConnected)&&L(d,C(i)+"."+e),o}finally{a.forEach(d=>d.close())}}async function ce(t,e,r){let[o,s]=t,l=r?Math.max(o.width,s.width)+64:o.width+s.width+96,a=r?o.height+s.height+144+96:Math.max(o.height,s.height)+72+64,u=Math.min(1,8192/l,8192/a,Math.sqrt(16e6/(l*a))),d=document.createElement("canvas");d.width=Math.ceil(l*u),d.height=Math.ceil(a*u);let c=d.getContext("2d");if(!c)throw Error("浏览器无法合并图片");c.scale(u,u),c.fillStyle="#fff",c.fillRect(0,0,l,a),c.font="600 28px system-ui, sans-serif";let m=32,b=32;for(let[g,v]of t.entries())c.fillStyle=g?"#096c62":"#53667a",c.fillText(e[g].title,m,b+40,v.width),c.drawImage(v,m,b+72),r?b+=v.height+32+72:m+=v.width+32;let w=await new Promise(g=>d.toBlob(g,"image/png"));if(!w)throw Error("浏览器无法生成图片");return w}export{J as frameDocument,ie as posterCards,se as posterPng,yt as save,wt as savePair};
