// Folio 1.1.0 | generated from src/studio/index.tsx | npm run build
export default function loadView(require) {
"use strict"; const module={exports:{}};
"use strict";var Le=Object.create;var $=Object.defineProperty;var De=Object.getOwnPropertyDescriptor;var Ie=Object.getOwnPropertyNames;var Ee=Object.getPrototypeOf,Ae=Object.prototype.hasOwnProperty;var He=(e,t)=>{for(var i in t)$(e,i,{get:t[i],enumerable:!0})},re=(e,t,i,s)=>{if(t&&typeof t=="object"||typeof t=="function")for(let p of Ie(t))!Ae.call(e,p)&&p!==i&&$(e,p,{get:()=>t[p],enumerable:!(s=De(t,p))||s.enumerable});return e};var O=(e,t,i)=>(i=e!=null?Le(Ee(e)):{},re(t||!e||!e.__esModule?$(i,"default",{value:e,enumerable:!0}):i,e)),je=e=>re($({},"__esModule",{value:!0}),e);var na={};He(na,{Studio:()=>ia});module.exports=je(na);var a=O(require("react"),1);function H(e,t="操作失败，请重试"){return e instanceof Error?e.message:t}var I=require("folio:icon");var pe=O(require("react"),1);var K=O(require("react"),1);function le(e){let t=K.useRef(null),i=K.useRef(e);return i.current=e,K.useLayoutEffect(()=>{let s=t.current,p=document.activeElement;s.showModal();let m=n=>{if(n.key!=="Escape"||n.isComposing||n.defaultPrevented)return;let f=document.querySelectorAll("dialog[data-folio-dialog][open]");f[f.length-1]===s&&(n.target instanceof Element&&n.target.matches('[role="combobox"][aria-expanded="true"]')||(n.preventDefault(),n.stopImmediatePropagation(),i.current()))};return document.addEventListener("keydown",m,!0),()=>{document.removeEventListener("keydown",m,!0),s.close(),p instanceof HTMLElement&&p.isConnected&&p.focus({preventScroll:!0})}},[]),t}function Z({className:e,id:t,label:i,close:s,children:p,blockClose:m}){let n=()=>{m||s()},f=le(n);return pe.createElement("dialog",{ref:f,id:t,"data-folio-dialog":"",className:"aes-folio "+e,"aria-label":i,onCancel:b=>{b.preventDefault(),n()},onClick:b=>{b.stopPropagation(),b.target===f.current&&n()}},p)}var o=O(require("react"),1);var ze=require("folio:library"),Y=require("folio:icon");var w=O(require("react"),1);var ce=require("folio:icon"),de=["背景","正文","重点","辅助"];function Oe({index:e,value:t,catalog:i,close:s,apply:p}){let m=t.length<=5?"#"+[...t.slice(1,4)].map(u=>u+u).join(""):t.slice(0,7),[n,f]=w.useState(m),[b,C]=w.useState(""),g=Array.from(new Set(Object.values(i.builtins).flatMap(u=>[u.paper,u.ink,u.accent,u.secondary]))),N=/^#[\da-f]{6}$/i.test(n),z=window.EyeDropper;async function P(){if(z)try{let{sRGBHex:u}=await new z().open();f(u.toUpperCase())}catch(u){u instanceof DOMException&&u.name==="AbortError"||C("当前浏览器无法取色")}}return w.createElement(Z,{className:"aes-picker",label:"选择颜色",close:s},w.createElement("div",{className:"aes-color-panel"},w.createElement("strong",null,"调整",de[e],"颜色"),w.createElement("div",{className:"aes-inline"},w.createElement("input",{"aria-label":"系统调色器",type:"color",value:N?n:m,onInput:u=>f(u.currentTarget.value.toUpperCase())}),w.createElement("input",{"aria-label":"十六进制颜色",className:"aes-input",value:n,maxLength:7,onInput:u=>f(u.currentTarget.value)}),z&&w.createElement("button",{className:"aes-btn",type:"button",onClick:()=>{P()}},"屏幕取色")),w.createElement("small",null,"内置风格常用色"),w.createElement("div",{className:"aes-picker-colors"},g.map(u=>w.createElement("button",{key:u,type:"button","aria-label":u,title:u,"aria-pressed":n===u,style:{background:u},className:"aes-picker-swatch",onClick:()=>f(u)}))),(!N||b)&&w.createElement("small",{className:"aes-error"},b||"请使用 # 加六位十六进制颜色"),w.createElement("div",{className:"aes-inline"},w.createElement("button",{className:"aes-btn",type:"button",onClick:s},"取消"),w.createElement("button",{className:"aes-btn aes-btn-primary aes-picker-ok",type:"button",disabled:!N,onClick:()=>p(n.toUpperCase())},w.createElement(ce.Icon,{name:"check"}),"确定"))))}function fe({colors:e,catalog:t,set:i}){let[s,p]=w.useState();return w.createElement(w.Fragment,null,w.createElement("div",{className:"aes-palette"},e.slice(0,4).map((m,n)=>w.createElement("button",{key:n,className:"aes-sw-color",type:"button",onClick:()=>p(n)},w.createElement("span",{style:{backgroundColor:m}}),w.createElement("b",null,de[n]),w.createElement("small",null,m)))),s!==void 0&&w.createElement(Oe,{index:s,catalog:t,value:e[s],close:()=>p(void 0),apply:m=>{i(e.map((n,f)=>f===s?m:n)),p(void 0)}}))}var l=O(require("react"),1);var Ze="/dsh-folio/fonts/",ae=e=>Ze+e.split("/").map(encodeURIComponent).join("/"),ue=/^(?:GreatVibes-Regular|NotoSansCJKsc-(?:Regular|Light|Bold)|MaShanZheng-Regular|LXGWWenKaiGBLite-(?:Regular|Light))-Subset\.woff2$/,G=/^FolioLocal-[a-f0-9]{16}$/,_e=/^[A-Za-z][A-Za-z0-9-]*-Subset$/;function me(e){return e.includes("-Subset")||e.includes("FolioLocal-")}function ge(e,t){return!_e.test(e)&&!G.test(e)||!t||t.split("/").some(i=>!i||i==="."||i==="..")?"":'@font-face{font-family:"'+e+'";src:url("'+ae(t)+'");font-display:swap}'}function xe(e,t){let i="";for(let s of new Set(t)){if(!e.installed[s])continue;let p=ge(s,e.aliasMap[s]);if(p){if(!document.querySelector('style[data-folio-face="'+s+'"]')){let m=document.createElement("style");m.dataset.folioFace=s,m.textContent=p,document.head.append(m)}ue.test(e.aliasMap[s])&&!G.test(s)&&(i+=p)}}return i}var te=require("folio:icon"),Ve=[["title","标题"],["subtitle","副标题"],["body","正文"],["deco","装饰"]],Be=["PingFang SC","Songti SC","Microsoft YaHei","SimSun","Noto Serif SC","Segoe UI","Georgia","Menlo","Consolas","Arial"],he={"PingFang SC":"苹方","Songti SC":"宋体","Microsoft YaHei":"微软雅黑",SimSun:"宋体","Noto Serif SC":"思源宋体","LXGWWenKaiGBLite-Regular-Subset":"霞鹜文楷 常规","LXGWWenKaiGBLite-Light-Subset":"霞鹜文楷 细体","NotoSansCJKsc-Regular-Subset":"思源黑体 常规","NotoSansCJKsc-Light-Subset":"思源黑体 细体","NotoSansCJKsc-Bold-Subset":"思源黑体 粗体","MaShanZheng-Regular-Subset":"马善政 毛笔","GreatVibes-Regular-Subset":"英文花体"};function oe(e){let t=e.split("/").at(-1)?.replace(/\.(?:woff2?|ttf|otf|ttc)$/i,"")||"";return Object.hasOwn(he,t)?he[t]+" · "+e:e}function ve(e){let t=s=>s.normalize("NFKC").toLowerCase().replace(/[\s_-]+/g,""),i=t(e);return s=>!i||t(oe(s)).includes(i)}function be({fonts:e,set:t,inventory:i}){let s=l.useId(),[p,m]=l.useState(),[n,f]=l.useState(-1),b=l.useRef(null),[C,g]=l.useState(""),N=l.useMemo(()=>[...Be,...Object.keys(i?.aliasMap||{}).filter(v=>i?.installed[v])],[i]),z=v=>G.test(v)?i?.aliasMap[v]||"未安装的自备字体":v,P=ve(C),u=N.filter(v=>P(z(v))&&(!p||!e[p].includes(v))).slice(0,40);l.useLayoutEffect(()=>{b.current?.scrollIntoView({block:"nearest"})},[n]);function M(v,R=""){m(v),g(R),f(-1)}function k(v,R){t({...e,[v]:R}),M()}return l.createElement("div",{className:"aes-fontcats"},Ve.map(([v,R])=>{let y=v===p,T=e[v];return l.createElement("div",{key:v,className:"aes-fontcat",onBlur:h=>{h.currentTarget.contains(h.relatedTarget)||M()}},l.createElement("label",null,R),l.createElement("div",{className:"aes-chipbox"},T.map((h,x)=>l.createElement("span",{className:"aes-chip",key:x},z(h),l.createElement("button",{type:"button",className:"aes-chip-x","aria-label":"移除 "+z(h),onClick:()=>k(v,T.filter((q,c)=>x!==c))},l.createElement(te.Icon,{name:"close",size:13})))),T.length<6&&l.createElement("input",{type:"search",className:"aes-fontcat-search",placeholder:T.length?"继续添加":"跟随版式 · 搜索字体","aria-label":"搜索"+R+"字体",value:y?C:"",role:"combobox","aria-autocomplete":"list","aria-expanded":y,"aria-controls":y?s:void 0,"aria-activedescendant":y&&u[n]?s+"-"+n:void 0,onFocus:()=>M(v),onClick:()=>!y&&M(v),onInput:h=>M(v,h.currentTarget.value),onKeyDown:h=>{if(!(h.nativeEvent.isComposing||h.defaultPrevented)){if(h.key==="Tab"&&y)return M();if(h.key==="Escape"&&y)M();else if(h.key==="Enter"&&y&&u[n])k(v,[...T,u[n]]);else if(h.key==="ArrowDown"||h.key==="ArrowUp"){if(!y)M(v);else if(u.length){let x=h.key==="ArrowDown"?n+1:n<=0?u.length-1:n-1;f(x%u.length)}}else return;h.preventDefault(),h.stopPropagation()}}})),y&&l.createElement("div",{className:"aes-fontcat-menu",id:s,role:"listbox","aria-label":R+"字体"},u.map((h,x)=>l.createElement("button",{type:"button",key:h,className:"aes-fontcat-menu-item",id:s+"-"+x,role:"option","aria-selected":n===x,tabIndex:-1,ref:n===x?b:void 0,onMouseDown:q=>q.preventDefault(),onClick:()=>k(v,[...T,h])},oe(z(h)))),!u.length&&l.createElement("span",null,"没有匹配的字体")))}))}var Ke={extra:"自备字体",external:"管理员配置",builtin:"随包字体"};function ye({call:e,sync:t}){let[i,s]=l.useState(),p=i?.mounted.includes("personal")??!1,m=!!i?.fontsRoot||i?.extraFonts.some(x=>x.startsWith("shared-")),[n,f]=l.useState(""),[b,C]=l.useState("晨光穿过窗棂，落在画页上。"),[g,N]=l.useState(),[z,P]=l.useState(""),[u,M]=l.useState(""),[k,v]=l.useState(!1),[R,y]=l.useState(80);async function T(x){v(!0),M("");try{x&&(await e(x,{path:"personal"}),await t());let q=await e("list-fonts");N(void 0),s(q),y(80)}catch(q){M(H(q))}finally{v(!1)}}l.useEffect(()=>{T()},[]),l.useEffect(()=>{if(P(""),!g)return;let x="FolioSample"+Math.floor(performance.now()*1e3),q=new FontFace(x,'url("'+ae(g.rel)+'")'),c=!0;return q.load().then(()=>{c&&(document.fonts.add(q),P(x))},()=>{c&&M("浏览器无法预览此字体")}),()=>{c=!1,document.fonts.delete(q)}},[g]);let h=l.useMemo(()=>{let x=ve(n);return i?.fonts?.filter(q=>x(q.rel))||[]},[n,i]);return l.createElement("div",{className:"aes-fonts"},l.createElement("section",null,l.createElement("h2",null,"自备字体"),l.createElement("p",null,"同一 DSH 实例的使用者共享这些字体。启用后，连接的浏览器可以读取目录及子目录中的字体文件。请只放入获准共享的字体。"),l.createElement("div",{className:"aes-inline aes-path"},l.createElement(te.Icon,{name:"folder"}),l.createElement("span",null,"$DSH_HOME/storages/dsh-folio/fonts/")),l.createElement("p",null,"启用时会在 DSH 主机上创建目录。放入字体后，点「重新扫描」。停用会保留文件。"),l.createElement("button",{type:"button",className:"aes-btn aes-btn-primary","aria-pressed":p,disabled:!i||k,onClick:()=>{T(p?"remove-fonts-root":"add-fonts-root")}},p?"停用自备字体":"启用自备字体"),m&&l.createElement("p",null,"管理员另行配置了共享字体目录，此开关不影响这些目录。"),l.createElement("div",{className:"aes-face-sample"},l.createElement("b",null,g?.name||"字体预览"),l.createElement("textarea",{"aria-label":"字体预览文本",maxLength:160,value:b,onInput:x=>C(x.currentTarget.value),style:{fontFamily:z||void 0}}),l.createElement("small",null,"点击列表中的字体预览。导出 HTML 时不会嵌入自备或管理员提供的字体。")),u&&l.createElement("p",{className:"aes-error",role:"alert"},u)),l.createElement("section",{className:"aes-fontlist"},l.createElement("div",{className:"aes-inline"},l.createElement("input",{className:"aes-input",type:"search","aria-label":"搜索字体",placeholder:"搜索中文名、文件名或路径",value:n,onInput:x=>{f(x.currentTarget.value),y(80)}}),l.createElement("button",{className:"aes-btn",type:"button",disabled:k,onClick:()=>{T()}},"重新扫描")),l.createElement("small",{role:"status"},k?"正在扫描…":"共 "+h.length+" 个字体文件"),l.createElement("div",null,h.slice(0,R).map(x=>l.createElement("button",{type:"button",className:"aes-font-entry",key:x.rel,"aria-pressed":g?.rel===x.rel,title:x.rel,onClick:()=>{M(""),N(x)}},l.createElement("span",null,oe(x.name)),l.createElement("small",null,Ke[x.root]))),h.length>R&&l.createElement("button",{className:"aes-btn",type:"button",onClick:()=>y(R+80)},"显示更多"))))}function J(e,t,i=!1){let[s,p]=l.useState(),m=s?.inventory,n=Object.values(t||{}).flat().join("|"),f=i||n.includes("FolioLocal-"),b=f||me(n);return l.useEffect(()=>{if(!b||s&&(!f||s.full))return;let C=!0;return e(f?"list-fonts":"font-aliases").then(g=>{C&&p({inventory:g,full:f})},()=>{}),()=>{C=!1}},[e,b,f,s]),l.useEffect(()=>{m&&xe(m,n.split("|"))},[m,n]),m}var r=O(require("react"),1),Se=require("folio:assets");var we=`<div id="vcp-root" class="whale-post">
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
`;var ke=`<div id="vcp-root" class="incident">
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
`;var Ne=`<div id="vcp-root" class="essay">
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
`;var Re=[{id:"report",label:"数据",source:we,hint:"先看小鲸本周送了多少封信，再展开回信，读三座小岛的变化。"},{id:"service",label:"状态",source:ke,hint:"先说影响是否解除，再沿时间线核对经过。"},{id:"article",label:"文字",source:Ne,hint:"用一幅小插图引入场景，为连续阅读留足行距。"}];function se(e){return Re.find(t=>t.id===e)}function We(){return r.createElement(r.Fragment,null,r.createElement("div",{"data-vcp-kicker":"",className:"aes-kicker"},r.createElement("span",null,"任务周报"),r.createElement("span",null,"周一至周三 · 单位为项")),r.createElement("h2",null,"周三完成量是周一的两倍"),r.createElement("div",{"data-vcp-grid":"",className:"aes-report"},r.createElement("div",{className:"aes-lead"},r.createElement("span",{"data-vcp-metric":""},"32"),r.createElement("span",null,"三天累计完成")),r.createElement("div",{className:"aes-lines"},[7,11,14].map((e,t)=>r.createElement("div",{key:t},r.createElement("span",null,"周","一二三"[t]),r.createElement("span",{"data-vcp-track":""},r.createElement("i",{style:{width:e/14*100+"%",opacity:.76+t*.12}})),r.createElement("b",{"data-vcp-number":""},e))))),r.createElement("div",{"data-vcp-note":""},"日均完成约 10.7 项，周三占三天总量的 44%。"))}function $e(){return r.createElement(r.Fragment,null,r.createElement("div",{"data-vcp-kicker":"",className:"aes-kicker"},r.createElement("span",null,"服务状态"),r.createElement("span",null,"观察结束 · 10:30")),r.createElement("h2",null,"搜索服务已恢复"),r.createElement("p",null,"索引更新期间，部分搜索结果出现延迟，持续 8 分钟。"),r.createElement("div",{className:"aes-timeline"},[["10:02","检测到查询延迟"],["10:06","暂停索引更新"],["10:10","响应时间恢复正常"]].map(([e,t])=>r.createElement("div",{key:e},r.createElement("time",{"data-vcp-number":""},e),r.createElement("span",null,t)))),r.createElement("div",{"data-vcp-note":""},"随后观察 20 分钟，未再出现延迟。"))}function Je(){return r.createElement(r.Fragment,null,r.createElement("div",{"data-vcp-kicker":"",className:"aes-kicker"},r.createElement("span",null,"阅读笔记"),r.createElement("span",null,"信息设计")),r.createElement("h2",null,"给读者一个看懂数字的起点"),r.createElement("p",null,"单独写下「14 项」，读者很难判断它意味着什么。把周一的 7 项放在旁边，变化才变得清楚。"),r.createElement("h3",null,"交稿前核对"),r.createElement("ul",null,r.createElement("li",null,"每个数字都有时间范围和单位。"),r.createElement("li",null,"标题能说清楚比较对象与变化。")))}function Ye({mode:e,call:t}){let i=r.useRef(null),[s,p]=r.useState("");return r.useLayoutEffect(()=>{let m=!0,n;return p(""),(0,Se.rendering)().then(f=>{!m||!i.current||(n=f.mount(i.current,{call:t,reply:()=>!1},b=>p(b.failure||"")),n.update({source:se(e).source,page:!1,streaming:!1,override:""}))}).catch(()=>{m&&p("样例加载失败，请切换样例重试")}),()=>{m=!1,n?.destroy()}},[e,t]),r.createElement(r.Fragment,null,r.createElement("div",{ref:i,className:"aes-preview","data-mode":e}),s&&r.createElement("span",{role:"alert"},s))}function Xe({mode:e,catalog:t,slug:i,theme:s,draft:p,fonts:m}){let n=p?"vcp-draft-preview":"vcp-preview",f=t.previewCss(i,s,n,m),b=t.isBuiltin(i)?i:s.template||"";return r.createElement(r.Fragment,null,r.createElement("style",null,f),r.createElement("article",{className:"aes-preview",id:n,"data-layout":b,"data-slug":i,"data-mode":e},e==="report"?r.createElement(We,null):e==="service"?r.createElement($e,null):r.createElement(Je,null)))}function Q(e){let{mode:t,switchMode:i}=e;return r.createElement(r.Fragment,null,r.createElement("div",{className:"aes-preview-head"},r.createElement("span",null,"call"in e?"自由设计示例":e.draft?"实时预览":"样例预览"),r.createElement("div",{role:"group","aria-label":"切换样例",className:"aes-samples"},Re.map(s=>r.createElement("button",{key:s.id,type:"button","aria-pressed":t===s.id,onClick:()=>i(s.id)},s.label)))),r.createElement("div",{className:"aes-stage"},"call"in e?r.createElement(Ye,{mode:t,call:e.call}):r.createElement(Xe,{...e})))}function Pe(e){return[e.paper,e.ink,e.accent,e.secondary]}function Te(e,t=e.template){let{size:i,padding:s,radius:p,shadow:m,face:n}=e;return{template:t,face:n,shadow:m,size:i,padding:s,radius:p}}function ea({edit:e,catalog:t,docs:i}){let s=e.kind!=="create"?e.source:null,p=s?.visual||t.builtins["porcelain-data"],m=s&&t.isBuiltin(s.slug)?s.slug:p.template,n=new Set(i.map(N=>N.slug)),f="-copy";if(s&&e.kind==="copy")for(let N=2;n.has(s.slug.slice(0,60-f.length)+f);N++)f="-copy-"+N;let b=s?s.name+(e.kind==="copy"?" · 副本":""):"",C=s?e.kind==="copy"?s.slug.slice(0,60-f.length)+f:s.slug:"",g=Pe(p);if(s?.custom)for(let[N,z]of s.colors.entries())g[N]=z;return{name:b,slug:C,colors:g,scene:s?.scene||"",tags:s?.tags||"",desc:s?.desc||"",appearance:Te(p,m),fonts:s?.fontCats||{title:[],subtitle:[],body:[],deco:[]}}}var aa={create:"新建风格",copy:"复制美学风格",edit:"编辑自定义风格"},Ce={size:"标题字号",padding:"内边距",radius:"圆角"},Me="dsh-folio-personal";function qe(e){let{call:t,catalog:i,close:s,edit:p,saved:m}=e,[n,f]=o.useState(()=>ea(e)),[b,C]=o.useState("report"),[g,N]=o.useState(!1),[z,P]=o.useState(""),[u,M]=o.useState(!1),[k,v]=o.useState(!1),[R,y]=o.useState(""),T=o.useRef(null),h=J(t,n.fonts,!0),x=aa[p.kind],q={...n,slug:Me,fonts:Object.values(n.fonts).flat().join(" ")},c=i.visualFor(q),U=c.ink.toLowerCase()!==n.colors[1].toLowerCase()||c.accent.toLowerCase()!==n.colors[2].toLowerCase(),L=d=>{f(F=>({...F,...d})),y("")},E=d=>L({appearance:{...n.appearance,...d}}),A=o.useRef(!0),D=o.useRef();o.useLayoutEffect(()=>(A.current=!0,()=>{A.current=!1,D.current?.abort()}),[]);function X(){let d=D.current;d&&(D.current=void 0,d.abort(),M(!1),P("已停止生成，保留原草稿。"))}async function W(){if(D.current)return;let d=T.current?.value.trim();if(!d){P("请先描述希望的卡片样式"),T.current?.focus();return}let F=(0,ze.newId)(),B=new AbortController,{signal:j}=B;D.current=B;let ie=()=>{t("cancel-draft",{requestId:F}).catch(()=>{})};j.addEventListener("abort",ie,{once:!0}),M(!0),P("正在向 DSH 请求草稿…");try{let _=await t("ai-generate",{idea:d,requestId:F},j);if(!A.current||j.aborted)return;let ne=i.visualFor({..._,slug:Me,fonts:""});L({..._,slug:p.kind==="edit"?p.source.slug:_.slug,name:_.name||n.name,appearance:Te(ne),colors:Pe(ne)}),P("已生成草稿，可继续编辑。保存后才会写入风格库。")}catch(_){!j.aborted&&A.current&&P("生成失败 · "+H(_))}finally{j.removeEventListener("abort",ie),D.current===B&&(D.current=void 0,A.current&&M(!1))}}async function ee(){if(!n.name.trim()){y("请为风格命名");return}v(!0);try{let d=await t(p.kind==="edit"?"update-style":"create-style",n);await m(d.slug)}catch(d){y(H(d))}finally{A.current&&v(!1)}}let S=(d,F,B="")=>o.createElement("label",{className:"aes-field"},o.createElement("span",{className:"aes-field-label"},d),o.createElement("input",{className:"aes-input",value:n[F],placeholder:B,maxLength:F==="slug"?60:180,disabled:F==="slug"&&p.kind==="edit",onInput:j=>L({[F]:j.currentTarget.value})}));return o.createElement(Z,{className:"aes-modal",label:x,close:s,blockClose:k},o.createElement("div",{className:"aes-modal-panel"},o.createElement("div",{className:"aes-head"},o.createElement("strong",{className:"aes-title"},x),o.createElement("button",{type:"button",className:"aes-btn aes-toggle-preview","aria-pressed":g,onClick:()=>N(!g)},o.createElement(Y.Icon,{name:g?"edit":"preview"}),g?"返回编辑":"预览"),o.createElement("button",{type:"button",className:"aes-icon","aria-label":"关闭编辑器",disabled:k,onClick:s},o.createElement(Y.Icon,{name:"close",size:19}))),o.createElement("div",{className:"aes-editor","data-preview":g},o.createElement("div",{className:"aes-modal-body"},o.createElement("fieldset",{disabled:k||u},o.createElement("div",{className:"aes-fields"},S("名称","name","我的风格"),S("文件标识","slug","留空将根据名称生成"))),o.createElement("div",{className:"aes-ai"},o.createElement("label",{className:"aes-field-label",htmlFor:"dsh-folio-idea"},o.createElement(Y.Icon,{name:"spark"}),"用 DSH 模型起草"),o.createElement("div",{className:"aes-inline"},o.createElement("textarea",{className:"aes-input aes-ta",id:"dsh-folio-idea",ref:T,disabled:k||u,maxLength:8e3,placeholder:"例如，给读书摘要用的淡绿纸张和宋体标题"}),o.createElement("button",{className:"aes-btn",type:"button",onClick:u?X:()=>{W()},disabled:k},u?"停止生成":"生成草稿")),o.createElement("small",null,"只发送上方描述给 DSH 的首个可用模型，可能产生费用。成功后会替换当前草稿。"),z&&o.createElement("div",{role:"status"},z)),o.createElement("fieldset",{disabled:k||u},o.createElement("div",{className:"aes-section"},o.createElement("h3",null,"配色"),o.createElement(fe,{catalog:i,colors:n.colors,set:d=>L({colors:d})}),U&&o.createElement("small",null,"已提高文字或重点色的对比度，预览显示实际效果。")),o.createElement("div",{className:"aes-section"},o.createElement("h3",null,"版式与字形"),o.createElement("div",{className:"aes-appearance"},o.createElement("label",{className:"aes-field"},o.createElement("span",null,"基础版式"),o.createElement("select",{className:"aes-input","data-setting":"template",value:n.appearance.template||"",onChange:d=>E({template:d.currentTarget.value||void 0})},o.createElement("option",{value:""},"通用"),Object.entries(i.builtins).map(([d,F])=>o.createElement("option",{key:d,value:d},F.label)))),o.createElement("label",{className:"aes-field"},o.createElement("span",null,"字形"),o.createElement("select",{className:"aes-input","data-setting":"face",value:c.face,onChange:d=>E({face:d.currentTarget.value})},o.createElement("option",{value:"sans"},"无衬线"),o.createElement("option",{value:"serif"},"宋体标题"),o.createElement("option",{value:"mono"},"等宽数字"))),o.createElement("label",{className:"aes-field"},o.createElement("span",null,"边界"),o.createElement("select",{className:"aes-input","data-setting":"shadow",value:c.shadow,onChange:d=>E({shadow:d.currentTarget.value})},o.createElement("option",{value:"none"},"无"),o.createElement("option",{value:"soft"},"柔影"),o.createElement("option",{value:"edge"},"细描边"),o.createElement("option",{value:"hard"},"硬阴影"))),Object.keys(Ce).map(d=>o.createElement("label",{key:d,className:"aes-range"},o.createElement("span",null,Ce[d]),o.createElement("input",{type:"range","data-setting":d,min:i.dimensions[d][0],max:i.dimensions[d][1],value:c[d],step:1,onInput:F=>E({[d]:F.currentTarget.valueAsNumber})}),o.createElement("output",null,c[d]," px"))))),o.createElement("div",{className:"aes-section"},o.createElement("h3",null,"字体偏好"),o.createElement(be,{fonts:n.fonts,set:d=>L({fonts:d}),inventory:h})),o.createElement("div",{className:"aes-section"},o.createElement("h3",null,"使用说明"),S("适用场景","scene","例如，会议纪要与每周计划"),S("标签","tags","用逗号分隔"),o.createElement("label",{className:"aes-field"},o.createElement("span",null,"设计思路"),o.createElement("textarea",{className:"aes-input",rows:4,value:n.desc,onInput:d=>L({desc:d.currentTarget.value})}))))),o.createElement("div",{className:"aes-draft"},o.createElement(Q,{mode:b,switchMode:C,catalog:i,theme:c,slug:q.slug,fonts:n.fonts,draft:!0}),o.createElement("p",{className:"aes-caption"},"内容为排版示例。调整颜色、尺寸或字体后，预览会同步更新。"))),o.createElement("div",{className:"aes-modal-foot"},o.createElement("span",{role:R?"alert":void 0,className:R?"aes-error":""},R||"同一 DSH 实例的使用者可查看和修改风格及说明"),o.createElement("button",{type:"button",className:"aes-btn",disabled:k,onClick:s},"取消"),o.createElement("button",{type:"button",className:"aes-btn aes-btn-primary",disabled:k||u,onClick:()=>{ee()}},k?"正在保存…":"保存风格"))))}var Fe=`/* Folio is rendered inside the DSH window. Every rule is scoped to studio-specific nodes. */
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
.aes-chipbox:focus-within {
  outline: 2px solid var(--st-focus);
  outline-offset: 2px;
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
.aes-folio .aes-fontcat-menu-item[aria-selected='true'] {
  background: var(--st-active);
  color: var(--st-key);
  box-shadow: inset 0 0 0 1px var(--st-key);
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
`;function oa(e){return a.createElement("span",{className:"aes-badge",style:{color:e.ink,background:e.paper,borderColor:e.ink+"18",fontFamily:e.face==="serif"?"Georgia,serif":e.face==="mono"?"ui-monospace,monospace":"system-ui"}},"Aa",a.createElement("i",{style:{background:e.accent}}))}function V(e,t,i,s=!1){return a.createElement("button",{type:"button",className:"aes-icon aes-op-btn","aria-label":t,title:t,onClick:i,disabled:s},a.createElement(I.Icon,{name:e,size:17}))}function sa({docs:e,selected:t,select:i,current:s}){let[p,m]=a.useState(""),[n,f]=a.useState(!1),b=e.filter(g=>(!n||g.custom)&&[g.slug,g.name,g.tags,g.scene].join(" ").toLowerCase().includes(p.trim().toLowerCase())),C=a.useRef(null);return a.useLayoutEffect(()=>{t&&C.current?.querySelector(".aes-style[aria-pressed=true]")?.scrollIntoView({block:"nearest",inline:"nearest"})},[t]),a.createElement("aside",{className:"aes-sidebar"},a.createElement("div",{className:"aes-find"},a.createElement(I.Icon,{name:"search"}),a.createElement("input",{type:"search",placeholder:"搜索名称或场景",value:p,"aria-label":"搜索风格",onInput:g=>m(g.currentTarget.value)})),a.createElement("div",{className:"aes-filters",role:"group","aria-label":"筛选"},a.createElement("button",{type:"button","aria-pressed":!n,onClick:()=>f(!1)},"全部 ",e.length),a.createElement("button",{type:"button","aria-pressed":n,onClick:()=>f(!0)},"自定义 ",e.filter(g=>g.custom).length)),a.createElement("div",{ref:C,className:"aes-list","aria-label":"风格列表"},!n&&!p.trim()&&a.createElement("button",{type:"button",className:"aes-style aes-auto","aria-pressed":!t,onClick:()=>i("")},a.createElement("span",{className:"aes-badge"},a.createElement(I.Icon,{name:"spark",size:18})),a.createElement("span",null,"自由设计"),!s&&a.createElement(I.Icon,{name:"check",size:15})),b.map(g=>a.createElement("button",{type:"button",className:"aes-style",key:g.slug,"data-slug":g.slug,"aria-pressed":t===g.slug,onClick:()=>i(g.slug),title:g.scene},oa(g.visual),a.createElement("span",null,g.name,g.custom&&a.createElement("small",null,"自定义")),s===g.slug&&a.createElement(I.Icon,{name:"check",size:15}))),!b.length&&a.createElement("div",{className:"aes-empty"},n&&!p?"可从内置风格复制第一份自定义风格":"没有匹配的风格")))}function ia(e){let{call:t,current:i,choose:s,catalog:p,sync:m,close:n}=e,[f,b]=a.useState(i.preferredStyle||""),[C,g]=a.useState("report"),[N,z]=a.useState([]),[P,u]=a.useState(!1),[M,k]=a.useState(),[v,R]=a.useState(!1),[y,T]=a.useState(!1),[h,x]=a.useState(""),q=se(C),c=N.find(S=>S.slug===f),U=i.preferredStyle===f&&i.aesthetic;J(t,c?.fontCats);let L=a.useCallback(async()=>{let{styles:S}=await t("list-styles");if(!S?.length)throw Error("DSH 主机上的风格目录为空");return z(S),b(d=>S.some(F=>F.slug===d)?d:""),S},[t]);a.useEffect(()=>{L().catch(S=>x(H(S)))},[L]);function E(S){b(S),x(""),R(!1)}async function A(S){await L(),await m(),k(void 0),E(S)}async function D(S){if(!y){x(""),T(!0);try{await S()}catch(d){x(H(d))}finally{T(!1)}}}async function X(){c?.custom&&(await t("delete-style",{slug:c.slug}),R(!1),await L(),await m(),E(""))}let W=P?"字体管理":"风格库",ee=i.styleLabel||"自由设计";return a.createElement(Z,{className:"aes-view",id:"dsh-folio-aes-viewer",label:W,close:n},a.createElement("style",null,Fe),a.createElement("div",{className:"aes-panel"},a.createElement("header",{className:"aes-head"},P?V("next","返回风格库",()=>u(!1)):a.createElement("span",{className:"aes-logo"},a.createElement(I.Cover,{size:26})),a.createElement("strong",null,W),!P&&a.createElement(a.Fragment,null,i.render&&e.templates&&a.createElement("button",{type:"button",className:"aes-btn aes-templates","aria-label":"我的模板",title:"我的模板",onClick:e.templates},a.createElement(I.Icon,{name:"stack"}),a.createElement("span",null,"我的模板")),a.createElement("button",{type:"button",className:"aes-btn aes-font-action","aria-label":"字体管理",onClick:()=>u(!0)},"Aa ",a.createElement("span",null,"字体管理")),a.createElement("button",{type:"button",className:"aes-btn aes-new","aria-label":"新建风格",onClick:()=>k({kind:"create"})},a.createElement(I.Icon,{name:"plus"}),a.createElement("span",null,"新建风格"))),V("close","关闭",n)),P?a.createElement(ye,{call:t,sync:m}):N.length?a.createElement(a.Fragment,null,a.createElement("div",{className:"aes-grid"},a.createElement(sa,{docs:N,selected:f,select:E,current:i.aesthetic?i.preferredStyle:"-"}),a.createElement("section",{className:"aes-detail"},a.createElement("div",{className:"aes-detail-head"},a.createElement("div",null,a.createElement("h2",null,c?.name||"自由设计")),c&&a.createElement("div",{className:"aes-actions"},V("copy","复制此风格并编辑",()=>k({kind:"copy",source:c}),y),c.custom&&V("edit","编辑自定义风格",()=>k({kind:"edit",source:c}),y),V("folder","在 DSH 主机的文件夹中显示",()=>{D(()=>t("open-style-folder",{slug:c.slug}))},y),c.custom&&V("trash","删除自定义风格",()=>R(!0),y))),a.createElement("p",{className:"aes-lead-in"},c?c.scene:`Agent 按每次回答的内容设计结构与配色。${Object.keys(p.builtins).length} 套预设仅供参考和兜底。`),c?a.createElement(Q,{mode:C,switchMode:g,catalog:p,slug:c.slug,theme:c.visual,fonts:c.fontCats}):a.createElement(Q,{mode:C,switchMode:g,call:t}),a.createElement("div",{className:"aes-caption","aria-live":"polite"},c&&a.createElement("span",{className:"aes-dots"},[c.visual.paper,c.visual.ink,c.visual.accent,c.visual.secondary].map((S,d)=>a.createElement("i",{key:d,title:S,style:{background:S}}))),a.createElement("b",null,c?"版式说明":"设计思路"),a.createElement("span",null,c?c.visual.layout:q.hint)),c&&a.createElement("details",{className:"aes-inspect"},a.createElement("summary",null,"设计与使用建议"),a.createElement("p",null,c.desc||c.scene),a.createElement("p",null,c.visual.chart," · ",c.visual.motion),a.createElement("p",null,c.fonts)))),a.createElement("div",{className:"aes-footbar"},a.createElement("span",{className:"aes-state"+(h?" aes-error":""),role:"status"},h||(i.render?i.aesthetic?"使用中 · "+ee:"尚未开启美学注入":"请先开启 HTML 渲染")),f&&a.createElement("button",{type:"button",className:"aes-btn",onClick:()=>E("")},"返回自由设计"),a.createElement("button",{type:"button",className:"aes-btn aes-btn-primary",disabled:U||y||!i.render,onClick:()=>{D(()=>s(f))}},U?"已应用":y?"请稍候…":f?"应用风格":"启用自由设计"))):a.createElement("div",{className:"aes-empty"},h||"正在读取风格库…",h&&a.createElement("button",{className:"aes-btn",type:"button",onClick:()=>{D(L)}},"重试"))),M&&a.createElement(qe,{call:t,catalog:p,docs:N,edit:M,close:()=>k(void 0),saved:A}),v&&c?.custom&&a.createElement(Z,{className:"aes-picker",label:"删除自定义风格",close:()=>R(!1),blockClose:y},a.createElement("div",{className:"aes-color-panel"},a.createElement("strong",null,"删除「",c.name,"」？"),a.createElement("p",null,"同一 DSH 实例的所有使用者都会失去此风格，已生成的卡片保持原样。"),h&&a.createElement("p",{role:"alert",className:"aes-error"},h),a.createElement("div",{className:"aes-inline"},a.createElement("button",{className:"aes-btn",type:"button",onClick:()=>R(!1),disabled:y},"取消"),a.createElement("button",{className:"aes-btn aes-danger",type:"button",onClick:()=>{D(X)},disabled:y},"确认删除")))))}

return module.exports;
}
