// Folio 1.0.0 | generated from src/collection/index.tsx | npm run build
export default function loadView(require) {
"use strict"; const module={exports:{}};
"use strict";var Un=Object.create;var Et=Object.defineProperty;var _n=Object.getOwnPropertyDescriptor;var Gn=Object.getOwnPropertyNames;var Jn=Object.getPrototypeOf,Zn=Object.prototype.hasOwnProperty;var Yn=(e,t)=>{for(var r in t)Et(e,r,{get:t[r],enumerable:!0})},Rr=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of Gn(t))!Zn.call(e,o)&&o!==r&&Et(e,o,{get:()=>t[o],enumerable:!(n=_n(t,o))||n.enumerable});return e};var Me=(e,t,r)=>(r=e!=null?Un(Jn(e)):{},Rr(t||!e||!e.__esModule?Et(r,"default",{value:e,enumerable:!0}):r,e)),Xn=e=>Rr(Et({},"__esModule",{value:!0}),e);var Zo={};Yn(Zo,{Workbench:()=>Jo});module.exports=Xn(Zo);var z=Me(require("react"),1);var Mt=Me(require("react"),1);var Cr='data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">%0A  <title>Folio · 画页</title>%0A  <rect x="3" y="4" width="24" height="26" rx="5" fill="%2332429b" />%0A  <path d="M8 23H26V28H8a2.5 2.5 0 0 1 0-5Z" fill="%23e7eeff" />%0A  <path d="M6 25.5H25" stroke="%23a5b8f1" />%0A  <path d="M3 7a5 5 0 0 1 5-5h17a3 3 0 0 1 3 3v17H8a5 5 0 0 0-5 5Z" fill="%23526deb" />%0A  <circle cx="20" cy="8.5" r="3.2" fill="%23ffdb75" />%0A  <path d="m8 17 5-6 6 6 4-3 5 4v4H8Z" fill="%23a7edec" />%0A  <path d="M8 18q6-3 12 0l8-3v7H8Z" fill="%2332c0ab" />%0A  <path d="M8 2v20a5 5 0 0 0-5 5V7a5 5 0 0 1 5-5" fill="%23394eb7" />%0A  <path d="M17 21h5v10l-2.5-2-2.5 2Z" fill="%23ff876a" />%0A</svg>%0A';var eo={sliders:"M4 7h7m5 0h4M4 17h3m5 0h8M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",poster:"M6 3h12v18H6zM6 11h12M9 7h6M9 15h3M9 18h6",shield:"M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5zM8.5 11.5l2.5 2.5 4.5-5",stack:"m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5",touch:"M9 12V5a2 2 0 0 1 4 0v5l5 1a3 3 0 0 1 2 3l-1 7H9l-6-8a2 2 0 0 1 3-2l3 3M5 6V5a6 6 0 0 1 2-4m9 0a6 6 0 0 1 2 4v1",star:"M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z",locate:"M7 4H4v4m13-4h3v4M7 20H4v-4m13 4h3v-4M7 12h10",bars:"M5 19v-7m7 7V4m7 15V9",trend:"m3 17 6-7 4 3 8-9m-6 0h6v6",export:"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",source:"m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",preview:"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0",compare:"M12 2v20M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4M16 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4M5 14v-4m14 6V8",copy:"M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2",refresh:"M20 10a8 8 0 1 0-1 7M20 4v6h-6",html:"M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10l-7-7v7h7M12 12v6m-3-3 3 3 3-3",png:"M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M3 17l5-5 4 4 4-5 5 6M8 9h.1",expand:"M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5",collapse:"M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5",down:"m6 9 6 6 6-6",next:"m9 6 6 6-6 6",close:"M6 6l12 12M6 18 18 6",play:"M6 4v16l13-8z",stop:"M5 5h14v14H5z",more:"M5 12h.5M12 12h.5M19 12h.5",check:"m4 12 5 5L20 6",plus:"M12 5v14M5 12h14",minus:"M5 12h14",search:"M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0m12 5 6 6",edit:"m4 16 13-13 4 4-13 13-5 1zM14 6l4 4",trash:"M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7",folder:"M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",spark:"M10 4c0 6-2 8-8 8 6 0 8 2 8 8 0-6 2-8 8-8-6 0-8-2-8-8ZM19 2v6m-3-3h6m-3 11v5m-2-2h4"};function Er({size:e=30}){return Mt.createElement("img",{src:Cr,alt:"",width:e,height:e,draggable:!1})}function $({name:e,size:t=16}){return Mt.createElement("svg",{width:t,height:t,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},Mt.createElement("path",{d:eo[e]}))}function Re(e){let t=2166136261,r=2654435769;for(let n=0;n<e.length;n++){let o=e.charCodeAt(n);t=Math.imul(t^o,16777619),r=Math.imul(r^o,2246822519)}return(t>>>0).toString(36)+"-"+(r>>>0).toString(36)}var Mr=new WeakMap;function De(e){if(!e.node&&!e.time)return{live:e.id};let t=Mr.get(e);if(t)return t;let r=Re(e.frame.source),n=i=>Re(JSON.stringify([i,e.part,r])),o={live:e.id,node:e.node?n(e.node):void 0,stamp:e.time?n(e.time):void 0};return Mr.set(e,o),o}function tt(e,t){return!e||!t?!1:e.live&&e.live===t.live?!0:e.node&&t.node?e.node===t.node:!!e.stamp&&e.stamp===t.stamp}function be(e,t="操作失败，请重试"){return e instanceof Error?e.message:t}function Ne(e,t,r){if(!t)return e;let n="第 "+t+" 期";return[e.includes(n)?"":n,r?"分支 "+r:"",e].filter(Boolean).join(" · ")}function qt(e,t){return e.id===t.id&&e.created===t.created&&e.name===t.name&&e.category===t.category&&e.source===t.source}var F=Me(require("react"),1);var to="dsh.dsh-folio.vault",ro="实例或会话已切换，请重新打开。",Ke="服务端资料响应不完整，请刷新后重试。";var He=class extends Error{revision;constructor(t){super("服务端资料已变化，请刷新后重试。"),this.name="VaultConflict",this.revision=t}};function Tt(e,t){t?.throwIfAborted();let{libraryId:r,scope:n,blocked:o,problem:i}=e;if(o!==!1||i||typeof r!="string"||!r.trim()||typeof n!="string"||!n.trim())throw Error(i||"无法确认实例或会话，不能访问服务端资料。");return{sessionId:n,expectedLibraryId:r}}function At(e,t,r){let n=Tt(e,r);if(n.expectedLibraryId!==t.expectedLibraryId||n.sessionId!==t.sessionId)throw Error(ro)}function Kt(e){return Number.isSafeInteger(e)&&e>=0}function Ut({namespace:e,scope:t,id:r}){return JSON.stringify([e,t,r])}function no(e,t){if(!Kt(t?.revision)||!Array.isArray(t.entries))throw Error(Ke);let r=e.op==="get"&&new Set(e.keys.map(Ut)),n=new Set;for(let o of t.entries){if(!o||typeof o.id!="string"||!o.id||o.scope!==void 0&&typeof o.scope!="string")throw Error(Ke);let i=Ut(o);if(n.has(i)||e.op==="revision"||r&&!r.has(i)||e.op==="list"&&(o.namespace!==e.namespace||e.scope!==void 0&&o.scope!==e.scope)||(e.op==="get"||!!e.values)!=(o.value!==void 0))throw Error(Ke);n.add(i)}}async function Nt(e,t,r,n){let o=Tt(t,n);async function i(l){let d=await e("vault-read",{...o,request:l},n);return At(t,o,n),no(l,d),d}if(r.op!=="get"||r.keys.length<=1024)return i(r);let{keys:a}=r;if(new Set(a.map(Ut)).size!==a.length)throw Error("资料请求包含重复记录。");let c=await i({op:"get",keys:a.slice(0,1024)}),s=c.entries.slice();for(let l=1024;l<a.length;l+=1024){At(t,o,n);let d=await i({op:"get",keys:a.slice(l,l+1024)});if(d.revision!==c.revision)throw new He(d.revision);s.push(...d.entries)}return{revision:c.revision,entries:s}}function Ar(){try{if(typeof window<"u")return new BroadcastChannel(to)}catch{}}async function _t(e,t,r,n,o){let i=Tt(t,o);if(!Kt(r)||!n.length)throw Error("请先读取最新资料并确认更改。");let a=await e("vault-commit",{...i,request:{revision:r,changes:n}},o);if(At(t,i,o),!Kt(a?.revision))throw Error(Ke);if(a.conflict===!0)throw new He(a.revision);if(a.conflict!==!1||a.revision!==r+1)throw Error(Ke);let c=Ar();try{c?.postMessage(null)}catch{}finally{c?.close()}return a.revision}function Gt(e,t,r,n,o,i){if(o?.aborted||typeof window>"u")return()=>{};let a=Tt(t,o),c=new AbortController,s=Ar(),l=!1,d=!1,p=!1;async function m(){if(!c.signal.aborted){if(l){d=!0;return}l=!0;try{At(t,a,c.signal);let f=await Nt(e,t,{op:"revision"},c.signal);if(c.signal.aborted)return;(p||f.revision!==r)&&(await n(f.revision),r=f.revision),p=!1}catch(f){!c.signal.aborted&&!p&&i?.(f),p=!0}finally{l=!1,d&&(d=!1,m())}}}function g(){document.hidden||m()}function b(){c.signal.aborted||(c.abort(),o?.removeEventListener("abort",b),window.clearInterval(u),window.removeEventListener("focus",g),document.removeEventListener("visibilitychange",g),s?.close())}let u=window.setInterval(g,5e3);return window.addEventListener("focus",g),document.addEventListener("visibilitychange",g),s&&(s.onmessage=m),o?.addEventListener("abort",b,{once:!0}),m(),b}function Ae(e){return e.normalize("NFKC").trim().toLowerCase()}function Tr(e){let t=new Map;for(let r of e.split(/[,，、;\n；]+/)){let n=r.trim(),o=Ae(n);o&&!t.has(o)&&t.set(o,n)}return Array.from(t.values())}function je(e){return[e.issue&&"第 "+e.issue+" 期",e.branch&&"分支 "+e.branch].filter(Boolean).join(" · ")}function Be(e){let t="第 "+e.issue+" 期";return e.issue&&e.title.endsWith(t)&&/[\s·]$/.test(e.title.slice(0,-t.length))&&e.title.slice(0,-t.length).replace(/[\s·]+$/,"")||e.title}function oo(e){return Ae([e.title,e.category,...e.tags.map(t=>"#"+t),e.summary,...e.metrics,e.sourceName,je(e),e.issue&&"第"+e.issue+"期"].join(" "))}var rt={text:"",category:"",source:"",tag:"",order:"newest"},io;function Nr(e,t){let r=new WeakMap,n=[...e].sort((o,i)=>t==="title"?(io??=new Intl.Collator("zh-CN",{numeric:!0})).compare(o.title,i.title)||i.created-o.created:t==="oldest"?o.created-i.created:t==="updated"?i.updated-o.updated:i.created-o.created);return o=>{let i=Ae(o.text).split(/\s+/).filter(Boolean);return n.filter(a=>{if(o.category&&o.category!=="c:"+Ae(a.category)||o.tag&&!a.tags.some(s=>Ae(s)===o.tag)||o.source&&(a.origin?.scope||"detached")!==o.source)return!1;if(!i.length)return!0;let c=r.get(a);return c||(c=oo(a),r.set(a,c)),i.every(s=>c.includes(s))})}}var It=(e,t,r)=>Re(JSON.stringify([e,t,r]));function Ir(e,t,r,n,o,i){let a=Re(e),c=(h,x)=>It(a,h,x),s=t.edition,l=s?s.origin:De(t);!s&&!r&&l?.node&&(l={node:l.node});let d=!s&&(l?.node||r)?n.filter(h=>h.scope===e).map(h=>h.edition).filter(h=>h&&tt(h.origin,l)):[],p=new Set(d.map(h=>h.series)).size===1?d[0]:void 0;!s&&!l?.node&&(!r||d.length&&!p?l=void 0:p?.origin?.node&&(l=p.origin));let m=l?.node?c("node",l.node):l?.stamp?c("stamp",l.stamp):void 0,g=s?c("edition",s.id):m||"copy-"+o,b=s?.issue||p?.rootIssue||i,u=b?m||s&&c("series",s.series):void 0,f=s?.parent?c("edition",s.parent):s?.parentIssue?m:void 0;return{key:g,series:u,issue:b,parent:f,branch:s?.branch,origin:{scope:a,node:l?.node,stamp:l?.stamp,edition:s?.id}}}function Pr(e,t=!0){let r=new Map;for(let{origin:n}of e)if(n?.stamp&&n.node){let o=It(n.scope,"stamp",n.stamp),i=It(n.scope,"node",n.node);r.has(o)?r.get(o)!==i&&r.set(o,null):r.set(o,i)}if(!r.size)return e;if(t){let n=new Set(e.map(o=>o.key));for(let[o,i]of r)i&&n.has(o)&&n.has(i)&&r.delete(o)}return e.map(n=>{let o=n.origin;if(!o?.stamp||o.node)return n;let i=It(o.scope,"stamp",o.stamp),a=r.get(i);return a?{...n,key:n.key===i?a:n.key,series:n.series===i?a:n.series,parent:n.parent===i?a:n.parent}:n})}function nt(e,t){let r=e.find(a=>a.key===t.key);if(r||!t.origin?.stamp||t.origin.edition)return r;let n=Pr([...e,t],!1),o=n[e.length].key,i=n.findIndex(a=>a.key===o);return e[i]}function zr(e){let t=Pr(e),r=new Map;for(let n of t)if(n.parent&&n.series&&n.issue){let o=r.get(n.parent)||[];o.push(n),r.set(n.parent,o)}return t.map(n=>{if(n.series||!n.origin||n.origin.edition)return n;let o=r.get(n.key);return!o?.length||o[0].issue<2||!o.every(i=>i.series===n.key&&i.issue===o[0].issue&&i.origin?.scope===n.origin?.scope)?n:{...n,issue:o[0].issue-1,series:n.key}})}function ot(e){return{...e,key:"local-"+e.id,...e.designFrom||e.designParent||e.designOrigin?{designFrom:void 0,designParent:void 0,designOrigin:void 0}:{},origin:void 0,parent:void 0,branch:void 0,series:void 0,sourceName:""}}function Pt(e,t,r,n,o=[]){let i=e.origin;if(!i||i.scope!==Re(t))return;if(i.edition)return n.find(d=>d.scope===t&&d.edition?.id===i.edition);let a=r.filter(d=>d.scope===t&&tt(i,De(d))),c=i.node?a.filter(d=>De(d).node===i.node):[];if(c.length===1)return c[0];if(a.length!==1)return;let s=n.filter(d=>d.scope===t&&d.edition?.origin?.stamp&&d.edition.origin.stamp===i.stamp);if(new Set(s.map(d=>d.edition.series)).size>1)return;let l=new Set([i.node,De(a[0]).node]);for(let d of s)l.add(d.edition.origin?.node);for(let d of o)d.origin?.scope===i.scope&&d.origin.stamp===i.stamp&&l.add(d.origin.node);if(l.delete(void 0),!(l.size>1))return a[0]}var Ue=24,ao="已在作品库中，可直接编辑。",so="实例或会话已切换，请重新打开作品库。",mt="作品已被修改或删除，请刷新作品库后重试。",Ge="作品副本缺失或损坏，可从原卡重新保存。",_e="请核对作品名称、标签和来源。",ye=class extends Error{};function jr(e){return e instanceof ye&&e.message===Ge}var pt=e=>Number.isSafeInteger(e)&&e>0,it=e=>typeof e=="string"&&/^[a-zA-Z0-9_-]{1,120}$/.test(e),gt=e=>e===void 0||it(e),ft=(e,t,r=!1)=>typeof e=="string"&&e.length<=t&&(!!e.trim()||r&&!e),Lr=(e,t,r)=>Array.isArray(e)&&e.length<=t&&[...e].every(n=>ft(n,r));function Fr(e){if(e===void 0)return;if(!e||!it(e.scope)||!gt(e.node)||!gt(e.stamp)||!gt(e.edition))throw new ye(_e);let{scope:t,node:r,stamp:n,edition:o}=e;return{scope:t,node:r,stamp:n,edition:o}}function Je(e){if(!e)throw new ye(_e);let{id:t,key:r,revision:n,created:o,updated:i,title:a,category:c,tags:s,summary:l,metrics:d,sourceName:p,origin:m,series:g,issue:b,branch:u,parent:f,designFrom:h,designParent:x,designOrigin:y}=e;if(typeof t!="string"||!/^[0-9a-f]{32}$/.test(t)||!it(r)||!pt(n)||!pt(o)||!pt(i)||i<o||i>864e13||!ft(a,80)||!ft(c,24,!0)||!Lr(s,12,24)||!ft(l,320,!0)||!Lr(d,32,120)||!ft(p,60,!0)||!gt(h)||!gt(x)||b!==void 0&&!pt(b)||g!==void 0&&(!m||!b||!it(g))||u!==void 0&&(!g||!pt(u))||f!==void 0&&(!g||!it(f)))throw new ye(_e);return{id:t,key:r,revision:n,created:o,updated:i,title:a,category:c,tags:[...s],summary:l,metrics:[...d],sourceName:p,origin:Fr(m),series:g,issue:b,branch:u,parent:f,designFrom:h,designParent:x,designOrigin:Fr(y)}}function ht(e){if(!e||e.page!==!1||e.streaming!==!1||typeof e.source!="string"||!e.source.trim()||typeof e.override!="string"||e.override.length>512)throw new ye(Ge);let{source:t,override:r,personal:n}=e;if(n!==void 0&&(typeof n?.label!="string"||n.label.length>512||typeof n.css!="string"||n.css.length>1024*1024||/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(n.css)))throw new ye(Ge);return{source:t,override:r,personal:n&&{label:n.label,css:n.css},page:!1,streaming:!1}}function Yt(e,t){return{work:e,digest:t,check:Re(JSON.stringify([e,t]))}}var at=Symbol("work check");function zt(e){return{...e.work,[at]:e.check}}function ut(e){return{...Je(e),[at]:e[at]}}function xe(e){return e&&(e[at]??[e.id,e.created,e.updated,e.revision].join("."))}function Xt(e){let t=e.metadata;if(e.scope!==void 0||!it(t?.digest)||t.work?.id!==e.id)throw new ye(Ge);let r;try{r=Yt(Je(t.work),t.digest)}catch{throw new ye(Ge)}if(r.check!==t.check||e.value!==void 0&&e.value!==r.work.key)throw new ye(Ge);return r}function Jt(e,t){if(!e)throw new ye(mt);let r=Xt(e);if(r.work.revision!==t.revision||r.work.created!==t.created||r.work.updated!==t.updated||t[at]!==void 0&&t[at]!==r.check)throw new ye(mt);return r}function lo(e,t){let r=ht(e?.value);if(Re(JSON.stringify(r))!==t.digest)throw new ye(Ge);return r}function Wr(e){return{op:"put",namespace:"works",id:e.work.id,metadata:e,value:e.work.key}}function Or(e){let t=[],r=new Map,n=new Map;for(let o of e){r.set(o.id,o);let i=o.metadata?.work?.key;typeof i=="string"&&n.set(i,o);try{t.push(zt(Xt(o)))}catch{}}return t.sort((o,i)=>i.updated-o.updated||o.id.localeCompare(i.id)),{works:t,damaged:e.length-t.length,byId:r,byKey:n}}function Dr(e,t,{work:r,frame:n}){if(JSON.stringify(e.origin)!==JSON.stringify(r.origin)||e.series!==r.series||e.issue!==r.issue||e.branch!==r.branch||e.parent!==r.parent||e.designFrom||e.designParent||e.designOrigin||JSON.stringify(t)!==JSON.stringify(n))throw new ye("第 "+r.issue+" 期与库内副本的来源或内容不一致，请核对后重试。")}function Zt(e,t){if(e!==t)throw new He(t)}async function Hr(e){for(let t=0;;t++)try{return await e()}catch(r){if(!(r instanceof He)||t>=2)throw r}}var Lt=class{constructor(t,r,n,o){this.call=t;this.access=r;this.authorize=n;this.signal=o;this.access={...r},o.aborted||!r.libraryId?.trim()?this.close():o.addEventListener("abort",this.close,{once:!0})}call;access;authorize;signal;life=new AbortController;queue=Promise.resolve();listeners=new Set;unwatch;listed;subscribe(t){return this.check(),this.listeners.add(t),this.watch(),()=>{this.listeners.delete(t),this.listeners.size||(this.unwatch?.(),this.unwatch=void 0)}}close=()=>{this.signal.removeEventListener("abort",this.close),this.life.abort(),this.listeners.clear(),this.unwatch=void 0};check(t){if(this.life.signal.aborted)throw new ye(so);if(t?.aborted)throw new ye("已取消此次操作。")}lifetime(t){return this.check(t),t?AbortSignal.any([this.life.signal,t]):this.life.signal}async vaultRead(t,r){try{return await Nt(this.call,this.access,t,this.lifetime(r))}finally{this.check(r)}}async commit(t,r,n){if(this.check(n),await this.authorize(),this.check(n),!!r.length)try{await _t(this.call,this.access,t,r,this.lifetime(n))}finally{this.check(n)}}write(t,r){let n=this.queue.then(()=>r?t():Hr(t));return this.queue=n.then(()=>{},()=>{}),n}async list(){return(await this.listWithStatus()).works}watch(){if(this.listed===void 0||!this.listeners.size||this.unwatch)return;let t=()=>{for(let r of this.listeners)r()};this.unwatch=Gt(this.call,this.access,this.listed,t,this.life.signal,t)}async listWithStatus(){let{revision:t,entries:r}=await this.vaultRead({op:"list",namespace:"works"});this.listed=t,this.watch();let{works:n,damaged:o}=Or(r);return{works:n,damaged:o,revision:t}}async index(t){let[r,n]=await Promise.all([this.vaultRead({op:"list",namespace:"works"},t),this.vaultRead({op:"list",namespace:"frames"},t)]);Zt(r.revision,n.revision);let o=new Set(n.entries.map(d=>d.id)),{byKey:i,byId:a,works:c,damaged:s}=Or(r.entries),l=d=>o.has(d.id)||a.has(d.id)||i.has(d.key);return{revision:r.revision,byId:a,byKey:i,works:c,damaged:s,occupied:l}}async restoreIndex(t){let{revision:r,works:n,damaged:o,occupied:i}=await Hr(()=>this.index(t));return{revision:r,works:n,damaged:o,occupied:i}}async copies(t,r,n,o=!1){let a=[...new Set(t.map(m=>m.id))].flatMap(m=>[{namespace:"works",id:m},{namespace:"frames",id:m}]),{entries:c,revision:s}=await this.vaultRead(a.length?{op:"get",keys:a}:{op:"revision"},r);n!==void 0&&Zt(n,s);let l=new Map,d=new Map;for(let m of c)(m.namespace==="works"?l:d).set(m.id,m);let p=t.map(m=>{let g=Jt(l.get(m.id),m);if(!o&&g.work.key!==m.key)throw new ye(mt);return lo(d.get(m.id),g)});return{revision:s,frames:p}}async readBatch(t,r){return this.check(r),this.copies(t.map(ut),r)}async read(t,r){let{frames:n}=await this.readBatch([t],r);return n[0]}async verifyCopies(t,r){this.check(r);let n=t.map(ut),o;for(let i=0;i<n.length;i+=Ue){let a=n.slice(i,i+Ue),c=await this.copies(a,r,o,!0);o??=c.revision}}async add(t,r,n,o){let i=Je(t),a=o&&ut(o);if(i.revision!==1)throw new ye(_e);let c=ht(r),[s]=await this.insert([{work:i,frame:c}],n,a);return s}async addMany(t,r,n){let o=t.map(({work:i,frame:a})=>({work:Je(i),frame:ht(a)}));if(!n&&o.some(({work:i})=>i.revision!==1))throw new ye(_e);if(n?.changes.some(i=>i.op!=="put"||i.namespace==="works"||i.namespace==="frames"))throw new ye(_e);await this.insert(o,r,void 0,!0,n&&structuredClone(n))}insert(t,r,n,o=!1,i){return this.write(async()=>{let{revision:a,works:c,byId:s,byKey:l,occupied:d}=await this.index(r);if(i&&Zt(i.revision,a),n&&Jt(s.get(n.id),n).work.key!==n.key)throw new ye(mt);let p=[],m=[],g=new Map,b=[];for(let u of t){let{work:f,frame:h}=u,x=l.get(f.key),y=g.get(f.key);if(o&&!i&&f.issue&&f.origin?.edition){if(y){Dr(y.work,y.frame,u);continue}if(x){b.push({saved:zt(Xt(x)),copy:u});continue}}if(d(f)||y||f.origin?.stamp&&!f.origin.edition&&nt(c,f))throw new ye(ao);let k=Yt(f,Re(JSON.stringify(h))),H=Wr(k);p.push(H,{op:"put",namespace:"frames",id:f.id,value:h}),s.set(f.id,H),c.push(f),g.set(f.key,u),m.push(zt(k))}for(let u=0;u<b.length;u+=Ue){let f=b.slice(u,u+Ue),{frames:h}=await this.copies(f.map(x=>x.saved),r,a);f.forEach(({saved:x,copy:y},k)=>Dr(x,h[k],y))}return i&&p.push(...i.changes),await this.commit(a,p,r),m},i)}async lookup(t,r){let{entries:n,revision:o}=await this.vaultRead({op:"get",keys:[{namespace:"works",id:t.id}]},r);return{revision:o,row:Jt(n[0],t)}}async update(t,r){let n=ut(t);return this.write(async()=>{let{revision:o,row:{work:i,digest:a}}=await this.lookup(n,r),{title:c,category:s,tags:l,sourceName:d}=n,p={...i,title:c,category:s,tags:l,sourceName:d},g=(i.origin||i.designFrom||i.designParent||i.designOrigin)&&!n.origin&&!n.designFrom&&!n.designParent&&!n.designOrigin?ot(p):p;if(JSON.stringify(g)!==JSON.stringify(n))throw new ye(_e);g.revision++,g.updated=Math.max(Date.now(),i.updated+1);let b=Yt(Je(g),a);return await this.commit(o,[Wr(b)],r),zt(b)})}async remove(t,r){let n=ut(t);return this.write(async()=>{let{revision:o,row:i}=await this.lookup(n,r);if(i.work.key!==n.key)throw new ye(mt);await this.commit(o,[{op:"delete",namespace:"works",id:n.id},{op:"delete",namespace:"frames",id:n.id}],r)})}};function bt(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),e=>e.toString(16).padStart(2,"0")).join("")}var co=/^[\w-]{1,80}$/,Br=e=>typeof e=="string"&&co.test(e),po=e=>typeof e=="string"&&/^[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(e),Vr=e=>e===void 0||po(e),Ft=e=>typeof e=="number"&&Number.isSafeInteger(e)&&e>0;function $r(e){return Ft(e.issue)&&e.issue<=999999999&&Br(e.series)&&typeof e.summary=="string"&&e.summary.length<=320&&typeof e.title=="string"&&e.title.length<=160&&typeof e.override=="string"&&e.override.length<=512&&(e.personal===void 0||typeof e.personal?.label=="string"&&e.personal.label.length<=512&&typeof e.personal.css=="string"&&e.personal.css.length<=1024*1024&&!/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(e.personal.css))&&(e.origin===void 0||e.origin&&typeof e.origin=="object"&&!Array.isArray(e.origin)&&e.origin.live===void 0&&Vr(e.origin.node)&&Vr(e.origin.stamp))&&(e.template===void 0||typeof e.template=="string"&&e.template.length<=48)&&(e.parent===void 0||Br(e.parent)&&e.parent!==e.id)&&(e.branch===void 0||Ft(e.branch))&&(e.parentIssue===void 0||Ft(e.parentIssue)&&e.parentIssue+1===e.issue)&&(e.rootIssue===void 0||Ft(e.rootIssue))}function qr(e){return typeof e.name=="string"&&!!e.name.trim()&&e.name.length<=48&&typeof e.category=="string"&&e.category.length<=24}var Pe=Me(require("react"),1);var yt=Me(require("react"),1);function uo(e){return/^(?:con|prn|aux|nul|conin\$|conout\$|(?:com|lpt)[1-9¹²³]) *(?:\.|$)/i.test(e)}function Kr(e){return e.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g," ").replace(/ {2,}/g," ").trimStart().slice(0,80).replace(/[\ud800-\udbff]$/,"").replace(/[\s.]+$/,"")}function Qt(e,t="画页"){let r=Kr(e)||Kr(t)||"画页";return uo(r)?"_"+r:r}function Le(e){let t,r=0;return()=>t??=e(r++).catch(n=>{throw t=void 0,n})}var Fe=(e,t=0)=>"/dsh-folio/vendor/"+e+"?v=1.0.0"+(t?"&retry="+t:"");function Ze(e,t){let r=document.createElement("a");r.href=URL.createObjectURL(e),r.download=t,document.body.append(r),r.click(),r.remove(),setTimeout(()=>URL.revokeObjectURL(r.href),3e4)}var fo=Le(e=>import(Fe("folio-render.js",e))),xi=Le(e=>import(Fe("folio-compare.js",e))),wi=Le(e=>import(Fe("vcp-themes.js",e))),We=Le(e=>import(Fe("folio-export.js",e))),ki=Le(async e=>{let t=(await import(Fe("folio-collection.js",e))).default;return t(r=>{if(r==="react")return yt;throw Error("作品库依赖不可用")})}),Ur=Le(async e=>{let t=(await import(Fe("folio-revision.js",e))).default;return t(r=>{if(r==="react")return yt;throw Error("局部创作依赖不可用")})}),Si=Le(async e=>{let t=(await import(Fe("folio-reuse.js",e))).default;return t(r=>{if(r==="react")return yt;throw Error("编辑器依赖不可用")})}),Ri=Le(async e=>{let[t,r]=await Promise.all([import(Fe("folio-directory.js",e)),fo()]);return{...t.default(o=>{if(o==="react")return yt;throw Error("目录依赖不可用")}),describe:r.describeCard}}),Ci=Le(async e=>{let t=(await import(Fe("folio-studio.js",e))).default;return t(r=>{if(r==="react")return yt;throw Error("风格库依赖不可用")})});function Wt(e){let[t,r]=Pe.useState(),[n,o]=Pe.useState(!1),[i,a]=Pe.useReducer(c=>c+1,0);return Pe.useEffect(()=>{let c=!0;return o(!1),Ur().then(s=>{c&&r(s)},()=>{c&&o(!0)}),()=>{c=!1}},[i]),t?Pe.createElement(t.Editor,{...e}):e.paused?null:Pe.createElement("div",{className:"fl-empty",role:n?"alert":"status"},n?"未能加载局部创作，请检查连接后重试。":"正在准备选区…",n&&Pe.createElement("button",{type:"button","data-revision":"retry",onClick:a},"重试"))}var ve=Me(require("react"),1);async function Ot(e,t){let r=e.shadowRoot,n=r?.getElementById("vcp-root");if(!r||!n)return;let o=document.createElement("style");o.dataset.folioLayer="still",o.textContent="@layer folio-still { *,*::before,*::after,*::marker { animation:none!important;transition:none!important;scroll-behavior:auto!important } }",r.prepend(o);for(let i of[n,...n.querySelectorAll("[style]")])for(let a of Array.from(i.style||[]))/^(?:-webkit-)?(?:animation|transition)(?:-|$)/.test(a)&&i.style.removeProperty(a);for(let i of n.querySelectorAll("marquee")){let a=document.createElement("div");for(let c of i.attributes)/^(class|id|style|title|dir|lang|role|aria-[\w-]+)$/.test(c.name)&&a.setAttribute(c.name,c.value);a.append(...i.childNodes),i.replaceWith(a)}for(let i of n.querySelectorAll("img[src]"))if(/^data:image\/(?:gif|png|webp);base64,/i.test(i.src)){if(!/image\/gif;/i.test(i.src))try{let a=atob(i.src.slice(i.src.indexOf(",")+1));if(!a.includes("acTL")&&!a.includes("ANIM")&&!a.startsWith("GIF8"))continue}catch{}t.throwIfAborted(),i.loading="eager";try{await i.decode(),t.throwIfAborted();let{naturalWidth:a,naturalHeight:c}=i;if(!a||!c||a*c>16e6||Math.max(a,c)>16384)throw Error("图片过大。");let s=document.createElement("canvas");s.width=a,s.height=c;let l=s.getContext("2d");if(!l)throw Error("无法固定图片。");l.drawImage(i,0,0),i.src=s.toDataURL(),s.width=s.height=0,await i.decode()}catch{t.throwIfAborted(),i.alt||="此图片无法静态显示",i.removeAttribute("src")}}}function Ye({frame:e,engine:t,catalog:r,call:n,handle:o,small:i}){let a=ve.useRef(null),[c,s]=ve.useState("");return ve.useLayoutEffect(()=>{let l=a.current,d=t.mount(l,{call:n,reply:()=>!1},g=>s(g.failure||""),{readOnly:!0,collect:()=>{}}),p=new AbortController;d.update({...e,catalog:r,streaming:!0});let m=Promise.all([d.settle(),Ot(l,p.signal)]).then(()=>{});return m.catch(()=>{p.signal.aborted||s("静态预览暂时不可用。")}),o&&(o.current={host:l,surface:d,stable:m}),()=>{p.abort(),o&&(o.current=void 0),d.destroy()}},[e,t,r,n,o]),ve.createElement(ve.Fragment,null,ve.createElement("div",{className:i?"fl-mini":"fl-preview",ref:a}),c&&ve.createElement("p",{className:"fl-error",role:"alert"},c))}function _r({work:e,viewer:t}){let r=ve.useRef(null),n=xe(e),[o,i]=ve.useState(!1),[a,c]=ve.useState(),[s,l]=ve.useState(!1);return ve.useLayoutEffect(()=>{let d=r.current;d.setAttribute("inert","");let p=()=>{let b=d.clientWidth;b>0&&d.style.setProperty("--fl-scale",String(b/640))};p();let m=new ResizeObserver(p);m.observe(d);let g=new IntersectionObserver(b=>i(b[b.length-1].isIntersecting),{root:d.closest(".fl-results"),rootMargin:"54px 0px"});return g.observe(d),()=>{g.disconnect(),m.disconnect()}},[]),ve.useEffect(()=>{if(!o){c(void 0);return}let d=!0;return l(!1),c(void 0),t.read(e).then(p=>{d&&c(p)},()=>{d&&l(!0)}),()=>{d=!1}},[o,t.read,e.id,n]),ve.createElement("div",{className:"fl-thumb",ref:r,"aria-hidden":"true"},o&&a?ve.createElement(Ye,{...t,frame:a,small:!0}):ve.createElement("div",{className:"fl-placeholder"},ve.createElement($,{name:s?"refresh":"stack",size:24}),s&&"暂无预览"))}var er=`dialog.vcp-collection[data-page='workspace'] {
  width: min(1510px, 97vw);
  height: min(980px, 95dvh);
}
.vcp-collection {
  & .fw-shell {
    display: grid;
    height: 100%;
    grid-template-columns: clamp(190px, 17vw, 256px) minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
    & .rv-editor {
      grid-template-columns: minmax(0, 1fr) clamp(290px, 25vw, 354px);
    }
  }
  & .fw-navigator {
    overflow: auto;
    min-width: 0;
    background: var(--fl-panel);
    border-right: 1px solid var(--fl-line);
  }
  & .fw-trigger {
    display: none;
  }
  & .fw-list {
    padding: 17px 13px;
    display: flex;
    flex-direction: column;
    gap: 7px;
    & > p {
      color: var(--fl-muted);
      font-size: 13px;
      line-height: 1.7;
      padding: 7px 5px;
    }
    & input {
      width: 100%;
      font-size: 13px;
    }
  }
  & .fw-work {
    min-width: 0;
    text-align: left;
    justify-content: flex-start;
    border: 1px solid transparent;
    background: transparent;
    font-size: 13px;
    gap: 10px;
    white-space: normal;
    padding: 10px;
    & svg {
      color: var(--fl-accent);
    }
    & span {
      overflow-wrap: anywhere;
    }
    & small {
      display: block;
      font-size: 11px;
      color: var(--fl-muted);
      margin-top: 3px;
    }
    &[aria-current='true'] {
      background: var(--fl-tint);
      color: var(--fl-accent);
      font-weight: 600;
    }
  }
  & .fw-tabs,
  & .fw-new {
    display: flex;
    gap: 2px;
    & button {
      flex: 1;
      padding: 5px 2px;
      font-size: 13px;
    }
  }
  & .fw-tabs {
    border-radius: 11px;
    background: var(--fl-soft);
    padding: 3px;
    margin: 10px 0 5px;
    & button {
      border: 0;
      background: transparent;
      color: var(--fl-muted);
      min-height: 30px;
    }
    & [aria-pressed='true'] {
      color: var(--fl-accent);
      background: var(--fl-panel);
      box-shadow: 0 1px 5px #16245612;
    }
  }
  & .fw-new button:first-child {
    background: var(--fo-action);
    color: white;
    border-color: transparent;
  }
  & .fw-alert {
    position: absolute;
    top: 8px;
    left: 50%;
    transform: translateX(-50%);
    background: var(--fl-panel);
    padding: 11px;
    border-radius: 12px;
    box-shadow: var(--fo-shadow);
    z-index: 3;
  }
  & .fw-history {
    display: flex;
    flex-direction: column;
    height: 100%;
    min-width: 0;
    & > header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      padding: 14px 20px;
      gap: 10px;
      border-bottom: 1px solid var(--fl-line);
      background: var(--fl-panel);
    }
    & label {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    & select {
      width: min(380px, 56vw);
      text-overflow: ellipsis;
    }
    & > p {
      padding: 18px;
    }
  }
  & .fw-pair {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    min-height: 0;
    flex: 1;
    & section:first-child {
      border-right: 1px solid var(--fl-line);
    }
    & h3 {
      font-size: 14px;
      margin: 0 0 14px;
      font-weight: 600;
      overflow-wrap: anywhere;
    }
  }
}
@media (max-width: 1020px) {
  .vcp-collection .fw-shell {
    display: flex;
    flex-direction: column;
    & .fw-trigger {
      display: flex;
      width: 100%;
      padding-inline: 16px;
      white-space: normal;
      text-align: left;
      overflow-wrap: anywhere;
      justify-content: flex-start;
      border: 0;
      border-radius: 0;
      color: var(--fl-accent);
    }
    & .fw-trigger svg:last-child {
      margin-left: auto;
    }
    & .fw-navigator {
      flex: none;
      border-bottom: 1px solid var(--fl-line);
    }
    & .fw-navigator:not([data-open]) .fw-list {
      display: none;
    }
    & .fw-navigator[data-open] .fw-list {
      position: absolute;
      inset: 37px 0 auto;
      max-height: 60dvh;
      z-index: 4;
      overflow: auto;
      background: var(--fl-panel);
      box-shadow: var(--fo-shadow);
    }
    & .rv-editor {
      flex: 1;
      min-height: 0;
    }
  }
}
@media (max-width: 790px) {
  dialog.vcp-collection[data-page='workspace'] {
    width: 100vw;
    height: 100dvh;
  }
  .vcp-collection {
    & .fw-shell {
      height: auto;
      min-height: 100%;
    }
    & .fw-history {
      height: auto;
    }
    & .fw-pair {
      display: flex;
      flex-direction: column;
    }
  }
}
`;var Gr=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 194" width="100%" role="img" aria-label="晨光里的海湾" style="display:block;border-radius:15px">
<rect width="620" height="194" fill="#C9E5ED"/><circle cx="440" cy="77" r="48" fill="#FFF3C0"/>
<path fill="#88B8C5" d="M0 90 Q50 44 124 81 T266 90 Q345 54 421 101 Q495 92 552 53 T620 34 V145 H0Z"/>
<path fill="#568B9F" d="M0 48 Q56 49 123 94 T298 119 H0Z M620 70 Q570 60 525 96 T420 120 H620Z"/>
<path fill="#5DB1BD" d="M0 118H620V194H0Z"/><path fill="#FFE7AC" d="M412 118h55l17 5-64 2 46 6-55 3 40 6-28 3 12 3-4 5-26 3 11-6-18-8 24-3-29-7 44-5z"/>
<path fill="#216577" d="M0 114q83 2 175 48t200 32H0Z M620 138q-70 5-132 56h132Z"/>
<path d="M225 58q9-3 16 5 2-10 13-12m-67-16q8 0 10 6 3-8 11-9m152 136h39m94-38h33m-346 5h40" fill="none" stroke="#285269" stroke-width="3" stroke-linecap="round"/>
<path d="M302 83l-27 41h27z" fill="#FFFCF1"/><path d="M306 95v29h15z" fill="#F98863"/><path d="M270 127h58l-9 7h-40z" fill="#2D4860"/></svg>`,go=`<div id="vcp-root" style="padding:clamp(20px,5cqi,42px);border-radius:22px;background:#fffdf7;color:#183c4b;line-height:1.75;overflow-wrap:anywhere">
<p style="color:var(--vcp-accent,#2D737B);font-size:13px;letter-spacing:3px;margin:0 0 8px">海岸来信　/　001</p>
<h2 style="font:600 clamp(23px,5.5cqi,39px)/1.35 serif;margin:0 0 20px">在潮水转向以前</h2>
${Gr}
<p style="font-size:16px;margin:20px 0 0">早上六点，第一艘帆船走出了海湾。岸边的灯还亮着，海面已经被晨光染成了金色。</p></div>`,ho='<div id="vcp-root" style="padding:28px;background:#ffffff;color:#243558;border-radius:18px;overflow-wrap:anywhere"><h2>新卡片</h2><p>写下你的第一段文字。</p></div>';function tr(e){let t=bt(),r=Date.now(),n=e==="note"?"在潮水转向以前":"新卡片";return{work:{id:t,key:"local-"+t,title:n,summary:"",category:"",tags:[],metrics:[],sourceName:"",created:r,updated:r,revision:1},frame:{source:e==="note"?go:ho,page:!1,streaming:!1,override:""},fresh:e}}function Dt(e,t){let r=e.designFrom||e.key;return t.filter(n=>(n.designFrom||n.key)===r).sort((n,o)=>o.created-n.created||o.id.localeCompare(n.id))}function Jr(e){let{read:t,list:r,initial:n,templates:o,authorize:i,signal:a,save:c,apply:s,...l}=e,[d,p]=F.useState(()=>n?void 0:tr("note")),[m,g]=F.useState(""),[b,u]=F.useState(""),[f,h]=F.useState(!1),[x,y]=F.useState("works"),[k,H]=F.useState(!1),B=F.useRef(0),te=F.useRef();async function ee(v,W,j){let J=B.current,he=tr("blank").work;await c({...he,title:W,category:"画页素材"},j,v,d?.fresh?void 0:d?.work),J===B.current&&!j.aborted&&(y("materials"),g(""))}async function se(v){let W=++B.current;h(!1);try{await i(),W===B.current&&!a.aborted&&s(v)}catch(j){W===B.current&&!a.aborted&&u(be(j,"未能打开模板，请重试。"))}}async function re(v){let W=++B.current;h(!1);try{await i();let j=await t(v);if(W!==B.current||a.aborted)return;if(!te.current)throw Error("请先打开一张卡片。");te.current(j),H(!1),u("")}catch(j){W===B.current&&u(be(j,"未能插入素材。"))}}let M=d?.work,Q=M&&!d?.fresh?Dt(M,r):[],oe=F.useCallback(async v=>{let W=++B.current;u(""),h(!0);try{await i();let j=await t(v);W===B.current&&!a.aborted&&(p({work:v,frame:j}),H(!1))}catch(j){W===B.current&&u(be(j,"作品无法读取，请重新打开。"))}finally{W===B.current&&h(!1)}},[i,t,a]);F.useEffect(()=>(n&&oe(n),()=>{B.current++}),[n,oe]);let ge=Ae(m),ne=x==="history"?Q:r.filter(v=>(x==="materials"?v.category==="画页素材":v.category!=="画页素材")&&Ae([v.title,v.category,...v.tags].join(" ")).includes(ge)),[ae,le]=F.useState(32),Y=o.filter(v=>Ae(v.name+" "+v.category).includes(ge)),ce=F.createElement("aside",{className:"fw-navigator","data-open":k||void 0},F.createElement("button",{type:"button",className:"fw-trigger","data-workspace":"toggle","aria-expanded":k,onClick:()=>H(!k)},F.createElement($,{name:"folder"}),M?.title||"选择作品",F.createElement($,{name:"down"})),F.createElement("div",{className:"fw-list"},F.createElement("div",{className:"fw-new"},F.createElement("button",{type:"button","data-workspace":"blank",onClick:()=>ie("blank")},F.createElement($,{name:"plus"}),"空白卡"),F.createElement("button",{type:"button","data-workspace":"note",onClick:()=>ie("note")},"海岸来信")),F.createElement("div",{className:"fw-tabs"},["works","materials","templates","history"].map((v,W)=>F.createElement("button",{type:"button",key:v,"aria-pressed":x===v,"data-workspace":v,onClick:()=>{y(v),g(""),le(32)}},["作品","素材","模板","历史"][W]))),x==="history"?F.createElement("p",null,"选择旧版本继续编辑。保存后会新增一份作品。"):F.createElement("input",{type:"search",placeholder:x==="templates"?"查找我的模板":"搜索名称、分类、标签","aria-label":"查找素材",value:m,onChange:v=>{g(v.currentTarget.value),le(32)}}),x==="templates"?F.createElement(F.Fragment,null,Y.map(v=>F.createElement("button",{type:"button",className:"fw-work",key:v.id,onClick:()=>{se(v)},"data-workspace":"template"},F.createElement($,{name:"stack"}),F.createElement("span",null,v.name,F.createElement("small",null,"套用模板 · ",v.category||"未分类")))),!Y.length&&F.createElement("p",null,ge?"没有匹配的模板。":"从卡片的「复用」菜单保存模板后，可在这里填写数据。")):F.createElement(F.Fragment,null,ne.slice(0,ae).map(v=>F.createElement("button",{type:"button",className:"fw-work",key:v.id,"aria-current":M?.id===v.id,"data-workspace":x==="materials"?"material":"work",onClick:()=>x==="materials"?void re(v):void oe(v)},F.createElement($,{name:v.metrics.length?"bars":"poster"}),F.createElement("span",null,x==="materials"?"＋ ":"",Be(v),F.createElement("small",null,x==="history"?new Date(v.created).toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):v.category||"未分类",v.issue?" · 第 "+v.issue+" 期":"")))),ne.length>ae&&F.createElement("button",{type:"button",className:"fl-link",onClick:()=>le(ae+32)},"显示更多"),!ne.length&&F.createElement("p",null,x==="history"?"保存首份作品后可回看版本。":ge?"没有匹配的作品。":x==="materials"?"选中文字或插画，在右侧「素材」里保存。点此处的素材可插入当前卡片。":"保存的作品会出现在这里。"))));function ie(v){++B.current,u(""),h(!1),p(tr(v)),H(!1),y("works")}async function T(v,W,j){let J=++B.current;h(!1);let he=await c(v,W,j,d?.fresh?void 0:M);W.aborted||a.aborted||J!==B.current||(p({work:he,frame:j}),y("history"),g(""))}let O=d&&!d.fresh&&!r.some(v=>v.id===d.work.id&&xe(v)===xe(d.work));return F.createElement("div",{className:"fw-shell"},F.createElement("style",null,er),ce,b&&F.createElement("div",{className:"fw-alert",role:"alert"},b,F.createElement("button",{type:"button",onClick:()=>u("")},"关闭")),O?F.createElement("div",{className:"fl-empty",role:"alert"},"作品已修改或删除，请重新选择作品。"):d?F.createElement(Wt,{key:d.work.id,...l,signal:a,paused:!1,original:d.work,frame:d.frame,workspace:{landscape:Gr,fresh:d.fresh,insert:te,retain:ee},authorize:async()=>{await i(),d.fresh||await t(d.work)},save:T}):F.createElement("div",{className:"fl-empty"},f?"正在打开作品…":"请选择作品或新建卡片。"))}function Zr({original:e,items:t,viewer:r,save:n,open:o,signal:i,authorize:a}){let c=Dt(e,t),[s,l]=F.useState(c.find(k=>k.id!==e.id)?.id),d=c.find(k=>k.id===s),[p,m]=F.useState(),[g,b]=F.useState(""),[u,f]=F.useState(!1),[h]=F.useState(()=>new AbortController);F.useLayoutEffect(()=>()=>h.abort(),[h]);let{read:x}=r;F.useEffect(()=>{let k=!0;return m(void 0),b(""),d&&Promise.all([x(e),x(d)]).then(H=>{k&&m(H)},H=>{k&&b(be(H,"版本已不可用。"))}),()=>{k=!1}},[e,d,x]);async function y(){if(!(!p||!d||u)){f(!0);try{await a(),await x(e);let k=bt(),H=Date.now(),B=d.title.slice(0,70).replace(/[\uD800-\uDBFF]$/,"")+" · 恢复版",te={...d,id:k,key:"local-"+k,created:H,updated:H,title:B,revision:1,origin:void 0,series:void 0,branch:void 0,parent:void 0,sourceName:"",designFrom:d.designFrom||d.key,designParent:d.id},ee=await n(te,h.signal,p[1],d);!i.aborted&&!h.signal.aborted&&o(ee)}catch(k){b(be(k,"无法恢复所选版本。"))}finally{f(!1)}}}return F.createElement("section",{className:"fw-history"},F.createElement("style",null,er),F.createElement("header",null,F.createElement("label",null,"对照版本",F.createElement("select",{"data-workspace":"compare",disabled:u,value:s,onChange:k=>l(k.currentTarget.value)},c.filter(k=>k.id!==e.id).map(k=>F.createElement("option",{key:k.id,value:k.id},k.title," · ",new Date(k.created).toLocaleString("zh-CN"))))),F.createElement("button",{type:"button",className:"fl-main","data-workspace":"restore",disabled:!p||!d||u,onClick:()=>{y()}},"恢复为新副本")),g&&F.createElement("p",{role:"alert",className:"fl-error"},g),d?p&&F.createElement("div",{className:"fw-pair"},[e,d].map((k,H)=>F.createElement("section",{className:"fl-paper",key:k.id},F.createElement("h3",null,H?"所选版本":"当前作品"," · ",k.title),F.createElement(Ye,{...r,frame:p[H]})))):F.createElement("p",null,"找不到这一版，请重新选择。"))}var E=Me(require("react"),1);function Ve(e,t,r){if(t===r)return .5;let n=r-t;if(Number.isFinite(n))return(e-t)/n;let o=Math.max(Math.abs(r),Math.abs(t));return(e/o-t/o)/(r/o-t/o)}function Xe(e){let t=e.map((o,i)=>o.time??i),r=e.some(o=>o.time!==void 0),n=r&&e.some((o,i)=>!Number.isFinite(o.time)||i>0&&t[i]<=t[i-1]);return{times:t,custom:r,invalid:n}}function Yr(e,t){let r=0,n=e.length-1;for(;r<n;){let o=Math.floor((r+n)/2);e[o].x<t?r=o+1:n=o}return r>0&&t-e[r-1].x<=e[r].x-t?r-1:r}function Ie(e){if(Number.isSafeInteger(e))return String(e);let t=Math.abs(e);return t>=1e12||t>0&&t<1e-5?e.toExponential(5).replace(/\.?0+e/,"e"):String(Number(e.toPrecision(10)))}function st(e){return(e>0?"+":"")+Ie(e)}function ze(e,t){return e+(t&&t!=="%"?" ":"")+t}var Ht=/°[CF]|℃|℉|摄氏|华氏/i,Xr=/[%％‰]|均值|平均|人均|比例|占比|中位|比率|百分|完成率|增速|温度|速度|指数|单价|率$|average|mean|ratio|percent/i;function vt(e){let{metric:t,unit:r,sum:n,target:o}=e;return n&&o===void 0&&!Ht.test(r+t)&&!Xr.test(r)&&!Xr.test(t)}function $e(e){let t=0,r=0n,n=0n;function o(i){let[a,c]=i.toString().split("e"),s=(a.split(".")[1]?.length||0)-Number(c||0);if(s>t){let l=10n**BigInt(s-t);r*=l,n*=l,t=s}return BigInt(a.replace(".",""))*10n**BigInt(t-s)}for(let[i,a]of e){let c=o(i);r+=c;let s=o(a);n+=s}return[r,n,n-r].map(i=>+(i+"e-"+t))}function rr(e,t){return Number.isSafeInteger(e)&&Number.isSafeInteger(t)?t-e:$e([[e,t]])[2]}function nr(e){if(!(e.previous==null||e.value===null))return rr(e.previous,e.value)}function or(e,t){return e===void 0?"暂无可比读数":Number.isFinite(e)?e?(e>0?"比上期多 ":"比上期少 ")+ze(Ie(Math.abs(e)),t==="%"?"个百分点":t):"与上期持平":"变化超出计算范围"}function Qr(e){let t={},r=e.unit.replaceAll("％","%");t.unit=e.unit;let n=e.rows.filter(u=>u.value!==null),o=[],i=!1,a=-1/0,c=-1/0,s=[],l=[];for(let u of n){u.value>a&&(a=u.value,s.length=0),u.value===a&&s.push(u);let f=nr(u);if(f===void 0)continue;if(o.push([u.previous,u.value]),!Number.isFinite(f)){i=!0;continue}let h=Math.abs(f);h>c&&(c=h,l.length=0),c===h&&l.push(u)}let d=o.length<e.rows.length?"可比项":"";if(vt(e)){let u=$e(n.map(h=>[0,h.value]))[1],f=$e(o)[2];t.sum=n.length?Number.isFinite(u)?Ie(u):"超出范围":"—",t.delta=o.length?Number.isFinite(f)?st(f):"超出范围":"—",t.change=o.length?Number.isFinite(f)?d+or(f,r):"超出计算范围":"暂无可比读数"}let p=u=>u.map(f=>f.label).join("、");t.max=s.length?Ie(a):"—",t["max-label"]=p(s)||"—";let m=Ht.test(r+e.metric)||/[%‰]|温度|气温|指数|速度|单价|率$/.test(r+e.metric)||a<0,g=s.length?p(s)+(s.length>1?"并列最高":m?"最高":"最多")+"，"+ze(Ie(a),r):"暂无读数";if(t["max-note"]=g+(s.length===1&&s[0].previous!=null?"，"+or(nr(s[0]),r):""),i)return t["largest-change-label"]="—",t["largest-change"]="单项变化超出计算范围",t.highlights=g+"。"+t["largest-change"],t;t["largest-change-label"]=c>0?p(l):"—",t["largest-change"]=o.length?c?(d?"可比项中，":"")+p(l)+(l.length>1?"变化幅度并列最大":"变化最大，"+or(nr(l[0]),r)):(d||"各项")+"均持平":"暂无可比读数";let b=s.length===l.length&&s.every((u,f)=>u===l[f]);return t.highlights=t["max-note"],o.length&&n.length>1&&(!c&&s.length===1&&s[0].previous!=null?t.highlights=g+"。"+t["largest-change"]:c>0&&b?t.highlights+="，"+(d?"在可比项中":"")+"变化幅度也"+(l.length>1?"并列":"")+"最大":t.highlights+="。"+t["largest-change"]),t}function bo(e){return!!e.raw&&e.value===null}function yo(e){let t=new Set;for(let r of e.rows){if(!r.label.trim()||t.has(r.label.trim()))return"标签为空或重复，请逐一核对。";if(bo(r))return r.label+" 的读数无效。缺失请留空。";t.add(r.label.trim())}return e.kind==="trend"&&Xe(e.rows).invalid?"时间坐标需完整且严格递增。":""}function en(e){return e.map(t=>{if(yo(t))return"";let r=Qr(t),n=r.sum!==void 0,o=n?r.sum==="—"?"暂无读数":"合计 "+ze(r.sum,t.unit):r["max-note"];return[t.metric,o,n&&r.change!=="暂无可比读数"?r.change:""].filter(Boolean).join(" · ")}).filter(Boolean).join(" / ")}var vo=/^data-(?:value|previous|total|x|folio-(?:bars|trend|metric|aggregate|issue|bind|item|for|key|static)|vcp-(?:style|preset|title|accent|grid|metric|mode|movement|number|soul|track))$/;function Qe(e,t){let r=e.staticCard(t.source,t.page,!0);for(let i of[r,...r.querySelectorAll("*")])for(let a of i.getAttributeNames())a.startsWith("data-")&&!vo.test(a)&&i.removeAttribute(a);let n=r.cloneNode(!0);for(let i of n.querySelectorAll("style"))i.remove();if(!n.textContent?.trim()&&!n.querySelector("svg,img[src],hr"))throw Error("这张卡需要脚本或外部资源，无法保存可阅读的静态副本。");let o=t.personal&&!/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(t.personal.css)?{label:t.personal.label,css:t.personal.css}:void 0;return{root:r,frame:{source:r.outerHTML,override:t.override||"",personal:o,streaming:!1,page:!1}}}function tn({request:e,selection:t,engine:r,sessionTitle:n}){let{scope:o,card:i}=e;if(!i||i.frame.streaming||typeof o!="string")throw Error("请从已完成的卡片重新打开。");let{frame:a,root:c}=Qe(r,i.frame),s=c.dataset.folioIssue||"",l=/^[1-9]\d{0,8}$/.test(s)?Number(s):void 0,d=Date.now(),p=bt(),m=Ir(o,i,t.registry.unambiguous(i),t.library.saved(o),p,l),g=r.chartSources(c).map(h=>h.series),b=Array.from(new Set(g.map(h=>[h.metric,h.unit].filter(Boolean).join(" · ").trim().slice(0,120)).filter(Boolean))).slice(0,32),u=c.querySelector("h1,h2,h3,[data-vcp-title]")?.textContent?.trim()||g[0]?.metric||"未命名卡片",f={...m,id:p,created:d,updated:d,revision:1,title:u.replace(/\s+/g," ").trim().slice(0,80),category:"",tags:[],sourceName:n&&n!==o?n.trim().slice(0,60):"",summary:en(g).trim().slice(0,320),metrics:b};return{frame:a,work:f}}var nn="dsh-folio-backup",wt="DSH 中的记录已变化，请重新核对后再试。",jt=64*1024*1024,cr="单份备份最多 64 MiB、5000 条记录，请缩小备份范围。",Te="文件有误或内容损坏，请重新选择画页备份。",on=e=>Number.isSafeInteger(e)&&e>0&&e<=864e13,Bt=e=>typeof e=="string"&&/^[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(e);function an(e){if(!e||typeof e.id!="string"||!/^[\w-]{1,80}$/.test(e.id)||!on(e.created)||typeof e.source!="string"||!e.source.trim())throw Error(Te)}function sr(e,t){if(an(e),!qr(e))throw Error(Te);let{id:r,name:n,category:o,created:i,source:a}=e;return{id:r,name:n,category:o,created:i,source:t?t.staticCard(a,!1,!0).outerHTML:a}}function lr(e,t){if(an(e),!$r(e))throw Error(Te);let{id:r,series:n,issue:o,created:i,origin:a,branch:c,template:s,parent:l,parentIssue:d,rootIssue:p,title:m,summary:g,override:b,personal:u,source:f}=e;return{id:r,series:n,issue:o,created:i,origin:a&&{node:a.node,stamp:a.stamp},branch:c,template:s,parent:l,parentIssue:d,rootIssue:p,title:m,summary:g,override:b,personal:u&&{label:u.label,css:u.css},source:t?t.staticCard(f,!1).outerHTML:f}}function sn(e,t){if(!e||!Bt(e)||!Bt(t))throw Error(Te);return{scope:e,id:t}}function rn({namespace:e,scope:t,id:r}){return JSON.stringify([e,t,r])}async function ln(e,t,r){let n=["templates","editions","stars"].filter(a=>!r||r[a]!==void 0);if(!n.length)return e.vaultRead({op:"revision"},t);let o=await Promise.all(n.map(a=>e.vaultRead({op:"list",namespace:a,values:!0},t)));t.throwIfAborted();let i=o[0].revision;if(o.some(a=>a.revision!==i))throw Error(wt);return{revision:i,entries:o.flatMap(a=>a.entries)}}async function dr(e,t,r){let{revision:n,entries:o}=await ln(e,t,r),i={templates:[],editions:[],stars:[]},a=0;for(let{namespace:c,scope:s,id:l,value:d}of o)try{if(c==="stars"){if(d!==!0)throw Error(Te);i.stars.push(sn(s,l))}else if(c==="templates"){let p=sr(d);if(s!==void 0||l!==p.id)throw Error(Te);i.templates.push(p)}else{let p=lr(d);if(!s||!Bt(s)||l!==p.id)throw Error(Te);i.editions.push({scope:s,record:p})}}catch{a++}return{revision:n,records:i,damaged:a}}async function pr(e,t,r){if((await e.vaultRead({op:"revision"},r)).revision!==t)throw Error(wt)}function xt(e){return e.works.length+e.editions.length+e.templates.length+e.stars.length}async function ur(e,t,r,n,o){let i=o;async function a(c,s){r.throwIfAborted();let l;try{l=await e.readBatch(t.slice(c,s),r)}catch(d){if(o===void 0||!jr(d))throw d;if(s-c>1){let p=Math.floor((c+s)/2);await a(c,p),await a(p,s)}return}if(i??=l.revision,i!==l.revision)throw Error(wt);for(let d=0;d<l.frames.length;d++)r.throwIfAborted(),await n(c+d,l.frames[d])}for(let c=0;c<t.length;c+=Ue)await a(c,Math.min(t.length,c+Ue))}async function cn(e,t,r,n){let o=a=>new Blob([JSON.stringify(a)]).size,i=0;for(let a of r.editions)i+=o(a.record);for(let a of r.stars)i+=o(a);for(let a of r.templates)i+=o(a);return await ur(e,t,n,(a,c)=>{i+=o(t[a])+o(c)}),i}async function dn(e,t,r,n,o){let i=Date.now(),a=()=>({format:nn,version:2,created:i,works:[],templates:[],editions:[],stars:[]}),c=[],s=a(),l=new Blob([JSON.stringify(s)]).size,d=l;function p(){if(!xt(s))return;let g=new Blob([JSON.stringify(s)],{type:"application/json;charset=utf-8"});if(g.size>jt)throw Error(cr);c.push({blob:g,count:xt(s)}),s=a(),d=l}function m(g,b){o.throwIfAborted();let u=new Blob([JSON.stringify(b)]).size;if(u+l>jt)throw Error("单条记录超过 64 MiB，无法完整备份。");(xt(s)>=5e3||d+u+(s[g].length?1:0)>jt)&&p(),d+=u+(s[g].length?1:0),s[g].push(b)}await ur(e,t,o,(g,b)=>{let u=t[g];m("works",{work:n?u:ot(u),frame:b})});for(let g of r.templates)m("templates",g);for(let g of r.editions)m("editions",g);for(let g of r.stars)m("stars",g);if(p(),!c.length)throw Error("请先选择要备份的内容。");return{created:i,parts:c}}function xo(e){let t;try{t=JSON.parse(e)}catch{throw Error(Te)}if(t?.format!==nn||t.version!==2)throw Error("不支持这种文件，请使用画页导出的 JSON 备份。");let r=["format","version","created","works","templates","editions","stars"];if(Object.keys(t).some(n=>!r.includes(n))||!Array.isArray(t.stars)||!on(t.created)||!Array.isArray(t.works)||!Array.isArray(t.editions)||!Array.isArray(t.templates)||!xt(t))throw Error(Te);if(xt(t)>5e3)throw Error(cr);return t}var ir=(e,t)=>JSON.stringify(e)===JSON.stringify(t);function ar(e,t){if(e.length!==t.length)return!1;let r=new Set(e.map(n=>JSON.stringify(n)));return t.every(n=>r.delete(JSON.stringify(n)))}async function fr(e,t,r,n,o,i){let a=await e.listWithStatus(),c=new Map(a.works.map(s=>[s.id,s]));if(r!==void 0&&(a.damaged!==r||a.works.length!==t.length)||t.some(s=>xe(s)!==xe(c.get(s.id))))throw Error("作品库已变化，请核对作品后重新导出。");if(a.revision!==o&&(n.templates||n.editions||n.stars)){let{revision:s,records:l}=await dr(e,i,n);if(s!==a.revision||n.templates&&!ar(n.templates,l.templates)||n.editions&&!ar(n.editions,l.editions)||n.stars&&!ar(n.stars,l.stars))throw Error(wt)}await pr(e,a.revision,i)}async function pn(e,t,r,n){if(t.size>jt)throw Error(cr);let o=xo(await t.text());n.throwIfAborted();let{works:i,occupied:a,revision:c}=await e.restoreIndex(n),s=await ln(e,n,{templates:o.templates.length?o.templates:void 0,editions:o.editions.length?o.editions:void 0,stars:o.stars.length?o.stars:void 0});if(c!==s.revision)throw Error(wt);let l=new Map(s.entries.map(x=>[rn(x),x])),d=performance.now();async function p(){performance.now()-d>40&&(await new Promise(x=>setTimeout(x,0)),d=performance.now()),n.throwIfAborted()}let m=new Set,g={created:o.created,rows:[],works:[],writes:[],revision:c};function b(x){if(m.has(x))throw Error("文件中有重复标识，请重新导出。");m.add(x)}function u(x,y,k,H){let B=rn(y);b(B);let te=l.get(B);if(!te){g.writes.push({...y,op:"put",value:k}),g.rows.push({label:x,state:"新增"});return}let ee=!1;try{ee=ir(k,H(te.value,r))}catch{}g.rows.push({label:x,state:ee?"相同":"冲突"})}function f(x){return Qe(r,ht(x)).frame}let h=[];for(let x of o.works){if(await p(),!x)throw Error(Te);let y=Je(x.work);b(y.id);let k=f(x.frame),H="作品 · "+y.title,B=i.find(te=>te.id===y.id)||nt(i,y);if(B||a(y)){let te={label:H,state:"冲突"};g.rows.push(te),B&&ir(B,y)&&h.push({work:B,frame:k,row:te})}else i.push(y),g.works.push({work:y,frame:k}),g.rows.push({label:H,state:"新增"})}await ur(e,h.map(x=>x.work),n,async(x,y)=>{await p();try{ir(f(y),h[x].frame)&&(h[x].row.state="相同")}catch{}},c);for(let x of o.templates){await p();let y=sr(x,r);u("模板 · "+y.name,{namespace:"templates",id:y.id},y,sr)}for(let x of o.editions){if(await p(),!x||!Bt(x.scope))throw Error(Te);let y=lr(x.record,r),k="期次 · "+Ne(y.title,y.issue,y.branch);u(k,{namespace:"editions",scope:x.scope,id:y.id},y,lr)}for(let x of o.stars){if(await p(),!x)throw Error(Te);let y=sn(x.scope,x.id);u("星标 · "+y.id,{namespace:"stars",...y},!0,k=>k)}return await pr(e,c,n),g}async function un(e,t,r){r.throwIfAborted(),!(!t.works.length&&!t.writes.length)&&(await pr(e,t.revision,r),await e.addMany(t.works,r,{revision:t.revision,changes:t.writes}))}var mr=`.vcp-collection .fl-backup {
  max-width: 980px;
  padding: clamp(16px, 3.4vw, 44px);
  margin-inline: auto;
  overflow-wrap: anywhere;
  line-height: 1.65;
  & .fl-backup-stats {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 14px 26px;
    padding: 0 4px 24px;
    & strong {
      display: block;
      font-weight: 630;
      font-size: 15px;
    }
  }
  & .fl-backup-columns {
    display: grid;
    gap: 18px;
    grid-template-columns: repeat(auto-fit, minmax(min(335px, 100%), 1fr));
    align-items: start;
    & > section {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: clamp(16px, 2.6vw, 28px);
      border-radius: 16px;
      border: 1px solid var(--fl-line);
      background: var(--fl-panel);
    }
  }
  & h2,
  & label,
  & .fl-backup-actions {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  & h2 {
    font-size: 17px;
    font-weight: 650;
    & svg {
      color: var(--fl-accent);
    }
  }
  & select {
    flex: 1;
  }
  & small,
  & .fl-backup-list b {
    color: var(--fl-muted);
    font-size: 13px;
    font-weight: 450;
  }
  & .fl-backup-list {
    padding-block-start: 12px;
    border-top: 1px solid var(--fl-line);
    & ul {
      margin: 12px 0;
      padding: 4px 12px;
      list-style: none;
      overflow-y: auto;
      max-height: min(32dvh, 260px);
      border-radius: 10px;
      background: var(--fl-soft);
    }
    & li {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      align-items: center;
      padding: 8px 0;
      font-size: 13px;
    }
    & li + li {
      border-top: 1px solid var(--fl-line);
    }
    & b {
      flex: none;
    }
    & b.fl-new {
      color: var(--fl-accent);
      font-weight: 650;
    }
  }
  & .fl-backup-actions {
    justify-content: end;
    flex-wrap: wrap;
  }
  & .fl-backup-status {
    position: sticky;
    bottom: 0;
    margin-top: 12px;
    color: var(--fl-accent);
    background: var(--fl-bg);
    & p:not(:empty) {
      padding: 12px;
    }
  }
  & [role='alert'],
  & .fl-backup-list b.fl-danger {
    color: var(--fl-danger);
  }
}
`;function gr(e){return e<1024?e+" B":e<1048576?(e/1024).toFixed(1)+" KiB":e<1073741824?(e/1048576).toFixed(1)+" MiB":(e/1073741824).toFixed(1)+" GiB"}function ko({plan:e}){let t=e.writes.length+e.works.length,r=e.rows.filter(n=>n.state==="冲突").length;return E.createElement("div",{className:"fl-backup-list","data-backup":"preview"},E.createElement("strong",null,new Date(e.created).toLocaleString("zh-CN",{hour12:!1})," 的备份"),E.createElement("p",null,"新增 ",t," 条 · 相同 ",e.rows.length-t-r," 条 · 冲突 ",r," 条"),E.createElement("ul",{tabIndex:0,"aria-label":"备份清单"},e.rows.map((n,o)=>E.createElement("li",{key:o},E.createElement("span",null,n.label),E.createElement("b",{className:n.state==="冲突"?"fl-danger":n.state==="新增"?"fl-new":void 0},n.state)))),E.createElement("small",null,"只添加新记录。相同或冲突的内容一律保留 DSH 上的版本。"))}function fn({access:e,engine:t,signal:r,authorize:n,store:o,items:i,damaged:a,selected:c,refresh:s}){let[l,d]=E.useState(),[p,m]=E.useState(""),[g,b]=E.useState(0),[u,f]=E.useState(""),[h,x]=E.useState(c.length?"selected":"all"),[y,k]=E.useState(!0),[H,B]=E.useState(!c.length),[te,ee]=E.useState(!c.length),[se,re]=E.useState(!c.length),[M,Q]=E.useState(""),[oe,ge]=E.useState(""),[ne,ae]=E.useState(""),[le,Y]=E.useState(),[ce,ie]=E.useState(),[T,O]=E.useState([]),v=E.useRef(null),W=E.useRef(),j=h==="all"?i:h==="selected"?i.filter(L=>c.includes(L.id)):[],J=l?.records.templates.length||0,he=l?.records.editions.length||0,me=l?.records.stars.length||0,de=j.length+(H?J:0)+(te?he:0)+(se?me:0),pe=!!M,ue=le?le.writes.length+le.works.length:0;E.useLayoutEffect(()=>{let L=()=>W.current?.abort();return r.addEventListener("abort",L),()=>{L(),r.removeEventListener("abort",L)}},[r]),E.useEffect(()=>{let L=new AbortController,S=()=>L.abort();return r.addEventListener("abort",S),f(""),m(""),dr(o,L.signal).then(I=>{L.signal.aborted||d(I)},I=>{L.signal.aborted||(d(void 0),m(be(I,"无法读取 DSH 上的备份清单。")))}),()=>{S(),r.removeEventListener("abort",S)}},[o,i,r]);async function we(L,S){if(W.current||!e.libraryId||e.blocked||r.aborted)return;let I=W.current=new AbortController;Q(L),ge(""),ae("");try{await n(),I.signal.throwIfAborted(),await S(I.signal)}catch(U){I.signal.aborted||ge(be(U,"操作未完成，请重新尝试。"))}finally{W.current=void 0,I.signal.aborted||Q("")}}function Ee(){l&&we("正在统计 DSH 上的内容…",async L=>{try{let S=await cn(o,i,l.records,L);L.throwIfAborted(),await n(),L.throwIfAborted(),await fr(o,i,a,l.records,l.revision,L),L.throwIfAborted(),f("约 "+gr(S))}catch(S){throw L.aborted||await s(),S}})}function ke(){l&&we("正在打包…",async L=>{let S={templates:H?l.records.templates:[],editions:te?l.records.editions:[],stars:se?l.records.stars:[]};ie(void 0),O([]);let I;try{I=await dn(o,j,S,y,L),L.throwIfAborted(),await n(),L.throwIfAborted(),await fr(o,j,h==="all"?a:void 0,{templates:H?S.templates:void 0,editions:te?S.editions:void 0,stars:se?S.stars:void 0},l.revision,L)}catch(fe){throw L.aborted||await s(),fe}if(L.throwIfAborted(),I.parts.length>1){ie(I),ae("已将 "+de+" 条记录分为 "+I.parts.length+" 份。请逐份下载并确认文件已保存。");return}let[{blob:U}]=I.parts;Ze(U,D(I.created)+".json"),b(Date.now()),ae("已请求下载 "+de+" 条记录，共 "+gr(U.size)+"。请确认文件已保存。")})}function D(L){return"Folio-"+new Date(L).toISOString().slice(0,19).replace(/:/g,"-")}function Z(L){ce&&we("正在准备下载…",async S=>{S.throwIfAborted();let I=ce.parts[L],U="-"+(L+1)+"-of-"+ce.parts.length;Ze(I.blob,D(ce.created)+U+".json"),b(Date.now()),T.includes(L)||O([...T,L]),ae("已请求下载第 "+(L+1)+" 份。请确认文件已保存。")})}function X(L){Y(void 0),we("正在核对文件…",async S=>{let I=await pn(o,L,t,S);S.throwIfAborted(),await n(),S.throwIfAborted(),Y(I)})}function K(){!le||!ue||we("正在恢复…",async L=>{await un(o,le,L),L.throwIfAborted(),Y(void 0),ae("已恢复 "+ue+" 条记录，跳过 "+(le.rows.length-ue)+" 条。"),await s()})}return l?E.createElement("section",{className:"fl-backup","aria-label":"备份与恢复","aria-busy":pe},E.createElement("style",null,mr),E.createElement("div",{className:"fl-backup-stats"},E.createElement("div",null,E.createElement("small",null,"当前 DSH 实例已保存"),E.createElement("strong",null,i.length," 张作品 · ",J," 份模板 · ",he," 期 · ",me," 枚星标"),u?E.createElement("small",{"data-backup":"size"},"画页内容 ",u):E.createElement("button",{className:"fl-link",type:"button",disabled:pe,"data-backup":"measure",onClick:Ee},"统计画页内容大小")),E.createElement("div",null,E.createElement("small",null,"上次发起备份（本次打开）"),E.createElement("strong",{"data-backup":"recent"},g?new Date(g).toLocaleString("zh-CN",{hour12:!1}):"暂无记录")),E.createElement("div",null,E.createElement("small",null,"单份备份上限"),E.createElement("strong",null,"64 MiB · 5,000 条"))),a>0&&E.createElement("p",{role:"alert"},"有 ",a," 张作品的索引无法读取，未计入上方数量，也不会写入备份。DSH 上的记录仍保留。"),!!l?.damaged&&E.createElement("p",{role:"alert"},"已跳过 ",l.damaged," 条无法读取的期次、模板或星标记录。"),E.createElement("div",{className:"fl-backup-columns"},E.createElement("section",null,E.createElement("h2",null,E.createElement($,{name:"export",size:19})," 导出备份"),E.createElement("label",null,"作品范围",E.createElement("select",{"data-backup":"range",value:h,disabled:pe,onChange:L=>x(L.currentTarget.value)},E.createElement("option",{value:"all"},a?"可读取的作品":"全部作品","（",i.length,"）"),E.createElement("option",{value:"selected",disabled:!c.length},"已选作品（",c.length,"）"),E.createElement("option",{value:"none"},"不含作品"))),E.createElement("label",null,E.createElement("input",{"data-backup":"links",type:"checkbox",checked:y,disabled:pe||!j.length,onChange:L=>k(L.currentTarget.checked)}),"保留作品的来源、系列和设计版本关联"),E.createElement("label",null,E.createElement("input",{"data-backup":"templates",type:"checkbox",checked:H,disabled:pe,onChange:L=>B(L.currentTarget.checked)}),"全部模板（",J,"）"),E.createElement("label",null,E.createElement("input",{"data-backup":"editions",type:"checkbox",checked:te,disabled:pe,onChange:L=>ee(L.currentTarget.checked)}),"所有会话的已存期次及分支（",he,"）"),E.createElement("label",null,E.createElement("input",{"data-backup":"stars",type:"checkbox",checked:se,disabled:pe,onChange:L=>re(L.currentTarget.checked)}),"所有会话的星标（",me,"）"),E.createElement("small",null,"下载的 JSON 是明文，可能含作品原文、读数、来源标记和已用样式。星标只保存定位标记。草稿、聊天记录和完整的自定义风格库不在备份中。请妥善保管文件。"),E.createElement("button",{type:"button",className:"fl-main","data-backup":"download",disabled:pe||!de,onClick:ke},"导出备份 · ",de," 条"),ce&&E.createElement("div",{className:"fl-backup-list","data-backup":"parts"},E.createElement("strong",null,new Date(ce.created).toLocaleString("zh-CN",{hour12:!1})," 的备份"),E.createElement("p",null,"共 ",ce.parts.length," 份，已请求下载 ",T.length," ","份。请保存全部文件，恢复时逐份选择并确认。"),E.createElement("ul",{"aria-label":"分份下载"},ce.parts.map((L,S)=>E.createElement("li",{key:S},E.createElement("button",{type:"button",disabled:pe,"data-backup":"part",onClick:()=>Z(S)},T.includes(S)?"重新下载":"下载","第 ",S+1," 份"),E.createElement("span",null,L.count," 条 · ",gr(L.blob.size))))),E.createElement("button",{type:"button",disabled:pe,onClick:()=>{ie(void 0),ae("")}},"关闭分份下载"))),E.createElement("section",null,E.createElement("h2",null,E.createElement($,{name:"folder",size:20})," 从文件恢复"),E.createElement("p",null,"可从其他主机恢复。文件在浏览器中核对，确认后只将新增记录写入当前 DSH 实例，所有获权用户都能看到。期次和星标保留原会话关联，不会转到当前会话。"),E.createElement("input",{type:"file",accept:".json,application/json",hidden:!0,ref:v,"data-backup":"file",onChange:L=>{let S=L.currentTarget.files?.[0];L.currentTarget.value="",S&&X(S)}}),E.createElement("button",{type:"button","data-backup":"choose",disabled:pe,onClick:()=>v.current?.click()},le?"重新选择文件":"选择备份文件"),le?E.createElement(E.Fragment,null,E.createElement(ko,{plan:le}),E.createElement("div",{className:"fl-backup-actions"},E.createElement("button",{type:"button","data-backup":"cancel",disabled:pe,onClick:()=>{Y(void 0),ge("")}},"取消"),E.createElement("button",{type:"button","data-backup":"confirm",className:"fl-main",disabled:pe||!ue,onClick:K},ue?"确认恢复 "+ue+" 条":"没有新记录"))):E.createElement("small",null,"请选择自己保存的文件，单份最多 64 MiB、5000 条记录。确认前不会写入数据。"))),E.createElement("div",{className:"fl-backup-status"},oe?E.createElement("p",{role:"alert"},oe):E.createElement("p",{role:"status"},M||ne))):E.createElement("section",{className:"fl-backup","aria-label":"备份与恢复","aria-busy":!p},E.createElement("style",null,mr),p?E.createElement("p",{role:"alert"},p," ",E.createElement("button",{type:"button",onClick:()=>{s()}},"重试")):E.createElement("p",{role:"status"},"正在读取 DSH 实例的备份清单…"))}var A=Me(require("react"),1);function lt(e,t,r){let n=t+r;if(!Number.isInteger(t)||t<0||t>=e.length||n<0||n>=e.length)return e;let o=e.slice();return o[t]=e[n],o[n]=e[t],o}var mn=`body {
  margin: 0;
  background: #e9eff3;
  color: var(--ink);
  font:
    16px/1.6 system-ui,
    'PingFang SC',
    'Microsoft YaHei',
    sans-serif;
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;
}
main {
  max-width: 828px;
  margin: auto;
  padding: clamp(8px, 2.5vw, 24px);
}
section {
  padding: clamp(14px, 4vw, 34px);
  background: white;
  border-radius: 14px;
  box-shadow: 0 4px 16px #14345013;
  scroll-margin-top: clamp(8px, 2.5vw, 24px);
}
@media screen {
  @supports selector(:has(:target)) {
    section:not(:target) {
      display: none;
    }
    main:not(:has(section:target)) > section:first-child {
      display: block;
    }
  }
}
h1 {
  font-size: clamp(21px, 4vw, 32px);
  line-height: 1.4;
  margin: 8px 0 24px;
}
small {
  font-weight: 600;
}
.cover {
  background: var(--mist);
  padding: 0;
  overflow: hidden;
}
.cover header {
  padding: 9% 9% 0;
}
.cover h1 {
  font-size: clamp(26px, 6.5vw, 54px);
  font-family: Charter, 'Songti SC', 'SimSun', serif;
  margin: 9% 0 2%;
}
.cover p {
  font-size: clamp(15px, 2.7vw, 22px);
  margin: 0;
}
.cover svg {
  display: block;
  width: 100%;
  height: auto;
}
.cover nav {
  position: relative;
  margin: -1px 0 0;
  padding: 8px 4% 18px;
  color: white;
  background: var(--ink);
  border: 0;
}
a {
  text-decoration: none;
  color: inherit;
}
a:hover,
a:focus-visible {
  text-decoration: underline;
  text-underline-offset: 4px;
}
nav {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 24px;
  padding-top: 12px;
  border-top: 1px solid #dfe7ea;
  font-size: 14px;
}
nav a {
  padding: 10px 7px;
  font-weight: 600;
}
nav span {
  margin-left: auto;
  padding: 0 6px;
}
ol {
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  border-top: 1px solid #dfe7ea;
}
li a {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  padding: 14px 2px;
}
.card {
  color: #1c2c34;
  color-scheme: light;
  contain: paint;
  overflow: auto;
}
@media (prefers-color-scheme: dark) {
  body {
    background: #141b2b;
  }
}
@media print {
  body {
    background: white;
  }
  main {
    padding: 0;
  }
  section {
    box-shadow: none;
    break-after: page;
  }
  section:last-child {
    break-after: auto;
  }
  nav a {
    display: none;
  }
}
`;var gn=`MIT License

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
`;function ct(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function hn(e){let t="margin:1rem;font:13px/1.6 system-ui,sans-serif",r=n=>'<pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+ct(n)+"</pre>";return'<details data-folio-code-license style="'+t+'"><summary>画页代码许可</summary><p>以下 MIT 许可仅适用于画页随文件提供的代码和样式，不涵盖作品内容或第三方资源。</p>'+r(gn)+"</details>"+(e?'<details data-folio-licenses style="'+t+'"><summary>字体与公式排版许可</summary>'+r(e)+"</details>":"")}var hr=[{name:"海湾",dark:"#153963",light:"#b3e7e2",sun:"#ffce71",hill:"#23688b"},{name:"林间",dark:"#174737",light:"#c5e7bb",sun:"#ffd580",hill:"#458275"},{name:"暮霞",dark:"#533558",light:"#f7d5c4",sun:"#fda471",hill:"#8c5579"}];function br(e){let t=[];return e.cover&&t.push({type:"cover"}),e.contents&&t.push({type:"contents"}),e.chapters.forEach((r,n)=>t.push({type:"chapter",chapter:r,index:n})),t}function yr({dark:e,light:t,sun:r,hill:n}){return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320" width="800" height="320" aria-hidden="true">
    <path fill="${t}" d="M0 0h800v320H0z"/>
    <circle fill="${r}" cx="569" cy="123" r="90"/>
    <path fill="${n}" d="M0 120Q132 59 315 187T800 94v226H0z"/>
    <path fill="${e}" d="M0 164Q155 108 343 228T800 139v181H0z"/>
    <path fill="none" stroke="${t}" stroke-width="3" d="M110 230h75m-50 14h117m326 27h80m-22-16h77"/>
    <path stroke="${e}" stroke-width="5" fill="none" stroke-linecap="round" d="M283 65q21 1 28 18q10-17 29-18m40-25q13 0 20 12q7-11 20-12"/>
  </svg>`}async function Co({read:e,engine:t,catalog:r,signal:n},o,i){let a=await e(o);n.throwIfAborted();let c=Qe(t,a);if(i){for(let p of c.root.querySelectorAll("details"))p.open=!0;c.frame.source=c.root.outerHTML}let s=document.createElement("div"),l="",d=t.mount(s,{call:async()=>{throw Error("作品集只使用离线内容。")},reply:()=>!1},p=>{l=p.failure||""},{readOnly:!0,collect:()=>{}});try{d.update({...c.frame,catalog:r,streaming:!0}),await d.settle(),n.throwIfAborted(),await Ot(s,n),n.throwIfAborted();let p=s.shadowRoot,m=p.getElementById("vcp-root");if(l||!m)throw Error("有作品未能生成静态卡面。");if(m.querySelectorAll("*").length>=12e3)throw Error("单张作品过长，请减少内容后重试。");let g=[...p.querySelectorAll('style[data-folio-layer]:not([data-folio-layer="controls"])')].map(b=>b.textContent).join(`
`).replace(/<\/style/gi,"\\3c /style");for(let b of m.querySelectorAll("[data-folio-inspect],.vcp-mermaid-toolbar"))b.remove();return'<div class="card"><template shadowrootmode="open"><style>'+g+"</style><div data-folio-stage>"+m.outerHTML+"</div></template></div>"}finally{d.destroy()}}async function bn(e,t){let{items:r,signal:n}=e;if(r.length<2||r.length>12||new Set(r.map(a=>a.id)).size!==r.length)throw Error("请选择 2 至 "+12+" 张不同的卡片。");let o=new Map,i=0;for(let a of r){n.throwIfAborted();let c=new Blob([await Co(e,a,t)]);if(i+=c.size,i>32*1024*1024)throw Error("作品集过大，请减少作品数量。");o.set(a.id,c)}return o}function yn(e,t){let r=br(e),n=r.findIndex(l=>l.type==="contents"),o=ct(e.title),{dark:i,light:a}=e.ink,c=(l,d)=>`<a href="#p${l+1}">${d}</a>`,s=['<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">','<meta name="viewport" content="width=device-width,initial-scale=1">','<meta name="referrer" content="no-referrer">',`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">`,`<title>${o}</title><style>:root{--ink:${i};--mist:${a}}${mn}</style></head><body><main>`];for(let[l,d]of r.entries()){if(s.push(`<section id="p${l+1}" class="${d.type}">`),d.type==="cover")s.push(`<header><small>FOLIO　/　${e.chapters.length} 篇</small><h1>${o}</h1><p>${ct(e.subtitle)}</p></header>`,yr(e.ink));else if(d.type==="contents")s.push(`<small>${o}</small><h1>目录</h1><ol>`),r.forEach((p,m)=>{if(p.type!=="chapter")return;let g=e.numbers?`<b>${m+1}</b>`:"";s.push("<li>"+c(m,`<span>${ct(p.chapter.label)}</span>${g}`)+"</li>")}),s.push("</ol>");else{let p=t.get(d.chapter.work.id);if(!p)throw Error("请重新打开作品集。");s.push(`<small>${o}</small><h1>${ct(d.chapter.label)}</h1>`,p)}s.push('<nav aria-label="翻页">',l?c(l-1,"上一页"):"",e.cover&&l===n?c(0,"封面"):"",n>=0&&l>n?c(n,"目录"):"",e.numbers?`<span>${l+1} / ${r.length}</span>`:"<span></span>",l+1<r.length?c(l+1,d.type==="cover"?"开始阅读 →":"下一页"):c(0,"回到开头"),"</nav></section>")}return s.push("</main>",hn(),"</body></html>"),new Blob(s,{type:"text/html;charset=utf-8"})}function Eo(e){let t=[],r=[0],n=0;function o(s){t.push(s),n+=typeof s=="string"?s.length:s.size}function i(...s){r.push(n),o(r.length-1+` 0 obj
`);for(let l of s)o(l);o(`
endobj
`)}let a=s=>3+3*s+" 0 R";o(`%PDF-1.4
`),i("<< /Type /Catalog /Pages 2 0 R >>"),i(`<< /Type /Pages /Count ${e.length} /Kids [${e.map((s,l)=>a(l)).join(" ")}] >>`);for(let[s,l]of e.entries()){let{width:d,height:p,jpeg:m,links:g}=l,b=595,u=Math.round(b*p/d),f=`q ${b} 0 0 ${u} 0 0 cm /Artwork Do Q`,h=s*3+4,x=g.map(({top:y,bottom:k,destination:H})=>{let B=te=>Math.round(u-te*b/dt);return`<< /Type /Annot /Subtype /Link /Rect [15 ${B(k)} ${b-15} ${B(y)}] /Border [0 0 0] /Dest [${a(H)} /Fit] >>`});i(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${b} ${u}]`,` /Resources << /XObject << /Artwork ${h} 0 R >> >> /Contents ${h+1} 0 R /Annots [${x.join(" ")}] >>`),i(`<< /Type /XObject /Subtype /Image /Width ${d} /Height ${p} /ColorSpace /DeviceRGB`,` /BitsPerComponent 8 /Filter /DCTDecode /Length ${m.size} >>
stream
`,m,`
endstream`),i(`<< /Length ${f.length} >>
stream
${f}
endstream`)}let c=n;o(`xref
0 ${r.length}
0000000000 65535 f 
`);for(let s of r.slice(1))o(String(s).padStart(10,"0")+` 00000 n 
`);return o(`trailer
<< /Root 1 0 R /Size ${r.length} >>
startxref
${c}
%%EOF
`),new Blob(t,{type:"application/pdf"})}var dt=840,Mo=1188,et='system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';function St(e,t,r,n,o,i,a,c=!1){let s;do{e.font="650 "+i+"px "+(c?'Charter, "Songti SC", SimSun, serif':et),s=[""];for(let l of t){let d=s.length-1;s[d]&&e.measureText(s[d]+l).width>o?s.push(l):s[d]+=l}if(s.length<=a||i<=10)break;i-=1}while(!0);return s.forEach((l,d)=>e.fillText(l,r,n+d*i*1.35,o)),n+s.length*i*1.35}async function vn(e,t,r){let n=br(e),o=n.findIndex(d=>d.type==="contents"),i=[],{dark:a,light:c}=e.ink,s=document.createElement("canvas"),l=0;try{for(let[d,p]of n.entries()){r.throwIfAborted();let m=p.type==="chapter"?t.get(p.chapter.work.id):void 0;if(p.type==="chapter"&&!m)throw Error("作品图像缺失，请重新打开作品集。");let g=m?760*m.height/m.width:0,b=Math.max(Mo,Math.ceil(200+g));if(b>17e3)throw Error("有作品过长，请改用离线 HTML。");let u=Math.min(2,8192/b);s.width=Math.round(dt*u),s.height=Math.round(b*u);let f=s.getContext("2d",{alpha:!1});if(!f)throw Error("浏览器无法生成 PDF 页面。");let h=[];f.scale(s.width/dt,s.height/b),f.textBaseline="top";let x=p.type==="cover";if(f.fillStyle=x?c:"#fff",f.fillRect(0,0,dt,b),f.fillStyle=a,x){f.font="600 20px "+et,f.fillText("FOLIO　/　"+e.chapters.length+" 篇",74,100);let k=St(f,e.title,74,288,692,66,4,!0);St(f,e.subtitle,74,k+28,692,25,3);let H=new Image;H.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(yr(e.ink)),await H.decode(),r.throwIfAborted(),f.drawImage(H,0,b-416,dt,336),f.fillRect(0,b-81,dt,82),f.fillStyle="#fff",f.font="600 18px "+et,f.fillText("开始阅读 →",40,b-44),h.push({top:0,bottom:b,destination:1})}else if(f.font="500 16px "+et,f.fillText(e.title,40,30,760),p.type==="contents")St(f,"目录",40,80,760,42,1),n.forEach((k,H)=>{if(k.type!=="chapter")return;let B=158+k.index*78;f.fillStyle="#dfe7ea",f.fillRect(40,B,760,1),f.fillStyle=a,St(f,k.chapter.label,40,B+13,680,20,2),e.numbers&&(f.textAlign="right",f.font="600 19px "+et,f.fillText(String(H+1),800,B+13),f.textAlign="left"),h.push({top:B,bottom:B+78,destination:H})});else if(p.type==="chapter"&&m){St(f,p.chapter.label,40,64,760,24,2);let k=await createImageBitmap(m.blob);try{r.throwIfAborted(),f.imageSmoothingQuality="high",f.drawImage(k,40,138,760,g)}finally{k.close()}o>=0&&(f.font="600 16px "+et,f.fillText("返回目录",40,b-44),h.push({top:b-60,bottom:b,destination:o}))}e.numbers&&(f.font="550 16px "+et,f.textAlign="right",f.fillText(d+1+" / "+n.length,800,b-44));let y=await new Promise(k=>s.toBlob(k,"image/jpeg",.96));if(r.throwIfAborted(),!y||y.type!=="image/jpeg")throw Error("无法编码 PDF 页面，请改用离线 HTML。");if(l+=y.size,l>64*1024*1024)throw Error("PDF 文件过大，请减少作品数量。");i.push({width:s.width,height:s.height,jpeg:y,links:h})}return Eo(i)}finally{s.width=s.height=0}}var xn=`.fl-album {
  height: 100%;
  container: fl-album / inline-size;
  & .fa-grid {
    display: grid;
    height: 100%;
    grid-template-columns: clamp(324px, 34%, 396px) minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr) auto;
  }
  & h3 {
    display: flex;
    align-items: center;
    margin: 0;
    gap: 10px;
    font-size: 15px;
    font-weight: 650;
  }
  & :is(small, p) {
    font-size: 12px;
    font-weight: 450;
    color: var(--fl-muted);
  }
  & .fa-config {
    min-width: 0;
    padding: 22px;
    grid-row: 1 / -1;
    overflow: auto;
    background: var(--fl-panel);
    border-right: 1px solid var(--fl-line);
    overscroll-behavior: contain;
  }
  & .fa-line {
    display: grid;
    gap: 6px;
    font-size: 13px;
    margin-block: 13px;
    color: var(--fl-muted);
  }
  & .fa-line input {
    font-size: 14px;
    padding: 9px 11px;
    color: var(--fl-ink);
  }
  & .fa-palette {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin: 16px 0 12px;
  }
  & .fa-palette button {
    font-size: 13px;
    padding: 7px 3px;
  }
  & .fa-palette i {
    display: block;
    width: 15px;
    height: 15px;
    border-radius: 50%;
  }
  & .fa-palette button[aria-pressed='true'] {
    color: var(--fl-accent);
    border-color: currentColor;
    background: var(--fl-tint);
  }
  & .fa-switches {
    display: flex;
    gap: 2px 16px;
    flex-wrap: wrap;
    margin-bottom: 17px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--fl-line);
  }
  & .fa-switches label {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    min-height: 34px;
    cursor: pointer;
  }
  & ol {
    list-style: none;
    margin: 12px 0;
    padding: 0;
  }
  & li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto auto;
    gap: 3px;
    align-items: center;
    padding: 4px 0;
  }
  & li input {
    padding: 8px;
    font-size: 13px;
  }
  & li button {
    padding: 0;
    width: 34px;
    background: transparent;
    border-color: transparent;
    color: var(--fl-accent);
  }
  & li button[data-album='pick'] {
    background: var(--fl-tint);
    font-size: 13px;
    margin-right: 4px;
  }
  & [data-album='up'] svg {
    transform: rotate(180deg);
  }
  & .fa-preview {
    min-height: 0;
    min-width: 0;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    padding: 16px 20px 20px;
    gap: 12px;
  }
  & .fa-preview h3 small {
    margin-right: auto;
  }
  & [data-album='changes'] {
    overflow: auto;
    overflow-wrap: anywhere;
    justify-content: safe center;
    & p {
      margin: 0;
    }
  }
  & iframe {
    width: 100%;
    min-width: 0;
    height: 100%;
    border: 1px solid var(--fl-line);
    background: var(--fl-soft);
    border-radius: 12px;
  }
  & .fa-export {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 10px;
    flex-wrap: wrap;
    background: var(--fl-panel);
    border-top: 1px solid var(--fl-line);
    padding: 14px 20px;
  }
  & .fa-export p {
    flex: 1;
    min-width: 140px;
    overflow-wrap: anywhere;
    margin: 0;
  }
  & .fa-export [role='alert'] {
    color: var(--fl-danger);
  }
  & .fa-export button {
    min-height: 40px;
  }
}
@container fl-album (width < 710px) {
  .fl-album {
    & .fa-grid {
      display: block;
      height: auto;
    }
    & .fa-config {
      overflow: visible;
      border: 0;
      padding: 16px;
    }
    & ol {
      max-height: max(158px, 34dvh);
      overflow: auto;
      padding: 2px;
    }
    & li button {
      min-height: 40px;
      width: 36px;
    }
    & .fa-preview {
      height: max(392px, 78dvh);
      padding: 12px;
    }
    & .fa-export {
      padding: 12px 16px;
      justify-content: center;
    }
    & .fa-export p {
      flex-basis: 100%;
      text-align: center;
    }
    & .fa-export button {
      flex-grow: 1;
      padding-inline: 8px;
    }
  }
}
`;var qe=e=>Ne(e.title,e.issue,e.branch);function wn({items:e,latest:t,refresh:r,engine:n,read:o,verifyCopies:i,catalog:a,authorize:c,onOrder:s,signal:l,back:d}){let[p,m]=A.useState(e),[g,b]=A.useState(()=>e.map(w=>w.id)),u=A.useMemo(()=>g.map(w=>p.find(q=>q.id===w)),[g,p]),[f,h]=A.useState(()=>new Map),x=A.useMemo(()=>new Map(t.map(w=>[w.id,w])),[t]),y=u.map((w,q)=>({work:w,index:q,next:x.get(w.id)})).filter(({work:w,next:q})=>xe(q)!==xe(w)),k=y.length>0,H=y.some(w=>!w.next),[B,te]=A.useState("我的作品集"),[ee,se]=A.useState(""),[re,M]=A.useState(hr[0]),[Q,oe]=A.useState(!0),[ge,ne]=A.useState(!0),[ae,le]=A.useState(!0),[Y,ce]=A.useState(!1),[{target:ie,jump:T},O]=A.useReducer((w,q)=>({target:q,jump:w.jump+1}),{target:0,jump:0}),[v,W]=A.useState(),[j,J]=A.useState(),[he,me]=A.useState(0),[de,pe]=A.useState(""),[ue,we]=A.useState(),[Ee,ke]=A.useState(""),[D,Z]=A.useState(""),X=A.useRef(),K=A.useRef(null),L=A.useRef(),S=A.useMemo(()=>({title:B.trim()||"我的作品集",subtitle:ee.trim(),ink:re,cover:Q,contents:ge,numbers:ae,expanded:Y,chapters:u.map(w=>({work:w,label:f.get(w.id)?.trim()||qe(w)}))}),[B,ee,re,Q,ge,ae,Y,u,f]),I=Number(Q)+Number(ge),U=u.length+I,fe=A.useCallback(async w=>{try{return await o(w)}catch(q){throw l.aborted||r(),q}},[o,r,l]);A.useLayoutEffect(()=>{if(W(void 0),pe(""),k){X.current?.abort(),X.current=void 0,we(void 0);return}let w=new AbortController,q=AbortSignal.any([w.signal,l]);return bn({items:p,engine:n,catalog:a,read:fe,signal:q},Y).then(_=>{q.aborted||W(_)},_=>{q.aborted||pe(be(_,"暂时无法读取作品。"))}),()=>w.abort()},[p,n,fe,a,l,Y,he,k]),A.useLayoutEffect(()=>{if(ke(""),Z(""),J(void 0),!v||l.aborted)return;let w="",q=setTimeout(()=>{if(!l.aborted)try{let _=yn(S,v);w=URL.createObjectURL(_),J({book:S,blob:_,url:w})}catch(_){pe(be(_,"无法生成作品集，请重试。"))}},130);return()=>{clearTimeout(q),w&&URL.revokeObjectURL(w)}},[S,v,l]);function Se(w,q){if(X.current||k)return;let _=lt(g,w,q);g!==_&&(L.current={index:w+q,button:q===1?"down":"up"},b(_),s(_),O(I+w+q))}A.useLayoutEffect(()=>{let w=L.current;if(!w)return;let q=K.current?.children[w.index],_=q?.querySelector('[data-album="'+w.button+'"]:enabled'),Oe=q?.querySelector("[data-album=pick]");(_||Oe)?.focus(),L.current=void 0},[u]),A.useLayoutEffect(()=>()=>X.current?.abort(),[]);async function Ce(w){if(k||X.current||!j||j.book!==S||l.aborted)return;let q=X.current=new AbortController,_=AbortSignal.any([l,q.signal]);we(w),Z(""),ke("正在核对作品…");try{await c(),_.throwIfAborted();let Oe=j.blob,Ct=!1;if(w==="pdf"){let Sr=await(await We()).posterCards({items:u,read:fe,engine:n,catalog:a,signal:_},Y,$t=>{_.aborted||ke("正在绘制 "+$t+" / "+u.length)});_.throwIfAborted(),ke("正在生成 PDF…"),Oe=await vn(S,Sr,_),Ct=[...Sr.values()].some($t=>$t.skipped)}_.throwIfAborted(),await c(),_.throwIfAborted(),await i(p,_),_.throwIfAborted(),Ze(Oe,Qt(S.title)+"."+w),ke(Ct?"已导出，部分图片未能嵌入。":"已导出整本 "+w.toUpperCase()+" · "+U+" 页")}catch(Oe){if(_.aborted)return;ke(""),Z(be(Oe,"导出失败，请重试。"))}finally{X.current===q&&(X.current=void 0,_.aborted||we(void 0))}}function V(){X.current?.abort(),X.current=void 0,ke("已取消导出。"),we(void 0)}return A.createElement("div",{className:"fl-album"},A.createElement("style",null,xn),A.createElement("div",{className:"fa-grid"},A.createElement("section",{className:"fa-config","aria-label":"作品集设置"},A.createElement("h3",null,"装帧"),A.createElement("label",{className:"fa-line"},"作品集名称",A.createElement("input",{"data-album":"title",value:B,maxLength:48,placeholder:"我的作品集",disabled:!!ue,onChange:w=>{te(w.target.value),O(0)}})),Q&&A.createElement("label",{className:"fa-line"},"封面副标题",A.createElement("input",{"data-album":"subtitle",value:ee,maxLength:72,disabled:!!ue,placeholder:"可填作者、日期或一句话",onChange:w=>{se(w.target.value),O(0)}})),A.createElement("div",{className:"fa-palette",role:"group","aria-label":"主题色"},hr.map(w=>A.createElement("button",{key:w.name,type:"button","aria-pressed":re===w,disabled:!!ue,onClick:()=>{M(w),O(0)}},A.createElement("i",{style:{background:"linear-gradient(135deg,"+w.light+" 50%,"+w.dark+" 50%)"}}),w.name))),A.createElement("div",{className:"fa-switches"},A.createElement("label",null,A.createElement("input",{type:"checkbox","data-album":"cover",disabled:!!ue,checked:Q,onChange:w=>{oe(w.target.checked),O(0)}}),"封面"),A.createElement("label",null,A.createElement("input",{type:"checkbox","data-album":"contents",disabled:!!ue,checked:ge,onChange:w=>{ne(w.target.checked),O(Number(Q))}}),"目录"),A.createElement("label",null,A.createElement("input",{type:"checkbox","data-album":"numbers",disabled:!!ue,checked:ae,onChange:w=>le(w.target.checked)}),"页码"),A.createElement("label",null,A.createElement("input",{type:"checkbox","data-album":"expanded",disabled:!!ue,checked:Y,onChange:w=>{ce(w.target.checked),O(Math.max(I,ie))}}),"展开折叠内容")),A.createElement("h3",null,"章节与顺序",A.createElement("small",null,"每张作品一章")),A.createElement("ol",{ref:K},u.map((w,q)=>A.createElement("li",{key:w.id,"data-work":w.id,onKeyDown:_=>{ue||_.nativeEvent.isComposing||!_.altKey||!["ArrowUp","ArrowDown"].includes(_.key)||(_.preventDefault(),Se(q,_.key==="ArrowDown"?1:-1))}},A.createElement("button",{type:"button","data-album":"pick",disabled:k,title:"预览本章","aria-label":"预览第 "+(q+1)+" 章",onClick:()=>O(q+I)},q+1),A.createElement("input",{"data-album":"chapter","aria-label":"第 "+(q+1)+" 章名称",value:f.get(w.id)??qe(w),title:qe(w),placeholder:qe(w),maxLength:100,disabled:!!ue,onChange:_=>{h(new Map(f).set(w.id,_.target.value)),O(q+I)}}),[-1,1].map(_=>A.createElement("button",{key:_,type:"button","data-album":_===1?"down":"up","aria-label":(_===1?"下移":"上移")+"第 "+(q+1)+" 章",title:_===1?"下移 (Alt+↓)":"上移 (Alt+↑)",disabled:!!ue||k||!u[q+_],onClick:()=>Se(q,_)},A.createElement($,{name:"down"})))))),A.createElement("small",null,"点击序号预览。章节名称只用于本次导出。")),A.createElement("section",{className:"fa-preview","aria-label":"作品集预览"},A.createElement("h3",null,"离线预览",A.createElement("small",null,"共 ",U," 页"),Q&&!k&&A.createElement("button",{type:"button",className:"fl-link",onClick:()=>O(0)},"封面"),ge&&!k&&A.createElement("button",{type:"button",className:"fl-link",onClick:()=>O(Number(Q))},"目录")),k?A.createElement("div",{className:"fl-empty",role:"alert","data-album":"changes"},A.createElement("strong",null,"所选作品有变化，已暂停导出"),y.map(({work:w,index:q,next:_})=>A.createElement("p",{key:w.id},"第 ",q+1," 章《",qe(w),"》",_?qe(_)===qe(w)?"已更新":"已更名为《"+qe(_)+"》":"已删除或暂时不可用")),H?A.createElement(A.Fragment,null,A.createElement("p",null,"缺少章节，无法导出整本。返回作品库后，本次装帧和章名将清空。"),A.createElement("button",{type:"button",onClick:d},"返回作品库重选")):A.createElement(A.Fragment,null,A.createElement("p",null,"保留装帧、顺序和自定章名，默认章名随作品更新。"),A.createElement("button",{type:"button","data-album":"accept",onClick:()=>{m(p.map(w=>x.get(w.id))),O(I+y[0].index)}},"使用新版并预览"))):de?A.createElement("div",{className:"fl-empty",role:"alert"},de,A.createElement("button",{type:"button","data-album":"retry",onClick:()=>me(w=>w+1)},"重试")):j?A.createElement("iframe",{sandbox:"",referrerPolicy:"no-referrer",title:"作品集离线预览","data-album":"preview",key:T,src:j.url+"#p"+(ie+1)}):A.createElement("div",{className:"fl-empty",role:"status"},"正在排版…")),A.createElement("footer",{className:"fa-export"},D?A.createElement("p",{role:"alert"},D):A.createElement("p",{role:"status"},Ee||"HTML 可翻页和展开正文。PDF 为静态图像，按设置展开。"),ue?A.createElement("button",{type:"button","data-album":"cancel",onClick:V},"取消导出"):["html","pdf"].map(w=>A.createElement("button",{type:"button",key:w,disabled:k||!j||!!de,className:w==="html"?"fl-main":"","data-album":w,onClick:()=>{Ce(w)}},A.createElement($,{name:"export"}),w==="html"?"离线 HTML":"多页 PDF")))))}var G=Me(require("react"),1);var kn=`.fl-collage {
  height: 100%;
  container: fl-collage / inline-size;
  font-variant-numeric: tabular-nums;
  & .fl-composer {
    display: grid;
    grid-template-columns: clamp(300px, 32%, 360px) minmax(0, 1fr);
    grid-template-rows: minmax(0, 1fr);
    height: 100%;
  }
  & :is(.fl-settings, .fl-poster) {
    min-width: 0;
    overflow: auto;
    overscroll-behavior: contain;
    padding: clamp(16px, 2.4cqi, 28px);
  }
  & h3 {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px;
    margin: 0 0 14px;
    font-size: 15px;
    font-weight: 650;
    flex-wrap: wrap;
  }
  & :is(small, p) {
    margin: 0;
    font-size: 12px;
    font-weight: 450;
    color: var(--fl-muted);
  }
  & .fl-settings {
    background: var(--fl-panel);
    border-right: 1px solid var(--fl-line);
  }
  & .fl-order {
    padding: 2px;
    margin: 0 0 20px;
    max-height: max(170px, 42dvh);
    overflow: auto;
    list-style: none;
  }
  & .fl-order li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto auto;
    gap: 3px;
    align-items: center;
    padding-block: 6px;
    border-bottom: 1px solid var(--fl-line);
  }
  & .fl-order li span {
    display: grid;
    place-items: center;
    width: 24px;
    height: 24px;
    font-size: 12px;
    color: var(--fl-accent);
    background: var(--fl-tint);
    border-radius: 7px;
  }
  & .fl-order strong {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    overflow-wrap: anywhere;
    margin-inline: 6px;
    font-size: 13px;
    font-weight: 560;
  }
  & .fl-order button {
    display: grid;
    place-items: center;
    padding: 0;
    width: 36px;
    height: 36px;
    border-radius: 9px;
    border: none;
    color: var(--fl-accent);
    background: transparent;
  }
  & .fl-order button:hover:enabled {
    background: var(--fl-tint);
  }
  & .fl-order button:disabled {
    color: var(--fl-muted);
    opacity: 0.35;
  }
  & [data-move='up'] svg {
    transform: rotate(180deg);
  }
  & input {
    margin: 0;
    accent-color: var(--fl-accent);
    cursor: pointer;
  }
  & .fl-gap {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    font-weight: 550;
  }
  & .fl-gap span {
    color: var(--fl-accent);
    font-size: 13px;
  }
  & .fl-gap input {
    grid-column: 1 / -1;
    width: 100%;
    min-width: 0;
    height: 28px;
    padding: 0;
  }
  & .fl-disclosures {
    display: flex;
    align-items: center;
    gap: 9px;
    min-height: 40px;
    cursor: pointer;
    font-size: 13px;
  }
  & .fl-disclosures input {
    width: 16px;
    height: 16px;
  }
  & button[data-export='poster'] {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 7px;
    width: 100%;
    min-height: 42px;
    font-size: 14px;
    font-weight: 580;
    margin: 18px 0 8px;
    padding: 8px;
    background: var(--fl-accent);
    border: none;
    border-radius: 10px;
    color: var(--fl-panel);
  }
  & button[data-export='poster']:enabled:hover {
    filter: brightness(1.08);
  }
  & .fl-settings p {
    text-align: center;
  }
  & .fl-poster {
    background: var(--fl-soft);
    outline-offset: -3px;
  }
  & .fl-poster:focus-visible {
    outline: 2px solid var(--fl-accent);
  }
  & .fl-poster h3,
  & .fl-poster img {
    max-width: 760px;
    margin-inline: auto;
  }
  & .fl-poster img {
    display: block;
    width: 100%;
    height: auto;
    box-shadow:
      0 4px 20px #14204b12,
      0 0 0 1px var(--fl-line);
  }
  & .fl-poster p {
    color: var(--fl-danger);
    font-size: 14px;
  }
  & .fl-poster button {
    margin-inline-start: 8px;
  }
}
@container fl-collage (width < 690px) {
  .fl-collage {
    & .fl-composer {
      display: block;
      height: auto;
    }
    & :is(.fl-settings, .fl-poster) {
      overflow: visible;
      padding: 16px;
    }
    & .fl-settings {
      border-right: none;
      border-bottom: 1px solid var(--fl-line);
    }
    & .fl-order {
      margin-bottom: 14px;
      max-height: max(165px, 32dvh);
    }
    & .fl-order button {
      width: 40px;
      height: 40px;
    }
    & button[data-export='poster'] {
      margin-top: 10px;
    }
  }
}
`;function Sn(e){let{signal:t}=e;if(G.useSyncExternalStore(o=>(t.addEventListener("abort",o),()=>t.removeEventListener("abort",o)),()=>t.aborted))return null;let n=e.items.map(o=>o.id+"."+o.revision).join("/");return G.createElement(Io,{key:n,...e})}function Io({items:e,engine:t,catalog:r,read:n,verifyCopies:o,authorize:i,signal:a}){let[c,s]=G.useState(e),[l,d]=G.useState(16),[p,m]=G.useState(!1),[g,b]=G.useState(!1),[u,f]=G.useState(),[h,x]=G.useState(),[y,k]=G.useState(""),[H,B]=G.useState(0),[te,ee]=G.useState(0),[se,re]=G.useState(""),[M,Q]=G.useState(""),[oe,ge]=G.useState(!1),ne=G.useRef(!1),ae=G.useRef(null),le=G.useRef();G.useLayoutEffect(()=>{let v=new AbortController,W=AbortSignal.any([v.signal,a]);f(void 0),re(""),ee(0);async function j(){try{let J=await We();W.throwIfAborted();let he=await J.posterCards({items:e,engine:t,catalog:r,read:n,signal:W},p,ee);if(W.aborted)return;b([...he.values()].some(me=>me.expandable)),f(he)}catch(J){W.aborted||re(be(J,"未能生成卡片，请重试"))}}return j(),()=>v.abort()},[e,t,r,n,a,p,H]),G.useLayoutEffect(()=>{if(x(void 0),Q(""),!u||a.aborted)return;re("");let v=new AbortController,W=AbortSignal.any([v.signal,a]),j=window.setTimeout(async()=>{try{let he=await(await We()).posterPng(c.map(de=>u.get(de.id)),l,W);if(W.aborted)return;let me=URL.createObjectURL(he.blob);W.addEventListener("abort",()=>URL.revokeObjectURL(me),{once:!0}),x({...he,url:me,signal:W})}catch(J){W.aborted||re(be(J,"未能拼成长图，请重试"))}},110);return()=>{clearTimeout(j),v.abort()}},[c,l,u,a]);function Y(v,W){if(ne.current)return;let j=lt(c,v,W);j!==c&&(le.current={index:v+W,direction:W},s(j))}G.useLayoutEffect(()=>{if(!le.current)return;let{index:v,direction:W}=le.current,j=ae.current?.children[v],J=W>0?"down":"up";(j?.querySelector('[data-move="'+J+'"]:enabled')||j?.querySelector("button:enabled"))?.focus(),le.current=void 0},[c]);let ce=h&&y===h.url&&!se;async function ie(){if(!(!ce||ne.current||h.signal.aborted)){ne.current=!0,ge(!0),Q("");try{if(await i(),await o(e,h.signal),h.signal.aborted)return;Ze(h.blob,"画页长图.png"),Q("已导出长图")}catch(v){h.signal.aborted||Q(be(v,"导出失败，请重试"))}finally{ne.current=!1,a.aborted||ge(!1)}}}let T=u?"正在拼接…":"正在生成 "+te+" / "+c.length,O=h&&(h.scaled?"已缩小 · ":"")+h.width+" × "+h.height+" px";return G.createElement("div",{className:"fl-collage"},G.createElement("style",null,kn),G.createElement("div",{className:"fl-composer"},G.createElement("section",{className:"fl-settings","aria-label":"长图设置"},G.createElement("h3",null,"拼接顺序",G.createElement("small",null,c.length," 张")),G.createElement("ol",{className:"fl-order",ref:ae},c.map((v,W)=>{let j=Ne(v.title,v.issue,v.branch);return G.createElement("li",{key:v.id,"data-work":v.id,onKeyDown:J=>{!J.altKey||!["ArrowUp","ArrowDown"].includes(J.key)||(J.preventDefault(),J.stopPropagation(),Y(W,J.key==="ArrowUp"?-1:1))}},G.createElement("span",{"aria-hidden":"true"},W+1),G.createElement("strong",{title:j},j),[-1,1].map(J=>{let he=J>0?"下移":"上移";return G.createElement("button",{key:J,type:"button","data-move":J>0?"down":"up",title:he+(J>0?" (Alt+↓)":" (Alt+↑)"),"aria-keyshortcuts":J>0?"Alt+ArrowDown":"Alt+ArrowUp","aria-label":he+"第 "+(W+1)+" 张，"+j,disabled:oe||!c[W+J],onClick:()=>Y(W,J)},G.createElement($,{name:"down",size:18}))}))})),G.createElement("label",{className:"fl-gap"},"卡片间距",G.createElement("span",null,l," px"),G.createElement("input",{type:"range","aria-label":"卡片间距","aria-valuetext":l+" 像素",min:0,max:64,value:l,disabled:oe,onChange:v=>d(v.currentTarget.valueAsNumber)})),g&&G.createElement("label",{className:"fl-disclosures"},G.createElement("input",{type:"checkbox","aria-label":"展开折叠内容",checked:p,disabled:oe,onChange:v=>m(v.currentTarget.checked)}),"展开折叠内容"),G.createElement("button",{type:"button","data-export":"poster",disabled:!ce||oe,onClick:ie},G.createElement($,{name:"export"}),oe?"正在导出…":"导出长图 PNG"),G.createElement("p",{role:"status"},M||(h?.skipped?"部分图片未能嵌入，请核对预览。":"仅导出预览中的静态内容。"))),G.createElement("section",{className:"fl-poster","aria-label":"长图预览",tabIndex:0},G.createElement("h3",null,"长图预览",G.createElement("small",{role:"status"},!se&&(ce?O:T))),se&&G.createElement("p",{role:"alert"},se,G.createElement("button",{type:"button",onClick:()=>B(v=>v+1)},"重试")),h&&!se&&G.createElement("img",{alt:c.map(v=>Ne(v.title,v.issue,v.branch)).join("、"),src:h.url,width:h.width,height:h.height,draggable:!1,onLoad:()=>k(h.url),onError:()=>{h.signal.aborted||re("浏览器无法显示长图，请减少卡片后重试")}}))))}var R=Me(require("react"),1);function vr(e,t){let r=e.designFrom?t.find(n=>n.key===e.designFrom):e;if(r)return r;if(e.designOrigin)return{...e,origin:e.designOrigin}}function xr({selection:e,scope:t,work:r,items:n}){let o=vr(r,n);if(o?.origin?.scope!==Re(t))return[];let i=e.library.saved(t),a=e.registry.entries(t).map(p=>p.card),c=Pt(o,t,a,i,n);if(!c)return[];if(!r.designFrom&&!r.designOrigin)return[c];let s=c.edition?.series,l=De(c),d=i.filter(p=>s?p.edition?.series===s:tt(l,p.edition?.origin));return new Set(d.map(p=>p.edition?.series)).size>1?[c]:[c,...d.filter(p=>p.id!==c.id).sort((p,m)=>m.edition.issue-p.edition.issue)]}function Rn(e){let{selection:t,scope:r,close:n,work:o,frame:i,parentId:a}=e;if(t.isBot(r)||!t.navigation.isCurrent(r))return!1;let c=xr(e),s=a?c.find(l=>l.edition?.id===a):c[0];return!s||s.frame.streaming||i.streaming?!1:(n(),t.openReuse({mode:"next",scope:r,card:s,design:{frame:i,title:o.title}}),!0)}function Cn({original:e,selection:t,scope:r,close:n,extra:o,initial:i,latest:a,items:c,viewer:s,current:l,authorize:d,save:p,remove:m,locate:g,visit:b,open:u,trend:f,revise:h,back:x}){let[y,k]=R.useState(i),[H,B]=R.useState(e.title),[te,ee]=R.useState(e.category),[se,re]=R.useState(e.tags.join("，")),[M,Q]=R.useState(e.sourceName),[oe,ge]=R.useState(!1),[ne,ae]=R.useState(!1),[le,Y]=R.useState(""),[ce,ie]=R.useState(""),[T,O]=R.useState(""),[v,W]=R.useState(""),[j,J]=R.useState(0),he=R.useRef(),me=R.useRef(),de=!!i,pe=!de&&xe(a)!==xe(e),ue=e.origin?.scope===l,[we,Ee]=R.useState(""),ke={selection:t,scope:r,work:e,items:c},D=vr(e,c)?.origin,Z=!!(e.designFrom||e.designOrigin),X=!de&&Z?xr(ke):[],K=!!y&&/data-folio-(?:trend|bars)\s*=/i.test(y.source),L=!de&&K&&D?.scope===l,S=Tr(se),I=oe||H!==e.title||te!==e.category||se!==e.tags.join("，")||M!==e.sourceName,U=H.trim()?S.some(V=>V.length>24)?"每个标签最多 24 个字符。":S.length>12?"每张作品最多 12 个标签。":"":"请填写作品名称。",fe=R.useMemo(()=>de&&!oe&&nt(c,e),[de,oe,c,e]),Se=R.useMemo(()=>Array.from(new Set(c.map(V=>V.category).filter(Boolean))).slice(0,100),[c]);R.useLayoutEffect(()=>()=>me.current?.abort(),[pe]),R.useEffect(()=>{if(de||pe)return;let V=!0;return Y(""),s.read(e).then(w=>{V&&k(w)},w=>{V&&Y(be(w,"预览读取失败。"))}),()=>{V=!1}},[s.read,e,de,pe,j]);async function Ce(V){if(me.current||pe)return;let w=me.current=new AbortController;W(V),O(""),ie("");try{if(V==="save"){let q={...e,title:H.trim(),category:te.trim(),tags:S,sourceName:M.trim()};await p(oe?ot(q):q,w.signal,i)}else if(V==="remove")await m(e,w.signal);else{if(await d(),w.signal.aborted)return;if(V==="next"){let Ct=await s.read(e);if(w.signal.aborted)return;Rn({...ke,close:n,frame:Ct,parentId:we})||O("来源未加载、已更改或无法唯一定位。请先在来源会话中加载原卡或期次。");return}if(V==="visit"){!await b?.(w.signal)&&!w.signal.aborted&&O("暂时无法打开来源会话，已保留此副本。");return}if(V==="source"){g(e)||O("来源未加载、已更改或无法唯一定位。作品库中的副本仍可用。");return}let q=await We(),_=he.current;if(!_||w.signal.aborted||(await _.stable,w.signal.aborted))return;let Oe=await q.save(_.host,V,Ne(e.title,e.issue,e.branch),w.signal,()=>s.verifyCopies([e],w.signal));w.signal.aborted||ie(Oe?"已导出，部分资源未能嵌入。":"已导出 "+V.toUpperCase())}}catch(q){w.signal.aborted||O(be(q,"操作失败，已保留当前内容。"))}finally{me.current=void 0,w.signal.aborted||W("")}}return pe?R.createElement("section",{className:"fl-paper fl-empty"},R.createElement($,{name:"refresh",size:30}),R.createElement("p",{role:"status"},a?"作品已在其他窗口或设备修改。":"作品已从作品库删除。"),R.createElement("button",{type:"button",onClick:()=>a?u(a):x()},a?"查看最新版本":"返回作品库")):R.createElement("section",{className:"fl-detail"},R.createElement("div",{className:"fl-paper"},y?R.createElement(Ye,{...s,frame:y,handle:he}):R.createElement("div",{className:"fl-empty",role:"status"},le||"正在读取作品…",le&&R.createElement("button",{type:"button",onClick:()=>J(j+1)},"重试"))),R.createElement("div",{className:"fl-inspector"},R.createElement("form",{onSubmit:V=>{V.preventDefault(),!pe&&!v&&!fe&&!U&&!ne&&Ce("save")}},R.createElement("fieldset",{disabled:!!v||pe||ne},R.createElement("legend",null,de?"保存独立副本":"作品信息"),je(e)&&R.createElement("span",{className:"fl-issue"},je(e)),de&&R.createElement("p",null,"仅存入这张卡片的静态版式、正文和读数。脚本、快捷回复、表单及外部资源不会保留。"),R.createElement("label",null,"作品名称",R.createElement("input",{"data-library":"name",required:!0,maxLength:80,value:H,onChange:V=>B(V.currentTarget.value)})),R.createElement("label",null,"分类",R.createElement("input",{"data-library":"edit-category",list:"fl-categories",maxLength:24,placeholder:"例如，周报",value:te,onChange:V=>ee(V.currentTarget.value)})),R.createElement("datalist",{id:"fl-categories"},Se.map(V=>R.createElement("option",{value:V,key:V}))),R.createElement("label",null,"标签",R.createElement("input",{"data-library":"tags",maxLength:400,placeholder:"用逗号分隔，例如，海岛，投递量",value:se,onChange:V=>re(V.currentTarget.value)})),!!S.length&&R.createElement("div",{className:"fl-tags"},S.map(V=>R.createElement("span",{key:V},V))),e.origin?R.createElement(R.Fragment,null,R.createElement("div",{className:"fl-from"},R.createElement("strong",null,"来源"),R.createElement("span",null,ue?"当前会话":"其他会话"," · ",e.origin.edition?"已存期次":"原卡"),!de&&ue&&!oe&&R.createElement("button",{type:"button",className:"fl-link","data-library":"trace",onClick:()=>{Ce("source")}},R.createElement($,{name:"locate",size:14}),e.origin.edition?"查看来源期次":"回到原文"),!de&&!ue&&!oe&&b&&R.createElement("button",{type:"button",className:"fl-link","data-library":"visit",onClick:()=>{Ce("visit")}},R.createElement($,{name:"locate",size:14}),"打开来源会话")),!oe&&R.createElement("input",{"data-library":"source-name","aria-label":"来源名称",value:M,maxLength:60,placeholder:"来源名称，可填写会话名",onChange:V=>Q(V.currentTarget.value)}),!ue&&!oe&&R.createElement("p",null,"切回来源会话后，可在这里定位原卡或已存期次。"),R.createElement("label",{className:"fl-unlink"},R.createElement("input",{"data-library":"detach",type:"checkbox",checked:oe,onChange:V=>ge(V.currentTarget.checked)}),de?"不保存来源关联":"解除来源关联"),oe&&R.createElement("p",{className:"fl-warning"},"保存后将移除来源名称和系列关系，此副本不再参与多期趋势。")):Z?R.createElement(R.Fragment,null,R.createElement("p",null,D?"已保留设计来源，可沿用此版式。设计版本不计入系列读数。":"这张作品与其他设计版本关联。"),R.createElement("label",{className:"fl-unlink"},R.createElement("input",{type:"checkbox","data-library":"detach",checked:oe,onChange:V=>ge(V.currentTarget.checked)}),"解除设计关联"),oe&&R.createElement("p",{className:"fl-warning"},"保存后将移除这份作品的设计来源和版本关联。")):R.createElement("p",null,"已解除来源关联")),de?R.createElement("p",null,R.createElement($,{name:"shield",size:14})," 保存在当前 DSH 实例中，能使用作品库的人都可以查看、修改或删除作品。切换或退出账户不会移除作品。"):R.createElement("p",null,"存入时间 · ",new Date(e.created).toLocaleString("zh-CN",{hour12:!1})),fe&&R.createElement("p",{className:"fl-warning"},"已在作品库中。",R.createElement("button",{type:"button",className:"fl-link","data-library":"existing",onClick:()=>u(fe)},"打开已有作品")),U&&R.createElement("p",{className:"fl-error"},U),T&&R.createElement("p",{role:"alert",className:"fl-error"},T),ce&&R.createElement("p",{role:"status"},ce),!ne&&R.createElement("button",{className:"fl-main fl-submit",type:"submit","data-library":"save",disabled:!!(fe||pe||U||v)},R.createElement($,{name:"check"}),v==="save"?"正在保存…":de?"存入作品库":"保存修改")),!de&&!ne&&Z&&K&&D&&(D.scope!==l?R.createElement("p",null,"在来源会话打开这张作品，可沿用版式做下一期。"):X.length>1?R.createElement("label",null,"沿用此版式，选择数据来源",R.createElement("select",{style:{width:"100%",marginTop:6},"data-library":"parent",value:we,disabled:!!v||I,onChange:V=>Ee(V.currentTarget.value)},X.map(({edition:V},w)=>R.createElement("option",{key:w,value:w?V.id:""},w?"第 "+V.issue+" 期 · "+(V.branch?"分支 "+V.branch:"主线"):"改版时的原卡"+(e.issue?" · 第 "+e.issue+" 期":""))))):null),!de&&!pe&&(ne?R.createElement("div",{role:"alert",className:"fl-confirm"},R.createElement("strong",null,"从作品库删除《",e.title,"》？"),R.createElement("p",null,"将永久删除此副本。原消息、已存期次、模板和其他作品会保留。"),R.createElement("button",{type:"button",disabled:!!v,"data-library":"cancel-delete",onClick:()=>ae(!1)},"取消"),R.createElement("button",{type:"button",disabled:!!v,className:"fl-danger","data-library":"confirm-delete",onClick:()=>{Ce("remove")}},"确认删除")):R.createElement("div",{className:"fl-tools"},R.createElement("button",{type:"button","data-library":"revise",disabled:!!v||!y||I,title:I?"请先保存作品信息":"修改选中区域并另存新版",onClick:()=>y&&h(y)},R.createElement($,{name:"spark"}),"局部创作"),L&&R.createElement("button",{type:"button","data-library":"next",disabled:!!v||I,title:I?"请先保存作品信息":"使用此版式和所选期次的读数",onClick:()=>{Ce("next")}},R.createElement($,{name:"plus"}),Z?"沿用版式续作":"做下一期"),!!f&&R.createElement("button",{type:"button","data-library":"trend",disabled:!!v,onClick:f},R.createElement($,{name:"trend"}),"多期趋势"),["html","png"].map(V=>R.createElement("button",{type:"button",key:V,"data-library":V,disabled:!y||!!v,onClick:()=>{Ce(V)}},R.createElement($,{name:V}),V.toUpperCase())),R.createElement("button",{type:"button","data-library":"delete",className:"fl-danger",disabled:!!v,onClick:()=>ae(!0)},R.createElement($,{name:"trash"}),"删除"))),!de&&!pe&&!ne&&!v&&!I&&o&&R.createElement("div",{className:"fl-tools"},o)))}var C=Me(require("react"),1);var wr=36;function Po(e,t){let r=new Map,n=new Map,o=new Map;for(let c of e){let s="c:"+Ae(c.category),l=r.get(s)||{title:c.category||"未分类",count:0};l.count++,r.set(s,l);for(let p of c.tags)n.has(Ae(p))||n.set(Ae(p),p);let d=c.origin?.scope||"detached";o.has(d)||o.set(d,c.origin?(d===t?"当前会话 · ":"")+(c.sourceName||"会话 "+d.slice(0,6)):"已解除关联")}let i=new Set,a=new Set;for(let c of o.values())i.has(c)&&a.add(c),i.add(c);for(let[c,s]of o)a.has(s)&&c!=="detached"&&o.set(c,s+" · "+c.slice(0,5));return{categories:[...r],tags:[...n],sessions:o}}function En(e,t,r,n){if(n||e.length<=r)return e;let o=e.slice(0,r);if(t&&!o.some(([i])=>i===t)){let i=e.find(([a])=>a===t);i&&o.push(i)}return o}var Mn="(max-width:860px)",zo=()=>matchMedia(Mn).matches;function Lo(e){let t=matchMedia(Mn);return t.addEventListener("change",e),()=>t.removeEventListener("change",e)}function An({items:e,viewer:t,current:r,filter:n,search:o,page:i,turn:a,selected:c,choose:s,open:l,compare:d,compose:p,refresh:m,offset:g}){let{categories:b,tags:u,sessions:f}=C.useMemo(()=>Po(e,r),[e,r]),h=C.useMemo(()=>Nr(e,n.order),[e,n.order]),x=C.useMemo(()=>h(n),[h,n]),y=Math.max(1,Math.ceil(x.length/wr)),k=Math.min(i,y-1),H=C.useRef(null),[B,te]=C.useState(!1),[ee,se]=C.useState(!1),[re,M]=C.useState(!1),Q=C.useSyncExternalStore(Lo,zo),oe=C.useRef(null),ge=C.useRef(null);C.useLayoutEffect(()=>{if(!B)return;if(!Q){te(!1);return}let T=oe.current,O=T?.closest("section");O&&(O.inert=!0),ge.current?.querySelector("button")?.focus();let v=W=>{W.key!=="Escape"||W.isComposing||(W.preventDefault(),W.stopPropagation(),te(!1))};return window.addEventListener("keydown",v,!0),()=>{window.removeEventListener("keydown",v,!0),O&&(O.inert=!1),T?.isConnected&&T.focus({preventScroll:!0})}},[B,Q]);let ne=!!(n.category||n.source||n.tag),ae=c.length,le=k*wr;C.useLayoutEffect(()=>{H.current&&(H.current.scrollTop=g.current)},[k,n,g]);function Y(T){g.current=0,o({...n,...T}),a(0),H.current&&(H.current.scrollTop=0)}C.useLayoutEffect(()=>{let T=b.some(([W])=>W===n.category)?n.category:"",O=u.some(([W])=>W===n.tag)?n.tag:"",v=f.has(n.source)?n.source:"";(T!==n.category||O!==n.tag||v!==n.source)&&Y({category:T,tag:O,source:v})},[b,u,f,n]);function ce(T){g.current=0,a(T),H.current?.focus()}let ie=(T,O,v)=>C.createElement("button",{type:"button",key:T,"data-library":"category","aria-pressed":n.category===T,onClick:()=>Y({category:n.category===T?"":T})},C.createElement($,{name:T?"folder":"stack"}),C.createElement("span",null,O),C.createElement("small",null,v));return e.length?C.createElement("div",{className:"fl-gallery"},B&&Q&&C.createElement("div",{"aria-hidden":"true",className:"fl-curtain",onClick:()=>te(!1)}),C.createElement("div",{className:"fl-filters",ref:ge,"data-open":B||void 0},(!Q||B)&&C.createElement(C.Fragment,null,C.createElement("div",{className:"fl-facet"},C.createElement("strong",null,"分类"),ie("","全部作品",e.length),En(b,n.category,18,re).map(([T,{title:O,count:v}])=>ie(T,O,v)),b.length>18&&C.createElement("button",{type:"button",className:"fl-link","data-library":"more-categories","aria-expanded":re,onClick:()=>M(!re)},re?"收起分类":"全部 "+b.length+" 个分类")),C.createElement("label",{className:"fl-facet"},"来源",C.createElement("select",{"aria-label":"筛选来源","data-library":"source",value:n.source,onChange:T=>Y({source:T.currentTarget.value})},C.createElement("option",{value:""},"所有会话"),[...f].map(([T,O])=>C.createElement("option",{key:T,value:T},O)))),!!u.length&&C.createElement("div",{className:"fl-facet"},C.createElement("strong",null,"标签"),C.createElement("div",{className:"fl-tags"},En(u,n.tag,36,ee).map(([T,O])=>C.createElement("button",{type:"button",key:T,"data-library":"tag","aria-pressed":n.tag===T,onClick:()=>Y({tag:n.tag===T?"":T})},O))),u.length>36&&C.createElement("button",{type:"button",className:"fl-link","data-library":"more-tags","aria-expanded":ee,onClick:()=>se(!ee)},ee?"收起标签":"全部 "+u.length+" 个标签")),ne&&C.createElement("button",{type:"button",className:"fl-link",onClick:()=>Y({source:"",category:"",tag:""})},"清除筛选"),C.createElement("button",{type:"button",className:"fl-filter-done fl-main",onClick:()=>te(!1)},"查看 ",x.length," 张作品"))),C.createElement("section",{className:"fl-list"},C.createElement("div",{className:"fl-bar"},C.createElement("label",{className:"fl-search"},C.createElement($,{name:"search",size:17}),C.createElement("input",{type:"search","aria-label":"搜索作品库","data-library":"search",value:n.text,placeholder:"搜索标题、指标、标签或来源",onChange:T=>Y({text:T.currentTarget.value})})),C.createElement("button",{type:"button","data-library":"filters",ref:oe,"aria-expanded":B,"data-active":ne||void 0,onClick:()=>te(!B)},C.createElement($,{name:"sliders"}),"筛选",ne?" ·":""),C.createElement("select",{"aria-label":"排列方式","data-library":"sort",value:n.order,onChange:T=>Y({order:T.currentTarget.value})},C.createElement("option",{value:"newest"},"最新存入"),C.createElement("option",{value:"oldest"},"最早存入"),C.createElement("option",{value:"updated"},"最近修改"),C.createElement("option",{value:"title"},"按标题")),C.createElement("button",{type:"button","data-library":"refresh",title:"重新读取","aria-label":"重新读取",onClick:m},C.createElement($,{name:"refresh"}))),C.createElement("div",{className:"fl-results",tabIndex:-1,ref:H,onScroll:T=>{g.current=T.currentTarget.scrollTop}},(n.text||ne)&&!!x.length&&C.createElement("div",{className:"fl-count"},C.createElement("span",null,"找到 ",x.length," 张作品"),C.createElement("button",{type:"button",className:"fl-link",onClick:()=>Y(rt)},"清除筛选")),x.length?C.createElement("div",{className:"fl-grid"},x.slice(le,le+wr).map(T=>{let O=c.indexOf(T.id),v=je(T);return C.createElement("article",{className:"fl-tile","data-work":T.id,"data-issue":T.issue,"data-selected":O>=0||void 0,key:T.id,"aria-label":T.title},C.createElement("button",{type:"button","data-library":"view",className:"fl-card",onClick:()=>l(T)},C.createElement(_r,{work:T,viewer:t}),C.createElement("span",{className:"fl-card-text"},C.createElement("strong",{title:T.title},Be(T)),C.createElement("small",null,[v,T.summary||T.metrics[0]||T.sourceName||"静态卡片"].filter(Boolean).join(" · ")))),C.createElement("button",{type:"button","data-library":"pick",className:"fl-pick","aria-pressed":O>=0,"aria-label":(O>=0?"取消选择 ":"选择 ")+T.title,disabled:O<0&&ae>=12,onClick:()=>s(O<0?[...c,T.id]:c.filter(W=>W!==T.id))},O<0?C.createElement($,{name:"plus",size:15}):O+1),C.createElement("div",{className:"fl-caption"},C.createElement("span",{title:[T.category,...T.tags].filter(Boolean).join(" · ")},T.category||"未分类",T.tags.length?" · #"+T.tags.join(" #"):""),T.series&&C.createElement("button",{type:"button",className:"fl-link","data-library":"trend",onClick:()=>d(T)},C.createElement($,{name:"trend",size:14}),"趋势")))})):C.createElement("div",{className:"fl-empty","data-library":"no-match"},C.createElement($,{name:"search",size:26}),C.createElement("h2",null,"没找到相符的作品"),C.createElement("button",{type:"button",onClick:()=>Y(rt)},"清除搜索和筛选")),y>1&&C.createElement("nav",{className:"fl-pages","aria-label":"作品库分页"},C.createElement("button",{type:"button","data-library":"prev-page",disabled:!k,onClick:()=>ce(k-1)},"上一页"),C.createElement("span",null,"第 ",k+1," / ",y," 页"),C.createElement("button",{type:"button","data-library":"next-page",disabled:k===y-1,onClick:()=>ce(k+1)},"下一页"))),C.createElement("footer",{className:"fl-batch"},C.createElement("span",{"aria-live":"polite"},ae?"已选 "+ae+" / "+12+" 张":"点右上角的 + 选择作品"),!!ae&&C.createElement("button",{type:"button",className:"fl-link","aria-label":"清空选择",onClick:()=>s([])},"清空选择"),C.createElement("button",{type:"button","data-library":"presentation",disabled:ae<2,onClick:()=>p("presentation")},C.createElement($,{name:"play",size:16}),"多卡演示"),C.createElement("button",{type:"button","data-library":"album",disabled:ae<2,onClick:()=>p("album")},C.createElement($,{name:"stack",size:16}),"作品集"),C.createElement("button",{type:"button",className:"fl-main","data-library":"collage",disabled:ae<2,onClick:()=>p("collage")},C.createElement($,{name:"poster",size:17}),"拼成长图")))):C.createElement("section",{className:"fl-empty","data-library":"empty"},C.createElement("div",{className:"fl-covers","aria-hidden":"true"},C.createElement("i",null),C.createElement("i",null),C.createElement("i",null,C.createElement($,{name:"folder",size:38}))),C.createElement("h2",null,"把喜欢的卡片放在一起"),C.createElement("p",null,"打开卡片的「复用」菜单，选择「存入作品库」。也可以在会话目录中点卡片旁的文件夹。"),C.createElement("p",null,"只收录你主动存入的作品。原有星标、期次和模板不会自动加入。"),C.createElement("button",{type:"button","data-library":"refresh",onClick:m},C.createElement($,{name:"refresh"}),"重新读取"))}var N=Me(require("react"),1);function Tn(e,t,r,n=!1,o=!1){if(!(!Number.isInteger(t)||!Number.isInteger(r)||t<0||t>=r)){if(e===" "&&!n)return o?Math.max(0,t-1):Math.min(r-1,t+1);if(!o){if(e==="Home")return 0;if(e==="End")return r-1;if(["ArrowLeft","ArrowUp","PageUp"].includes(e))return Math.max(0,t-1);if(["ArrowRight","ArrowDown","PageDown"].includes(e))return Math.min(r-1,t+1)}}}function Nn(e,t,r){return![e,t,r].every(Number.isFinite)||r<=0||Math.abs(e)<Math.max(44,Math.min(r/7,104))||Math.abs(e)<Math.abs(t)*1.6?0:e<0?1:-1}function In(e,t,r,n,o){if(![e,t,r,n].every(a=>Number.isFinite(a)&&a>0))return 1;let i=Math.min(2,e/r);return o?Math.min(i,t/n):i}function Pn(e){let t=e.shadowRoot;if(!t)return;let r=document.createElement("style");r.dataset.folioLayer="backing",r.textContent=":where(#vcp-root){background-color:var(--fl-panel,#fff);color:var(--fl-ink,#17243f)}",t.prepend(r)}function zn(e,t,r){let n=t.parentElement;function o(){let s=e.clientWidth,l=e.clientHeight;if(!s||!l)return;let d=Math.min(760,s);t.style.width=d+"px";let p=t.offsetHeight,m=In(s,l,d,p,r);t.style.transform="scale("+m+")",n.style.width=Math.min(s,Math.ceil(d*m))+"px";let g=Math.ceil(p*m);n.style.height=(r?Math.min(l,g):g)+"px"}function i(){let s=e.clientWidth;o(),s!==e.clientWidth&&o()}i();let a=0,c=new ResizeObserver(()=>{cancelAnimationFrame(a),a=requestAnimationFrame(i)});return c.observe(t),c.observe(e),()=>{c.disconnect(),cancelAnimationFrame(a)}}var Ln=`/* The native dialog remains the focus boundary even if fullscreen is blocked. */
dialog.vcp-collection:has(.fl-stage[data-playing]) {
  width: 100%;
  height: 100dvh;
  padding: 0;
  border: none;
  border-radius: 0;
  background: #0d1427;
  & > .fl-body {
    overflow: hidden;
  }
  & > .fl-head,
  & > .fl-toast {
    display: none;
  }
}
.vcp-collection .fl-stage {
  display: grid;
  grid-template-columns: clamp(270px, 31vw, 350px) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr);
  height: 100%;
  min-width: 0;
  & .fls-plan {
    display: flex;
    flex-direction: column;
    background: var(--fl-panel);
    border-right: 1px solid var(--fl-line);
    min-height: 0;
    min-width: 0;
    & h3 {
      margin: 0;
      padding: 21px 21px 13px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font: inherit;
      font-size: 16px;
      font-weight: 650;
    }
    & small {
      font-weight: 450;
      font-size: 12px;
      color: var(--fl-muted);
    }
    & ol {
      flex: 1;
      min-height: 0;
      list-style: none;
      margin: 0;
      padding: 1px 14px 10px;
      overflow: auto;
      overscroll-behavior: contain;
    }
    & li {
      display: flex;
      align-items: center;
      border-radius: 11px;
      border: 1px solid transparent;
      margin: 4px 0;
      padding: 3px 6px 3px 3px;
      &[data-current] {
        background: var(--fl-tint);
        border-color: color-mix(in srgb, var(--fl-accent) 28%, transparent);
        & [data-stage='pick'] > span:first-child {
          color: #fff;
          background: var(--fo-action);
          border-color: transparent;
        }
      }
      & button {
        background: transparent;
        border-color: transparent;
        padding: 0;
        width: 32px;
        min-height: 34px;
        flex: none;
      }
      & button:hover:enabled {
        color: var(--fl-accent);
        background: var(--fl-panel);
      }
      & [data-stage='up'] svg {
        transform: rotate(180deg);
      }
      & [data-stage='pick'] {
        flex: 1;
        width: auto;
        justify-content: flex-start;
        gap: 10px;
        line-height: 1.5;
        padding: 6px;
        text-align: left;
        & > span:first-child {
          width: 31px;
          height: 37px;
          flex: none;
          display: grid;
          place-items: center;
          border: 1px solid var(--fl-line);
          background: var(--fl-soft);
          border-radius: 5px;
          box-shadow: 0 2px 3px #10183409;
          font-size: 13px;
        }
        & > span:last-child {
          display: grid;
          grid-template-columns: minmax(0, 1fr);
          gap: 2px;
          min-width: 0;
        }
        & strong {
          font-weight: 600;
        }
        & strong,
        & small {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }
    }
  }
  & .fls-launch {
    border-top: 1px solid var(--fl-line);
    padding: 16px 20px 20px;
    & p {
      color: var(--fl-muted);
      font-size: 12px;
      line-height: 1.75;
      margin-bottom: 14px;
    }
    & button {
      width: 100%;
      min-height: 42px;
    }
  }
  & .fls-screen {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr) auto;
    min-width: 0;
    min-height: 0;
    padding: 8px clamp(14px, 2vw, 28px);
    background: radial-gradient(var(--fl-line) 0.75px, transparent 1px) center / 15px 15px;
    position: relative;
    & button {
      font-size: 13px;
      padding-inline: 10px;
    }
  }
  & .fls-title,
  & .fls-controls {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-block: 9px;
    min-height: 56px;
  }
  & .fls-title {
    & strong {
      font-weight: 600;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    & span {
      font-size: 12px;
      color: #b7c4e5;
    }
    & button[aria-pressed='true'] {
      color: var(--fl-accent);
      background: var(--fl-tint);
    }
  }
  & .fls-view {
    display: flex;
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
    outline: none;
    & > p,
    & > .fl-empty {
      margin: auto;
      position: relative;
    }
    &:focus-visible {
      outline: 2px solid var(--fl-accent);
      outline-offset: 2px;
      border-radius: 5px;
    }
  }
  & .fls-paper {
    overflow: clip;
    position: relative;
    flex: none;
    margin: auto;
    &:not([data-ready]) {
      visibility: hidden;
      position: absolute;
      pointer-events: none;
    }
    & .fl-preview {
      position: absolute;
      top: 0;
      left: 0;
      max-width: none;
      margin: 0;
      transform-origin: 0 0;
      color: var(--fl-ink);
    }
  }
  & .fls-controls {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    & nav,
    & > div {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    & nav span {
      min-width: 56px;
      text-align: center;
      font-size: 14px;
    }
    & [data-stage='prev'] svg {
      transform: rotate(180deg);
    }
    & [data-stage='fit'] {
      justify-self: start;
    }
    & > div {
      justify-content: flex-end;
    }
  }
  &[data-playing] {
    grid-template-columns: minmax(0, 1fr);
    width: 100%;
    background: #0d1427;
    color: #f0f4ff;
    padding: env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom)
      env(safe-area-inset-left);
    & .fls-screen {
      background: radial-gradient(ellipse at 50% 48%, #1d2a48, #0c1326 78%);
    }
    & .fls-title strong {
      font-size: 16px;
    }
    & .fls-controls nav span {
      font-size: 16px;
      min-width: 68px;
    }
    & .fls-screen button {
      background: #1a2540;
      border-color: #344466;
      color: #f0f4ff;
      min-height: 39px;
    }
    & .fls-screen button:hover:enabled,
    & .fls-screen [data-stage='motion'][aria-pressed='true'] {
      background: #2a3b64;
      border-color: #5870ac;
      color: #e2eaff;
    }
    & .fls-screen button:focus-visible {
      outline-color: #92afff;
    }
    /* Chrome negotiates gestures up to the first scroll container. The
       shadow host is itself scrollable, so cover both the card and margin. */
    & .fls-view,
    & .fl-preview {
      touch-action: pan-y pinch-zoom;
    }
    & .fls-view {
      &:focus-visible {
        outline: none;
      }
      & .fl-empty {
        color: #d0dcff;
      }
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    &[data-motion] .fls-paper[data-ready] {
      animation: folio-stage-in 0.18s ease-out;
    }
  }
  @media (max-width: 920px) {
    & .fls-controls button span {
      display: none;
    }
  }
  @media (max-width: 720px) {
    &:not([data-playing]) {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(174px, 41%) minmax(260px, 1fr);
      height: 100%;
    }
    & .fls-plan {
      border-right: 0;
      border-bottom: 1px solid var(--fl-line);
      & h3 {
        padding: 10px 15px 6px;
        font-size: 14px;
      }
      & ol {
        padding: 0 9px 6px;
      }
      & li {
        margin-block: 2px;
        padding: 1px 2px;
      }
      & li button {
        width: 40px;
        min-height: 40px;
      }
      & li [data-stage='pick'] {
        padding: 4px 7px;
      }
      & li [data-stage='pick'] > span:first-child {
        width: 26px;
        height: 34px;
      }
    }
    & .fls-launch {
      padding: 9px 12px;
      & p {
        display: none;
      }
      & button {
        min-height: 40px;
      }
    }
    & .fls-screen {
      padding: 3px 10px;
    }
    & .fls-title,
    & .fls-controls {
      min-height: 46px;
      padding: 6px 0;
      gap: 6px;
    }
    & .fls-title span {
      display: none;
    }
    & .fls-screen button {
      padding-inline: 7px;
      min-height: 36px;
      font-size: 12px;
      gap: 4px;
    }
    & .fls-controls > div,
    & .fls-controls nav {
      gap: 2px;
    }
    & .fls-controls nav span {
      min-width: 48px;
    }
    &[data-playing] .fls-controls nav span {
      min-width: 56px;
    }
    &[data-playing] .fls-controls button {
      min-width: 42px;
      min-height: 42px;
    }
    &[data-playing] .fls-title strong {
      font-size: 14px;
    }
  }
  @media (max-height: 460px) and (min-width: 540px) and (max-width: 720px) {
    &:not([data-playing]) {
      grid-template-columns: 42% minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr);
    }
    & .fls-plan {
      border-bottom: 0;
      border-right: 1px solid var(--fl-line);
    }
  }
  @media (max-height: 460px) {
    & .fls-launch p {
      display: none;
    }
    & .fls-launch {
      padding: 8px;
    }
    & .fls-plan h3 {
      padding: 6px 14px;
    }
    & .fls-screen {
      padding-block: 0;
    }
    & .fls-title,
    & .fls-controls {
      min-height: 36px;
      padding: 3px 0;
    }
  }
}
@keyframes folio-stage-in {
  from {
    opacity: 0.1;
    transform: scale(0.99);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
`;function Wo(){let[e]=N.useState(()=>matchMedia("(prefers-reduced-motion: reduce)"));return N.useSyncExternalStore(t=>(e.addEventListener("change",t),()=>e.removeEventListener("change",t)),()=>e.matches)}function Vt(e){document.fullscreenElement===e&&document.exitFullscreen().catch(()=>{})}function Fn(e){return e instanceof Element&&!!e.closest("button,summary,a[href],select,input,textarea,[contenteditable]")}function Wn({items:e,read:t,verifyCopies:r,engine:n,catalog:o,call:i,signal:a,authorize:c,onOrder:s}){let[l,d]=N.useState(e),[p,m]=N.useState(0),[g,b]=N.useState(!1),[u,f]=N.useState(!1),[h,x]=N.useState(!0),y=Wo(),[k,H]=N.useState(!0),[B,te]=N.useState(0),[ee,se]=N.useState(),[re,M]=N.useState(!1),[Q,oe]=N.useState(""),[ge,ne]=N.useState(""),[ae,le]=N.useState(!1),Y=N.useRef(null),ce=N.useRef(null),ie=N.useRef(null),T=N.useRef(),O=N.useRef(),v=N.useRef(),W=N.useRef(),j=N.useRef(),J=l[p],he=Ne(J.title,J.issue,J.branch),me=l.length;N.useLayoutEffect(()=>{let D=new AbortController,Z=AbortSignal.any([a,D.signal]);return se(void 0),M(!1),oe(""),ne(""),le(!1),W.current=void 0,ce.current&&(ce.current.scrollTop=0),t(J).then(X=>{Z.aborted||se(X)},X=>{Z.aborted||oe(be(X,"暂时无法读取这张作品。"))}),()=>{D.abort(),O.current?.abort(),O.current=void 0}},[J,B,t,a]),N.useLayoutEffect(()=>{let D=T.current;if(!ee||!D)return;let Z=new AbortController,X=AbortSignal.any([a,Z.signal]);return Pn(D.host),D.stable.then(()=>{X.aborted||M(!0)},K=>{X.aborted||oe(be(K,"无法准备静态画面。"))}),()=>Z.abort()},[ee,a]),N.useLayoutEffect(()=>{let D=T.current?.host;if(re&&D&&ce.current)return zn(ce.current,D,k)},[ee,re,k]);function de(D,Z){let X=lt(l,D,Z);X!==l&&(j.current={index:D+Z,direction:Z},d(X),m(D+Z),s(X.map(K=>K.id)))}N.useLayoutEffect(()=>{if(!j.current)return;let{index:D,direction:Z}=j.current,X=ie.current?.children[D],K=Z>0?"down":"up",L=X?.querySelector('[data-stage="'+K+'"]:enabled'),S=X?.querySelector("[data-stage=pick]");(L||S)?.focus(),j.current=void 0},[l]);function pe(){let D=Y.current;if(!(!D||a.aborted||v.current)&&(v.current={native:!1},m(0),b(!0),!(!D.requestFullscreen||!document.fullscreenEnabled||document.fullscreenElement||navigator.userActivation&&!navigator.userActivation.isActive)))try{D.requestFullscreen().then(()=>{v.current||Vt(D)}).catch(()=>{})}catch{}}let ue=N.useCallback(()=>{v.current&&(v.current=void 0,O.current?.abort(),O.current=void 0,le(!1),b(!1),f(!1),ne(""),Y.current&&Vt(Y.current))},[]);N.useLayoutEffect(()=>{let D=Y.current,Z=()=>{let X=v.current;if(document.fullscreenElement===D){if(!X)return Vt(D);X.native=!0,f(!0)}else X?.native&&ue()};return document.addEventListener("fullscreenchange",Z),a.addEventListener("abort",ue),()=>{a.removeEventListener("abort",ue),document.removeEventListener("fullscreenchange",Z),v.current=void 0,Vt(D)}},[a,ue]),N.useLayoutEffect(()=>{let D=Y.current;g?ce.current&&(ce.current.scrollTop=0):D.querySelector("[data-stage=start]")?.focus({preventScroll:!0})},[g]),N.useLayoutEffect(()=>{if(!g)return;let D=Y.current.closest("dialog"),Z=K=>{K.preventDefault(),K.stopImmediatePropagation(),ue()},X=K=>{if(K.isComposing||K.defaultPrevented||K.ctrlKey||K.metaKey||K.altKey)return;if(K.key==="Escape")return Z(K);let L=Tn(K.key,p,me,Fn(K.composedPath()[0]),K.shiftKey);L!==void 0&&(K.preventDefault(),K.stopImmediatePropagation(),m(L))};return window.addEventListener("keydown",X,!0),D?.addEventListener("cancel",Z,!0),ce.current?.focus({preventScroll:!0}),()=>{window.removeEventListener("keydown",X,!0),D?.removeEventListener("cancel",Z,!0)}},[g,p,me,ue]);async function we(D){let Z=T.current;if(!Z||!re||O.current||a.aborted)return;let X=O.current=new AbortController,K=AbortSignal.any([a,X.signal]);le(!0),ne("");try{await c(),K.throwIfAborted();let L=await We();await Z.surface.settle(),K.throwIfAborted();let S=await L.save(Z.host,D,he,K,()=>r([J],K));K.aborted||ne(S?"已导出，部分资源未能嵌入。":"已导出本页 "+D.toUpperCase())}catch(L){K.aborted||ne(be(L,"导出失败，请重试。"))}finally{O.current===X&&(O.current=void 0,le(!1))}}let Ee=h&&!y,ke=y?"已遵循系统减少动态效果设置":Ee?"关闭翻页动效":"开启翻页动效";return N.createElement("section",{className:"fl-stage","data-playing":g||void 0,"data-motion":g&&Ee||void 0,ref:Y,"aria-label":g?"正在演示":"演示准备"},N.createElement("style",null,Ln),!g&&N.createElement("div",{className:"fls-plan"},N.createElement("h3",null,"演示顺序",N.createElement("small",null,me," 张")),N.createElement("ol",{ref:ie,"aria-label":"演示顺序"},l.map((D,Z)=>{let X=Ne(D.title,D.issue,D.branch);return N.createElement("li",{key:D.id,"data-work":D.id,"data-current":Z===p||void 0,onKeyDown:K=>{!K.altKey||!["ArrowUp","ArrowDown"].includes(K.key)||(K.preventDefault(),K.stopPropagation(),de(Z,K.key==="ArrowUp"?-1:1))}},N.createElement("button",{type:"button","data-stage":"pick","aria-current":Z===p?"page":void 0,title:X,onClick:()=>m(Z)},N.createElement("span",null,Z+1),N.createElement("span",null,N.createElement("strong",null,Be(D)),N.createElement("small",null,je(D)||D.category||D.summary||"静态卡片"))),[-1,1].map(K=>N.createElement("button",{key:K,type:"button","data-stage":K<0?"up":"down",title:K<0?"上移 (Alt+↑)":"下移 (Alt+↓)","aria-label":(K<0?"上移":"下移")+"第 "+(Z+1)+" 页，"+X,"aria-keyshortcuts":K<0?"Alt+ArrowUp":"Alt+ArrowDown",disabled:!l[Z+K],onClick:()=>de(Z,K)},N.createElement($,{name:"down",size:17}))))})),N.createElement("div",{className:"fls-launch"},N.createElement("p",null,"方向键或空格翻页，Home 和 End 跳到首尾，Esc 退出。触屏可左右轻扫。"),N.createElement("button",{type:"button","data-stage":"start",className:"fl-main",onClick:pe},N.createElement($,{name:"play",size:17}),"开始演示"))),N.createElement("div",{className:"fls-screen",key:"screen"},N.createElement("div",{className:"fls-title"},N.createElement("strong",{title:he,"aria-live":"polite","aria-atomic":"true"},he),g&&!u&&N.createElement("span",null,"窗口演示"),N.createElement("button",{type:"button","data-stage":"motion","aria-pressed":Ee,disabled:y,title:ke,"aria-label":ke,onClick:()=>x(!h)},N.createElement($,{name:"spark"}),y?"动效已停用":Ee?"动效开":"动效关"),g&&N.createElement("button",{type:"button","data-stage":"end",title:"退出演示 (Esc)","aria-label":"退出演示",onClick:ue},N.createElement($,{name:"close"}),"退出")),N.createElement("div",{className:"fls-view",tabIndex:0,ref:ce,role:"region","aria-label":"第 "+(p+1)+" 页，共 "+me+" 页","aria-busy":!Q&&!re,onPointerDown:D=>{if(!g||D.pointerType!=="touch"||!D.isPrimary||Fn(D.nativeEvent.composedPath()[0])){W.current=void 0;return}W.current={x:D.clientX,y:D.clientY,id:D.pointerId}},onPointerCancel:()=>{W.current=void 0},onPointerUp:D=>{let Z=W.current;if(W.current=void 0,!g||!Z||Z.id!==D.pointerId)return;let X=p+Nn(D.clientX-Z.x,D.clientY-Z.y,D.currentTarget.clientWidth);l[X]&&m(X)}},Q?N.createElement("div",{role:"alert",className:"fl-empty"},N.createElement("p",null,Q),N.createElement("button",{type:"button","data-stage":"retry",onClick:()=>te(D=>D+1)},"重试")):N.createElement(N.Fragment,null,!re&&N.createElement("p",{role:"status"},"正在准备画面…"),ee&&N.createElement("div",{key:J.id,className:"fls-paper","data-ready":re||void 0},N.createElement(Ye,{frame:ee,engine:n,catalog:o,call:i,handle:T})))),N.createElement("footer",{className:"fls-controls"},N.createElement("button",{type:"button","data-stage":"fit","aria-label":k?"适合宽度":"显示整张",title:k?"适合宽度，可上下滚动":"显示整张",onClick:()=>H(!k)},N.createElement($,{name:k?"expand":"collapse"}),N.createElement("span",null,k?"适合宽度":"显示整张")),N.createElement("nav",{"aria-label":"翻页"},N.createElement("button",{type:"button","data-stage":"prev","aria-label":"上一页",title:"上一页 (←)",disabled:!p,onClick:()=>m(p-1)},N.createElement($,{name:"next",size:18})),N.createElement("span",{"aria-live":"polite","aria-atomic":"true"},p+1," / ",me),N.createElement("button",{type:"button","data-stage":"next","aria-label":"下一页",title:"下一页 (→)",disabled:p===me-1,onClick:()=>m(p+1)},N.createElement($,{name:"next",size:18}))),N.createElement("div",null,!g&&N.createElement("button",{type:"button","data-stage":"html",disabled:!re||ae,"aria-label":"导出本页 HTML",title:"导出本页 HTML",onClick:()=>we("html")},N.createElement($,{name:"html"}),N.createElement("span",null,"HTML")),N.createElement("button",{type:"button","data-stage":"png",disabled:!re||ae,"aria-label":"导出本页 PNG",title:"导出本页 PNG",onClick:()=>we("png")},N.createElement($,{name:"export"}),N.createElement("span",null,"PNG")))),(ge||ae)&&N.createElement("div",{role:"status",className:"fl-toast"},ae?"正在导出…":ge)))}var P=Me(require("react"),1);function On(e){let t=new Map;for(let r of e){if(!r.label||t.has(r.label))return;t.set(r.label,r)}return t}function Do(e,t,r){let n=Xe(t.rows),o=Xe(r.rows);if(n.invalid||o.invalid)return"时间坐标需完整且严格递增。";if(n.custom!==o.custom)return"只有一张卡指定了时间坐标，无法对齐时间轴。";if(n.custom){let l=new Set;for(let{a:d,b:p}of e){let m=(d??p).time;if(d&&p&&d.time!==p.time||l.has(m))return"时间坐标与标签不一致，无法对齐时间轴。";l.add(m)}return e.sort((d,p)=>(d.a??d.b).time-(p.a??p.b).time)}let i=new Map(e.map(l=>[l.label,l])),a=[],c=0,s=0;for(;c<t.rows.length||s<r.rows.length;){let l=i.get(t.rows[c]?.label),d=i.get(r.rows[s]?.label);if(l&&l===d)a.push(l),c++,s++;else if(l&&!l.b&&(!d||d.a))a.push(l),c++;else if(d&&!d.a&&(!l||l.b))a.push(d),s++;else return"时间点顺序冲突或不明确，无法对齐时间轴。"}return a}function Dn(e){return e.target!==void 0&&Number.isFinite(e.target)&&e.target>0&&!e.rows.some(t=>t.value!==null&&t.value<0)}function kr(e,t){let r=e.unit.replaceAll("％","%");if(r!==t.unit.replaceAll("％","%"))return{reason:"单位不同，无法直接计算差异。"};if(e.metric&&t.metric&&e.metric!==t.metric)return{reason:"指标不同，不能仅凭单位相同计算差异。"};if(e.kind!==t.kind)return{reason:"图表类型不同，无法对齐分类和时间点。"};let n=e.target!==void 0||t.target!==void 0;if(n&&(!Dn(e)||!Dn(t)))return{reason:"两张卡都需有有效目标和非负数值，才能比较完成率。"};let o=On(e.rows),i=On(t.rows);if(!o||!i)return{reason:"标签为空或重复，无法唯一定位原卡中的数据。"};let a=Array.from(new Set([...o.keys(),...i.keys()]),l=>({label:l,a:o.get(l),b:i.get(l)}));if(!a.some(l=>l.a&&l.b))return{reason:"没有同名标签，无法逐项对齐。"};let c=e.kind==="trend"?Do(a,e,t):a;if(typeof c=="string")return{reason:c};let s=!r||!e.metric||!t.metric;return{ordered:c,unit:r,goal:n,confirm:s}}function Hn(e,t){let r=e.filter(u=>t.series&&u.series===t.series&&Number.isSafeInteger(u.issue)&&u.issue>0).sort((u,f)=>u.issue-f.issue||u.created-f.created||u.id.localeCompare(f.id)),n=new Map(r.map(u=>[u.key,u])),o=r.find(u=>u.origin&&!u.origin.edition&&u.key===u.series),i=new Set,a=new Map;for(let u of r){let f=u.branch??0,h=a.get(f);h&&(h.issue===u.issue||u.parent&&n.has(u.parent)&&u.parent!==h.key)&&i.add(f),a.set(f,u)}a.clear();let c=new Map,s=new Set;for(let u of r){let f=u.branch??0,h=i.has(f)?o:a.get(f)??o,x=u.parent?n.get(u.parent):void 0;!x&&h&&h.issue+1<u.issue&&(x=h),x&&x.issue<u.issue&&(c.set(u,x),(x.branch===u.branch||!c.has(x))&&s.add(x)),a.set(f,u)}let l=r.filter(u=>!s.has(u)).sort((u,f)=>(u.branch??0)-(f.branch??0));function d(u){let f=[];for(let h=u;h;h=c.get(h))f.push(h);return f.reverse()}let p=u=>d(u).some(f=>f.key===t.key),m=l.findIndex(u=>u.branch===t.branch&&p(u));m<0&&(m=l.findIndex(p));let g=0,b=l.map((u,f)=>{g=f&&l[f-1].branch===u.branch?g+1:1;let h=u.branch?"分支 "+u.branch:"主线",x=g>1||l[f+1]&&l[f+1].branch===u.branch;return h+(x?"（"+g+"）":"")+" · 至第 "+u.issue+" 期"});return{tips:l,names:b,path:d,selected:Math.max(0,m),collision:!!i.size}}function Ho(e){return JSON.stringify([e.metric,e.unit,e.kind,e.key,e.target!==void 0])}function jo(e){let t=e.metric.trim(),r=e.key?.trim();return{...e,metric:t,unit:e.unit.trim().replaceAll("％","%"),key:r&&r!==t?r:void 0,rows:e.rows.map(n=>({...n,label:n.label.trim()}))}}function Bo(e,t,r,n){if(t.target!==void 0){let s=kr(t,t);if("reason"in s){n.add("第 "+r+" 期 · "+s.reason);return}}let o="",i=e.find(s=>s.samples.has(r-1)),a=i&&i!==e[0]?[i,...e.filter(s=>s!==i)]:e;for(let s of a){if(s.axis.target!==t.target){o||="同名指标的目标值不同。";continue}if(t.kind==="trend"||t.target!==void 0){let l=kr(s.axis,t);if("reason"in l){o=l.reason;continue}s.axis={...t,rows:l.ordered.map(d=>d.a??d.b)}}return s}o&&n.add(o+"已分开显示。");let c={axis:t,start:r,samples:new Map,counts:new Map,sum:!0};return e.push(c),c}function jn(e){let t=new Set,r=new Map,n=new Map,o=new Map,i=[...e].sort((s,l)=>s.issue-l.issue),a=[];for(let[s,l]of i.entries()){if(a.at(-1)===l.issue)continue;if(a.push(l.issue),i[s+1]?.issue===l.issue){t.add("第 "+l.issue+" 期有多个版本，已略过。请选择对应的分支。");continue}let d=new Map;for(let p of l.charts){let m=jo(p),{metric:g,unit:b,kind:u}=m;if(!g||!b){t.add("已略过未标明指标或单位的图表。");continue}n.has(g)&&n.get(g)!==b&&t.add("同名指标的单位不同，已分开显示。"),o.has(g)&&o.get(g)!==u&&t.add("条形图与趋势图已分开显示。"),n.set(g,b),o.set(g,u);let f=Ho(m);d.has(f)?(t.add("同一期有多张同名图，无法区分。请为各图设置不同且跨期一致的图表键。"),d.set(f,void 0)):d.set(f,m)}for(let[p,m]of d){if(!m)continue;let g=new Set(m.rows.map(f=>f.label));if(!g.size||g.has("")||g.size!==m.rows.length){t.add("已略过项目标签为空或重复的图表。");continue}if(m.kind==="trend"&&(g.size<2||Xe(m.rows).invalid)){t.add("趋势图需至少两个时间点，时间坐标应完整且严格递增。");continue}let b=r.get(p)??[],u=Bo(b,m,l.issue,t);if(u){r.set(p,b),u.samples.set(l.issue,new Map(m.rows.map(f=>[f.label,f])));for(let{label:f,value:h}of m.rows)u.counts.set(f,(u.counts.get(f)??0)+ +(h!==null));u.sum&&=vt(m)}}}let c=[];for(let s of r.values())for(let{axis:l,start:d,samples:p,counts:m,sum:g}of s){let{metric:b,unit:u,kind:f,key:h,target:x}=l,y=[...m.keys()],k=g&&[...p.values()].some(ee=>ee.size!==y.length);k&&t.add(b+"的项目有增减，请逐项查看。");let H=y.reduce((ee,se)=>m.get(se)>m.get(ee)?se:ee),B=m.get(H)>=2,te=[b+"（"+u+"）",f==="bars"?"条形图":"趋势图",h,x===void 0?"":"目标 "+ze(String(x),u),s.length>1?"第 "+d+" 期起":""].filter(Boolean).join(" · ");c.push({name:te,unit:u,issues:a,samples:p,labels:y,initial:H,sum:g&&!k&&B,comparable:B})}return c.sort((s,l)=>Number(l.comparable)-Number(s.comparable)),{metrics:c,notes:[...t]}}function Bn(e,t=""){let{samples:r,issues:n,unit:o}=e,i=t||(e.sum?"":e.initial),a=1/0,c=-1/0,s=0,l=[],d=!1,p=0;for(let m of n){let g=r.get(m),b=r.get(m-1),u=[],f=[],h=i?g?.get(i):void 0;for(let ee of i?h?[h]:[]:g?.values()??[]){if(ee.value===null)continue;u.push([0,ee.value]);let se=b?.get(ee.label)?.value;se!=null&&f.push([se,ee.value])}let x=u.length?h?h.value:$e(u)[1]:null,y=x!==null&&Number.isFinite(x),k=g?i&&!h?"未记录":h?.raw?"读数无效":"缺失":"无匹配图表";x!==null&&!y&&(k="超出计算范围"),y&&(c=Math.max(c,x),a=Math.min(a,x),s++,k=ze(h?h.raw:Ie(x),o),!i&&u.length<e.labels.length&&(k+="（"+u.length+"/"+e.labels.length+" 项）",d=!0));let H="—",B=!1;if(f.length&&y&&l.at(-1)?.value!=null){let ee=$e(f)[2];H=Number.isFinite(ee)?ee?ze(st(ee),o==="%"?"个百分点":o):"持平":"变化超出范围",!i&&f.length<e.labels.length&&(H="可比 "+f.length+" 项 · "+H),B=f.length===u.length&&f.length===p}p=u.length;let te=Ve(m,n[0],n.at(-1));l.push({issue:m,x:te,join:B,reading:k,change:H,value:y?x:null})}for(let m of l)m.value!==null&&(m.y=1-Ve(m.value,a,c));return{points:l,scale:s?{low:a,high:c}:void 0,count:s,partial:d}}var Vn=`.fl-trend {
  container-type: inline-size;
  width: 100%;
  max-width: 1160px;
  margin: auto;
  padding: clamp(14px, 2.5vw, 28px);
  overflow-wrap: anywhere;
  font-variant-numeric: tabular-nums;

  & label,
  & p,
  & small,
  & .flt-dates,
  & .flt-caption,
  & .flt-ticks,
  & .flt-figure header,
  & .flt-ledger thead,
  & .flt-gap td {
    color: var(--fl-muted);
    font-size: 13px;
  }
  & p {
    margin: 14px 0 0;
    line-height: 1.8;
  }
  & [role='alert'] {
    color: var(--fl-danger);
  }
  & [data-trend='retry'] {
    color: var(--fl-accent);
  }
  & .flt-selects {
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
    gap: 14px;
  }
  & label {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    gap: 9px;
  }
  & .flt-context {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 16px;
  }
  & .flt-context h2 {
    margin: 0;
    font-size: 20px;
    font-weight: 650;
    line-height: 1.4;
    color: var(--fl-ink);
  }
  & .flt-branch {
    width: min(100%, 270px);
  }
  & p + .flt-selects {
    padding-block: 8px;
  }
  & select {
    width: 100%;
    min-width: 0;
    min-height: 40px;
    padding: 7px 26px 7px 10px;
    border: 1px solid var(--fl-line);
    border-radius: 9px;
    color: var(--fl-ink);
    background-color: var(--fl-panel);
    font:
      550 14px/1.5 system-ui,
      sans-serif;
    text-overflow: ellipsis;
    cursor: pointer;
  }
  & :is(select, .flt-plot, .flt-ledger):focus-visible {
    outline: 2px solid var(--fl-accent);
    outline-offset: 4px;
  }
  & .flt-results {
    display: grid;
    align-items: start;
    gap: 16px;
    margin-top: 18px;
  }
  & .flt-ledger,
  & .flt-figure {
    border: 1px solid var(--fl-line);
    border-radius: 16px;
    background: var(--fl-panel);
    min-width: 0;
  }
  & .flt-figure {
    padding: clamp(16px, 3cqi, 26px);
  }
  & .flt-figure header {
    display: flex;
    align-items: baseline;
    gap: 4px 12px;
    flex-wrap: wrap;
  }
  & header div {
    width: 100%;
  }
  & header strong {
    color: var(--fl-ink);
    font-size: clamp(24px, 3.4cqi, 34px);
    line-height: 1.35;
    font-weight: 660;
    letter-spacing: -0.02em;
  }
  & header span {
    color: var(--fl-accent);
    font-weight: 550;
  }
  & .flt-axes {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-rows: clamp(155px, 25cqi, 242px) auto;
    gap: 16px;
    margin: 30px 9px 16px 0;
  }
  & .flt-ticks {
    position: relative;
    display: grid;
    font-size: 12px;
    max-width: 10ch;
    text-align: right;
  }
  & .flt-ticks span {
    position: relative;
    grid-area: 1 / 1;
    transform: translateY(-50%);
    align-self: start;
  }
  & .flt-dates {
    grid-column: 2;
    display: flex;
    justify-content: space-between;
    gap: 6px;
    font-size: 12px;
  }
  & .flt-plot {
    position: relative;
    cursor: crosshair;
    touch-action: pan-y;
    user-select: none;
  }
  & .flt-plot :is(i, svg) {
    position: absolute;
    pointer-events: none;
  }
  & .flt-plot svg {
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    fill: none;
    stroke: var(--fl-accent);
    stroke-width: 2.5;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  & .flt-grid {
    width: 100%;
    left: 0;
    border-top: 1px dashed var(--fl-line);
  }
  & .flt-guide {
    inset-block: 0;
    border-left: 1px dashed var(--fl-accent);
    opacity: 0.65;
  }
  & .flt-dot {
    width: 9px;
    height: 9px;
    border: 2px solid var(--fl-accent);
    border-radius: 50%;
    background: var(--fl-panel);
    transform: translate(-50%, -50%);
  }
  & .flt-dot[data-active] {
    width: 12px;
    height: 12px;
    border-color: var(--fl-panel);
    background: var(--fl-accent);
    box-shadow: 0 0 0 4px var(--fl-tint);
  }
  & .flt-ledger {
    overflow: auto;
    max-height: 440px;
  }
  & table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
  }
  & thead {
    position: sticky;
    top: 0;
    background: var(--fl-soft);
  }
  & :is(td, th) {
    text-align: right;
    padding: 12px;
    line-height: 1.5;
  }
  & th {
    font-weight: 540;
    white-space: nowrap;
  }
  & th:first-child {
    text-align: left;
  }
  & td:nth-child(2) {
    font-weight: 600;
  }
  & tbody tr + tr {
    border-top: 1px solid var(--fl-line);
  }
  & .flt-gap td {
    text-align: center;
    background: var(--fl-soft);
  }
  & .flt-notes {
    font-size: 12px;
  }
}
@container (min-width: 840px) {
  .fl-trend .flt-results[data-chart] {
    grid-template-columns: minmax(0, 1.6fr) minmax(315px, 1fr);
  }
}
@container (max-width: 540px) {
  .fl-trend {
    & .flt-selects {
      grid-template-columns: minmax(0, 1fr);
      gap: 10px;
    }
    & .flt-branch {
      width: 100%;
    }
    & select {
      font-size: 16px;
    }
    & .flt-ledger :is(td, th) {
      padding: 10px 7px;
    }
    & .flt-axes {
      gap: 12px;
    }
    & .flt-dates span:nth-child(2):not(:last-child) {
      display: none;
    }
  }
}
`;var Rt=e=>e*100+"%",$n="从原卡「做下一期」，保存后选择「存入作品库」。";function $o({plot:e,item:t,metric:r}){let{points:n,count:o}=e,{high:i,low:a}=e.scale,[c,s]=P.useState(n.length-1),l=n[c],d=a===i?[a]:[i,a],p=Ve(0,a,i);p>.14&&p<.86&&a<0&&i>0&&d.push(0);let m=P.useMemo(()=>n.map(y=>y.y===void 0?"":(y.join?"L":"M")+y.x*1e3+" "+y.y*300).join(" "),[n]);function g(y){if(!y.isPrimary)return;let k=y.currentTarget.getBoundingClientRect();k.width&&s(Yr(n,(y.clientX-k.left)/k.width))}function b(y){if(!(y.altKey||y.ctrlKey||y.metaKey)){switch(y.key){case"ArrowLeft":case"ArrowDown":s(Math.max(0,c-1));break;case"ArrowRight":case"ArrowUp":s(Math.min(n.length-1,c+1));break;case"Home":s(0);break;case"End":s(n.length-1);break;default:return}y.preventDefault(),y.stopPropagation()}}let u="第 "+l.issue+" 期 · "+t,f=l.change==="—"?"":"较上期 "+l.change,h=n[0].issue,x=n.at(-1).issue;return P.createElement("section",{className:"flt-figure"},P.createElement("header",{"data-trend":"reading"},P.createElement("div",null,u),P.createElement("strong",null,l.reading),f&&P.createElement("span",null,f)),P.createElement("div",{className:"flt-axes"},P.createElement("div",{className:"flt-ticks","aria-hidden":"true"},d.map(y=>P.createElement("span",{key:y,style:{top:Rt(1-Ve(y,a,i))}},Ie(y)))),P.createElement("div",{className:"flt-plot","data-trend":"plot",tabIndex:0,role:"slider","aria-label":r+"，"+t+"，按方向键逐期查看","aria-valuemin":1,"aria-valuemax":n.length,"aria-valuenow":c+1,"aria-valuetext":[u,l.reading,f].filter(Boolean).join("，"),onPointerDown:g,onPointerMove:g,onKeyDown:b},d.map(y=>P.createElement("i",{key:y,className:"flt-grid",style:{top:Rt(1-Ve(y,a,i))}})),P.createElement("svg",{viewBox:"0 0 1000 300",preserveAspectRatio:"none","aria-hidden":"true"},P.createElement("path",{d:m,vectorEffect:"non-scaling-stroke"})),P.createElement("i",{className:"flt-guide",style:{left:Rt(l.x)}}),n.map((y,k)=>y.y!==void 0&&(n.length<50||k===c||!y.join||!n[k+1]?.join)&&P.createElement("i",{key:y.issue,className:"flt-dot","data-active":k===c||void 0,style:{left:Rt(y.x),top:Rt(y.y)}}))),P.createElement("div",{className:"flt-dates","aria-hidden":"true"},P.createElement("span",null,"第 ",h," 期"),(x-h)%2===0&&P.createElement("span",null,"第 ",h+(x-h)/2," 期"),P.createElement("span",null,"第 ",x," 期"))),P.createElement("small",null,o," 期有读数 · 点按图表或用方向键查看"))}function qo({points:e}){return P.createElement("div",{className:"flt-ledger",tabIndex:e.length>8?0:void 0},P.createElement("table",{"data-trend":"table","aria-label":"各期读数与变化"},P.createElement("thead",null,P.createElement("tr",null,P.createElement("th",{scope:"col"},"期号"),P.createElement("th",{scope:"col"},"读数"),P.createElement("th",{scope:"col"},"较上期"))),P.createElement("tbody",null,e.map((t,r)=>{let n=r?e[r-1].issue+1:t.issue;return P.createElement(P.Fragment,{key:t.issue},n<t.issue&&P.createElement("tr",{className:"flt-gap"},P.createElement("td",{colSpan:3},"第 ",n,n+1<t.issue&&"–"+(t.issue-1)," 期未收录")),P.createElement("tr",{"data-issue":t.issue},P.createElement("th",{scope:"row"},"第 ",t.issue," 期"),P.createElement("td",null,t.reading),P.createElement("td",null,t.change)))}))))}function Ko({result:e}){let{metrics:t,notes:r}=e,[n,o]=P.useState(0),[i,a]=P.useState(),c=t[n],s=i??(c?.sum?"":c?.initial),l=P.useMemo(()=>c&&Bn(c,s),[c,s]),d=l&&l.count>=2&&l.points.some((p,m)=>m>0&&!p.join);return P.createElement(P.Fragment,null,c&&P.createElement("div",{className:"flt-selects"},P.createElement("label",null,"指标",P.createElement("select",{"data-trend":"metric",value:n,onChange:p=>{o(Number(p.currentTarget.value)),a(void 0)}},t.map((p,m)=>P.createElement("option",{key:m,value:m},p.name)))),P.createElement("label",null,c.sum?"查看":"项目",P.createElement("select",{"data-trend":"item",value:s,onChange:p=>a(p.currentTarget.value)},c.sum&&P.createElement("option",{value:""},"合计"),c.labels.map(p=>P.createElement("option",{value:p,key:p},p==="合计"?"项目 · 合计":p))))),(!l||l.count<2)&&P.createElement("p",{role:"status","data-trend":"note"},c?.comparable?"这项读数不足两期，请切换项目。":(c?"没有两期能对齐的读数。":"未找到可用的原生图表。")+"同类图表需标明相同的指标、单位和项目。"+$n),l&&P.createElement("div",{className:"flt-results","data-chart":l.count>=2||void 0},l.count>=2&&P.createElement($o,{key:JSON.stringify([n,s]),plot:l,item:s||"合计",metric:c.name}),P.createElement(qo,{points:l.points})),(r.length>0||d||l?.partial)&&P.createElement("p",{className:"flt-notes","data-trend":"note"},l?.partial&&"合计按各期有效项目计算，增减只算两期都有读数的项目。",d&&"缺期、缺测或合计范围变化处不连线。",r.join("")))}function Uo({path:e,signal:t,read:r,engine:n,authorize:o}){let[i,a]=P.useState(),[c,s]=P.useState(""),[l,d]=P.useState(0);return P.useLayoutEffect(()=>{let p=!0,m=()=>!p||t.aborted;async function g(){if(m())return;await o();let b=[];for(let u of e){if(m())return;let f=await r(u);if(m())return;let h=n.staticCard(f.source,!1,!0),x=n.chartSources(h).map(({element:y,series:k})=>({...k,key:y.dataset.folioKey}));b.push({issue:u.issue,charts:x})}m()||(await o(),m()||a(jn(b)))}return g().catch(()=>{m()||s("部分期次无法读取，请重试或返回作品库核对作品。")}),()=>{p=!1}},[e,t,r,n,o,l]),c?P.createElement("p",{role:"alert","data-trend":"note"},c,P.createElement("button",{type:"button","data-trend":"retry",onClick:()=>{s(""),d(l+1)}},"重试")):i?P.createElement(Ko,{result:i}):P.createElement("p",{role:"status"},"正在读取这 ",e.length," 期的图表…")}function qn(e){let{items:t,focus:r}=e,n=P.useMemo(()=>Hn(t,r),[t,r]),[o,i]=P.useState(),a=n.tips.find(s=>s.id===o)??n.tips[n.selected],c=P.useMemo(()=>a?n.path(a):[],[n,a]);return P.createElement("div",{className:"fl-trend"},P.createElement("style",null,Vn),P.createElement("div",{className:"flt-context"},P.createElement("h2",null,Be(r)||r.title),n.tips.length>1&&P.createElement("label",{className:"flt-branch"},"分支",P.createElement("select",{"data-trend":"branch",value:a.id,onChange:s=>i(s.currentTarget.value)},n.names.map((s,l)=>P.createElement("option",{key:n.tips[l].id,value:n.tips[l].id},s)))),n.tips.length===1&&a.branch&&P.createElement("div",{className:"flt-caption"},n.names[0])),n.collision&&P.createElement("p",{"data-trend":"note"},"同一分支有多条路径，已按保存时的上期记录分开显示。"),c.length<2?P.createElement("p",{role:"status","data-trend":"note"},"这条路径还没有两期作品。",$n):P.createElement(Uo,{...e,key:c.map(s=>s.id+"."+s.revision).join("/"),path:c}))}var Kn=`/* The collection is a native modal, with no styles applied to the chat. */
dialog.vcp-collection {
  --fl-bg: light-dark(#f5f7fc, #10182b);
  --fl-panel: var(--fo-paper);
  --fl-soft: var(--fo-soft);
  --fl-line: var(--fo-line);
  --fl-ink: var(--fo-ink);
  --fl-muted: var(--fo-muted);
  --fl-accent: var(--fo-accent);
  --fl-tint: var(--fo-tint);
  --fl-danger: var(--fo-rose);
  margin: auto;
  position: fixed;
  inset: 0;
  padding: 0;
  background: var(--fl-bg);
  color: var(--fl-ink);
  border: 1px solid var(--fl-line);
  border-radius: 20px;
  box-shadow: var(--fo-shadow);
  width: min(1180px, 96vw);
  height: min(860px, 92dvh);
  max-width: 100vw;
  max-height: 100dvh;
  overflow: hidden;
  text-align: start;
  font:
    14px/1.5 system-ui,
    'PingFang SC',
    'Microsoft YaHei',
    sans-serif;
  letter-spacing: normal;
  font-variant-numeric: tabular-nums;
  box-sizing: border-box;
  &[open] {
    display: flex;
    flex-direction: column;
  }
  &::backdrop {
    background: #0a14345e;
  }
}
.vcp-collection {
  & *,
  & *::before,
  & *::after {
    box-sizing: border-box;
  }
  & :where(button, input, select) {
    margin: 0;
    font: inherit;
    color: inherit;
    min-width: 0;
    border: 1px solid var(--fl-line);
    border-radius: 9px;
    padding: 7px 11px;
    background: var(--fl-panel);
    min-height: 35px;
    line-height: 1.45;
    accent-color: var(--fo-action);
  }
  & :where(input[type='checkbox']) {
    min-height: 0;
    width: 16px;
    height: 16px;
    padding: 0;
    flex: none;
  }
  & :where(button, select) {
    cursor: pointer;
  }
  & :where(button) {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    white-space: nowrap;
    font-weight: 520;
  }
  & :where(button:hover:not(:disabled)) {
    color: var(--fl-accent);
    background: var(--fl-tint);
  }
  & :where(button:disabled) {
    cursor: default;
    opacity: 0.48;
  }
  & :where(input:focus-visible, select:focus-visible, button:focus-visible) {
    outline: 2px solid var(--fl-accent);
    outline-offset: 2px;
  }
  & svg {
    flex: none;
  }
  & :where(p, h2) {
    margin: 0;
  }
  & .fl-main {
    background: var(--fo-action);
    border-color: transparent;
    color: #fff;
    font-weight: 600;
    padding-inline: 16px;
  }
  & .fl-main:hover:not(:disabled) {
    background: #344fc1;
    color: #fff;
  }
  & .fl-link {
    color: var(--fl-accent);
    border-color: transparent;
    background: transparent;
    padding: 3px 6px;
    min-height: 28px;
    font-size: 13px;
  }
  & .fl-link:hover:not(:disabled) {
    background: var(--fl-tint);
  }
  & .fl-danger {
    color: var(--fl-danger);
  }
  & .fl-danger:hover:not(:disabled) {
    background: var(--fo-petal);
    color: var(--fl-danger);
  }
  & .fl-head {
    padding: 14px 22px;
    flex: none;
    min-height: 62px;
    display: flex;
    align-items: center;
    gap: 10px;
    background: var(--fl-panel);
    border-bottom: 1px solid var(--fl-line);
    & strong {
      font-size: 17px;
      font-weight: 660;
    }
    & small {
      font-size: 12px;
      color: var(--fl-accent);
      background: var(--fl-tint);
      border-radius: 20px;
      padding: 2px 9px;
    }
    & > span {
      margin-left: auto;
      font-size: 12px;
      color: var(--fl-muted);
      display: flex;
      align-items: center;
      gap: 5px;
    }
    & button {
      border-color: transparent;
      padding: 7px;
    }
    & [data-library='back'] svg {
      transform: rotate(180deg);
    }
  }
  & .fl-body {
    flex: 1;
    min-height: 0;
    overflow: auto;
    overscroll-behavior: contain;
    position: relative;
  }
  & .fl-toast {
    position: absolute;
    bottom: 72px;
    left: 50%;
    transform: translateX(-50%);
    border-radius: 14px;
    box-shadow: var(--fo-shadow);
    padding: 10px 18px;
    pointer-events: none;
    color: var(--fl-panel);
    background: var(--fl-ink);
    text-align: center;
    z-index: 2;
    width: max-content;
    max-width: 90%;
    overflow-wrap: anywhere;
    font-size: 13px;
  }
  & .fl-empty {
    min-height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 28px;
    text-align: center;
    gap: 10px;
    color: var(--fl-muted);
    & h2 {
      font-size: 19px;
      color: var(--fl-ink);
      font-weight: 650;
    }
    & p {
      line-height: 1.8;
      max-width: 420px;
    }
    & button {
      margin-top: 12px;
    }
  }
  & .fl-covers {
    position: relative;
    width: 138px;
    height: 100px;
    margin-bottom: 12px;
    & i {
      position: absolute;
      inset: 10px 34px 0;
      border: 1px solid var(--fl-line);
      border-radius: 12px;
      background: var(--fo-sea);
      transform: rotate(-16deg) translateX(-22px);
      box-shadow: 0 5px 18px #1923500e;
    }
    & i:nth-child(2) {
      transform: rotate(16deg) translateX(22px);
      background: var(--fo-lilac);
    }
    & i:last-child {
      transform: translateY(-6px);
      background: var(--fl-panel);
      color: var(--fl-accent);
      display: grid;
      place-items: center;
    }
  }
  & .fl-detail,
  & .fl-gallery {
    display: grid;
    height: 100%;
    grid-template-rows: minmax(0, 1fr);
  }
  & .fl-detail {
    grid-template-columns: minmax(0, 1fr) clamp(326px, 32vw, 378px);
  }
  & :is(.fl-paper, .fl-inspector, .fl-results, .fl-filters) {
    min-width: 0;
    overflow: auto;
    overscroll-behavior: contain;
  }
  & .fl-paper {
    padding: clamp(16px, 2.5vw, 34px);
    background-image: radial-gradient(var(--fl-line) 0.8px, transparent 1px);
    background-size: 15px 15px;
  }
  & .fl-preview {
    max-width: 760px;
    margin: auto;
    contain: layout paint style;
    overflow: auto;
  }
  & .fl-inspector {
    padding: 22px 24px;
    border-left: 1px solid var(--fl-line);
    background: var(--fl-panel);
    overflow-wrap: anywhere;
    & fieldset {
      padding: 0;
      border: 0;
      margin: 0;
      min-width: 0;
    }
    & legend {
      font-size: 18px;
      padding: 0;
      font-weight: 650;
    }
    & p {
      color: var(--fl-muted);
      font-size: 13px;
      line-height: 1.65;
      margin: 10px 0;
    }
    & p svg {
      vertical-align: -2px;
    }
    & label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      margin-top: 15px;
    }
    & input:not([type='checkbox']) {
      display: block;
      margin-top: 6px;
      font-weight: 400;
      width: 100%;
      font-size: 14px;
      padding: 9px 11px;
    }
    & input::placeholder {
      color: var(--fl-muted);
    }
    & .fl-tags {
      margin-top: 8px;
    }
    & .fl-issue {
      font-size: 12px;
      display: inline-block;
      margin-top: 6px;
      padding: 3px 9px;
      color: var(--fl-accent);
      background: var(--fl-tint);
      border-radius: 6px;
    }
    & .fl-unlink {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;
      font-weight: 450;
      margin-top: 10px;
    }
    & .fl-warning {
      color: var(--fo-warn);
    }
  }
  & .fl-from {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    font-size: 13px;
    margin: 16px 0 6px;
    & strong {
      font-weight: 600;
    }
    & span {
      font-size: 12px;
      color: var(--fl-muted);
    }
    & button {
      margin-left: auto;
    }
  }
  & .fl-submit {
    width: 100%;
    min-height: 40px;
    margin-top: 6px;
  }
  & .fl-tools {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-top: 10px;
    font-size: 13px;
  }
  & .fl-confirm {
    border-radius: 12px;
    background: var(--fo-petal);
    padding: 16px;
    margin-top: 16px;
    & button {
      margin-right: 8px;
    }
    & .fl-danger {
      border-color: var(--fl-danger);
    }
  }
  & p.fl-error {
    color: var(--fl-danger);
  }
  & .fl-gallery {
    grid-template-columns: 212px minmax(0, 1fr);
  }
  & .fl-filters {
    padding: 22px 15px;
    background: var(--fl-panel);
    border-right: 1px solid var(--fl-line);
  }
  & .fl-facet {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 5px;
    font-size: 13px;
    font-weight: 620;
    margin-bottom: 24px;
    & strong {
      font-size: 13px;
      margin: 0 8px 4px;
      font-weight: 620;
    }
    & select {
      width: 100%;
      margin-top: 4px;
      font-weight: 450;
    }
    & > button {
      justify-content: flex-start;
      padding: 8px;
      font-size: 14px;
      font-weight: 450;
      border-color: transparent;
      gap: 8px;
      & span {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      & small {
        margin-left: auto;
        color: var(--fl-muted);
        font-size: 12px;
      }
    }
    & button[aria-pressed='true'] {
      background: var(--fl-tint);
      color: var(--fl-accent);
      font-weight: 600;
    }
  }
  & label.fl-facet {
    padding: 0 6px;
  }
  & .fl-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    & > * {
      background: var(--fl-soft);
      border: 1px solid transparent;
      display: inline-block;
      min-height: 26px;
      font-size: 12px;
      border-radius: 8px;
      padding: 4px 9px;
      color: var(--fl-muted);
      white-space: normal;
      overflow-wrap: anywhere;
      font-weight: 450;
    }
    & button[aria-pressed='true'] {
      border-color: var(--fl-accent);
    }
  }
  & .fl-filter-done,
  & [data-library='filters'] {
    display: none;
  }
  & .fl-list {
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
  }
  & .fl-bar,
  & .fl-batch,
  & .fl-count,
  & .fl-pages {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 13px;
    color: var(--fl-muted);
  }
  & .fl-bar {
    padding: 18px 22px 14px;
    & select {
      padding: 8px 10px;
      color: var(--fl-ink);
    }
    & button {
      padding: 8px 10px;
      min-height: 37px;
    }
  }
  & .fl-search {
    flex: 1;
    min-width: 0;
    background: var(--fl-panel);
    display: flex;
    align-items: center;
    gap: 9px;
    border: 1px solid var(--fl-line);
    border-radius: 10px;
    padding: 0 12px;
    &:focus-within {
      border-color: var(--fl-accent);
      box-shadow: 0 0 0 2px var(--fl-tint);
    }
    & input {
      flex: 1;
      color: var(--fl-ink);
      padding: 8px 0;
      border: none;
      outline: none;
      background: transparent;
      font-size: 14px;
    }
    & input::placeholder {
      color: var(--fl-muted);
    }
  }
  & .fl-count {
    justify-content: space-between;
    margin-bottom: 10px;
  }
  & .fl-results {
    flex: 1;
    min-height: 0;
    outline: none;
    padding: 2px 22px 22px;
    scrollbar-gutter: stable;
  }
  & .fl-grid {
    display: grid;
    gap: 16px;
    grid-template-columns: repeat(auto-fill, minmax(min(234px, 100%), 1fr));
  }
  & .fl-tile {
    min-width: 0;
    position: relative;
    background: var(--fl-panel);
    border-radius: 14px;
    border: 1px solid var(--fl-line);
    box-shadow: 0 3px 7px #101c4307;
    display: flex;
    flex-direction: column;
    &:hover {
      box-shadow: 0 4px 16px #152e6914;
      border-color: color-mix(in srgb, var(--fl-accent) 45%, var(--fl-line));
    }
    &[data-selected] {
      border-color: var(--fl-accent);
      box-shadow: 0 0 0 1px var(--fl-accent);
    }
  }
  & .fl-card {
    width: 100%;
    text-align: left;
    display: block;
    padding: 0;
    border: none;
    background: transparent;
    border-radius: 13px 13px 0 0;
  }
  & .fl-thumb {
    display: block;
    position: relative;
    aspect-ratio: 1.93;
    overflow: hidden;
    background: var(--fl-soft);
    isolation: isolate;
    border-radius: 13px 13px 0 0;
    border-bottom: 1px solid var(--fl-line);
    contain: strict;
    pointer-events: none;
    & .fl-mini {
      position: absolute;
      top: 0;
      left: 0;
      width: 640px;
      max-width: none;
      transform: scale(var(--fl-scale, 0.4));
      transform-origin: 0 0;
      font-size: 14px;
      line-height: 1.5;
      font-weight: 400;
      white-space: normal;
      color: var(--fl-ink);
    }
    & .fl-placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100%;
      color: var(--fl-muted);
      gap: 6px;
    }
  }
  & .fl-card-text {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    padding: 12px 14px 4px;
    gap: 4px;
    & strong,
    & small {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    & strong {
      font-weight: 640;
      font-size: 15px;
    }
    & small {
      color: var(--fl-muted);
      font-size: 12px;
      font-weight: 450;
    }
  }
  & .fl-pick {
    position: absolute;
    top: 9px;
    right: 9px;
    min-height: 30px;
    width: 30px;
    padding: 0;
    border-radius: 50%;
    box-shadow: 0 2px 8px #111c4233;
    color: var(--fl-accent);
    font-weight: 650;
    &[aria-pressed='true'] {
      background: var(--fo-action);
      color: #fff;
      border-color: #fff9;
    }
  }
  & .fl-caption {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10px 8px 14px;
    min-height: 36px;
    gap: 6px;
    font-size: 12px;
    color: var(--fl-muted);
    & span {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    & button {
      flex: none;
    }
  }
  & .fl-batch {
    flex: none;
    flex-wrap: wrap;
    padding: 12px 22px;
    border-top: 1px solid var(--fl-line);
    background: var(--fl-panel);
    min-height: 62px;
    & button {
      flex: none;
    }
    & [data-library='presentation'] {
      margin-left: auto;
      color: var(--fl-accent);
      font-weight: 600;
      background: var(--fl-tint);
      border-color: transparent;
    }
  }
  & .fl-pages {
    justify-content: center;
    padding: 22px 0 2px;
  }
  @media (max-width: 860px) {
    & .fl-curtain {
      position: absolute;
      inset: 0;
      background: #0a143453;
      z-index: 2;
    }
    & .fl-gallery {
      grid-template-columns: minmax(0, 1fr);
    }
    & .fl-filters {
      display: none;
      position: absolute;
      inset: 0 auto 0 0;
      z-index: 3;
      box-shadow: var(--fo-shadow);
      width: min(310px, 90%);
      &[data-open] {
        display: block;
      }
    }
    & .fl-filter-done {
      display: flex;
      width: 100%;
      position: sticky;
      bottom: 0;
      margin-top: 14px;
    }
    & [data-library='filters'] {
      display: inline-flex;
    }
    & [data-library='filters'][data-active] {
      color: var(--fl-accent);
      background: var(--fl-tint);
    }
    & .fl-inspector {
      padding: 18px;
    }
    & .fl-detail {
      grid-template-columns: minmax(0, 1fr) 310px;
    }
  }
  @media (max-width: 680px) {
    & .fl-head {
      gap: 6px;
      min-height: 54px;
      padding: 8px 12px;
    }
    & .fl-head strong {
      font-size: 16px;
    }
    &[data-page='gallery'] .fl-head > span {
      display: none;
    }
    & .fl-head [data-library='workspace'] {
      margin-left: auto;
    }
    & .fl-head > span {
      font-size: 11px;
      gap: 3px;
    }
    & .fl-head small {
      padding: 2px 6px;
    }
    & .fl-head button {
      padding: 6px;
    }
    & .fl-detail {
      display: flex;
      flex-direction: column;
      height: auto;
      min-height: 100%;
    }
    & .fl-paper {
      overflow: visible;
      padding: 12px;
      flex: none;
    }
    & .fl-inspector {
      overflow: visible;
      flex: auto;
      border-left: 0;
      border-top: 1px solid var(--fl-line);
      padding: 18px 18px 32px;
    }
    & .fl-results {
      padding: 2px 12px 14px;
      scrollbar-gutter: auto;
    }
    & .fl-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    & .fl-bar {
      flex-wrap: wrap;
      gap: 6px;
      padding: 12px;
    }
    & .fl-bar select {
      flex: 1;
    }
    & .fl-search {
      flex: 0 0 100%;
    }
    & .fl-pick {
      top: 5px;
      right: 5px;
    }
    & .fl-card-text {
      padding: 8px 9px 4px;
      gap: 2px;
    }
    & .fl-card-text strong {
      font-size: 14px;
    }
    & .fl-card-text small {
      font-size: 11px;
    }
    & .fl-caption {
      padding: 0 5px 6px 9px;
      min-height: 34px;
      gap: 1px;
    }
    & .fl-batch {
      padding: 9px 10px;
      gap: 4px;
      font-size: 12px;
    }
    & .fl-batch button {
      padding-inline: 7px;
    }
    & .fl-batch > span {
      flex: 1;
    }
    & .fl-batch [data-library='presentation'] {
      margin-left: 0;
    }
    & .fl-batch button svg {
      display: none;
    }
    & .fl-toast {
      bottom: 66px;
    }
  }
  @media (max-width: 390px) {
    & .fl-batch {
      padding-inline: 7px;
      gap: 2px;
    }
    & .fl-batch button {
      padding-inline: 5px;
    }
    & .fl-head > span {
      font-size: 0;
    }
    & .fl-head > span svg {
      width: 17px;
      height: 17px;
    }
  }
}
@media (max-width: 680px) {
  dialog.vcp-collection {
    width: 100%;
    max-width: 100%;
    height: 100dvh;
    border: 0;
    border-radius: 0;
    padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom);
  }
}
.vcp-collection[data-page='gallery'] .fl-head {
  & [data-library='workspace'],
  & [data-library='backup'] {
    color: var(--fl-accent);
    font-size: 13px;
    gap: 5px;
  }
  & [data-library='workspace'] {
    background: var(--fl-tint);
  }
}
@media (max-width: 480px) {
  .vcp-collection[data-page='gallery'] .fl-head {
    gap: 4px;
    padding-inline: 8px;
    & [data-library='workspace'] svg,
    & [data-library='backup'] svg {
      display: none;
    }
    & [data-library='workspace'],
    & [data-library='backup'] {
      padding-inline: 5px;
    }
    & strong {
      white-space: nowrap;
    }
  }
}
@media (max-width: 359px) {
  .vcp-collection[data-page='gallery'] .fl-head img {
    display: none;
  }
}
`;var Go={gallery:"作品库",workspace:"画页工作室",history:"设计历史",backup:"备份与恢复",album:"作品集",collect:"存入作品库",view:"查看作品",revise:"局部创作",trend:"多期趋势",collage:"拼成长图",presentation:"多卡演示"};function Jo(e){let{request:t,access:r,engine:n,catalog:o,call:i,selection:a,close:c,signal:s}=e,l=String(t.scope),d=Re(l),[p]=z.useState(a.library.version),[m,g]=z.useState(""),[b,u]=z.useState(),[f,h]=z.useState(0),[x,y]=z.useState(""),[k,H]=z.useState(rt),[B,te]=z.useState(0),[ee,se]=z.useState([]),[re]=z.useState(()=>{if(!(t.mode!=="collect"&&t.mode!=="revise"))try{return tn(e)}catch(S){return{error:be(S,"无法保留这张卡片的静态版式。")}}}),[M,Q]=z.useState(()=>re&&"work"in re&&re.work?t.mode==="revise"?{type:"revise",work:re.work,frame:re.frame,stored:!1}:{type:"collect",work:re.work,frame:re.frame}:t.mode==="workspace"?{type:"workspace"}:{type:"gallery"}),oe=z.useRef(null),ge=z.useRef(0),ne=z.useRef(0),ae=z.useRef(!1),le=z.useRef(M);le.current=M;let Y=()=>{M.type==="gallery"||M.type==="collect"?c():M.type==="history"?Q({type:"view",work:M.work}):M.type==="workspace"&&M.initial?Q({type:"view",work:M.initial}):M.type==="revise"?M.stored?Q({type:"view",work:M.work}):c():M.type==="trend"&&M.returnTo?Q({type:"view",work:M.returnTo}):(ae.current=M.type==="presentation",Q({type:"gallery"}))},ce=z.useRef(Y);ce.current=Y;let ie=z.useCallback(()=>!s.aborted&&a.library.version===p&&!a.isBot(l)&&a.navigation.isCurrent(l),[s,p,a,l]),T=z.useCallback(async()=>{if(!ie()||!r.libraryId)throw Error("实例或会话已切换。");let S=await a.library.access(l);if(!ie()||S.blocked||S.problem||S.libraryId!==r.libraryId||S.scope!==l){let I=a.library.status(l);throw!s.aborted&&(I?.blocked||I?.libraryId&&I.libraryId!==r.libraryId)&&c(),Error("无法确认当前实例，请检查连接后重试。")}},[l,ie,r.libraryId,a,s,c]),O=z.useRef(),v=z.useRef(new Map);z.useLayoutEffect(()=>{let S=O.current=new Lt(i,r,T,s);return()=>{S.close(),O.current=void 0}},[i,r,T,s]);let W=z.useCallback(async S=>{if(!ie())throw Error("会话已切换。");let I=v.current.get(S.id);if(!I||xe(I)!==xe(S))throw Error("作品已更改，请刷新后重试。");let U=await O.current.read(I);if(!ie())throw Error("会话已切换。");return Qe(n,U).frame},[n,ie]),j=z.useCallback(async(S=!0,I=!1)=>{let U=++ne.current;try{S&&await T();let fe=le.current;if(fe.type==="revise"&&!fe.stored&&!I){ie()&&ne.current===U&&g("");return}let{works:Se,damaged:Ce}=await O.current.listWithStatus();if(!ie()||ne.current!==U)return;let V=new Map(Se.map(q=>[q.id,q]));u(Se),h(Ce),se(q=>q.filter(_=>V.has(_)));let w=le.current;((w.type==="collage"||w.type==="trend"||w.type==="presentation")&&w.items.some(q=>xe(V.get(q.id))!==xe(q))||w.type==="revise"&&w.stored&&xe(V.get(w.work.id))!==xe(w.work))&&(Q({type:"gallery"}),y("所选作品已更改，请重新打开。")),g("")}catch(fe){ie()&&ne.current===U&&(v.current.clear(),u(void 0),h(0),se([]),g(be(fe,"暂时无法读取作品库。")))}},[T,ie]);z.useLayoutEffect(()=>{let S=oe.current,I=document.activeElement;S.showModal();let U=fe=>{fe.key!=="Escape"||fe.defaultPrevented||fe.isComposing||(fe.preventDefault(),fe.stopImmediatePropagation(),ce.current())};return document.addEventListener("keydown",U,!0),()=>{document.removeEventListener("keydown",U,!0),S.close(),I instanceof HTMLElement&&I.isConnected&&I.focus({preventScroll:!0})}},[]),z.useEffect(()=>{let S=()=>{j()},I=O.current.subscribe(S),U=()=>{document.visibilityState==="visible"&&S()};return document.addEventListener("visibilitychange",U),j(!1),()=>{ne.current++,I(),document.removeEventListener("visibilitychange",U)}},[j,i,r]),z.useLayoutEffect(()=>{let S=oe.current,I=M.type==="gallery"&&ae.current;ae.current=!1,matchMedia("(pointer:coarse)").matches||S.querySelector(M.type==="presentation"?"[data-stage=start]":M.type==="gallery"?I?"[data-library=presentation]:enabled":"[data-library=search]":M.type==="collect"?"[data-library=name]":"[data-library=back]")?.focus({preventScroll:!0})},[M,!!b]),z.useEffect(()=>{if(!x)return;let S=setTimeout(()=>y(""),3600);return()=>clearTimeout(S)},[x]),v.current=z.useMemo(()=>new Map((b||[]).map(S=>[S.id,S])),[b]);let J=z.useMemo(()=>zr(b||[]),[b]),he=z.useCallback(async(S,I)=>{if(I.throwIfAborted(),!ie())throw Error("会话已切换。");try{await O.current.verifyCopies(S,I)}catch(U){throw ie()&&!I.aborted&&le.current.type!=="presentation"&&j(!1),U}if(I.throwIfAborted(),!ie())throw Error("会话已切换。")},[ie,j]),me={engine:n,catalog:o,call:i,read:W,verifyCopies:he};function de(S){let I=b?.find(U=>U.id===S.id);I&&Q({type:"view",work:I})}function pe(S){let I=J.find(U=>U.id===S.id);I?.series&&Q({type:"trend",items:J.filter(U=>U.series===I.series),focus:I,returnTo:M.type==="view"?S:void 0})}function ue(S){let I=ee.map(U=>J.find(fe=>fe.id===U)).filter(U=>!!U);y(""),I.length>1&&Q({type:S,items:I,focus:I[0]})}function we(S){let I=Pt(S,l,a.registry.entries(l).map(U=>U.card),a.library.saved(l),b);if(!I)return!1;if(I.edition)c(),a.openReuse({mode:"view",scope:l,card:I});else{if(!a.trace(I))return!1;c()}return!0}async function Ee(S,I,U){let fe=O.current,Se=M.type==="revise",Ce=Se&&M.stored?M.work:void 0,V=U?await fe.add(S,U,I,Ce):await fe.update(S,I);if(ie()){if(I.aborted)return j(!1);ne.current++,u(w=>[V,...(w||[]).filter(q=>q.id!==V.id)]),U&&(H(rt),te(0),ge.current=0),Q(Se?{type:"view",work:V}:{type:"gallery"}),y(Se?"新版已存入作品库，原卡保持不变。":U?"已存入作品库":"作品信息已更新"),j(!1,Se)}}async function ke(S,I,U,fe){let Se=await O.current.add(S,U,I,fe);return!ie()||I.aborted||(ne.current++,u(Ce=>[Se,...(Ce||[]).filter(V=>V.id!==Se.id)]),y("已保存到作品库"),j(!1)),Se}async function D(S,I){if(await O.current.remove(S,I),!!ie()){if(I.aborted)return j(!1);ne.current++,u(U=>U?.filter(fe=>fe.id!==S.id)),se(U=>U.filter(fe=>fe!==S.id)),Q({type:"gallery"}),y("已删除库内副本，原卡保持不变。"),j(!1)}}let Z=M.type==="trend"?qn:Sn,X=Go[M.type],K=M.type==="gallery",L=re&&"error"in re&&re.error;return z.createElement("dialog",{className:"vcp-collection",ref:oe,"aria-label":X,"data-page":M.type,onClick:S=>S.stopPropagation(),onKeyDown:S=>S.stopPropagation(),onCancel:S=>{S.preventDefault(),Y()}},z.createElement("style",null,Kn),z.createElement("header",{className:"fl-head"},K||M.type==="collect"||M.type==="revise"&&!M.stored?z.createElement(Er,{size:24}):z.createElement("button",{type:"button","data-library":"back","aria-label":"返回",onClick:Y},z.createElement($,{name:"next",size:17})),z.createElement("strong",null,X),K&&b&&z.createElement("small",{"data-library":"count"},b.length),z.createElement("span",{title:"保存在当前 DSH 实例中，能使用作品库的人都可以查看、修改或删除作品。"},z.createElement($,{name:"shield",size:15}),"实例保存 · 共享访问"),K&&b&&z.createElement(z.Fragment,null,z.createElement("button",{type:"button","data-library":"workspace",onClick:()=>Q({type:"workspace"})},z.createElement($,{name:"edit"}),"工作室"),z.createElement("button",{type:"button","data-library":"backup",onClick:()=>Q({type:"backup"})},z.createElement($,{name:"export"}),"备份与恢复")),z.createElement("button",{type:"button","data-library":"close","aria-label":"关闭作品库",onClick:c},z.createElement($,{name:"close",size:18}))),z.createElement("div",{className:"fl-body"},m&&!L&&z.createElement("div",{role:"alert",className:"fl-empty"},z.createElement($,{name:"shield",size:26}),z.createElement("p",null,m),z.createElement("button",{type:"button","data-library":"retry",onClick:()=>{j()}},z.createElement($,{name:"refresh"}),"重新读取")),L?z.createElement("div",{role:"alert",className:"fl-empty"},L):M.type==="revise"?z.createElement(Wt,{key:M.work.id,engine:n,catalog:o,call:i,signal:s,save:Ee,back:Y,stored:M.stored,paused:!!m,libraryId:r.libraryId,sessionId:l,original:M.work,frame:M.frame,authorize:async()=>{await T(),M.stored&&await W(M.work)}}):m?null:b?M.type==="backup"?z.createElement(fn,{engine:n,access:r,signal:s,authorize:T,selected:ee,damaged:f,items:b,store:O.current,refresh:()=>j()}):M.type==="workspace"?z.createElement(Jr,{...me,signal:s,authorize:T,back:Y,list:b,libraryId:r.libraryId,sessionId:l,templates:a.library.templates(r),initial:M.initial,apply:S=>{if(!a.library.templates(r).some(I=>qt(I,S)))throw j(!1),Error("模板已删除或更改，请重新选择。");c(),a.openReuse({mode:"shelf",scope:l,template:S})},save:ke}):M.type==="history"?z.createElement(Zr,{viewer:me,signal:s,authorize:T,original:M.work,items:b,save:ke,open:S=>Q({type:"view",work:S})}):M.type==="album"?z.createElement(wn,{...me,signal:s,authorize:T,back:Y,refresh:j,items:M.items,latest:J,focus:M.focus,onOrder:se}):M.type==="gallery"?z.createElement(An,{viewer:me,current:d,filter:k,search:H,page:B,turn:te,selected:ee,choose:se,open:de,compose:ue,offset:ge,items:J,compare:pe,refresh:()=>{j()}}):M.type==="collect"||M.type==="view"?z.createElement(Cn,{key:M.type+M.work.id+xe(M.work),original:M.work,selection:a,scope:l,close:c,extra:z.createElement("div",{className:"fl-tools"},z.createElement("button",{type:"button","data-library":"edit-work",onClick:()=>Q({type:"workspace",initial:M.work})},z.createElement($,{name:"edit"}),"工作室"),Dt(M.work,b).length>1&&z.createElement("button",{type:"button","data-library":"history",onClick:()=>Q({type:"history",work:M.work})},z.createElement($,{name:"compare"}),"设计历史")),revise:S=>Q({type:"revise",work:M.work,frame:S,stored:!0}),initial:M.type==="collect"?M.frame:void 0,latest:b.find(S=>S.id===M.work.id),viewer:me,authorize:T,save:Ee,remove:D,locate:we,open:de,back:Y,current:d,visit:M.work.origin&&M.work.origin.scope!==d?e.sourceSession?.(M.work.origin.scope):void 0,items:b,trend:J.find(S=>S.id===M.work.id)?.series?()=>pe(M.work):void 0}):M.type==="presentation"?z.createElement(Wn,{...me,signal:s,authorize:T,back:Y,items:M.items,focus:M.focus,onOrder:se}):z.createElement(Z,{...me,signal:s,authorize:T,back:Y,items:M.items,focus:M.focus}):z.createElement("div",{className:"fl-empty",role:"status"},"正在读取作品库…")),x&&z.createElement("div",{className:"fl-toast",role:"status"},x))}

return module.exports;
}
