// Folio 1.0.1 | generated from src/studio/index.tsx | npm run build
export default function loadView(require) {
"use strict"; const module={exports:{}};
"use strict";var Re=Object.create;var U=Object.defineProperty;var Ce=Object.getOwnPropertyDescriptor;var ze=Object.getOwnPropertyNames;var Pe=Object.getPrototypeOf,Te=Object.prototype.hasOwnProperty;var Fe=(e,t)=>{for(var o in t)U(e,o,{get:t[o],enumerable:!0})},ie=(e,t,o,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let l of ze(t))!Te.call(e,l)&&l!==o&&U(e,l,{get:()=>t[l],enumerable:!(i=Ce(t,l))||i.enumerable});return e};var j=(e,t,o)=>(o=e!=null?Re(Pe(e)):{},ie(t||!e||!e.__esModule?U(o,"default",{value:e,enumerable:!0}):o,e)),Le=e=>ie(U({},"__esModule",{value:!0}),e);var ot={};Fe(ot,{Studio:()=>at});module.exports=Le(ot);var a=j(require("react"),1);function V(e,t="操作失败，请重试"){return e instanceof Error?e.message:t}var W=j(require("react"),1);var re='data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">%0A  <title>Folio · 画页</title>%0A  <rect x="3" y="4" width="24" height="26" rx="5" fill="%2332429b" />%0A  <path d="M8 23H26V28H8a2.5 2.5 0 0 1 0-5Z" fill="%23e7eeff" />%0A  <path d="M6 25.5H25" stroke="%23a5b8f1" />%0A  <path d="M3 7a5 5 0 0 1 5-5h17a3 3 0 0 1 3 3v17H8a5 5 0 0 0-5 5Z" fill="%23526deb" />%0A  <circle cx="20" cy="8.5" r="3.2" fill="%23ffdb75" />%0A  <path d="m8 17 5-6 6 6 4-3 5 4v4H8Z" fill="%23a7edec" />%0A  <path d="M8 18q6-3 12 0l8-3v7H8Z" fill="%2332c0ab" />%0A  <path d="M8 2v20a5 5 0 0 0-5 5V7a5 5 0 0 1 5-5" fill="%23394eb7" />%0A  <path d="M17 21h5v10l-2.5-2-2.5 2Z" fill="%23ff876a" />%0A</svg>%0A';var De={sliders:"M4 7h7m5 0h4M4 17h3m5 0h8M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",poster:"M6 3h12v18H6zM6 11h12M9 7h6M9 15h3M9 18h6",shield:"M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5zM8.5 11.5l2.5 2.5 4.5-5",stack:"m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5",touch:"M9 12V5a2 2 0 0 1 4 0v5l5 1a3 3 0 0 1 2 3l-1 7H9l-6-8a2 2 0 0 1 3-2l3 3M5 6V5a6 6 0 0 1 2-4m9 0a6 6 0 0 1 2 4v1",star:"M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z",locate:"M7 4H4v4m13-4h3v4M7 20H4v-4m13 4h3v-4M7 12h10",bars:"M5 19v-7m7 7V4m7 15V9",trend:"m3 17 6-7 4 3 8-9m-6 0h6v6",export:"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",source:"m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",preview:"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0",compare:"M12 2v20M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4M16 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4M5 14v-4m14 6V8",copy:"M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2",refresh:"M20 10a8 8 0 1 0-1 7M20 4v6h-6",html:"M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10l-7-7v7h7M12 12v6m-3-3 3 3 3-3",png:"M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M3 17l5-5 4 4 4-5 5 6M8 9h.1",expand:"M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5",collapse:"M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5",down:"m6 9 6 6 6-6",next:"m9 6 6 6-6 6",close:"M6 6l12 12M6 18 18 6",play:"M6 4v16l13-8z",stop:"M5 5h14v14H5z",more:"M5 12h.5M12 12h.5M19 12h.5",check:"m4 12 5 5L20 6",plus:"M12 5v14M5 12h14",minus:"M5 12h14",search:"M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0m12 5 6 6",edit:"m4 16 13-13 4 4-13 13-5 1zM14 6l4 4",trash:"M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7",folder:"M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",spark:"M10 4c0 6-2 8-8 8 6 0 8 2 8 8 0-6 2-8 8-8-6 0-8-2-8-8ZM19 2v6m-3-3h6m-3 11v5m-2-2h4"};function ne({size:e=30}){return W.createElement("img",{src:re,alt:"",width:e,height:e,draggable:!1})}function R({name:e,size:t=16}){return W.createElement("svg",{width:t,height:t,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},W.createElement("path",{d:De[e]}))}var Z=j(require("react"),1);function A({className:e,id:t,label:o,close:i,children:l,blockClose:u}){let n=Z.useRef(null),f=Z.useRef(()=>{});return f.current=()=>{u||i()},Z.useLayoutEffect(()=>{let h=n.current;h.showModal();let k=c=>{if(c.key!=="Escape"||c.isComposing||c.defaultPrevented)return;let w=document.querySelectorAll("dialog[data-folio-dialog][open]");w[w.length-1]===h&&(c.preventDefault(),c.stopImmediatePropagation(),f.current())};return document.addEventListener("keydown",k,!0),()=>{document.removeEventListener("keydown",k,!0),h.close()}},[]),Z.createElement("dialog",{ref:n,id:t,"data-folio-dialog":"",className:"aes-folio "+e,"aria-label":o,onCancel:h=>{h.preventDefault(),f.current()},onClick:h=>{h.stopPropagation(),h.target===n.current&&f.current()}},l)}var s=j(require("react"),1);var b=j(require("react"),1);var le=["背景","正文","重点","辅助"];function Ie({index:e,value:t,catalog:o,close:i,apply:l}){let u=t.length<=5?"#"+[...t.slice(1,4)].map(m=>m+m).join(""):t.slice(0,7),[n,f]=b.useState(u),[h,k]=b.useState(""),c=Array.from(new Set(Object.values(o.builtins).flatMap(m=>[m.paper,m.ink,m.accent,m.secondary]))),w=/^#[\da-f]{6}$/i.test(n),z=window.EyeDropper;async function x(){if(z)try{let{sRGBHex:m}=await new z().open();f(m.toUpperCase())}catch(m){m instanceof DOMException&&m.name==="AbortError"||k("当前浏览器无法取色")}}return b.createElement(A,{className:"aes-picker",label:"选择颜色",close:i},b.createElement("div",{className:"aes-color-panel"},b.createElement("strong",null,"调整",le[e],"颜色"),b.createElement("div",{className:"aes-inline"},b.createElement("input",{"aria-label":"系统调色器",type:"color",value:w?n:u,onInput:m=>f(m.currentTarget.value.toUpperCase())}),b.createElement("input",{"aria-label":"十六进制颜色",className:"aes-input",value:n,maxLength:7,onInput:m=>f(m.currentTarget.value)}),z&&b.createElement("button",{className:"aes-btn",type:"button",onClick:()=>{x()}},"屏幕取色")),b.createElement("small",null,"内置风格常用色"),b.createElement("div",{className:"aes-picker-colors"},c.map(m=>b.createElement("button",{key:m,type:"button","aria-label":m,title:m,"aria-pressed":n===m,style:{background:m},className:"aes-picker-swatch",onClick:()=>f(m)}))),(!w||h)&&b.createElement("small",{className:"aes-error"},h||"请使用 # 加六位十六进制颜色"),b.createElement("div",{className:"aes-inline"},b.createElement("button",{className:"aes-btn",type:"button",onClick:i},"取消"),b.createElement("button",{className:"aes-btn aes-btn-primary aes-picker-ok",type:"button",disabled:!w,onClick:()=>l(n.toUpperCase())},b.createElement(R,{name:"check"}),"确定"))))}function pe({colors:e,catalog:t,set:o}){let[i,l]=b.useState();return b.createElement(b.Fragment,null,b.createElement("div",{className:"aes-palette"},e.slice(0,4).map((u,n)=>b.createElement("button",{key:n,className:"aes-sw-color",type:"button",onClick:()=>l(n)},b.createElement("span",{style:{backgroundColor:u}}),b.createElement("b",null,le[n]),b.createElement("small",null,u)))),i!==void 0&&b.createElement(Ie,{index:i,catalog:t,value:e[i],close:()=>l(void 0),apply:u=>{o(e.map((n,f)=>f===i?u:n)),l(void 0)}}))}var p=j(require("react"),1);var Ee="/dsh-folio/fonts/",te=e=>Ee+e.split("/").map(encodeURIComponent).join("/"),He=/^(?:GreatVibes-Regular|NotoSansCJKsc-(?:Regular|Light|Bold)|MaShanZheng-Regular|LXGWWenKaiGBLite-(?:Regular|Light))-Subset\.woff2$/,J=/^FolioLocal-[a-f0-9]{16}$/,je=/^[A-Za-z][A-Za-z0-9-]*-Subset$/;function ce(e){return e.includes("-Subset")||e.includes("FolioLocal-")}function Ve(e,t){return!je.test(e)&&!J.test(e)||!t||t.split("/").some(o=>!o||o==="."||o==="..")?"":'@font-face{font-family:"'+e+'";src:url("'+te(t)+'");font-display:swap}'}function de(e,t){let o="";for(let i of new Set(t)){if(!e.installed[i])continue;let l=Ve(i,e.aliasMap[i]);if(l){if(!document.querySelector('style[data-folio-face="'+i+'"]')){let u=document.createElement("style");u.dataset.folioFace=i,u.textContent=l,document.head.append(u)}He.test(e.aliasMap[i])&&!J.test(i)&&(o+=l)}}return o}var _e=[["title","标题"],["subtitle","副标题"],["body","正文"],["deco","装饰"]],Oe=["PingFang SC","Songti SC","Microsoft YaHei","SimSun","Noto Serif SC","Segoe UI","Georgia","Menlo","Consolas","Arial"],fe={"PingFang SC":"苹方","Songti SC":"宋体","Microsoft YaHei":"微软雅黑",SimSun:"宋体","Noto Serif SC":"思源宋体","LXGWWenKaiGBLite-Regular-Subset":"霞鹜文楷 常规","LXGWWenKaiGBLite-Light-Subset":"霞鹜文楷 细体","NotoSansCJKsc-Regular-Subset":"思源黑体 常规","NotoSansCJKsc-Light-Subset":"思源黑体 细体","NotoSansCJKsc-Bold-Subset":"思源黑体 粗体","MaShanZheng-Regular-Subset":"马善政 毛笔","GreatVibes-Regular-Subset":"英文花体"};function ae(e){let t=e.split("/").at(-1)?.replace(/\.(?:woff2?|ttf|otf|ttc)$/i,"")||"";return Object.hasOwn(fe,t)?fe[t]+" · "+e:e}function ue(e){let t=i=>i.normalize("NFKC").toLowerCase().replace(/[\s_-]+/g,""),o=t(e);return i=>!o||t(ae(i)).includes(o)}function me({fonts:e,set:t,inventory:o}){let[i,l]=p.useState(),[u,n]=p.useState(""),f=p.useMemo(()=>[...Oe,...Object.keys(o?.aliasMap||{}).filter(x=>o?.installed[x])],[o]),h=x=>J.test(x)?o?.aliasMap[x]||"未安装的自备字体":x,k=ue(u),c=f.filter(x=>k(h(x))&&(!i||!e[i].includes(x)));function w(x){l(x),n("")}function z(x,m){t({...e,[x]:m}),l(void 0),n("")}return p.createElement("div",{className:"aes-fontcats"},_e.map(([x,m])=>{let T=x===i,M=e[x];return p.createElement("div",{key:x,className:"aes-fontcat",onBlur:N=>{N.currentTarget.contains(N.relatedTarget)||l(void 0)}},p.createElement("label",null,m),p.createElement("div",{className:"aes-chipbox"},M.map((N,C)=>p.createElement("span",{className:"aes-chip",key:C},h(N),p.createElement("button",{type:"button",className:"aes-chip-x","aria-label":"移除 "+h(N),onClick:()=>z(x,M.filter((S,F)=>C!==F))},p.createElement(R,{name:"close",size:13})))),M.length<6&&p.createElement("input",{type:"search",className:"aes-fontcat-search",placeholder:M.length?"继续添加":"跟随版式 · 搜索字体","aria-label":"搜索"+m+"字体",value:T?u:"",onFocus:()=>w(x),onInput:N=>{l(x),n(N.currentTarget.value)}})),T&&p.createElement("div",{className:"aes-fontcat-menu"},c.slice(0,40).map(N=>p.createElement("button",{type:"button",key:N,className:"aes-fontcat-menu-item",onClick:()=>z(x,[...M,N])},ae(h(N)))),!c.length&&p.createElement("span",null,"没有匹配的字体")))}))}var Ze={extra:"自备字体",external:"管理员配置",builtin:"随包字体"};function ge({call:e,sync:t}){let[o,i]=p.useState(),l=o?.mounted.includes("personal")??!1,u=!!o?.fontsRoot||o?.extraFonts.some(y=>y.startsWith("shared-")),[n,f]=p.useState(""),[h,k]=p.useState("晨光穿过窗棂，落在画页上。"),[c,w]=p.useState(),[z,x]=p.useState(""),[m,T]=p.useState(""),[M,N]=p.useState(!1),[C,S]=p.useState(80);async function F(y){N(!0),T("");try{y&&(await e(y,{path:"personal"}),await t());let P=await e("list-fonts");w(void 0),i(P),S(80)}catch(P){T(V(P))}finally{N(!1)}}p.useEffect(()=>{F()},[]),p.useEffect(()=>{if(x(""),!c)return;let y="FolioSample"+Math.floor(performance.now()*1e3),P=new FontFace(y,'url("'+te(c.rel)+'")'),d=!0;return P.load().then(()=>{d&&(document.fonts.add(P),x(y))},()=>{d&&T("浏览器无法预览此字体")}),()=>{d=!1,document.fonts.delete(P)}},[c]);let L=p.useMemo(()=>{let y=ue(n);return o?.fonts?.filter(P=>y(P.rel))||[]},[n,o]);return p.createElement("div",{className:"aes-fonts"},p.createElement("section",null,p.createElement("h2",null,"自备字体"),p.createElement("p",null,"同一 DSH 实例的使用者共享这些字体。启用后，连接的浏览器可以读取目录及子目录中的字体文件。请只放入获准共享的字体。"),p.createElement("div",{className:"aes-inline aes-path"},p.createElement(R,{name:"folder"}),p.createElement("span",null,"$DSH_HOME/storages/dsh-folio/fonts/")),p.createElement("p",null,"启用时会在 DSH 主机上创建目录。放入字体后，点「重新扫描」。停用会保留文件。"),p.createElement("button",{type:"button",className:"aes-btn aes-btn-primary","aria-pressed":l,disabled:!o||M,onClick:()=>{F(l?"remove-fonts-root":"add-fonts-root")}},l?"停用自备字体":"启用自备字体"),u&&p.createElement("p",null,"管理员另行配置了共享字体目录，此开关不影响这些目录。"),p.createElement("div",{className:"aes-face-sample"},p.createElement("b",null,c?.name||"字体预览"),p.createElement("textarea",{"aria-label":"字体预览文本",maxLength:160,value:h,onInput:y=>k(y.currentTarget.value),style:{fontFamily:z||void 0}}),p.createElement("small",null,"点击列表中的字体预览。导出 HTML 时不会嵌入自备或管理员提供的字体。")),m&&p.createElement("p",{className:"aes-error",role:"alert"},m)),p.createElement("section",{className:"aes-fontlist"},p.createElement("div",{className:"aes-inline"},p.createElement("input",{className:"aes-input",type:"search","aria-label":"搜索字体",placeholder:"搜索中文名、文件名或路径",value:n,onInput:y=>{f(y.currentTarget.value),S(80)}}),p.createElement("button",{className:"aes-btn",type:"button",disabled:M,onClick:()=>{F()}},"重新扫描")),p.createElement("small",{role:"status"},M?"正在扫描…":"共 "+L.length+" 个字体文件"),p.createElement("div",null,L.slice(0,C).map(y=>p.createElement("button",{type:"button",className:"aes-font-entry",key:y.rel,"aria-pressed":c?.rel===y.rel,title:y.rel,onClick:()=>{T(""),w(y)}},p.createElement("span",null,ae(y.name)),p.createElement("small",null,Ze[y.root]))),L.length>C&&p.createElement("button",{className:"aes-btn",type:"button",onClick:()=>S(C+80)},"显示更多"))))}function Y(e,t,o=!1){let[i,l]=p.useState(),u=i?.inventory,n=Object.values(t||{}).flat().join("|"),f=o||n.includes("FolioLocal-"),h=f||ce(n);return p.useEffect(()=>{if(!h||i&&(!f||i.full))return;let k=!0;return e(f?"list-fonts":"font-aliases").then(c=>{k&&l({inventory:c,full:f})},()=>{}),()=>{k=!1}},[e,h,f,i]),p.useEffect(()=>{u&&de(u,n.split("|"))},[u,n]),u}var r=j(require("react"),1);var K=j(require("react"),1);function I(e){let t,o=0;return()=>t??=e(o++).catch(i=>{throw t=void 0,i})}var E=(e,t=0)=>"/dsh-folio/vendor/"+e+"?v=1.0.1"+(t?"&retry="+t:"");var oe=I(e=>import(E("folio-render.js",e))),Mt=I(e=>import(E("folio-compare.js",e))),Nt=I(e=>import(E("vcp-themes.js",e))),St=I(e=>import(E("folio-export.js",e))),Rt=I(async e=>{let t=(await import(E("folio-collection.js",e))).default;return t(o=>{if(o==="react")return K;throw Error("作品库依赖不可用")})}),Ct=I(async e=>{let t=(await import(E("folio-revision.js",e))).default;return t(o=>{if(o==="react")return K;throw Error("局部创作依赖不可用")})}),zt=I(async e=>{let t=(await import(E("folio-reuse.js",e))).default;return t(o=>{if(o==="react")return K;throw Error("编辑器依赖不可用")})}),Pt=I(async e=>{let[t,o]=await Promise.all([import(E("folio-directory.js",e)),oe()]);return{...t.default(l=>{if(l==="react")return K;throw Error("目录依赖不可用")}),describe:o.describeCard}}),Tt=I(async e=>{let t=(await import(E("folio-studio.js",e))).default;return t(o=>{if(o==="react")return K;throw Error("风格库依赖不可用")})});var he=`<div id="vcp-root" class="whale-post">
  <style>
    :where(#vcp-root) {
      --vcp-accent: #4055bb;
      color: #1b2a50;
      background: #fffdf8;
      border-radius: 22px;
      overflow: hidden;
      box-shadow: inset 0 0 0 1px #e5e6ef;
      font: 15px/1.6 system-ui, "PingFang SC", sans-serif;
      font-variant-numeric: tabular-nums;
    }
    #vcp-root .night {
      position: relative;
      isolation: isolate;
      color: #fff;
      background: radial-gradient(ellipse at 94% 78%, #d38899, #5358a3 33%, transparent 66%),
                  linear-gradient(120deg, #142456, #264492 75%);
      padding: clamp(24px, 4.8cqi, 45px) 5.5% clamp(55px, 8cqi, 84px);
    }
    #vcp-root .night > svg {position: absolute; right: 0; bottom: 0; display: block; z-index: -1;}
    #vcp-root .sky {width: 61%; max-height: 100%; overflow: visible;}
    #vcp-root .sea {width: 100%; height: 20%;}
    #vcp-root h2, #vcp-root h3, #vcp-root p {margin: 0;}
    #vcp-root h2 {display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: clamp(14px, 2.55cqi, 22px); font-weight: 660; letter-spacing: .04em;}
    #vcp-root h2 span {display: inline-flex; align-items: center; gap: 9px;}
    #vcp-root h2 small {font-size: .72em; color: #d5e3ff; font-weight: 500; letter-spacing: .05em;}
    #vcp-root .delivered {margin: 3cqi 0 1.7cqi; display: flex; align-items: baseline; gap: 12px; font-size: clamp(16px, 3cqi, 26px); font-weight: 600;}
    #vcp-root .delivered strong {color: #ffe5a1; font: 790 clamp(62px, 12.5cqi, 120px)/.98 system-ui, sans-serif; letter-spacing: -.055em; margin-left: -.06em;}
    #vcp-root .night p {color: #e3edff; font-size: clamp(13px, 2.12cqi, 18px);}
    #vcp-root .night b {color: #fff;}
    #vcp-root .islands {padding: clamp(19px, 3.6cqi, 32px) 5.5% clamp(22px, 4.5cqi, 40px);}
    #vcp-root h3 {font-size: clamp(17px, 2.85cqi, 24px); line-height: 1.4; letter-spacing: .01em;}
    #vcp-root [data-folio-bars] {margin: clamp(17px, 3cqi, 28px) 0;}
    #vcp-root [data-folio-plot] {gap: 14px 22px; font-size: clamp(14px, 2.4cqi, 17px);}
    #vcp-root [data-folio-row] {--island: #5a70e3; --tip: #879dff;}
    #vcp-root [data-folio-row]:nth-child(2) {--island: #ed7961; --tip: #ffac76;}
    #vcp-root [data-folio-row]:nth-child(3) {--island: #119d94; --tip: #42ceae;}
    #vcp-root [data-folio-label] {font-weight: 550;}
    #vcp-root [data-folio-axis] {height: 13px; border-radius: 6px; background: #ebedf5;}
    #vcp-root [data-folio-fill] {background: linear-gradient(90deg, var(--island), var(--tip));}
    #vcp-root [data-folio-value] {font-weight: 700;}
    #vcp-root details {background: #fff1cd; color: #72431a; border-radius: 13px; font-size: clamp(13px, 2.1cqi, 16px);}
    #vcp-root summary {list-style: none; display: flex; align-items: center; gap: 11px; padding: 14px 17px; font-weight: 570; line-height: 1.55;}
    #vcp-root summary::-webkit-details-marker {display: none;}
    #vcp-root summary svg {flex: none;}
    #vcp-root summary svg:last-child {margin-left: auto;}
    #vcp-root details[open] summary svg:last-child {transform: rotate(180deg);}
    #vcp-root details p {padding: 0 18px 16px; line-height: 1.8;}
    @container folio-card (width < 510px) {
      #vcp-root .night {padding: 6% 6% 15%;}
      #vcp-root .delivered {gap: 6px; margin-top: 15px;}
      #vcp-root .sky {width: 58%;}
      #vcp-root [data-folio-plot] {gap: 12px;}
      #vcp-root [data-folio-axis] {height: 10px;}
      #vcp-root summary {gap: 8px; padding: 11px 12px;}
    }
    @container folio-card (width < 405px) {
      #vcp-root .night {padding-bottom: 26%;}
      #vcp-root .sky {width: 66%;}
      #vcp-root .airmail {display: none;}
      #vcp-root .sea {height: 12%;}
      #vcp-root .delivered strong {font-size: 54px;}
    }
    @container folio-card (width < 290px) {
      #vcp-root .night {padding-bottom: 49%;}
      #vcp-root .sky {width: 87%;}
      #vcp-root .sea {height: 10%;}
    }
  </style>
  <header class="night">
    <h2>
      <span><svg viewBox="0 0 28 22" width="25" height="21" fill="none" stroke="#ffdc90" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" aria-hidden="true">
        <rect x="6" y="3" width="21" height="16" rx="3"/>
        <path d="m7 5 9.5 7L26 5M1 8h2M2 13h1"/>
      </svg>小鲸邮局</span>
      <small>本周投递</small>
    </h2>
    <div class="delivered"><strong>156</strong>封信</div>
    <p>比上周多送了 <b>38</b> 封</p>
    <svg class="sky" viewBox="0 0 460 272" role="img" aria-label="小鲸戴着邮差帽，在星空下送信" preserveAspectRatio="xMaxYMax meet">
      <!-- Evening light, moon and a distant beacon -->
      <circle cx="356" cy="76" r="100" fill="#ffbc95" opacity=".055"/>
      <circle cx="356" cy="76" r="74" fill="#ffe0a7" opacity=".09"/>
      <circle cx="356" cy="76" r="57" fill="#ffe0a7" opacity=".12"/>
      <circle cx="356" cy="76" r="43" fill="#ffe69d"/>
      <path d="M310 90h36m-73 8h42m60-36h58m-26 7h42" fill="none" stroke="#ffebba" stroke-linecap="round" stroke-width="3" opacity=".64"/>
      <path d="m420 143-96 25 2 12 94-31" fill="#ffd586" opacity=".48"/>
      <path d="M411 212l6-60h9l7 60" fill="#fff2cd"/>
      <path d="m414 176 13-7 1 10-15 7m3-28 10-5 1 6-12 7" fill="#f87463"/>
      <path d="M415 151v-11h13v11m-16-11 9-9 10 9z" fill="#243978"/>
      <path d="M418 150v-8h7v8" fill="#ffda6d"/>
      <path d="M302 218q41-26 67-14l25-11 18-1 14-10 34 7v47Z" fill="#283e82"/>
      <path d="M344 202h12v-6h10v5h10m10-6h6v-4h6m36 3v-5h6v4" fill="none" stroke="#ffda88" stroke-width="2"/>
      <g fill="#ffea9e">
        <path d="M119 24q1 10 9 11-8 1-9 10-1-9-9-10 8-1 9-11M258 54q1 12 10 13-9 1-10 13-1-12-10-13 9-1 10-13M425 16q1 7 7 8-6 1-7 8-1-7-7-8 6-1 7-8M63 122q1 9 8 10-7 1-8 9-1-8-8-9 7-1 8-10M285 25l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>
        <circle cx="194" cy="32" r="2"/><circle cx="358" cy="14" r="1.7"/><circle cx="238" cy="84" r="2"/>
        <circle cx="18" cy="94" r="2.3"/><circle cx="83" cy="53" r="1.5"/><circle cx="388" cy="129" r="2.1"/>
      </g>
      <g class="airmail">
        <path d="M31 21q-26 21 6 41t43 8q12-11-3-12-14 1 5 20l11 6" fill="none" stroke="#d5efff" stroke-width="1.9" stroke-dasharray="4 7" stroke-linecap="round"/>
        <g transform="translate(24 30) rotate(-21)">
          <rect width="40" height="26" rx="4" fill="#ffecd1"/>
          <path d="m2 24 16-14q2-2 4 0l16 14" fill="#ffc59c"/>
          <path d="m1 2 16 15q3 2 6 0L39 2" fill="#fff6db" stroke="#e69675" stroke-width="1.6"/>
          <circle cx="20" cy="16" r="4" fill="#fc6955"/>
        </g>
      </g>
      <!-- The little post whale -->
      <path d="M86 169C70 120 120 81 183 86c73 6 88 67 142 65-15-13-15-35-13-44 28-2 42 12 46 24 8-19 29-29 47-21-2 25-17 43-43 45-11 41-66 73-142 77-85 5-124-26-134-63Z" fill="#77dcff" stroke="#b8f3ff" stroke-width="3.5" stroke-linejoin="round"/>
      <path d="M85 157c17 8 34 0 56 1 73 2 93 54 164 12l25-13c10-5 23 2 35-5 21-4 29-16 36-28-5 17-17 27-39 31-11 41-67 72-139 77-81 6-135-24-138-75Z" fill="#3895eb"/>
      <path d="M87 168c47 19 91-12 139 19 26 16 78 3 100-1-41 35-94 47-143 44-63-4-88-31-96-62Z" fill="#fff6df"/>
      <path d="M108 180q14 27 48 38m-26-37q15 27 49 39m-23-40q13 26 42 38" fill="none" stroke="#efd2b6" stroke-width="2.3" stroke-linecap="round"/>
      <path d="M104 132q17-27 54-31" fill="none" stroke="#cff6ff" stroke-width="6.5" stroke-linecap="round"/>
      <path d="M99 144q-2 4-2 6" fill="none" stroke="#cff6ff" stroke-width="5" stroke-linecap="round"/>
      <path d="M128 152q8-14 18 0m53-4q8-14 18 0" fill="none" stroke="#172f64" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="129" cy="165" rx="13" ry="6" fill="#ff9f9b"/>
      <ellipse cx="218" cy="161" rx="13" ry="6" fill="#ff9f9b"/>
      <path d="M157 158q14 6 28-1-5 17-15 15-11-1-13-14Z" fill="#1d3267" stroke="#1d3267" stroke-linejoin="round" stroke-width="2"/>
      <path d="M163 167q6-6 15 0-9 8-15 0" fill="#ff9386"/>
      <g transform="rotate(-10 165 85)">
        <path d="M124 87c-13-6-19-20-7-29q13-9 24-10 12-18 38-9l27 10q24 6 2 29l-7 12Z" fill="#34488e" stroke="#98beff" stroke-width="2.8"/>
        <path d="M123 77q43-16 82-6l-2 17-80 2Z" fill="#f9745b"/>
        <path d="M124 86q37-14 80-5l-2 8q-35-5-62 4-30 8-28 1Z" fill="#172d68"/>
        <circle cx="165" cy="60" r="12" fill="#ffce64"/>
        <rect x="158" y="55" width="14" height="10" rx="2" fill="#fffbe8"/>
        <path d="m158 56 7 5 7-5" fill="none" stroke="#e89244" stroke-width="1.6"/>
      </g>
      <g transform="translate(173 182) rotate(-10) scale(.93)">
        <rect width="64" height="43" rx="4" fill="#ffdec1" stroke="#fff6e6" stroke-width="3"/>
        <path d="M1 41 31 17l31 24" fill="#fff6df"/>
        <path d="m1 2 27 22q4 3 8 0L63 2" fill="#fff9e8" stroke="#e99e7d" stroke-width="2"/>
        <path d="M32 31c-14-8-5-16 0-10 6-6 14 2 0 10" fill="#f86154"/>
      </g>
      <path d="M285 166c-12 33-41 47-71 38 6-18 25-35 51-36" fill="#59bcff" stroke="#297cda" stroke-width="3" stroke-linecap="round"/>
      <g fill="#b5efff">
        <path d="M81 218q-55-18-43-31 13-13 43 31m8-11q-25-50-6-45 10 4 6 45M309 220q34-33 40-19 6 14-40 19"/>
        <circle cx="364" cy="188" r="4"/><circle cx="108" cy="207" r="4"/><circle cx="36" cy="169" r="3.5"/>
      </g>
    </svg>
    <svg class="sea" viewBox="0 0 760 56" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 25Q70 8 159 23T330 17Q388-4 474 12T639 16Q690 1 760 10V56H0Z" fill="#4173ca"/>
      <path d="M0 42Q94 12 172 30T353 19Q401 7 468 25T642 22Q716 10 760 25V56H0Z" fill="#60c6da"/>
      <path d="M0 38Q45 21 150 39T312 33T472 32T659 29Q721 16 760 29V56H0Z" fill="#244eaa"/>
      <path d="M0 49Q70 27 144 45T301 40T483 42T647 41Q717 28 760 40V57H0Z" fill="#162e70"/>
      <path d="M45 34h41m-21 6h31m203-1h23m8-19h26m17 6h13m78 9h27m7 4h8m154-13h33m18-8h16" fill="none" stroke="#b9edff" stroke-width="2.6" stroke-linecap="round"/>
    </svg>
  </header>
  <section class="islands">
    <h3>信都寄到哪儿了？</h3>
    <div data-folio-bars="封" data-folio-metric="投递量" data-folio-aggregate="sum">
      <span data-value="68">月牙岛</span>
      <span data-value="52">珊瑚岛</span>
      <span data-value="36">薄荷岛</span>
    </div>
    <details>
      <summary>
        <svg viewBox="0 0 30 26" width="26" height="24" aria-hidden="true">
          <path d="m1 10 14-9 14 9v15H1Z" fill="#ee9461"/>
          <rect x="5" y="4" width="20" height="19" rx="2" fill="#fffdf6"/>
          <path d="M15 14c-9-5-4-10 0-6 4-4 9 1 0 6Z" fill="#ed5b51"/>
          <path d="M1 10 15 19 29 10v15H1Z" fill="#ffbc5c"/>
          <path d="M1 25 15 16 29 25Z" fill="#f19c4b"/>
        </svg>
        拆开回信，看看谁的信箱最忙
        <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>
      </summary>
      <p>月牙岛的信箱快装不下啦！上周 46 封，这周 68 封，多了 22 封。珊瑚岛多了 12 封，薄荷岛多了 4 封。</p>
    </details>
  </section>
</div>
`;var xe=`<div id="vcp-root" class="incident">
  <style>
    :where(#vcp-root) {
      --vcp-accent: #8be9c6;
      color: #eef8f7;
      background: #102f33;
      border-radius: 15px;
      padding: clamp(16px, 5cqi, 30px);
      font: 15px/1.65 system-ui, sans-serif;
    }
    #vcp-root .status {display: flex; gap: 10px; align-items: center; color: var(--vcp-accent); font-size: 13px;}
    #vcp-root .status::before {content: ""; width: 8px; height: 8px; background: currentColor;
      border-radius: 50%; box-shadow: 0 0 0 4px color-mix(in srgb, currentColor 16%, transparent);}
    #vcp-root h2 {margin: 10px 0 5px; font-size: clamp(21px, 5cqi, 28px); line-height: 1.35;}
    #vcp-root p {margin: 0;}
    #vcp-root ol {display: grid; grid-template-columns: repeat(3, 1fr); margin: 24px 0 0; padding: 0; list-style: none;}
    #vcp-root li {position: relative; font-size: 14px; padding: 14px 8px 0 0; border-top: 1px solid color-mix(in srgb, currentColor 33%, transparent);}
    #vcp-root li::before {content: ""; position: absolute; width: 9px; height: 9px;
      border-radius: 50%; background: currentColor; top: -5px; left: 0;}
    #vcp-root li:last-child::before, #vcp-root time {color: var(--vcp-accent);}
    #vcp-root time {display: block; font: 600 14px/1.65 ui-monospace, monospace;}
    @container folio-card (width < 425px) {
      #vcp-root ol {grid-template-columns: 1fr; margin-top: 16px;}
      #vcp-root li {display: grid; grid-template-columns: 4em 1fr; padding: 4px 0 4px 15px;
        border-top: 0; border-left: 1px solid color-mix(in srgb, currentColor 33%, transparent);}
      #vcp-root li::before {left: -5px; top: 11px;}
    }
  </style>
  <div class="status">搜索服务 · 观察结束</div>
  <h2>查询已恢复正常</h2>
  <p>索引更新导致部分查询变慢，持续 8 分钟。</p>
  <ol aria-label="处置记录">
    <li><time>10:02</time>检测到延迟</li>
    <li><time>10:10</time>查询恢复</li>
    <li><time>10:30</time>未再出现延迟</li>
  </ol>
</div>
`;var ve=`<div id="vcp-root" class="essay">
  <style>
    :where(#vcp-root) {
      --vcp-accent: #3f4e88;
      background: #f4f5fc;
      color: #232942;
      padding: clamp(20px, 6cqi, 40px);
      border: 1px solid #d8daeb;
      font: 16px/1.9 "Songti SC", "Noto Serif SC", serif;
    }
    #vcp-root article {max-width: 35em; margin: auto;}
    #vcp-root header {display: flex; align-items: center; justify-content: space-between; gap: 10px;}
    #vcp-root small {color: var(--vcp-accent); font: 13px/1.6 system-ui, sans-serif; letter-spacing: .18em;}
    #vcp-root h2 {margin: 6px 0 0; font: 700 clamp(24px, 5.5cqi, 32px)/1.4 "Songti SC", serif;}
    #vcp-root svg {width: 31%; max-width: 142px; color: var(--vcp-accent);}
    #vcp-root p {margin: .75em 0 0; text-wrap: pretty;}
    #vcp-root p + p {text-indent: 2em;}
  </style>
  <article>
    <header>
      <div><small>沿途随笔</small><h2>等一场雨停</h2></div>
      <svg viewBox="0 0 148 88" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
        <circle cx="101" cy="28" r="16" fill="currentColor" opacity=".12" stroke="none"/>
        <path d="M6 57 Q27 32 53 47 T99 51 T142 54 M6 64 Q36 42 62 56 T107 61 T142 60"/>
        <path d="M32 11l-7 13 M48 8l-7 13 M60 14l-7 13 M70 23l-7 13 M19 23l-7 13 M126 37l-4 8"/>
        <path d="M8 71h51m8 0h74M32 78h44m16 0h34M45 85h62" opacity=".55"/>
      </svg>
    </header>
    <p>候车室的屋檐很长。雨从最左边的瓦片落下来，一滴接一滴，像有人耐心地数着铁轨上的枕木。</p>
    <p>车来时，雨恰好停了。玻璃窗上还有一条细小的河，跟着我一起往南走。</p>
  </article>
</div>
`;var be=[{id:"report",label:"数据",source:he,hint:"先看小鲸本周送了多少封信，再展开回信，读三座小岛的变化。"},{id:"service",label:"状态",source:xe,hint:"先说影响是否解除，再沿时间线核对经过。"},{id:"article",label:"文字",source:ve,hint:"用一幅小插图引入场景，为连续阅读留足行距。"}];function se(e){return be.find(t=>t.id===e)}function Ke(){return r.createElement(r.Fragment,null,r.createElement("div",{"data-vcp-kicker":"",className:"aes-kicker"},r.createElement("span",null,"任务周报"),r.createElement("span",null,"周一至周三 · 单位为项")),r.createElement("h2",null,"周三完成量是周一的两倍"),r.createElement("div",{"data-vcp-grid":"",className:"aes-report"},r.createElement("div",{className:"aes-lead"},r.createElement("span",{"data-vcp-metric":""},"32"),r.createElement("span",null,"三天累计完成")),r.createElement("div",{className:"aes-lines"},[7,11,14].map((e,t)=>r.createElement("div",{key:t},r.createElement("span",null,"周","一二三"[t]),r.createElement("span",{"data-vcp-track":""},r.createElement("i",{style:{width:e/14*100+"%",opacity:.76+t*.12}})),r.createElement("b",{"data-vcp-number":""},e))))),r.createElement("div",{"data-vcp-note":""},"日均完成约 10.7 项，周三占三天总量的 44%。"))}function Qe(){return r.createElement(r.Fragment,null,r.createElement("div",{"data-vcp-kicker":"",className:"aes-kicker"},r.createElement("span",null,"服务状态"),r.createElement("span",null,"观察结束 · 10:30")),r.createElement("h2",null,"搜索服务已恢复"),r.createElement("p",null,"索引更新期间，部分搜索结果出现延迟，持续 8 分钟。"),r.createElement("div",{className:"aes-timeline"},[["10:02","检测到查询延迟"],["10:06","暂停索引更新"],["10:10","响应时间恢复正常"]].map(([e,t])=>r.createElement("div",{key:e},r.createElement("time",{"data-vcp-number":""},e),r.createElement("span",null,t)))),r.createElement("div",{"data-vcp-note":""},"随后观察 20 分钟，未再出现延迟。"))}function $e(){return r.createElement(r.Fragment,null,r.createElement("div",{"data-vcp-kicker":"",className:"aes-kicker"},r.createElement("span",null,"阅读笔记"),r.createElement("span",null,"信息设计")),r.createElement("h2",null,"给读者一个看懂数字的起点"),r.createElement("p",null,"单独写下「14 项」，读者很难判断它意味着什么。把周一的 7 项放在旁边，变化才变得清楚。"),r.createElement("h3",null,"交稿前核对"),r.createElement("ul",null,r.createElement("li",null,"每个数字都有时间范围和单位。"),r.createElement("li",null,"标题能说清楚比较对象与变化。")))}function Ue({mode:e,call:t}){let o=r.useRef(null),[i,l]=r.useState("");return r.useLayoutEffect(()=>{let u=!0,n;return l(""),oe().then(f=>{!u||!o.current||(n=f.mount(o.current,{call:t,reply:()=>!1},h=>l(h.failure||"")),n.update({source:se(e).source,page:!1,streaming:!1,override:""}))}).catch(()=>{u&&l("样例加载失败，请切换样例重试")}),()=>{u=!1,n?.destroy()}},[e,t]),r.createElement(r.Fragment,null,r.createElement("div",{ref:o,className:"aes-preview","data-mode":e}),i&&r.createElement("span",{role:"alert"},i))}function We({mode:e,catalog:t,slug:o,theme:i,draft:l,fonts:u}){let n=l?"vcp-draft-preview":"vcp-preview",f=t.previewCss(o,i,n,u),h=t.isBuiltin(o)?o:i.template||"";return r.createElement(r.Fragment,null,r.createElement("style",null,f),r.createElement("article",{className:"aes-preview",id:n,"data-layout":h,"data-slug":o,"data-mode":e},e==="report"?r.createElement(Ke,null):e==="service"?r.createElement(Qe,null):r.createElement($e,null)))}function Q(e){let{mode:t,switchMode:o}=e;return r.createElement(r.Fragment,null,r.createElement("div",{className:"aes-preview-head"},r.createElement("span",null,"call"in e?"自由设计示例":e.draft?"实时预览":"样例预览"),r.createElement("div",{role:"group","aria-label":"切换样例",className:"aes-samples"},be.map(i=>r.createElement("button",{key:i.id,type:"button","aria-pressed":t===i.id,onClick:()=>o(i.id)},i.label)))),r.createElement("div",{className:"aes-stage"},"call"in e?r.createElement(Ue,{mode:t,call:e.call}):r.createElement(We,{...e})))}function ke(e){return[e.paper,e.ink,e.accent,e.secondary]}function Me(e,t=e.template){let{size:o,padding:i,radius:l,shadow:u,face:n}=e;return{template:t,face:n,shadow:u,size:o,padding:i,radius:l}}function Je({edit:e,catalog:t,docs:o}){let i=e.kind!=="create"?e.source:null,l=i?.visual||t.builtins["porcelain-data"],u=i&&t.isBuiltin(i.slug)?i.slug:l.template,n=new Set(o.map(w=>w.slug)),f="-copy";if(i&&e.kind==="copy")for(let w=2;n.has(i.slug.slice(0,60-f.length)+f);w++)f="-copy-"+w;let h=i?i.name+(e.kind==="copy"?" · 副本":""):"",k=i?e.kind==="copy"?i.slug.slice(0,60-f.length)+f:i.slug:"",c=ke(l);if(i?.custom)for(let[w,z]of i.colors.entries())c[w]=z;return{name:h,slug:k,colors:c,scene:i?.scene||"",tags:i?.tags||"",desc:i?.desc||"",appearance:Me(l,u),fonts:i?.fontCats||{title:[],subtitle:[],body:[],deco:[]}}}var Ye={create:"新建风格",copy:"复制美学风格",edit:"编辑自定义风格"},ye={size:"标题字号",padding:"内边距",radius:"圆角"},we="dsh-folio-personal";function Ne(e){let{call:t,catalog:o,close:i,edit:l,saved:u}=e,[n,f]=s.useState(()=>Je(e)),[h,k]=s.useState("report"),[c,w]=s.useState(!1),[z,x]=s.useState(""),[m,T]=s.useState(!1),[M,N]=s.useState(!1),[C,S]=s.useState(""),F=s.useRef(null),L=Y(t,n.fonts,!0),y=Ye[l.kind],P={...n,slug:we,fonts:Object.values(n.fonts).flat().join(" ")},d=o.visualFor(P),$=d.ink.toLowerCase()!==n.colors[1].toLowerCase()||d.accent.toLowerCase()!==n.colors[2].toLowerCase(),q=g=>{f(v=>({...v,...g})),S("")},H=g=>q({appearance:{...n.appearance,...g}}),_=s.useRef(!0);s.useEffect(()=>(_.current=!0,()=>{_.current=!1}),[]);async function B(){let g=F.current?.value.trim();if(!g){x("请先描述希望的卡片样式"),F.current?.focus();return}T(!0),x("正在向 DSH 请求草稿…");try{let v=await t("ai-generate",{idea:g});if(!_.current)return;let D=o.visualFor({...v,slug:we,fonts:""});q({...v,slug:l.kind==="edit"?l.source.slug:v.slug,name:v.name||n.name,appearance:Me(D),colors:ke(D)}),x("已生成草稿，可继续编辑。保存后才会写入风格库。")}catch(v){x("生成失败 · "+V(v))}finally{_.current&&T(!1)}}async function X(){if(!n.name.trim()){S("请为风格命名");return}N(!0);try{let g=await t(l.kind==="edit"?"update-style":"create-style",n);await u(g.slug)}catch(g){S(V(g))}finally{_.current&&N(!1)}}let O=(g,v,D="")=>s.createElement("label",{className:"aes-field"},s.createElement("span",{className:"aes-field-label"},g),s.createElement("input",{className:"aes-input",value:n[v],placeholder:D,maxLength:v==="slug"?60:180,disabled:v==="slug"&&l.kind==="edit",onInput:ee=>q({[v]:ee.currentTarget.value})}));return s.createElement(A,{className:"aes-modal",label:y,close:i,blockClose:M},s.createElement("div",{className:"aes-modal-panel"},s.createElement("div",{className:"aes-head"},s.createElement("strong",{className:"aes-title"},y),s.createElement("button",{type:"button",className:"aes-btn aes-toggle-preview","aria-pressed":c,onClick:()=>w(!c)},s.createElement(R,{name:c?"edit":"preview"}),c?"返回编辑":"预览"),s.createElement("button",{type:"button",className:"aes-icon","aria-label":"关闭编辑器",disabled:M,onClick:i},s.createElement(R,{name:"close",size:19}))),s.createElement("div",{className:"aes-editor","data-preview":c},s.createElement("div",{className:"aes-modal-body"},s.createElement("fieldset",{disabled:M||m},s.createElement("div",{className:"aes-fields"},O("名称","name","我的风格"),O("文件标识","slug","留空将根据名称生成")),s.createElement("div",{className:"aes-ai"},s.createElement("label",{className:"aes-field-label",htmlFor:"dsh-folio-idea"},s.createElement(R,{name:"spark"}),"用 DSH 模型起草"),s.createElement("div",{className:"aes-inline"},s.createElement("textarea",{className:"aes-input aes-ta",id:"dsh-folio-idea",ref:F,maxLength:8e3,placeholder:"例如，给读书摘要用的淡绿纸张和宋体标题"}),s.createElement("button",{className:"aes-btn",type:"button",onClick:()=>{B()},disabled:m},m?"生成中…":"生成草稿")),s.createElement("small",null,"只发送上方描述给 DSH 的首个可用模型，可能产生费用。成功后会替换当前草稿。"),z&&s.createElement("div",{role:"status"},z)),s.createElement("div",{className:"aes-section"},s.createElement("h3",null,"配色"),s.createElement(pe,{catalog:o,colors:n.colors,set:g=>q({colors:g})}),$&&s.createElement("small",null,"已提高文字或重点色的对比度，预览显示实际效果。")),s.createElement("div",{className:"aes-section"},s.createElement("h3",null,"版式与字形"),s.createElement("div",{className:"aes-appearance"},s.createElement("label",{className:"aes-field"},s.createElement("span",null,"基础版式"),s.createElement("select",{className:"aes-input","data-setting":"template",value:n.appearance.template||"",onChange:g=>H({template:g.currentTarget.value||void 0})},s.createElement("option",{value:""},"通用"),Object.entries(o.builtins).map(([g,v])=>s.createElement("option",{key:g,value:g},v.label)))),s.createElement("label",{className:"aes-field"},s.createElement("span",null,"字形"),s.createElement("select",{className:"aes-input","data-setting":"face",value:d.face,onChange:g=>H({face:g.currentTarget.value})},s.createElement("option",{value:"sans"},"无衬线"),s.createElement("option",{value:"serif"},"宋体标题"),s.createElement("option",{value:"mono"},"等宽数字"))),s.createElement("label",{className:"aes-field"},s.createElement("span",null,"边界"),s.createElement("select",{className:"aes-input","data-setting":"shadow",value:d.shadow,onChange:g=>H({shadow:g.currentTarget.value})},s.createElement("option",{value:"none"},"无"),s.createElement("option",{value:"soft"},"柔影"),s.createElement("option",{value:"edge"},"细描边"),s.createElement("option",{value:"hard"},"硬阴影"))),Object.keys(ye).map(g=>s.createElement("label",{key:g,className:"aes-range"},s.createElement("span",null,ye[g]),s.createElement("input",{type:"range","data-setting":g,min:o.dimensions[g][0],max:o.dimensions[g][1],value:d[g],step:1,onInput:v=>H({[g]:v.currentTarget.valueAsNumber})}),s.createElement("output",null,d[g]," px"))))),s.createElement("div",{className:"aes-section"},s.createElement("h3",null,"字体偏好"),s.createElement(me,{fonts:n.fonts,set:g=>q({fonts:g}),inventory:L})),s.createElement("div",{className:"aes-section"},s.createElement("h3",null,"使用说明"),O("适用场景","scene","例如，会议纪要与每周计划"),O("标签","tags","用逗号分隔"),s.createElement("label",{className:"aes-field"},s.createElement("span",null,"设计思路"),s.createElement("textarea",{className:"aes-input",rows:4,value:n.desc,onInput:g=>q({desc:g.currentTarget.value})}))))),s.createElement("div",{className:"aes-draft"},s.createElement(Q,{mode:h,switchMode:k,catalog:o,theme:d,slug:P.slug,fonts:n.fonts,draft:!0}),s.createElement("p",{className:"aes-caption"},"内容为排版示例。调整颜色、尺寸或字体后，预览会同步更新。"))),s.createElement("div",{className:"aes-modal-foot"},s.createElement("span",{role:C?"alert":void 0,className:C?"aes-error":""},C||"同一 DSH 实例的使用者可查看和修改风格及说明"),s.createElement("button",{type:"button",className:"aes-btn",disabled:M,onClick:i},"取消"),s.createElement("button",{type:"button",className:"aes-btn aes-btn-primary",disabled:M||m,onClick:()=>{X()}},M?"正在保存…":"保存风格"))))}var Se=`/* Folio is rendered inside the DSH window. Every rule is scoped to studio-specific nodes. */
dialog.aes-folio {
  --st-paper: var(--fo-paper);
  --st-panel: light-dark(#f7f8fd, #151d30);
  --st-field: light-dark(#fff, #222c43);
  --st-border: var(--fo-line);
  --st-hover: var(--fo-soft);
  --st-ink: var(--fo-ink);
  --st-sub: var(--fo-muted);
  --st-soft: light-dark(#616e86, #a0afca);
  --st-key: var(--fo-accent);
  --st-active: var(--fo-tint);
  --st-action: var(--fo-action);
  --st-err: var(--fo-rose);
  --st-focus: var(--fo-accent);
  --st-grid: light-dark(#8c9fc652, #7990c54d);
  --st-drop: 0 28px 84px light-dark(#142a523d, #0005);
  inset: 0;
  padding: 0;
  border: none;
  margin: auto;
  max-width: none;
  max-height: none;
  width: 100vw;
  height: 100dvh;
  background: transparent;
  color: var(--st-ink);
  font:
    14px/1.55 system-ui,
    'PingFang SC',
    'Microsoft YaHei',
    sans-serif;
  letter-spacing: normal;
  text-align: left;
  overflow: hidden;
  box-sizing: border-box;
  font-variant-numeric: tabular-nums;
}
dialog.aes-folio[open] {
  display: grid;
  place-items: center;
}
dialog.aes-folio::backdrop {
  background: #17242166;
  backdrop-filter: blur(4px);
}
dialog.aes-folio:not(.aes-view)::backdrop {
  background: #0c19175c;
  backdrop-filter: blur(2px);
}
.aes-folio :where(*, ::before, ::after) {
  box-sizing: border-box;
  min-width: 0;
}
.aes-folio :where(p, h1, h2, h3, h4) {
  margin: 0;
  letter-spacing: normal;
}
.aes-folio :where(strong, b, h1, h2, h3) {
  font-weight: 620;
}
.aes-folio small {
  font-size: 12px;
  line-height: 1.6;
  color: var(--st-sub);
}
.aes-folio :where(svg) {
  flex: none;
  display: block;
}
.aes-folio button {
  all: unset;
  font: inherit;
  color: inherit;
  line-height: 1.4;
  box-sizing: border-box;
  min-width: 0;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
  border-radius: 8px;
}
.aes-folio button:hover:not(:disabled) {
  background-color: var(--st-hover);
}
.aes-folio button:disabled {
  cursor: default;
  opacity: 0.62;
}
.aes-folio :is(button, summary, input, textarea, select):focus-visible {
  outline: 2px solid var(--st-focus);
  outline-offset: 2px;
}
.aes-folio :is(input, textarea, select) {
  box-sizing: border-box;
  font-family: inherit;
  font-size: 14px;
  line-height: 1.55;
  color: inherit;
  background: var(--st-field);
  accent-color: var(--st-key);
}
.aes-folio input::placeholder,
.aes-folio textarea::placeholder {
  color: var(--st-soft);
}
.aes-folio button.aes-icon {
  width: 32px;
  height: 32px;
  color: var(--st-sub);
  flex: none;
}
.aes-folio button.aes-btn {
  font-weight: 540;
  border: 1px solid var(--st-border);
  font-size: 13px;
  min-height: 35px;
  padding: 6px 13px;
}
.aes-folio button.aes-btn-primary,
.aes-folio button.aes-new {
  background: var(--st-action);
  color: white;
  border: 1px solid transparent;
}
.aes-folio button:is(.aes-btn-primary, .aes-new):not(:disabled):hover {
  background: #3345ac;
}
.aes-folio button.aes-btn-primary:disabled {
  background: var(--st-active);
  color: var(--st-key);
  opacity: 1;
}
.aes-folio button.aes-danger {
  color: white;
  background: #af4035;
}
.aes-folio .aes-error {
  color: var(--st-err);
}
.aes-folio .aes-empty {
  text-align: center;
  padding: 28px 18px;
  color: var(--st-sub);
}
.aes-folio .aes-inline {
  display: flex;
  align-items: center;
  gap: 8px;
}
.aes-folio .aes-inline button {
  flex: none;
}
.aes-folio .aes-panel,
.aes-folio .aes-modal-panel,
.aes-folio .aes-color-panel {
  width: min(1020px, 100vw - 56px);
  height: min(768px, 100dvh - 72px);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 21px;
  background: var(--st-paper);
  box-shadow: var(--st-drop);
  border: 1px solid var(--st-border);
}
.aes-folio .aes-panel {
  height: min(864px, 100dvh - 48px);
}
.aes-folio .aes-head,
.aes-folio .aes-footbar,
.aes-folio .aes-modal-foot {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 15px 21px;
  flex: none;
}
.aes-folio .aes-head {
  background: linear-gradient(110deg, var(--fo-tint), transparent 55%, var(--fo-lilac));
  border-bottom: 1px solid var(--st-border);
}
.aes-folio .aes-head strong {
  font-size: 17px;
  margin-right: auto;
}
.aes-head .aes-logo {
  display: flex;
  color: var(--st-key);
}
.aes-folio .aes-font-action {
  border-color: transparent !important;
  color: var(--st-sub);
}
.aes-folio [aria-label='返回风格库'] {
  transform: rotate(180deg);
}
.aes-folio .aes-head > button:last-child {
  margin-left: 4px;
}
.aes-folio .aes-footbar,
.aes-folio .aes-modal-foot {
  border-top: 1px solid var(--st-border);
}
.aes-footbar .aes-state,
.aes-modal-foot > span {
  flex: 1;
  overflow-wrap: anywhere;
  font-size: 13px;
  color: var(--st-sub);
}
.aes-folio .aes-grid {
  display: grid;
  grid-template-columns: 242px minmax(0, 1fr);
  min-height: 0;
  flex: 1;
}
.aes-folio .aes-sidebar {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 19px 11px 12px;
  min-height: 0;
  overflow: hidden;
  background: var(--st-panel);
  border-right: 1px solid var(--st-border);
}
.aes-folio .aes-find {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border: 1px solid var(--st-border);
  background: var(--st-field);
  border-radius: 9px;
  margin: 0 6px;
  color: var(--st-sub);
}
.aes-folio .aes-find input {
  border: 0;
  outline: none;
  width: 100%;
  padding: 0;
  font-size: 13px;
  height: 19px;
}
.aes-folio .aes-find:focus-within,
.aes-chipbox:focus-within {
  outline: 2px solid var(--st-focus);
}
.aes-filters {
  display: flex;
  gap: 6px;
  padding: 0 6px;
}
.aes-folio .aes-filters button {
  font-size: 12px;
  color: var(--st-sub);
  padding: 4px 9px;
}
.aes-folio .aes-filters button[aria-pressed='true'] {
  background: var(--st-hover);
  color: var(--st-ink);
  font-weight: 620;
}
.aes-list {
  overscroll-behavior: contain;
  overflow: auto;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 2px 3px;
  scrollbar-width: thin;
}
.aes-folio .aes-style {
  width: 100%;
  flex: none;
  justify-content: flex-start;
  gap: 10px;
  font-size: 13.5px;
  border-radius: 10px;
  padding: 7px 9px;
  min-height: 46px;
}
.aes-folio .aes-style[aria-pressed='true'],
.aes-folio .aes-style[aria-pressed='true']:hover {
  background: var(--st-active);
  color: var(--st-key);
  font-weight: 610;
}
.aes-style > span:nth-child(2) {
  overflow: hidden;
  text-overflow: ellipsis;
}
.aes-style > svg {
  color: var(--st-key);
  margin-left: auto;
}
.aes-style small {
  margin-left: 6px;
  font-size: 11px;
}
.aes-badge {
  display: grid;
  place-items: center;
  position: relative;
  flex: none;
  font-size: 14px;
  font-weight: 600;
  width: 32px;
  height: 32px;
  line-height: 1;
  border: 1px solid var(--st-border);
  border-radius: 8px;
}
.aes-badge i {
  height: 3px;
  position: absolute;
  bottom: 4px;
  left: 10px;
  right: 10px;
  border-radius: 3px;
}
.aes-auto .aes-badge {
  background: linear-gradient(140deg, #425cc6, #8140be);
  border-color: transparent;
  color: white;
}
.aes-folio .aes-detail,
.aes-draft,
.aes-modal-body {
  min-height: 0;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 26px 32px;
  scrollbar-width: thin;
}
.aes-detail-head {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  justify-content: space-between;
}
.aes-detail .aes-detail-head h2 {
  font-size: 23px;
  line-height: 1.4;
  font-weight: 650;
  color: var(--st-ink);
  overflow-wrap: anywhere;
  margin: 0;
}
.aes-actions {
  display: flex;
  gap: 3px;
  flex: none;
}
.aes-detail .aes-lead-in {
  color: var(--st-sub);
  font-size: 13px;
  line-height: 1.65;
  margin: 7px 0 23px;
  overflow-wrap: anywhere;
}
.aes-folio .aes-preview-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  margin-bottom: 11px;
  font-size: 13px;
  font-weight: 600;
  color: var(--st-sub);
}
.aes-samples {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  background: var(--st-hover);
  border-radius: 9px;
}
.aes-folio .aes-samples button {
  font-size: 12px;
  border-radius: 7px;
  font-weight: 510;
  padding: 5px 13px;
}
.aes-folio .aes-samples button[aria-pressed='true'],
.aes-folio .aes-samples button[aria-pressed='true']:hover {
  color: var(--st-ink);
  background: var(--st-field);
  box-shadow: 0 1px 3px #0517131f;
}
.aes-stage {
  display: grid;
  align-items: center;
  grid-template-columns: minmax(0, 1fr);
  min-height: 326px;
  background-color: var(--st-panel);
  background-image: radial-gradient(var(--st-grid) 0.85px, transparent 0.9px);
  background-size: 12px 12px;
  border-radius: 14px;
  border: 1px solid var(--st-border);
  padding: clamp(16px, 3vw, 32px);
  isolation: isolate;
}
.aes-preview {
  width: 100%;
  max-width: 604px;
  margin: 0 auto;
  min-width: 0;
  text-align: start;
  color-scheme: light;
}
@media (width > 1000px) {
  .aes-stage:has(.aes-preview[data-mode='report']:not([data-slug])) {
    padding-block: 16px;
  }
  .aes-preview[data-mode='report']:not([data-slug]) {
    max-width: clamp(520px, 100dvh - 290px, 604px);
  }
}
.aes-preview .aes-report {
  display: grid;
}
.aes-preview .aes-lead {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.aes-preview .aes-lead > span:last-child {
  font-size: 13px;
}
.aes-preview .aes-lines {
  display: grid;
  gap: 7px;
}
.aes-preview .aes-lines > div {
  display: grid;
  grid-template-columns: 2.3em minmax(0, 1fr) 1.6em;
  align-items: center;
  gap: 9px;
  font-size: 13px;
}
.aes-preview .aes-lines b {
  text-align: right;
}
.aes-preview .aes-timeline {
  display: grid;
  gap: 5px;
  margin: 18px 0;
}
.aes-preview .aes-timeline > div {
  display: grid;
  gap: 10px;
  grid-template-columns: 4em minmax(0, 1fr);
  align-items: baseline;
}
.aes-preview time {
  color: var(--vcp-accent);
}
.aes-preview ul {
  padding-left: 1.5em;
  margin: 8px 0;
}
.aes-folio .aes-caption {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 15px 0 0;
  color: var(--st-sub);
  font-size: 13px;
  line-height: 1.65;
  overflow-wrap: anywhere;
}
.aes-caption b {
  color: var(--st-ink);
  flex: none;
}
.aes-dots {
  display: inline-flex;
  gap: 3px;
  flex: none;
}
.aes-dots i {
  width: 13px;
  height: 13px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px #60706922;
}
.aes-folio .aes-inspect {
  margin-top: 20px;
  padding-top: 14px;
  border-top: 1px solid var(--st-border);
  color: var(--st-sub);
  font-size: 13px;
  line-height: 1.8;
  overflow-wrap: anywhere;
}
.aes-inspect summary {
  cursor: pointer;
  color: var(--st-ink);
  font-weight: 560;
}
.aes-inspect p {
  margin-top: 8px;
  white-space: pre-wrap;
}

/* Editor */
.aes-folio .aes-modal-panel {
  width: min(1120px, 100vw - 48px);
  height: min(830px, 100dvh - 52px);
}
.aes-folio .aes-editor {
  display: grid;
  grid-template-columns: minmax(0, 47%) minmax(0, 53%);
  min-height: 0;
  flex: 1;
}
.aes-folio .aes-modal-body {
  padding: 22px 24px;
  border-right: 1px solid var(--st-border);
}
.aes-folio .aes-modal-body fieldset {
  border: 0;
  margin: 0;
  padding: 0;
  min-width: 0;
}
.aes-folio .aes-draft {
  padding: 22px 24px;
}
.aes-draft .aes-stage {
  min-height: 340px;
  padding: 20px;
}
.aes-folio .aes-toggle-preview {
  display: none;
}
.aes-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}
.aes-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 13px;
  color: var(--st-sub);
  font-weight: 520;
}
.aes-field-label {
  display: flex;
  align-items: center;
  gap: 6px;
}
.aes-folio .aes-input {
  display: block;
  padding: 8px 10px;
  border: 1px solid var(--st-border);
  border-radius: 9px;
  width: 100%;
  line-height: 1.5;
  color: var(--st-ink);
  font-size: 13px;
  font-weight: 430;
}
.aes-folio select.aes-input {
  appearance: auto;
  cursor: pointer;
  height: 38px;
}
.aes-folio textarea.aes-input {
  resize: vertical;
  min-height: 56px;
}
.aes-ai {
  margin-top: 18px;
  background: linear-gradient(125deg, var(--fo-lilac), var(--st-panel));
  border-radius: 12px;
  border: 1px solid var(--st-border);
  padding: 12px 14px;
}
.aes-ai label {
  font-size: 13px;
  font-weight: 610;
  color: var(--fo-violet);
}
.aes-ai .aes-inline {
  margin: 8px 0;
  align-items: center;
}
.aes-ai .aes-btn {
  background: var(--st-field);
}
.aes-ai [role='status'] {
  font-size: 13px;
  color: var(--st-key);
  margin-top: 8px;
}
.aes-folio .aes-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 20px;
}
.aes-section + .aes-section {
  border-top: 1px solid var(--st-border);
  padding-top: 18px;
}
.aes-section h3 {
  font-size: 14px;
  color: var(--st-ink);
  font-weight: 620;
}
.aes-palette {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
}
.aes-folio .aes-sw-color {
  display: grid;
  grid-template-columns: 1fr;
  padding: 6px;
  border: 1px solid var(--st-border);
  border-radius: 9px;
  gap: 2px;
}
.aes-sw-color span {
  display: block;
  width: 100%;
  height: 32px;
  border-radius: 5px;
  box-shadow: inset 0 0 0 1px #79838229;
}
.aes-sw-color b {
  font-size: 12px;
  margin-top: 4px;
}
.aes-sw-color small {
  font:
    11px/1.5 ui-monospace,
    monospace;
  letter-spacing: 0;
}
.aes-appearance {
  display: grid;
  grid-template-columns: 1.1fr 1fr 1fr;
  gap: 10px;
}
.aes-folio .aes-range {
  grid-column: 1/-1;
  display: grid;
  grid-template-columns: 62px minmax(0, 1fr) 46px;
  gap: 14px;
  align-items: center;
  font-size: 13px;
  color: var(--st-sub);
}
.aes-range output {
  text-align: right;
}
.aes-range input {
  margin: 0;
  width: 100%;
  cursor: pointer;
}
.aes-fontcats {
  display: grid;
  gap: 12px;
}
.aes-fontcat {
  display: grid;
  align-items: center;
  grid-template-columns: 55px auto;
  gap: 10px;
  font-size: 13px;
  position: relative;
}
.aes-fontcat > label {
  color: var(--st-sub);
}
.aes-chipbox {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  border: 1px solid var(--st-border);
  padding: 5px 8px;
  border-radius: 9px;
  background: var(--st-field);
}
.aes-folio .aes-fontcat-search {
  font-size: 13px;
  flex: 1 1 110px;
  padding: 3px 0;
  border: 0;
  outline: 0 !important;
  background: transparent;
}
.aes-fontcat-menu {
  display: grid;
  gap: 2px;
  grid-column: 2;
  padding: 4px;
  max-height: 145px;
  overflow: auto;
  overscroll-behavior: contain;
  border-radius: 8px;
  border: 1px solid var(--st-border);
}
.aes-folio .aes-fontcat-menu-item {
  justify-content: flex-start;
  white-space: normal;
  padding: 6px 8px;
  overflow-wrap: anywhere;
}
.aes-folio .aes-chip {
  display: inline-flex;
  gap: 4px;
  align-items: center;
  overflow-wrap: anywhere;
  padding: 4px 6px;
  background: var(--st-active);
  color: var(--st-key);
  border-radius: 6px;
  font-size: 12px;
}
.aes-chip button {
  flex: none;
}
.aes-folio .aes-color-panel {
  width: min(380px, 100vw - 28px);
  height: auto;
  max-height: calc(100dvh - 36px);
  overflow: auto;
  padding: 21px;
  gap: 15px;
  font-size: 15px;
}
.aes-color-panel .aes-inline:last-child {
  justify-content: flex-end;
}
.aes-folio .aes-color-panel input[type='color'] {
  width: 39px;
  height: 39px;
  flex: none;
  padding: 0;
  border: 0;
  cursor: pointer;
}
.aes-picker-colors {
  display: grid;
  grid-template-columns: repeat(10, minmax(0, 1fr));
  gap: 7px;
  padding: 3px;
}
.aes-folio .aes-picker-swatch {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 6px;
  box-shadow: inset 0 0 0 1px #66705533;
}
.aes-picker-swatch[aria-pressed='true'] {
  outline: 2px solid var(--st-key);
  outline-offset: 2px;
}
.aes-fonts {
  display: grid;
  min-height: 0;
  flex: 1;
  grid-template-columns: 1fr 1fr;
  overflow: auto;
}
.aes-fonts section {
  overflow: auto;
  overscroll-behavior: contain;
  padding: 24px;
  min-height: 0;
}
.aes-fonts section:first-child {
  border-right: 1px solid var(--st-border);
}
.aes-fonts h2 {
  font-size: 21px;
}
.aes-fonts p {
  margin: 10px 0 16px;
  color: var(--st-sub);
  line-height: 1.75;
}
.aes-fonts .aes-path {
  font-size: 13px;
  color: var(--st-sub);
  margin: 10px 0;
  overflow-wrap: anywhere;
}
.aes-path span {
  flex: 1;
}
.aes-face-sample {
  background: var(--st-panel);
  padding: 20px;
  border-radius: 14px;
  margin-top: 22px;
}
.aes-folio .aes-face-sample textarea {
  font-size: 28px;
  width: 100%;
  margin: 12px 0;
  resize: vertical;
  border: 0;
  line-height: 1.65;
  padding: 6px;
  min-height: 135px;
  border-radius: 8px;
}
.aes-fonts .aes-fontlist {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.aes-fonts .aes-fontlist > div:last-child {
  overflow: auto;
  flex: 1;
  overscroll-behavior: contain;
}
.aes-folio .aes-font-entry {
  justify-content: space-between;
  text-align: left;
  width: 100%;
  padding: 10px;
  font-size: 13px;
}
.aes-font-entry span {
  white-space: normal;
  overflow-wrap: anywhere;
}
.aes-font-entry[aria-pressed='true'] {
  background: var(--st-active);
}
.aes-font-entry small {
  flex: none;
}

@media (max-width: 1000px) {
  .aes-folio .aes-grid {
    grid-template-columns: 207px minmax(0, 1fr);
  }
  .aes-folio .aes-detail {
    padding: 22px;
  }
  .aes-folio .aes-panel,
  .aes-folio .aes-modal-panel {
    width: calc(100vw - 30px);
    height: calc(100dvh - 36px);
  }
  .aes-folio .aes-stage {
    padding: 16px;
  }
  .aes-folio .aes-draft,
  .aes-folio .aes-modal-body {
    padding: 18px;
  }
}
@media (max-width: 849px) {
  .aes-folio .aes-editor {
    grid-template-columns: minmax(0, 1fr);
  }
  .aes-folio .aes-toggle-preview {
    display: inline-flex;
  }
  .aes-editor[data-preview='true'] .aes-modal-body,
  .aes-editor[data-preview='false'] .aes-draft {
    display: none;
  }
  .aes-folio .aes-modal-body {
    border-right: none;
  }
  .aes-folio .aes-caption {
    flex-wrap: wrap;
    gap: 8px;
  }
  .aes-caption span:last-child {
    width: 100%;
  }
}
@media (max-width: 729px) {
  .aes-folio .aes-grid {
    display: flex;
    flex-direction: column;
  }
  .aes-folio .aes-sidebar {
    padding: 10px 13px 7px;
    gap: 8px;
    display: grid;
    grid-template-columns: 1fr auto;
    flex: none;
    border-right: 0;
    border-bottom: 1px solid var(--st-border);
  }
  .aes-folio .aes-find {
    margin: 0;
    gap: 5px;
    padding: 6px 8px;
  }
  .aes-folio .aes-list {
    flex-direction: row;
    grid-column: 1/-1;
    padding: 2px;
    gap: 5px;
  }
  .aes-folio .aes-style {
    width: auto;
    min-height: 36px;
    padding: 4px 8px;
    font-size: 13px;
    gap: 6px;
    max-width: 200px;
  }
  .aes-badge {
    width: 26px;
    height: 26px;
    font-size: 12px;
    border-radius: 6px;
  }
  .aes-badge i {
    left: 8px;
    right: 8px;
    bottom: 3px;
    height: 2px;
  }
  .aes-filters {
    gap: 2px;
    padding: 0;
  }
  .aes-folio .aes-filters button {
    padding: 4px 7px;
  }
  .aes-folio .aes-detail {
    flex: 1;
    padding: 18px;
  }
  .aes-detail .aes-detail-head h2 {
    font-size: 20px;
  }
  .aes-detail .aes-lead-in {
    margin: 4px 0 15px;
  }
  .aes-folio .aes-head,
  .aes-folio .aes-modal-foot,
  .aes-folio .aes-footbar {
    padding: 11px 15px;
    gap: 6px;
  }
  .aes-folio .aes-footbar .aes-state,
  .aes-folio .aes-modal-foot > span {
    font-size: 12px;
  }
  .aes-folio .aes-btn {
    padding: 6px 10px;
  }
  .aes-folio .aes-sidebar .aes-empty {
    padding: 7px;
  }
  .aes-folio .aes-fonts {
    display: block;
  }
  .aes-fonts section {
    padding: 16px;
    overflow: visible;
  }
  .aes-fonts section:first-child {
    border: 0;
  }
  .aes-fontlist > div:last-child {
    max-height: 50dvh;
  }
}
@media (max-width: 520px) {
  .aes-folio .aes-panel,
  .aes-folio .aes-modal-panel {
    width: 100vw;
    height: 100dvh;
    border: 0;
    border-radius: 0;
  }
  .aes-folio .aes-head {
    padding-top: max(env(safe-area-inset-top), 10px);
  }
  .aes-folio .aes-modal-foot,
  .aes-folio .aes-footbar {
    padding-bottom: max(env(safe-area-inset-bottom), 10px);
  }
  .aes-folio .aes-detail,
  .aes-folio .aes-modal-body,
  .aes-folio .aes-draft {
    padding: 14px;
  }
  .aes-folio .aes-font-action span,
  .aes-folio .aes-templates span {
    display: none;
  }
  .aes-folio .aes-stage {
    min-height: 0;
    padding: 10px;
  }
  .aes-folio .aes-samples button {
    padding: 5px 10px;
  }
  .aes-folio .aes-actions {
    gap: 0;
  }
  .aes-actions .aes-icon {
    width: 27px !important;
  }
  .aes-folio .aes-caption {
    margin-top: 10px;
  }
  .aes-folio .aes-color-panel {
    padding: 16px;
  }
  .aes-folio .aes-sw-color {
    padding: 5px;
  }
  .aes-folio .aes-sw-color small {
    font-size: 10px;
  }
  .aes-sw-color span {
    height: 25px;
  }
  .aes-folio .aes-ai {
    padding: 10px;
  }
  .aes-folio .aes-fields {
    gap: 8px;
  }
  .aes-folio .aes-appearance {
    grid-template-columns: 1fr 1fr;
  }
  .aes-appearance > .aes-field:first-child {
    grid-column: 1/-1;
  }
  .aes-folio .aes-fontcat {
    grid-template-columns: 42px minmax(0, 1fr);
  }
  .aes-folio .aes-btn {
    padding-inline: 8px;
  }
  .aes-folio .aes-palette {
    gap: 5px;
  }
}
@media (max-width: 359px) {
  .aes-folio .aes-footbar,
  .aes-folio .aes-modal-foot {
    flex-wrap: wrap;
    justify-content: flex-end;
  }
  .aes-footbar .aes-state,
  .aes-modal-foot > span {
    flex-basis: 100%;
  }
  .aes-folio .aes-head {
    gap: 4px;
    padding-inline: 8px;
  }
  .aes-folio .aes-head .aes-btn {
    padding-inline: 6px;
  }
  .aes-folio .aes-new span,
  .aes-folio .aes-find svg {
    display: none;
  }
  .aes-folio .aes-preview-head {
    gap: 2px;
  }
  .aes-folio .aes-samples button {
    padding-inline: 7px;
  }
  .aes-picker-colors {
    grid-template-columns: repeat(8, minmax(0, 1fr));
  }
}
`;function et(e){return a.createElement("span",{className:"aes-badge",style:{color:e.ink,background:e.paper,borderColor:e.ink+"18",fontFamily:e.face==="serif"?"Georgia,serif":e.face==="mono"?"ui-monospace,monospace":"system-ui"}},"Aa",a.createElement("i",{style:{background:e.accent}}))}function G(e,t,o,i=!1){return a.createElement("button",{type:"button",className:"aes-icon aes-op-btn","aria-label":t,title:t,onClick:o,disabled:i},a.createElement(R,{name:e,size:17}))}function tt({docs:e,selected:t,select:o,current:i}){let[l,u]=a.useState(""),[n,f]=a.useState(!1),h=e.filter(c=>(!n||c.custom)&&[c.slug,c.name,c.tags,c.scene].join(" ").toLowerCase().includes(l.trim().toLowerCase())),k=a.useRef(null);return a.useLayoutEffect(()=>{t&&k.current?.querySelector(".aes-style[aria-pressed=true]")?.scrollIntoView({block:"nearest",inline:"nearest"})},[t]),a.createElement("aside",{className:"aes-sidebar"},a.createElement("div",{className:"aes-find"},a.createElement(R,{name:"search"}),a.createElement("input",{type:"search",placeholder:"搜索名称或场景",value:l,"aria-label":"搜索风格",onInput:c=>u(c.currentTarget.value)})),a.createElement("div",{className:"aes-filters",role:"group","aria-label":"筛选"},a.createElement("button",{type:"button","aria-pressed":!n,onClick:()=>f(!1)},"全部 ",e.length),a.createElement("button",{type:"button","aria-pressed":n,onClick:()=>f(!0)},"自定义 ",e.filter(c=>c.custom).length)),a.createElement("div",{ref:k,className:"aes-list","aria-label":"风格列表"},!n&&!l.trim()&&a.createElement("button",{type:"button",className:"aes-style aes-auto","aria-pressed":!t,onClick:()=>o("")},a.createElement("span",{className:"aes-badge"},a.createElement(R,{name:"spark",size:18})),a.createElement("span",null,"自由设计"),!i&&a.createElement(R,{name:"check",size:15})),h.map(c=>a.createElement("button",{type:"button",className:"aes-style",key:c.slug,"data-slug":c.slug,"aria-pressed":t===c.slug,onClick:()=>o(c.slug),title:c.scene},et(c.visual),a.createElement("span",null,c.name,c.custom&&a.createElement("small",null,"自定义")),i===c.slug&&a.createElement(R,{name:"check",size:15}))),!h.length&&a.createElement("div",{className:"aes-empty"},n&&!l?"可从内置风格复制第一份自定义风格":"没有匹配的风格")))}function at(e){let{call:t,current:o,choose:i,catalog:l,sync:u,close:n}=e,[f,h]=a.useState(o.preferredStyle||""),[k,c]=a.useState("report"),[w,z]=a.useState([]),[x,m]=a.useState(!1),[T,M]=a.useState(),[N,C]=a.useState(!1),[S,F]=a.useState(!1),[L,y]=a.useState(""),P=se(k),d=w.find(v=>v.slug===f),$=o.preferredStyle===f&&o.aesthetic;Y(t,d?.fontCats);let q=a.useCallback(async()=>{let{styles:v}=await t("list-styles");if(!v?.length)throw Error("DSH 主机上的风格目录为空");return z(v),h(D=>v.some(ee=>ee.slug===D)?D:""),v},[t]);a.useEffect(()=>{q().catch(v=>y(V(v)))},[q]);function H(v){h(v),y(""),C(!1)}async function _(v){await q(),await u(),M(void 0),H(v)}async function B(v){if(!S){y(""),F(!0);try{await v()}catch(D){y(V(D))}finally{F(!1)}}}async function X(){d?.custom&&(await t("delete-style",{slug:d.slug}),C(!1),await q(),await u(),H(""))}let O=x?"字体管理":"风格库",g=o.styleLabel||"自由设计";return a.createElement(A,{className:"aes-view",id:"dsh-folio-aes-viewer",label:O,close:n},a.createElement("style",null,Se),a.createElement("div",{className:"aes-panel"},a.createElement("header",{className:"aes-head"},x?G("next","返回风格库",()=>m(!1)):a.createElement("span",{className:"aes-logo"},a.createElement(ne,{size:26})),a.createElement("strong",null,O),!x&&a.createElement(a.Fragment,null,o.render&&e.templates&&a.createElement("button",{type:"button",className:"aes-btn aes-templates","aria-label":"我的模板",title:"我的模板",onClick:e.templates},a.createElement(R,{name:"stack"}),a.createElement("span",null,"我的模板")),a.createElement("button",{type:"button",className:"aes-btn aes-font-action","aria-label":"字体管理",onClick:()=>m(!0)},"Aa ",a.createElement("span",null,"字体管理")),a.createElement("button",{type:"button",className:"aes-btn aes-new","aria-label":"新建风格",onClick:()=>M({kind:"create"})},a.createElement(R,{name:"plus"}),a.createElement("span",null,"新建风格"))),G("close","关闭",n)),x?a.createElement(ge,{call:t,sync:u}):w.length?a.createElement(a.Fragment,null,a.createElement("div",{className:"aes-grid"},a.createElement(tt,{docs:w,selected:f,select:H,current:o.aesthetic?o.preferredStyle:"-"}),a.createElement("section",{className:"aes-detail"},a.createElement("div",{className:"aes-detail-head"},a.createElement("div",null,a.createElement("h2",null,d?.name||"自由设计")),d&&a.createElement("div",{className:"aes-actions"},G("copy","复制此风格并编辑",()=>M({kind:"copy",source:d}),S),d.custom&&G("edit","编辑自定义风格",()=>M({kind:"edit",source:d}),S),G("folder","在 DSH 主机的文件夹中显示",()=>{B(()=>t("open-style-folder",{slug:d.slug}))},S),d.custom&&G("trash","删除自定义风格",()=>C(!0),S))),a.createElement("p",{className:"aes-lead-in"},d?d.scene:`Agent 按每次回答的内容设计结构与配色。${Object.keys(l.builtins).length} 套预设仅供参考和兜底。`),d?a.createElement(Q,{mode:k,switchMode:c,catalog:l,slug:d.slug,theme:d.visual,fonts:d.fontCats}):a.createElement(Q,{mode:k,switchMode:c,call:t}),a.createElement("div",{className:"aes-caption","aria-live":"polite"},d&&a.createElement("span",{className:"aes-dots"},[d.visual.paper,d.visual.ink,d.visual.accent,d.visual.secondary].map((v,D)=>a.createElement("i",{key:D,title:v,style:{background:v}}))),a.createElement("b",null,d?"版式说明":"设计思路"),a.createElement("span",null,d?d.visual.layout:P.hint)),d&&a.createElement("details",{className:"aes-inspect"},a.createElement("summary",null,"设计与使用建议"),a.createElement("p",null,d.desc||d.scene),a.createElement("p",null,d.visual.chart," · ",d.visual.motion),a.createElement("p",null,d.fonts)))),a.createElement("div",{className:"aes-footbar"},a.createElement("span",{className:"aes-state"+(L?" aes-error":""),role:"status"},L||(o.render?o.aesthetic?"使用中 · "+g:"尚未开启美学注入":"请先开启 HTML 渲染")),f&&a.createElement("button",{type:"button",className:"aes-btn",onClick:()=>H("")},"返回自由设计"),a.createElement("button",{type:"button",className:"aes-btn aes-btn-primary",disabled:$||S||!o.render,onClick:()=>{B(()=>i(f))}},$?"已应用":S?"请稍候…":f?"应用风格":"启用自由设计"))):a.createElement("div",{className:"aes-empty"},L||"正在读取风格库…",L&&a.createElement("button",{className:"aes-btn",type:"button",onClick:()=>{B(q)}},"重试"))),T&&a.createElement(Ne,{call:t,catalog:l,docs:w,edit:T,close:()=>M(void 0),saved:_}),N&&d?.custom&&a.createElement(A,{className:"aes-picker",label:"删除自定义风格",close:()=>C(!1),blockClose:S},a.createElement("div",{className:"aes-color-panel"},a.createElement("strong",null,"删除「",d.name,"」？"),a.createElement("p",null,"同一 DSH 实例的所有使用者都会失去此风格，已生成的卡片保持原样。"),L&&a.createElement("p",{role:"alert",className:"aes-error"},L),a.createElement("div",{className:"aes-inline"},a.createElement("button",{className:"aes-btn",type:"button",onClick:()=>C(!1),disabled:S},"取消"),a.createElement("button",{className:"aes-btn aes-danger",type:"button",onClick:()=>{B(X)},disabled:S},"确认删除")))))}

return module.exports;
}
