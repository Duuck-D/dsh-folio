// Folio 1.1.0 | generated from src/collection/index.tsx | npm run build
export default function loadView(require) {
"use strict"; const module={exports:{}};
"use strict";var _n=Object.create;var Ct=Object.defineProperty;var Jn=Object.getOwnPropertyDescriptor;var Yn=Object.getOwnPropertyNames;var Zn=Object.getPrototypeOf,Qn=Object.prototype.hasOwnProperty;var eo=(e,t)=>{for(var n in t)Ct(e,n,{get:t[n],enumerable:!0})},vr=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of Yn(t))!Qn.call(e,o)&&o!==n&&Ct(e,o,{get:()=>t[o],enumerable:!(r=Jn(t,o))||r.enumerable});return e};var Ie=(e,t,n)=>(n=e!=null?_n(Zn(e)):{},vr(t||!e||!e.__esModule?Ct(n,"default",{value:e,enumerable:!0}):n,e)),to=e=>vr(Ct({},"__esModule",{value:!0}),e);var Uo={};eo(Uo,{Workbench:()=>Go});module.exports=to(Uo);var F=Ie(require("react"),1);var mt=Ie(require("react"),1);function kr(e){let t=mt.useRef(null),n=mt.useRef(e);return n.current=e,mt.useLayoutEffect(()=>{let r=t.current,o=document.activeElement;r.showModal();let a=i=>{if(i.key!=="Escape"||i.isComposing||i.defaultPrevented)return;let c=document.querySelectorAll("dialog[data-folio-dialog][open]");c[c.length-1]===r&&(i.target instanceof Element&&i.target.matches('[role="combobox"][aria-expanded="true"]')||(i.preventDefault(),i.stopImmediatePropagation(),n.current()))};return document.addEventListener("keydown",a,!0),()=>{document.removeEventListener("keydown",a,!0),r.close(),o instanceof HTMLElement&&o.isConnected&&o.focus({preventScroll:!0})}},[]),t}var Fe=require("folio:icon"),Xn=require("folio:registry");function ge(e,t="操作失败，请重试"){return e instanceof Error?e.message:t}function Me(e,t,n){if(!t)return e;let r="第 "+t+" 期";return[e.includes(r)?"":r,n?"分支 "+n:"",e].filter(Boolean).join(" · ")}function Sr(e,t){return e.id===t.id&&e.created===t.created&&e.name===t.name&&e.category===t.category&&e.source===t.source}var z=Ie(require("react"),1);var Mt=require("folio:registry"),Be=require("folio:vault");var Le=require("folio:registry");function Te(e){return e.normalize("NFKC").trim().toLowerCase()}function Rr(e){let t=new Map;for(let n of e.split(/[,，、;\n；]+/)){let r=n.trim(),o=Te(r);o&&!t.has(o)&&t.set(o,r)}return Array.from(t.values())}function Ve(e){return[e.issue&&"第 "+e.issue+" 期",e.branch&&"分支 "+e.branch].filter(Boolean).join(" · ")}function qe(e){let t="第 "+e.issue+" 期";return e.issue&&e.title.endsWith(t)&&/[\s·]$/.test(e.title.slice(0,-t.length))&&e.title.slice(0,-t.length).replace(/[\s·]+$/,"")||e.title}function ro(e){return Te([e.title,e.category,...e.tags.map(t=>"#"+t),e.summary,...e.metrics,e.sourceName,Ve(e),e.issue&&"第"+e.issue+"期"].join(" "))}var ot={text:"",category:"",source:"",tag:"",order:"newest"},no;function Tr(e,t){let n=new WeakMap,r=[...e].sort((o,a)=>t==="title"?(no??=new Intl.Collator("zh-CN",{numeric:!0})).compare(o.title,a.title)||a.created-o.created:t==="oldest"?o.created-a.created:t==="updated"?a.updated-o.updated:a.created-o.created);return o=>{let a=Te(o.text).split(/\s+/).filter(Boolean);return r.filter(i=>{if(o.category&&o.category!=="c:"+Te(i.category)||o.tag&&!i.tags.some(l=>Te(l)===o.tag)||o.source&&(i.origin?.scope||"detached")!==o.source)return!1;if(!a.length)return!0;let c=n.get(i);return c||(c=ro(i),n.set(i,c)),a.every(l=>c.includes(l))})}}var Ke=(e,t,n)=>(0,Le.fingerprint)(JSON.stringify([e,t,n]));function Cr(e,t,n,r,o,a){let i=(0,Le.fingerprint)(e),c=(g,y)=>Ke(i,g,y),l=t.edition,s=l?l.origin:(0,Le.originOf)(t);!l&&!n&&s?.node&&(s={node:s.node});let d=!l&&(s?.node||n)?r.filter(g=>g.scope===e).map(g=>g.edition).filter(g=>g&&(0,Le.sameOrigin)(g.origin,s)):[],p=new Set(d.map(g=>g.series)).size===1?d[0]:void 0;!l&&!s?.node&&(!n||d.length&&!p?s=void 0:p?.origin?.node&&(s=p.origin));let f=s?.node?c("node",s.node):s?.stamp?c("stamp",s.stamp):void 0,m=l?c("edition",l.id):f||"copy-"+o,w=l?.issue||p?.rootIssue||a,u=w?f||l&&c("series",l.series):void 0,b=l?.parent?c("edition",l.parent):l?.parentIssue?f:void 0;return{key:m,series:u,issue:w,parent:b,branch:l?.branch,origin:{scope:i,node:s?.node,stamp:s?.stamp,edition:l?.id}}}function Er(e,t=!0){let n=new Map;for(let{origin:r}of e)if(r?.stamp&&r.node){let o=Ke(r.scope,"stamp",r.stamp),a=Ke(r.scope,"node",r.node);n.has(o)?n.get(o)!==a&&n.set(o,null):n.set(o,a)}if(!n.size)return e;if(t){let r=new Set(e.map(o=>o.key));for(let[o,a]of n)a&&r.has(o)&&r.has(a)&&n.delete(o)}return e.map(r=>{let o=r.origin;if(!o?.stamp||o.node)return r;let a=Ke(o.scope,"stamp",o.stamp),i=n.get(a);return i?{...r,key:r.key===a?i:r.key,series:r.series===a?i:r.series,parent:r.parent===a?i:r.parent}:r})}function Nr(e,t){let n=e.find(i=>i.key===t.key);if(n||!t.origin?.stamp||t.origin.edition)return n;let r=Er([...e,t],!1),o=r[e.length].key,a=r.findIndex(i=>i.key===o);return e[a]}function Et(e){let t=new Set,n=new Set,r=new Map,o=new Map;function a(l,s){o.set(l,(o.get(l)??0)+s)}function i({key:l,origin:s}){if(t.add(l),!s?.stamp)return;let d=Ke(s.scope,"stamp",s.stamp),p=r.get(d);if(s.node){let f=Ke(s.scope,"node",s.node);p===void 0?(r.set(d,f),n.has(d)&&a(f,1)):p&&p!==f&&(r.set(d,null),n.has(d)&&a(p,-1))}else l===d&&!n.has(d)&&(n.add(d),p&&a(p,1))}function c({key:l,origin:s}){if(t.has(l))return!0;if(!s?.stamp||s.edition)return!1;let d=Ke(s.scope,"stamp",s.stamp),p=r.get(d),f=s.node&&Ke(s.scope,"node",s.node),m=!f&&l===d&&p?p:l;if(t.has(m)&&!(n.has(m)&&r.get(m)))return!0;let w=o.get(m)??0;if(f&&n.has(d)){if(p===void 0&&f===m)return!0;p===m&&f!==p&&w--}return w>0}return e.forEach(i),{add:i,has:c}}function Ar(e){let t=Er(e),n=new Map;for(let r of t)if(r.parent&&r.series&&r.issue){let o=n.get(r.parent)||[];o.push(r),n.set(r.parent,o)}return t.map(r=>{if(r.series||!r.origin||r.origin.edition)return r;let o=n.get(r.key);return!o?.length||o[0].issue<2||!o.every(a=>a.series===r.key&&a.issue===o[0].issue&&a.origin?.scope===r.origin?.scope)?r:{...r,issue:o[0].issue-1,series:r.key}})}function at(e){return{...e,key:"local-"+e.id,...e.designFrom||e.designParent||e.designOrigin?{designFrom:void 0,designParent:void 0,designOrigin:void 0}:{},origin:void 0,parent:void 0,branch:void 0,series:void 0,sourceName:""}}function Nt(e,t,n,r,o=[]){let a=e.origin;if(!a||a.scope!==(0,Le.fingerprint)(t))return;if(a.edition)return r.find(d=>d.scope===t&&d.edition?.id===a.edition);let i=n.filter(d=>d.scope===t&&(0,Le.sameOrigin)(a,(0,Le.originOf)(d))),c=a.node?i.filter(d=>(0,Le.originOf)(d).node===a.node):[];if(c.length===1)return c[0];if(i.length!==1)return;let l=r.filter(d=>d.scope===t&&d.edition?.origin?.stamp&&d.edition.origin.stamp===a.stamp);if(new Set(l.map(d=>d.edition.series)).size>1)return;let s=new Set([a.node,(0,Le.originOf)(i[0]).node]);for(let d of l)s.add(d.edition.origin?.node);for(let d of o)d.origin?.scope===a.scope&&d.origin.stamp===a.stamp&&s.add(d.origin.node);if(s.delete(void 0),!(s.size>1))return i[0]}var je=24,oo="已在作品库中，可直接编辑。",ao="实例或会话已切换，请重新打开作品库。",bt="作品已被修改或删除，请刷新作品库后重试。",Je="作品副本缺失或损坏，可从原卡重新保存。",_e="请核对作品名称、标签和来源。",be=class extends Error{};function Wr(e){return e instanceof be&&e.message===Je}var gt=e=>Number.isSafeInteger(e)&&e>0,st=e=>typeof e=="string"&&/^[a-zA-Z0-9_-]{1,120}$/.test(e),yt=e=>e===void 0||st(e),ht=(e,t,n=!1)=>typeof e=="string"&&e.length<=t&&(!!e.trim()||n&&!e),Ir=(e,t,n)=>Array.isArray(e)&&e.length<=t&&[...e].every(r=>ht(r,n));function Mr(e){if(e===void 0)return;if(!e||!st(e.scope)||!yt(e.node)||!yt(e.stamp)||!yt(e.edition))throw new be(_e);let{scope:t,node:n,stamp:r,edition:o}=e;return{scope:t,node:n,stamp:r,edition:o}}function Ye(e){if(!e)throw new be(_e);let{id:t,key:n,revision:r,created:o,updated:a,title:i,category:c,tags:l,summary:s,metrics:d,sourceName:p,origin:f,series:m,issue:w,branch:u,parent:b,designFrom:g,designParent:y,designOrigin:k}=e;if(typeof t!="string"||!/^[0-9a-f]{32}$/.test(t)||!st(n)||!gt(r)||!gt(o)||!gt(a)||a<o||a>864e13||!ht(i,80)||!ht(c,24,!0)||!Ir(l,12,24)||!ht(s,320,!0)||!Ir(d,32,120)||!ht(p,60,!0)||!yt(g)||!yt(y)||w!==void 0&&!gt(w)||m!==void 0&&(!f||!w||!st(m))||u!==void 0&&(!m||!gt(u))||b!==void 0&&(!m||!st(b)))throw new be(_e);return{id:t,key:n,revision:r,created:o,updated:a,title:i,category:c,tags:[...l],summary:s,metrics:[...d],sourceName:p,origin:Mr(f),series:m,issue:w,branch:u,parent:b,designFrom:g,designParent:y,designOrigin:Mr(k)}}function xt(e){if(!e||e.page!==!1||e.streaming!==!1||typeof e.source!="string"||!e.source.trim()||typeof e.override!="string"||e.override.length>512)throw new be(Je);let{source:t,override:n,personal:r}=e;if(r!==void 0&&(typeof r?.label!="string"||r.label.length>512||typeof r.css!="string"||r.css.length>1024*1024||/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(r.css)))throw new be(Je);return{source:t,override:n,personal:r&&{label:r.label,css:r.css},page:!1,streaming:!1}}function Vt(e,t){return{work:e,digest:t,check:(0,Mt.fingerprint)(JSON.stringify([e,t]))}}var lt=Symbol("work check");function At(e){return{...e.work,[lt]:e.check}}function it(e){return{...Ye(e),[lt]:e[lt]}}function ve(e){return e&&(e[lt]??[e.id,e.created,e.updated,e.revision].join("."))}function qt(e){let t=e.metadata;if(e.scope!==void 0||!st(t?.digest)||t.work?.id!==e.id)throw new be(Je);let n;try{n=Vt(Ye(t.work),t.digest)}catch{throw new be(Je)}if(n.check!==t.check||e.value!==void 0&&e.value!==n.work.key)throw new be(Je);return n}function Bt(e,t){if(!e)throw new be(bt);let n=qt(e);if(n.work.revision!==t.revision||n.work.created!==t.created||n.work.updated!==t.updated||t[lt]!==void 0&&t[lt]!==n.check)throw new be(bt);return n}function io(e,t){let n=xt(e?.value);if((0,Mt.fingerprint)(JSON.stringify(n))!==t.digest)throw new be(Je);return n}function Lr(e){return{op:"put",namespace:"works",id:e.work.id,metadata:e,value:e.work.key}}function Pr(e){let t=[],n=new Map,r=new Map;for(let o of e){n.set(o.id,o);let a=o.metadata?.work?.key;typeof a=="string"&&r.set(a,o);try{t.push(At(qt(o)))}catch{}}return t.sort((o,a)=>a.updated-o.updated||o.id.localeCompare(a.id)),{works:t,damaged:e.length-t.length,byId:n,byKey:r}}function Fr(e,t,{work:n,frame:r}){if(JSON.stringify(e.origin)!==JSON.stringify(n.origin)||e.series!==n.series||e.issue!==n.issue||e.branch!==n.branch||e.parent!==n.parent||e.designFrom||e.designParent||e.designOrigin||JSON.stringify(t)!==JSON.stringify(r))throw new be("第 "+n.issue+" 期与库内副本的来源或内容不一致，请核对后重试。")}function Kt(e,t){if(e!==t)throw new Be.VaultConflict(t)}async function Or(e){for(let t=0;;t++)try{return await e()}catch(n){if(!(n instanceof Be.VaultConflict)||t>=2)throw n}}var It=class{constructor(t,n,r,o,a=!0){this.call=t;this.access=n;this.authorize=r;this.signal=o;this.watchVisibility=a;this.access={...n},o.aborted||!n.libraryId?.trim()?this.close():o.addEventListener("abort",this.close,{once:!0})}call;access;authorize;signal;watchVisibility;life=new AbortController;queue=Promise.resolve();listeners=new Set;unwatch;listed;previews=[];subscribe(t){return this.check(),this.listeners.add(t),this.watch(),()=>{this.listeners.delete(t),this.listeners.size||(this.unwatch?.(),this.unwatch=void 0)}}close=()=>{this.signal.removeEventListener("abort",this.close),this.life.abort(),this.listeners.clear(),this.unwatch=void 0};check(t){if(this.life.signal.aborted)throw new be(ao);if(t?.aborted)throw new be("已取消此次操作。")}lifetime(t){return this.check(t),t?AbortSignal.any([this.life.signal,t]):this.life.signal}async vaultRead(t,n){try{return await(0,Be.vaultRead)(this.call,this.access,t,this.lifetime(n))}finally{this.check(n)}}async commit(t,n,r){if(this.check(r),await this.authorize(),this.check(r),!!n.length)try{let o=await(0,Be.vaultCommit)(this.call,this.access,t,n,this.lifetime(r),this.life.signal);this.listed===t&&(this.listed=o)}finally{this.check(r)}}write(t,n){let r=this.queue.then(()=>n?t():Or(t));return this.queue=r.then(()=>{},()=>{}),r}async list(){return(await this.listWithStatus()).works}watch(){if(this.listed===void 0||!this.listeners.size||this.unwatch)return;let t=()=>{for(let n of this.listeners)n()};this.unwatch=(0,Be.watchVault)(this.call,this.access,this.listed,(n,r)=>{r&&this.listed!==void 0&&r.works<=this.listed&&n>this.listed?this.listed=n:(this.listed!==void 0&&n<this.listed&&(this.listed=void 0),t())},this.life.signal,()=>{this.listed=void 0,t()},()=>this.listed,this.watchVisibility)}async listWithStatus(t=!0){let n=this.listed,{revision:r,entries:o}=await this.vaultRead({op:"list",namespace:"works"});t&&(n===this.listed||this.listed===void 0||r>=this.listed)&&(this.listed=r,this.watch());let{works:a,damaged:i}=Pr(o);return{works:a,damaged:i,revision:r}}async index(t){let[n,r]=await Promise.all([this.vaultRead({op:"list",namespace:"works"},t),this.vaultRead({op:"list",namespace:"frames"},t)]);Kt(n.revision,r.revision);let o=new Set(r.entries.map(d=>d.id)),{byKey:a,byId:i,works:c,damaged:l}=Pr(n.entries),s=d=>o.has(d.id)||i.has(d.id)||a.has(d.key);return{revision:n.revision,byId:i,byKey:a,works:c,damaged:l,occupied:s}}async restoreIndex(t){let{revision:n,works:r,damaged:o,occupied:a}=await Or(()=>this.index(t));return{revision:n,works:r,damaged:o,occupied:a}}async fetchCopies(t,n,r,o=!1){let i=[...new Set(t.map(f=>f.id))].flatMap(f=>[{namespace:"works",id:f},{namespace:"frames",id:f}]),{entries:c,revision:l}=await this.vaultRead(i.length?{op:"get",keys:i}:{op:"revision"},n);r!==void 0&&Kt(r,l);let s=new Map,d=new Map;for(let f of c)(f.namespace==="works"?s:d).set(f.id,f);return{revision:l,frameFor:f=>{let m=Bt(s.get(f.id),f);if(!o&&m.work.key!==f.key)throw new be(bt);return io(d.get(f.id),m)}}}async copies(t,n,r,o=!1){let{revision:a,frameFor:i}=await this.fetchCopies(t,n,r,o);return this.check(n),{revision:a,frames:t.map(i)}}async readPreview(t){this.check();let n=it(t);return new Promise((r,o)=>{this.previews.length||setTimeout(()=>this.flushPreviews(),0),this.previews.push({work:n,resolve:r,reject:o})})}async flushPreviews(){let t=this.previews;this.previews=[];for(let n=0;n<t.length;n+=je){let r=t.slice(n,n+je);try{let{frameFor:o}=await this.fetchCopies(r.map(a=>a.work));this.check();for(let a of r)try{a.resolve(o(a.work))}catch(i){a.reject(i)}}catch(o){for(let a of r)a.reject(o)}}}async readBatch(t,n){return this.check(n),this.copies(t.map(it),n)}async read(t,n){let{frames:r}=await this.readBatch([t],n);return r[0]}async verifyCopies(t,n){this.check(n);let r=t.map(it),o;for(let a=0;a<r.length;a+=je){let i=r.slice(a,a+je),c=await this.copies(i,n,o,!0);o??=c.revision}}async add(t,n,r,o){let a=Ye(t),i=o&&it(o);if(a.revision!==1)throw new be(_e);let c=xt(n),[l]=await this.insert([{work:a,frame:c}],r,i);return l}async addMany(t,n,r){let o=t.map(({work:a,frame:i})=>({work:Ye(a),frame:xt(i)}));if(!r&&o.some(({work:a})=>a.revision!==1))throw new be(_e);if(r?.changes.some(a=>a.op!=="put"||a.namespace==="works"||a.namespace==="frames"))throw new be(_e);await this.insert(o,n,void 0,!0,r&&structuredClone(r))}insert(t,n,r,o=!1,a){return this.write(async()=>{let{revision:i,works:c,byId:l,byKey:s,occupied:d}=await this.index(n);if(a&&Kt(a.revision,i),r&&Bt(l.get(r.id),r).work.key!==r.key)throw new be(bt);let p=[],f=[],m=new Map,w=t.some(({work:b})=>b.origin?.stamp&&!b.origin.edition)?Et(c):void 0,u=[];for(let b of t){let{work:g,frame:y}=b,k=s.get(g.key),h=m.get(g.key);if(o&&!a&&g.issue&&g.origin?.edition){if(h){Fr(h.work,h.frame,b);continue}if(k){u.push({saved:At(qt(k)),copy:b});continue}}if(d(g)||h||w?.has(g))throw new be(oo);let A=Vt(g,(0,Mt.fingerprint)(JSON.stringify(y))),P=Lr(A);p.push(P,{op:"put",namespace:"frames",id:g.id,value:y}),l.set(g.id,P),w?.add(g),m.set(g.key,b),f.push(At(A))}for(let b=0;b<u.length;b+=je){let g=u.slice(b,b+je),{frames:y}=await this.copies(g.map(k=>k.saved),n,i);g.forEach(({saved:k,copy:h},A)=>Fr(k,y[A],h))}return a&&p.push(...a.changes),await this.commit(i,p,n),f},a)}async lookup(t,n){let{entries:r,revision:o}=await this.vaultRead({op:"get",keys:[{namespace:"works",id:t.id}]},n);return{revision:o,row:Bt(r[0],t)}}async update(t,n){let r=it(t);return this.write(async()=>{let{revision:o,row:{work:a,digest:i}}=await this.lookup(r,n),{title:c,category:l,tags:s,sourceName:d}=r,p={...a,title:c,category:l,tags:s,sourceName:d},m=(a.origin||a.designFrom||a.designParent||a.designOrigin)&&!r.origin&&!r.designFrom&&!r.designParent&&!r.designOrigin?at(p):p;if(JSON.stringify(m)!==JSON.stringify(r))throw new be(_e);m.revision++,m.updated=Math.max(Date.now(),a.updated+1);let w=Vt(Ye(m),i);return await this.commit(o,[Lr(w)],n),At(w)})}async remove(t,n){let r=it(t);return this.write(async()=>{let{revision:o,row:a}=await this.lookup(r,n);if(a.work.key!==r.key)throw new be(bt);await this.commit(o,[{op:"delete",namespace:"works",id:r.id},{op:"delete",namespace:"frames",id:r.id}],n)})}};var ct=require("folio:icon"),Ut=require("folio:library");var We=Ie(require("react"),1),zr=require("folio:assets");function Lt(e){let[t,n]=We.useState(),[r,o]=We.useState(!1),[a,i]=We.useReducer(c=>c+1,0);return We.useEffect(()=>{let c=!0;return o(!1),(0,zr.revising)(e.signal,a).then(l=>{c&&n(l)},()=>{c&&o(!0)}),()=>{c=!1}},[e.signal,a]),t?We.createElement(t.Editor,{...e}):e.paused?null:We.createElement("div",{className:"fl-empty",role:r?"alert":"status"},r?"未能加载局部创作，请检查连接后重试。":"正在准备选区…",r&&We.createElement("button",{type:"button","data-revision":"retry",onClick:i},"重试"))}var we=Ie(require("react"),1);function Dr(e,t,n,r){return e.mount(t,{call:n,reply:()=>!1},o=>r(o.failure||""),{readOnly:!0,collect:()=>{}})}async function Pt(e,t){let n=e.shadowRoot,r=n?.getElementById("vcp-root");if(!n||!r)return;let o=document.createElement("style");o.dataset.folioLayer="still",o.textContent="@layer folio-still { *,*::before,*::after,*::marker { animation:none!important;transition:none!important;scroll-behavior:auto!important } }",n.prepend(o);for(let a of[r,...r.querySelectorAll("[style]")])for(let i of Array.from(a.style||[]))/^(?:-webkit-)?(?:animation|transition)(?:-|$)/.test(i)&&a.style.removeProperty(i);for(let a of r.querySelectorAll("marquee")){let i=document.createElement("div");for(let c of a.attributes)/^(class|id|style|title|dir|lang|role|aria-[\w-]+)$/.test(c.name)&&i.setAttribute(c.name,c.value);i.append(...a.childNodes),a.replaceWith(i)}for(let a of r.querySelectorAll("img[src]"))if(/^data:image\/(?:gif|png|webp);base64,/i.test(a.src)){if(!/image\/gif;/i.test(a.src))try{let i=atob(a.src.slice(a.src.indexOf(",")+1));if(!i.includes("acTL")&&!i.includes("ANIM")&&!i.startsWith("GIF8"))continue}catch{}t.throwIfAborted(),a.loading="eager";try{await a.decode(),t.throwIfAborted();let{naturalWidth:i,naturalHeight:c}=a;if(!i||!c||i*c>16e6||Math.max(i,c)>16384)throw Error("图片过大。");let l=document.createElement("canvas");l.width=i,l.height=c;let s=l.getContext("2d");if(!s)throw Error("无法固定图片。");s.drawImage(a,0,0),a.src=l.toDataURL(),l.width=l.height=0,await a.decode()}catch{t.throwIfAborted(),a.alt||="此图片无法静态显示",a.removeAttribute("src")}}}var Hr=require("folio:icon");function Ze({frame:e,engine:t,catalog:n,call:r,handle:o,small:a}){let i=we.useRef(null),[c,l]=we.useState("");return we.useLayoutEffect(()=>{let s=i.current,d=Dr(t,s,r,l),p=new AbortController;d.update({...e,catalog:n,streaming:!0});let f=Promise.all([d.settle(),Pt(s,p.signal)]).then(()=>{});return f.catch(()=>{p.signal.aborted||l("静态预览暂时不可用。")}),o&&(o.current={host:s,surface:d,stable:f}),()=>{p.abort(),o&&(o.current=void 0),d.destroy()}},[e,t,n,r,o]),we.createElement(we.Fragment,null,we.createElement("div",{className:a?"fl-mini":"fl-preview",ref:i}),c&&we.createElement("p",{className:"fl-error",role:"alert"},c))}function jr({work:e,viewer:t}){let n=we.useRef(null),r=ve(e),[o,a]=we.useState(!1),[i,c]=we.useState(),[l,s]=we.useState(!1);return we.useLayoutEffect(()=>{let d=n.current;d.setAttribute("inert","");let p=()=>{let w=d.clientWidth;w>0&&d.style.setProperty("--fl-scale",String(w/640))};p();let f=new ResizeObserver(p);f.observe(d);let m=new IntersectionObserver(w=>a(w[w.length-1].isIntersecting),{root:d.closest(".fl-results"),rootMargin:"54px 0px"});return m.observe(d),()=>{m.disconnect(),f.disconnect()}},[]),we.useEffect(()=>{if(!o){c(void 0);return}let d=!0;return s(!1),c(void 0),(t.readPreview??t.read)(e).then(f=>{d&&c(f)},()=>{d&&s(!0)}),()=>{d=!1}},[o,t.readPreview,t.read,e.id,r]),we.createElement("div",{className:"fl-thumb",ref:n,"aria-hidden":"true"},o&&i?we.createElement(Ze,{...t,frame:i,small:!0}):we.createElement("div",{className:"fl-placeholder"},we.createElement(Hr.Icon,{name:l?"refresh":"stack",size:24}),l&&"暂无预览"))}var $t=`dialog.vcp-collection[data-page='workspace'] {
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
`;var Br=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 620 194" width="100%" role="img" aria-label="晨光里的海湾" style="display:block;border-radius:15px">
<rect width="620" height="194" fill="#C9E5ED"/><circle cx="440" cy="77" r="48" fill="#FFF3C0"/>
<path fill="#88B8C5" d="M0 90 Q50 44 124 81 T266 90 Q345 54 421 101 Q495 92 552 53 T620 34 V145 H0Z"/>
<path fill="#568B9F" d="M0 48 Q56 49 123 94 T298 119 H0Z M620 70 Q570 60 525 96 T420 120 H620Z"/>
<path fill="#5DB1BD" d="M0 118H620V194H0Z"/><path fill="#FFE7AC" d="M412 118h55l17 5-64 2 46 6-55 3 40 6-28 3 12 3-4 5-26 3 11-6-18-8 24-3-29-7 44-5z"/>
<path fill="#216577" d="M0 114q83 2 175 48t200 32H0Z M620 138q-70 5-132 56h132Z"/>
<path d="M225 58q9-3 16 5 2-10 13-12m-67-16q8 0 10 6 3-8 11-9m152 136h39m94-38h33m-346 5h40" fill="none" stroke="#285269" stroke-width="3" stroke-linecap="round"/>
<path d="M302 83l-27 41h27z" fill="#FFFCF1"/><path d="M306 95v29h15z" fill="#F98863"/><path d="M270 127h58l-9 7h-40z" fill="#2D4860"/></svg>`,lo=`<div id="vcp-root" style="padding:clamp(20px,5cqi,42px);border-radius:22px;background:#fffdf7;color:#183c4b;line-height:1.75;overflow-wrap:anywhere">
<p style="color:var(--vcp-accent,#2D737B);font-size:13px;letter-spacing:3px;margin:0 0 8px">海岸来信　/　001</p>
<h2 style="font:600 clamp(23px,5.5cqi,39px)/1.35 serif;margin:0 0 20px">在潮水转向以前</h2>
${Br}
<p style="font-size:16px;margin:20px 0 0">早上六点，第一艘帆船走出了海湾。岸边的灯还亮着，海面已经被晨光染成了金色。</p></div>`,co='<div id="vcp-root" style="padding:28px;background:#ffffff;color:#243558;border-radius:18px;overflow-wrap:anywhere"><h2>新卡片</h2><p>写下你的第一段文字。</p></div>';function Gt(e){let t=(0,Ut.newId)(),n=Date.now(),r=e==="note"?"在潮水转向以前":"新卡片";return{work:{id:t,key:"local-"+t,title:r,summary:"",category:"",tags:[],metrics:[],sourceName:"",created:n,updated:n,revision:1},frame:{source:e==="note"?lo:co,page:!1,streaming:!1,override:""},fresh:e}}function Ft(e,t){let n=e.designFrom||e.key;return t.filter(r=>(r.designFrom||r.key)===n).sort((r,o)=>o.created-r.created||o.id.localeCompare(r.id))}function Kr(e){let{read:t,list:n,initial:r,templates:o,authorize:a,signal:i,save:c,apply:l,...s}=e,[d,p]=z.useState(()=>r?void 0:Gt("note")),[f,m]=z.useState(""),[w,u]=z.useState(""),[b,g]=z.useState(!1),[y,k]=z.useState("works"),[h,A]=z.useState(!1),P=z.useRef(0),q=z.useRef();async function j(x,W,X){let B=P.current,fe=Gt("blank").work;await c({...fe,title:W,category:"画页素材"},X,x,d?.fresh?void 0:d?.work),B===P.current&&!X.aborted&&(k("materials"),m(""))}async function re(x){let W=++P.current;g(!1);try{await a(),W===P.current&&!i.aborted&&l(x)}catch(X){W===P.current&&!i.aborted&&u(ge(X,"未能打开模板，请重试。"))}}async function ne(x){let W=++P.current;g(!1);try{await a();let X=await t(x);if(W!==P.current||i.aborted)return;if(!q.current)throw Error("请先打开一张卡片。");q.current(X),A(!1),u("")}catch(X){W===P.current&&u(ge(X,"未能插入素材。"))}}let E=d?.work,Q=E&&!d?.fresh?Ft(E,n):[],le=z.useCallback(async x=>{let W=++P.current;u(""),g(!0);try{await a();let X=await t(x);W===P.current&&!i.aborted&&(p({work:x,frame:X}),A(!1))}catch(X){W===P.current&&u(ge(X,"作品无法读取，请重新打开。"))}finally{W===P.current&&g(!1)}},[a,t,i]);z.useEffect(()=>(r&&le(r),()=>{P.current++}),[r,le]);let ce=Te(f),de=y==="history"?Q:n.filter(x=>(y==="materials"?x.category==="画页素材":x.category!=="画页素材")&&Te([x.title,x.category,...x.tags].join(" ")).includes(ce)),[se,oe]=z.useState(32),ae=o.filter(x=>Te(x.name+" "+x.category).includes(ce)),U=z.createElement("aside",{className:"fw-navigator","data-open":h||void 0},z.createElement("button",{type:"button",className:"fw-trigger","data-workspace":"toggle","aria-expanded":h,onClick:()=>A(!h)},z.createElement(ct.Icon,{name:"folder"}),E?.title||"选择作品",z.createElement(ct.Icon,{name:"down"})),z.createElement("div",{className:"fw-list"},z.createElement("div",{className:"fw-new"},z.createElement("button",{type:"button","data-workspace":"blank",onClick:()=>ue("blank")},z.createElement(ct.Icon,{name:"plus"}),"空白卡"),z.createElement("button",{type:"button","data-workspace":"note",onClick:()=>ue("note")},"海岸来信")),z.createElement("div",{className:"fw-tabs"},["works","materials","templates","history"].map((x,W)=>z.createElement("button",{type:"button",key:x,"aria-pressed":y===x,"data-workspace":x,onClick:()=>{k(x),m(""),oe(32)}},["作品","素材","模板","历史"][W]))),y==="history"?z.createElement("p",null,"选择旧版本继续编辑。保存后会新增一份作品。"):z.createElement("input",{type:"search",placeholder:y==="templates"?"查找我的模板":"搜索名称、分类、标签","aria-label":"查找素材",value:f,onChange:x=>{m(x.currentTarget.value),oe(32)}}),y==="templates"?z.createElement(z.Fragment,null,ae.map(x=>z.createElement("button",{type:"button",className:"fw-work",key:x.id,onClick:()=>{re(x)},"data-workspace":"template"},z.createElement(ct.Icon,{name:"stack"}),z.createElement("span",null,x.name,z.createElement("small",null,"套用模板 · ",x.category||"未分类")))),!ae.length&&z.createElement("p",null,ce?"没有匹配的模板。":"从卡片的「复用」菜单保存模板后，可在这里填写数据。")):z.createElement(z.Fragment,null,de.slice(0,se).map(x=>z.createElement("button",{type:"button",className:"fw-work",key:x.id,"aria-current":E?.id===x.id,"data-workspace":y==="materials"?"material":"work",onClick:()=>y==="materials"?void ne(x):void le(x)},z.createElement(ct.Icon,{name:x.metrics.length?"bars":"poster"}),z.createElement("span",null,y==="materials"?"＋ ":"",qe(x),z.createElement("small",null,y==="history"?new Date(x.created).toLocaleString("zh-CN",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"}):x.category||"未分类",x.issue?" · 第 "+x.issue+" 期":"")))),de.length>se&&z.createElement("button",{type:"button",className:"fl-link",onClick:()=>oe(se+32)},"显示更多"),!de.length&&z.createElement("p",null,y==="history"?"保存首份作品后可回看版本。":ce?"没有匹配的作品。":y==="materials"?"选中文字或插画，在右侧「素材」里保存。点此处的素材可插入当前卡片。":"保存的作品会出现在这里。"))));function ue(x){++P.current,u(""),g(!1),p(Gt(x)),A(!1),k("works")}async function M(x,W,X){let B=++P.current;g(!1);let fe=await c(x,W,X,d?.fresh?void 0:E);W.aborted||i.aborted||B!==P.current||(p({work:fe,frame:X}),k("history"),m(""))}let H=d&&!d.fresh&&!n.some(x=>x.id===d.work.id&&ve(x)===ve(d.work));return z.createElement("div",{className:"fw-shell"},z.createElement("style",null,$t),U,w&&z.createElement("div",{className:"fw-alert",role:"alert"},w,z.createElement("button",{type:"button",onClick:()=>u("")},"关闭")),H?z.createElement("div",{className:"fl-empty",role:"alert"},"作品已修改或删除，请重新选择作品。"):d?z.createElement(Lt,{key:d.work.id,...s,signal:i,paused:!1,original:d.work,frame:d.frame,workspace:{landscape:Br,fresh:d.fresh,insert:q,retain:j},authorize:async()=>{await a(),d.fresh||await t(d.work)},save:M}):z.createElement("div",{className:"fl-empty"},b?"正在打开作品…":"请选择作品或新建卡片。"))}function Vr({original:e,items:t,viewer:n,save:r,open:o,signal:a,authorize:i}){let c=Ft(e,t),[l,s]=z.useState(c.find(h=>h.id!==e.id)?.id),d=c.find(h=>h.id===l),[p,f]=z.useState(),[m,w]=z.useState(""),[u,b]=z.useState(!1),[g]=z.useState(()=>new AbortController);z.useLayoutEffect(()=>()=>g.abort(),[g]);let{read:y}=n;z.useEffect(()=>{let h=!0;return f(void 0),w(""),d&&Promise.all([y(e),y(d)]).then(A=>{h&&f(A)},A=>{h&&w(ge(A,"版本已不可用。"))}),()=>{h=!1}},[e,d,y]);async function k(){if(!(!p||!d||u)){b(!0);try{await i(),await y(e);let h=(0,Ut.newId)(),A=Date.now(),P=d.title.slice(0,70).replace(/[\uD800-\uDBFF]$/,"")+" · 恢复版",q={...d,id:h,key:"local-"+h,created:A,updated:A,title:P,revision:1,origin:void 0,series:void 0,branch:void 0,parent:void 0,sourceName:"",designFrom:d.designFrom||d.key,designParent:d.id},j=await r(q,g.signal,p[1],d);!a.aborted&&!g.signal.aborted&&o(j)}catch(h){w(ge(h,"无法恢复所选版本。"))}finally{b(!1)}}}return z.createElement("section",{className:"fw-history"},z.createElement("style",null,$t),z.createElement("header",null,z.createElement("label",null,"对照版本",z.createElement("select",{"data-workspace":"compare",disabled:u,value:l,onChange:h=>s(h.currentTarget.value)},c.filter(h=>h.id!==e.id).map(h=>z.createElement("option",{key:h.id,value:h.id},h.title," · ",new Date(h.created).toLocaleString("zh-CN"))))),z.createElement("button",{type:"button",className:"fl-main","data-workspace":"restore",disabled:!p||!d||u,onClick:()=>{k()}},"恢复为新副本")),m&&z.createElement("p",{role:"alert",className:"fl-error"},m),d?p&&z.createElement("div",{className:"fw-pair"},[e,d].map((h,A)=>z.createElement("section",{className:"fl-paper",key:h.id},z.createElement("h3",null,A?"所选版本":"当前作品"," · ",h.title),z.createElement(Ze,{...n,frame:p[A]})))):z.createElement("p",null,"找不到这一版，请重新选择。"))}var C=Ie(require("react"),1),cr=require("folio:icon");function po(e){return/^(?:con|prn|aux|nul|conin\$|conout\$|(?:com|lpt)[1-9¹²³]) *(?:\.|$)/i.test(e)}function qr(e){return e.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g," ").replace(/ {2,}/g," ").trimStart().slice(0,80).replace(/[\ud800-\udbff]$/,"").replace(/[\s.]+$/,"")}function Xt(e,t="画页"){let n=qr(e)||qr(t)||"画页";return po(n)?"_"+n:n}function Qe(e,t){let n=document.createElement("a");n.href=URL.createObjectURL(e),n.download=t,document.body.append(n),n.click(),n.remove(),setTimeout(()=>URL.revokeObjectURL(n.href),3e4)}var Dt=require("folio:library");var _r=require("folio:library");function $e(e,t,n){if(t===n)return .5;let r=n-t;if(Number.isFinite(r))return(e-t)/r;let o=Math.max(Math.abs(n),Math.abs(t));return(e/o-t/o)/(n/o-t/o)}function et(e){let t=e.map((o,a)=>o.time??a),n=e.some(o=>o.time!==void 0),r=n&&e.some((o,a)=>!Number.isFinite(o.time)||a>0&&t[a]<=t[a-1]);return{times:t,custom:n,invalid:r}}function $r(e,t){let n=0,r=e.length-1;for(;n<r;){let o=Math.floor((n+r)/2);e[o].x<t?n=o+1:r=o}return n>0&&t-e[n-1].x<=e[n].x-t?n-1:n}function Pe(e){if(Number.isSafeInteger(e))return String(e);let t=Math.abs(e);return t>=1e12||t>0&&t<1e-5?e.toExponential(5).replace(/\.?0+e/,"e"):String(Number(e.toPrecision(10)))}function dt(e){return(e>0?"+":"")+Pe(e)}function ze(e,t){return e+(t&&t!=="%"?" ":"")+t}var Ot=/°[CF]|℃|℉|摄氏|华氏/i,Gr=/[%％‰]|均值|平均|人均|比例|占比|中位|比率|百分|完成率|增速|温度|速度|指数|单价|率$|average|mean|ratio|percent/i;function wt(e){let{metric:t,unit:n,sum:r,target:o}=e;return r&&o===void 0&&!Ot.test(n+t)&&!Gr.test(n)&&!Gr.test(t)}function Ge(e){let t=0,n=0n,r=0n;function o(i){let[c="",l]=i.toString().split("e"),s=(c.split(".")[1]?.length||0)-Number(l||0);if(s>t){let d=10n**BigInt(s-t);n*=d,r*=d,t=s}return BigInt(c.replace(".",""))*10n**BigInt(t-s)}for(let[i,c]of e){let l=o(i);n+=l;let s=o(c);r+=s}let a=i=>+(i+"e-"+t);return[a(n),a(r),a(r-n)]}function _t(e,t){return Number.isSafeInteger(e)&&Number.isSafeInteger(t)?t-e:Ge([[e,t]])[2]}function Jt(e){if(!(e.previous==null||e.value===null))return _t(e.previous,e.value)}function Yt(e,t){return e===void 0?"暂无可比读数":Number.isFinite(e)?e?(e>0?"比上期多 ":"比上期少 ")+ze(Pe(Math.abs(e)),t==="%"?"个百分点":t):"与上期持平":"变化超出计算范围"}function Ur(e){let t={},n=e.unit.replaceAll("％","%");t.unit=e.unit;let r=e.rows.filter(u=>u.value!==null),o=[],a=!1,i=-1/0,c=-1/0,l=[],s=[];for(let u of r){u.value>i&&(i=u.value,l.length=0),u.value===i&&l.push(u);let b=Jt(u);if(b===void 0)continue;if(o.push([u.previous,u.value]),!Number.isFinite(b)){a=!0;continue}let g=Math.abs(b);g>c&&(c=g,s.length=0),c===g&&s.push(u)}let d=o.length<e.rows.length?"可比项":"";if(wt(e)){let u=Ge(r.map(g=>[0,g.value]))[1],b=Ge(o)[2];t.sum=r.length?Number.isFinite(u)?Pe(u):"超出范围":"—",t.delta=o.length?Number.isFinite(b)?dt(b):"超出范围":"—",t.change=o.length?Number.isFinite(b)?d+Yt(b,n):"超出计算范围":"暂无可比读数"}let p=u=>u.map(b=>b.label).join("、");t.max=l.length?Pe(i):"—",t["max-label"]=p(l)||"—";let f=Ot.test(n+e.metric)||/[%‰]|温度|气温|指数|速度|单价|率$/.test(n+e.metric)||i<0,m=l.length?p(l)+(l.length>1?"并列最高":f?"最高":"最多")+"，"+ze(Pe(i),n):"暂无读数";if(t["max-note"]=m+(l.length===1&&l[0]?.previous!=null?"，"+Yt(Jt(l[0]),n):""),a)return t["largest-change-label"]="—",t["largest-change"]="单项变化超出计算范围",t.highlights=m+"。"+t["largest-change"],t;t["largest-change-label"]=c>0?p(s):"—",t["largest-change"]=o.length?c?(d?"可比项中，":"")+p(s)+(s.length>1?"变化幅度并列最大":"变化最大，"+Yt(Jt(s[0]),n)):(d||"各项")+"均持平":"暂无可比读数";let w=l.length===s.length&&l.every((u,b)=>u===s[b]);return t.highlights=t["max-note"],o.length&&r.length>1&&(!c&&l.length===1&&l[0]?.previous!=null?t.highlights=m+"。"+t["largest-change"]:c>0&&w?t.highlights+="，"+(d?"在可比项中":"")+"变化幅度也"+(s.length>1?"并列":"")+"最大":t.highlights+="。"+t["largest-change"]),t}function uo(e){return!!e.raw&&e.value===null}function fo(e){let t=new Set;for(let n of e.rows){if(!n.label.trim()||t.has(n.label.trim()))return"标签为空或重复，请逐一核对。";if(uo(n))return n.label+" 的读数无效。缺失请留空。";t.add(n.label.trim())}return e.kind==="trend"&&et(e.rows).invalid?"时间坐标需完整且严格递增。":""}function Xr(e){return e.map(t=>{if(fo(t))return"";let n=Ur(t),r=n.sum!==void 0,o=r?n.sum==="—"?"暂无读数":"合计 "+ze(n.sum,t.unit):n["max-note"];return[t.metric,o,r&&n.change!=="暂无可比读数"?n.change:""].filter(Boolean).join(" · ")}).filter(Boolean).join(" / ")}var mo=/^data-(?:value|previous|total|x|folio-(?:bars|trend|metric|aggregate|issue|bind|item|for|key|static)|vcp-(?:style|preset|title|accent|grid|metric|mode|movement|number|soul|track))$/;function tt(e,t){let n=e.staticCard(t.source,t.page,!0);for(let a of[n,...n.querySelectorAll("*")])for(let i of a.getAttributeNames())i.startsWith("data-")&&!mo.test(i)&&a.removeAttribute(i);let r=n.cloneNode(!0);for(let a of r.querySelectorAll("style"))a.remove();if(!r.textContent?.trim()&&!r.querySelector("svg,img[src],hr"))throw Error("这张卡需要脚本或外部资源，无法保存可阅读的静态副本。");let o=t.personal&&!/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(t.personal.css)?{label:t.personal.label,css:t.personal.css}:void 0;return{root:n,frame:{source:n.outerHTML,override:t.override||"",personal:o,streaming:!1,page:!1}}}function Jr({request:e,selection:t,engine:n,sessionTitle:r}){let{scope:o,card:a}=e;if(!a||a.frame.streaming||typeof o!="string")throw Error("请从已完成的卡片重新打开。");let{frame:i,root:c}=tt(n,a.frame),l=c.dataset.folioIssue||"",s=/^[1-9]\d{0,8}$/.test(l)?Number(l):void 0,d=Date.now(),p=(0,_r.newId)(),f=Cr(o,a,t.registry.unambiguous(a),t.library.saved(o),p,s),m=n.chartSources(c).map(g=>g.series),w=Array.from(new Set(m.map(g=>[g.metric,g.unit].filter(Boolean).join(" · ").trim().slice(0,120)).filter(Boolean))).slice(0,32),u=c.querySelector("h1,h2,h3,[data-vcp-title]")?.textContent?.trim()||m[0]?.metric||"未命名卡片",b={...f,id:p,created:d,updated:d,revision:1,title:u.replace(/\s+/g," ").trim().slice(0,80),category:"",tags:[],sourceName:r&&r!==o?r.trim().slice(0,60):"",summary:Xr(m).trim().slice(0,320),metrics:w};return{frame:i,work:b}}var Zr="dsh-folio-backup",kt="DSH 中的记录已变化，请重新核对后再试。",Wt=64*1024*1024,rr="单份备份最多 64 MiB、5000 条记录，请缩小备份范围。",Ce="文件有误或内容损坏，请重新选择画页备份。",Qr=e=>Number.isSafeInteger(e)&&e>0&&e<=864e13,zt=e=>typeof e=="string"&&/^[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(e);function en(e){if(!e||typeof e.id!="string"||!/^[\w-]{1,80}$/.test(e.id)||!Qr(e.created)||typeof e.source!="string"||!e.source.trim())throw Error(Ce)}function er(e,t){if(en(e),!(0,Dt.template)(e))throw Error(Ce);let{id:n,name:r,category:o,created:a,source:i}=e;return{id:n,name:r,category:o,created:a,source:t?t.staticCard(i,!1,!0).outerHTML:i}}function tr(e,t){if(en(e),!(0,Dt.snapshot)(e))throw Error(Ce);let{id:n,series:r,issue:o,created:a,origin:i,branch:c,template:l,parent:s,parentIssue:d,rootIssue:p,title:f,summary:m,override:w,personal:u,source:b}=e;return{id:n,series:r,issue:o,created:a,origin:i&&{node:i.node,stamp:i.stamp},branch:c,template:l,parent:s,parentIssue:d,rootIssue:p,title:f,summary:m,override:w,personal:u&&{label:u.label,css:u.css},source:t?t.staticCard(b,!1).outerHTML:b}}function tn(e,t){if(!e||!zt(e)||!zt(t))throw Error(Ce);return{scope:e,id:t}}function Yr({namespace:e,scope:t,id:n}){return JSON.stringify([e,t,n])}async function rn(e,t,n){let r=["templates","editions","stars"].filter(i=>!n||n[i]!==void 0);if(!r.length)return e.vaultRead({op:"revision"},t);let o=await Promise.all(r.map(i=>e.vaultRead({op:"list",namespace:i,values:!0},t)));t.throwIfAborted();let a=o[0].revision;if(o.some(i=>i.revision!==a))throw Error(kt);return{revision:a,entries:o.flatMap(i=>i.entries)}}async function nr(e,t,n){let{revision:r,entries:o}=await rn(e,t,n),a={templates:[],editions:[],stars:[]},i=0;for(let{namespace:c,scope:l,id:s,value:d}of o)try{if(c==="stars"){if(d!==!0)throw Error(Ce);a.stars.push(tn(l,s))}else if(c==="templates"){let p=er(d);if(l!==void 0||s!==p.id)throw Error(Ce);a.templates.push(p)}else{let p=tr(d);if(!l||!zt(l)||s!==p.id)throw Error(Ce);a.editions.push({scope:l,record:p})}}catch{i++}return{revision:r,records:a,damaged:i}}async function or(e,t,n){if((await e.vaultRead({op:"revision"},n)).revision!==t)throw Error(kt)}function vt(e){return e.works.length+e.editions.length+e.templates.length+e.stars.length}async function ar(e,t,n,r,o){let a=o;async function i(c,l){n.throwIfAborted();let s;try{s=await e.readBatch(t.slice(c,l),n)}catch(d){if(o===void 0||!Wr(d))throw d;if(l-c>1){let p=Math.floor((c+l)/2);await i(c,p),await i(p,l)}return}if(a??=s.revision,a!==s.revision)throw Error(kt);for(let d=0;d<s.frames.length;d++)n.throwIfAborted(),await r(c+d,s.frames[d])}for(let c=0;c<t.length;c+=je)await i(c,Math.min(t.length,c+je))}async function nn(e,t,n,r){let o=i=>new Blob([JSON.stringify(i)]).size,a=0;for(let i of n.editions)a+=o(i.record);for(let i of n.stars)a+=o(i);for(let i of n.templates)a+=o(i);return await ar(e,t,r,(i,c)=>{a+=o(t[i])+o(c)}),a}async function on(e,t,n,r,o){let a=Date.now(),i=()=>({format:Zr,version:2,created:a,works:[],templates:[],editions:[],stars:[]}),c=[],l=i(),s=new Blob([JSON.stringify(l)]).size,d=s;function p(){if(!vt(l))return;let m=new Blob([JSON.stringify(l)],{type:"application/json;charset=utf-8"});if(m.size>Wt)throw Error(rr);c.push({blob:m,count:vt(l)}),l=i(),d=s}function f(m,w){o.throwIfAborted();let u=new Blob([JSON.stringify(w)]).size;if(u+s>Wt)throw Error("单条记录超过 64 MiB，无法完整备份。");(vt(l)>=5e3||d+u+(l[m].length?1:0)>Wt)&&p(),d+=u+(l[m].length?1:0),l[m].push(w)}await ar(e,t,o,(m,w)=>{let u=t[m];f("works",{work:r?u:at(u),frame:w})});for(let m of n.templates)f("templates",m);for(let m of n.editions)f("editions",m);for(let m of n.stars)f("stars",m);if(p(),!c.length)throw Error("请先选择要备份的内容。");return{created:a,parts:c}}function go(e){let t;try{t=JSON.parse(e)}catch{throw Error(Ce)}if(t?.format!==Zr||t.version!==2)throw Error("不支持这种文件，请使用画页导出的 JSON 备份。");let n=["format","version","created","works","templates","editions","stars"];if(Object.keys(t).some(r=>!n.includes(r))||!Array.isArray(t.stars)||!Qr(t.created)||!Array.isArray(t.works)||!Array.isArray(t.editions)||!Array.isArray(t.templates)||!vt(t))throw Error(Ce);if(vt(t)>5e3)throw Error(rr);return t}var Zt=(e,t)=>JSON.stringify(e)===JSON.stringify(t);function Qt(e,t){if(e.length!==t.length)return!1;let n=new Set(e.map(r=>JSON.stringify(r)));return t.every(r=>n.delete(JSON.stringify(r)))}async function ir(e,t,n,r,o,a){let i=await e.listWithStatus(!1),c=new Map(i.works.map(l=>[l.id,l]));if(n!==void 0&&(i.damaged!==n||i.works.length!==t.length)||t.some(l=>ve(l)!==ve(c.get(l.id))))throw Error("作品库已变化，请核对作品后重新导出。");if(i.revision!==o&&(r.templates||r.editions||r.stars)){let{revision:l,records:s}=await nr(e,a,r);if(l!==i.revision||r.templates&&!Qt(r.templates,s.templates)||r.editions&&!Qt(r.editions,s.editions)||r.stars&&!Qt(r.stars,s.stars))throw Error(kt)}await or(e,i.revision,a)}async function an(e,t,n,r){if(t.size>Wt)throw Error(rr);let o=go(await t.text());r.throwIfAborted();let{works:a,occupied:i,revision:c}=await e.restoreIndex(r),l=await rn(e,r,{templates:o.templates.length?o.templates:void 0,editions:o.editions.length?o.editions:void 0,stars:o.stars.length?o.stars:void 0});if(c!==l.revision)throw Error(kt);let s=new Map(l.entries.map(h=>[Yr(h),h])),d=performance.now();async function p(){performance.now()-d>40&&(await new Promise(h=>setTimeout(h,0)),d=performance.now()),r.throwIfAborted()}let f=new Set,m={created:o.created,rows:[],works:[],writes:[],revision:c};function w(h){if(f.has(h))throw Error("文件中有重复标识，请重新导出。");f.add(h)}function u(h,A,P,q){let j=Yr(A);w(j);let re=s.get(j);if(!re){m.writes.push({...A,op:"put",value:P}),m.rows.push({label:h,state:"新增"});return}let ne=!1;try{ne=Zt(P,q(re.value,n))}catch{}m.rows.push({label:h,state:ne?"相同":"冲突"})}function b(h){return tt(n,xt(h)).frame}let g=[],y=new Map(a.map(h=>[h.id,h])),k=Et(a);for(let h of o.works){if(await p(),!h)throw Error(Ce);let A=Ye(h.work);w(A.id);let P=b(h.frame),q="作品 · "+A.title,j=y.get(A.id);if(j||i(A)||k.has(A)){let re={label:q,state:"冲突"};m.rows.push(re),j&&Zt(j,A)&&g.push({work:j,frame:P,row:re})}else k.add(A),m.works.push({work:A,frame:P}),m.rows.push({label:q,state:"新增"})}await ar(e,g.map(h=>h.work),r,async(h,A)=>{await p();try{Zt(b(A),g[h].frame)&&(g[h].row.state="相同")}catch{}},c);for(let h of o.templates){await p();let A=er(h,n);u("模板 · "+A.name,{namespace:"templates",id:A.id},A,er)}for(let h of o.editions){if(await p(),!h||!zt(h.scope))throw Error(Ce);let A=tr(h.record,n),P="期次 · "+Me(A.title,A.issue,A.branch);u(P,{namespace:"editions",scope:h.scope,id:A.id},A,tr)}for(let h of o.stars){if(await p(),!h)throw Error(Ce);let A=tn(h.scope,h.id);u("星标 · "+A.id,{namespace:"stars",...A},!0,P=>P)}return await or(e,c,r),m}async function sn(e,t,n){n.throwIfAborted(),!(!t.works.length&&!t.writes.length)&&(await or(e,t.revision,n),await e.addMany(t.works,n,{revision:t.revision,changes:t.writes}))}var sr=`.vcp-collection .fl-backup {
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
`;function lr(e){return e<1024?e+" B":e<1048576?(e/1024).toFixed(1)+" KiB":e<1073741824?(e/1048576).toFixed(1)+" MiB":(e/1073741824).toFixed(1)+" GiB"}function bo({plan:e}){let t=e.writes.length+e.works.length,n=e.rows.filter(r=>r.state==="冲突").length;return C.createElement("div",{className:"fl-backup-list","data-backup":"preview"},C.createElement("strong",null,new Date(e.created).toLocaleString("zh-CN",{hour12:!1})," 的备份"),C.createElement("p",null,"新增 ",t," 条 · 相同 ",e.rows.length-t-n," 条 · 冲突 ",n," 条"),C.createElement("ul",{tabIndex:0,"aria-label":"备份清单"},e.rows.map((r,o)=>C.createElement("li",{key:o},C.createElement("span",null,r.label),C.createElement("b",{className:r.state==="冲突"?"fl-danger":r.state==="新增"?"fl-new":void 0},r.state)))),C.createElement("small",null,"只添加新记录。相同或冲突的内容一律保留 DSH 上的版本。"))}function ln({access:e,engine:t,signal:n,authorize:r,store:o,items:a,damaged:i,selected:c,refresh:l}){let[s,d]=C.useState(),[p,f]=C.useState(""),[m,w]=C.useState(0),[u,b]=C.useState(""),[g,y]=C.useState(c.length?"selected":"all"),[k,h]=C.useState(!0),[A,P]=C.useState(!c.length),[q,j]=C.useState(!c.length),[re,ne]=C.useState(!c.length),[E,Q]=C.useState(""),[le,ce]=C.useState(""),[de,se]=C.useState(""),[oe,ae]=C.useState(),[U,ue]=C.useState(),[M,H]=C.useState([]),x=C.useRef(null),W=C.useRef(),X=g==="all"?a:g==="selected"?a.filter(O=>c.includes(O.id)):[],B=s?.records.templates.length||0,fe=s?.records.editions.length||0,he=s?.records.stars.length||0,ie=X.length+(A?B:0)+(q?fe:0)+(re?he:0),me=!!E,pe=oe?oe.writes.length+oe.works.length:0;C.useLayoutEffect(()=>{let O=()=>W.current?.abort();return n.addEventListener("abort",O),()=>{O(),n.removeEventListener("abort",O)}},[n]),C.useEffect(()=>{let O=new AbortController,Y=()=>O.abort();return n.addEventListener("abort",Y),b(""),f(""),nr(o,O.signal).then(T=>{O.signal.aborted||d(T)},T=>{O.signal.aborted||(d(void 0),f(ge(T,"无法读取 DSH 上的备份清单。")))}),()=>{Y(),n.removeEventListener("abort",Y)}},[o,a,n]);async function ke(O,Y){if(W.current||!e.libraryId||e.blocked||n.aborted)return;let T=W.current=new AbortController;Q(O),ce(""),se("");try{await r(),T.signal.throwIfAborted(),await Y(T.signal)}catch(V){T.signal.aborted||ce(ge(V,"操作未完成，请重新尝试。"))}finally{W.current=void 0,T.signal.aborted||Q("")}}function Ne(){s&&ke("正在统计 DSH 上的内容…",async O=>{try{let Y=await nn(o,a,s.records,O);O.throwIfAborted(),await r(),O.throwIfAborted(),await ir(o,a,i,s.records,s.revision,O),O.throwIfAborted(),b("约 "+lr(Y))}catch(Y){throw O.aborted||await l(),Y}})}function Se(){s&&ke("正在打包…",async O=>{let Y={templates:A?s.records.templates:[],editions:q?s.records.editions:[],stars:re?s.records.stars:[]};ue(void 0),H([]);let T;try{T=await on(o,X,Y,k,O),O.throwIfAborted(),await r(),O.throwIfAborted(),await ir(o,X,g==="all"?i:void 0,{templates:A?Y.templates:void 0,editions:q?Y.editions:void 0,stars:re?Y.stars:void 0},s.revision,O)}catch(te){throw O.aborted||await l(),te}if(O.throwIfAborted(),T.parts.length>1){ue(T),se("已将 "+ie+" 条记录分为 "+T.parts.length+" 份。请逐份下载并确认文件已保存。");return}let[{blob:V}]=T.parts;Qe(V,D(T.created)+".json"),w(Date.now()),se("已请求下载 "+ie+" 条记录，共 "+lr(V.size)+"。请确认文件已保存。")})}function D(O){return"Folio-"+new Date(O).toISOString().slice(0,19).replace(/:/g,"-")}function J(O){U&&ke("正在准备下载…",async Y=>{Y.throwIfAborted();let T=U.parts[O],V="-"+(O+1)+"-of-"+U.parts.length;Qe(T.blob,D(U.created)+V+".json"),w(Date.now()),M.includes(O)||H([...M,O]),se("已请求下载第 "+(O+1)+" 份。请确认文件已保存。")})}function ee(O){ae(void 0),ke("正在核对文件…",async Y=>{let T=await an(o,O,t,Y);Y.throwIfAborted(),await r(),Y.throwIfAborted(),ae(T)})}function $(){!oe||!pe||ke("正在恢复…",async O=>{await sn(o,oe,O),O.throwIfAborted(),ae(void 0),se("已恢复 "+pe+" 条记录，跳过 "+(oe.rows.length-pe)+" 条。"),await l()})}return s?C.createElement("section",{className:"fl-backup","aria-label":"备份与恢复","aria-busy":me},C.createElement("style",null,sr),C.createElement("div",{className:"fl-backup-stats"},C.createElement("div",null,C.createElement("small",null,"当前 DSH 实例已保存"),C.createElement("strong",null,a.length," 张作品 · ",B," 份模板 · ",fe," 期 · ",he," 枚星标"),u?C.createElement("small",{"data-backup":"size"},"画页内容 ",u):C.createElement("button",{className:"fl-link",type:"button",disabled:me,"data-backup":"measure",onClick:Ne},"统计画页内容大小")),C.createElement("div",null,C.createElement("small",null,"上次发起备份（本次打开）"),C.createElement("strong",{"data-backup":"recent"},m?new Date(m).toLocaleString("zh-CN",{hour12:!1}):"暂无记录")),C.createElement("div",null,C.createElement("small",null,"单份备份上限"),C.createElement("strong",null,"64 MiB · 5,000 条"))),i>0&&C.createElement("p",{role:"alert"},"有 ",i," 张作品的索引无法读取，未计入上方数量，也不会写入备份。DSH 上的记录仍保留。"),!!s?.damaged&&C.createElement("p",{role:"alert"},"已跳过 ",s.damaged," 条无法读取的期次、模板或星标记录。"),C.createElement("div",{className:"fl-backup-columns"},C.createElement("section",null,C.createElement("h2",null,C.createElement(cr.Icon,{name:"export",size:19})," 导出备份"),C.createElement("label",null,"作品范围",C.createElement("select",{"data-backup":"range",value:g,disabled:me,onChange:O=>y(O.currentTarget.value)},C.createElement("option",{value:"all"},i?"可读取的作品":"全部作品","（",a.length,"）"),C.createElement("option",{value:"selected",disabled:!c.length},"已选作品（",c.length,"）"),C.createElement("option",{value:"none"},"不含作品"))),C.createElement("label",null,C.createElement("input",{"data-backup":"links",type:"checkbox",checked:k,disabled:me||!X.length,onChange:O=>h(O.currentTarget.checked)}),"保留作品的来源、系列和设计版本关联"),C.createElement("label",null,C.createElement("input",{"data-backup":"templates",type:"checkbox",checked:A,disabled:me,onChange:O=>P(O.currentTarget.checked)}),"全部模板（",B,"）"),C.createElement("label",null,C.createElement("input",{"data-backup":"editions",type:"checkbox",checked:q,disabled:me,onChange:O=>j(O.currentTarget.checked)}),"所有会话的已存期次及分支（",fe,"）"),C.createElement("label",null,C.createElement("input",{"data-backup":"stars",type:"checkbox",checked:re,disabled:me,onChange:O=>ne(O.currentTarget.checked)}),"所有会话的星标（",he,"）"),C.createElement("small",null,"下载的 JSON 是明文，可能含作品原文、读数、来源标记和已用样式。星标只保存定位标记。草稿、聊天记录和完整的自定义风格库不在备份中。请妥善保管文件。"),C.createElement("button",{type:"button",className:"fl-main","data-backup":"download",disabled:me||!ie,onClick:Se},"导出备份 · ",ie," 条"),U&&C.createElement("div",{className:"fl-backup-list","data-backup":"parts"},C.createElement("strong",null,new Date(U.created).toLocaleString("zh-CN",{hour12:!1})," 的备份"),C.createElement("p",null,"共 ",U.parts.length," 份，已请求下载 ",M.length," ","份。请保存全部文件，恢复时逐份选择并确认。"),C.createElement("ul",{"aria-label":"分份下载"},U.parts.map((O,Y)=>C.createElement("li",{key:Y},C.createElement("button",{type:"button",disabled:me,"data-backup":"part",onClick:()=>J(Y)},M.includes(Y)?"重新下载":"下载","第 ",Y+1," 份"),C.createElement("span",null,O.count," 条 · ",lr(O.blob.size))))),C.createElement("button",{type:"button",disabled:me,onClick:()=>{ue(void 0),se("")}},"关闭分份下载"))),C.createElement("section",null,C.createElement("h2",null,C.createElement(cr.Icon,{name:"folder",size:20})," 从文件恢复"),C.createElement("p",null,"可从其他主机恢复。文件在浏览器中核对，确认后只将新增记录写入当前 DSH 实例，所有获权用户都能看到。期次和星标保留原会话关联，不会转到当前会话。"),C.createElement("input",{type:"file",accept:".json,application/json",hidden:!0,ref:x,"data-backup":"file",onChange:O=>{let Y=O.currentTarget.files?.[0];O.currentTarget.value="",Y&&ee(Y)}}),C.createElement("button",{type:"button","data-backup":"choose",disabled:me,onClick:()=>x.current?.click()},oe?"重新选择文件":"选择备份文件"),oe?C.createElement(C.Fragment,null,C.createElement(bo,{plan:oe}),C.createElement("div",{className:"fl-backup-actions"},C.createElement("button",{type:"button","data-backup":"cancel",disabled:me,onClick:()=>{ae(void 0),ce("")}},"取消"),C.createElement("button",{type:"button","data-backup":"confirm",className:"fl-main",disabled:me||!pe,onClick:$},pe?"确认恢复 "+pe+" 条":"没有新记录"))):C.createElement("small",null,"请选择自己保存的文件，单份最多 64 MiB、5000 条记录。确认前不会写入数据。"))),C.createElement("div",{className:"fl-backup-status"},le?C.createElement("p",{role:"alert"},le):C.createElement("p",{role:"status"},E||de))):C.createElement("section",{className:"fl-backup","aria-label":"备份与恢复","aria-busy":!p},C.createElement("style",null,sr),p?C.createElement("p",{role:"alert"},p," ",C.createElement("button",{type:"button",onClick:()=>{l()}},"重试")):C.createElement("p",{role:"status"},"正在读取 DSH 实例的备份清单…"))}var N=Ie(require("react"),1);var wn=require("folio:assets"),mr=require("folio:icon");function pt(e,t,n){let r=t+n;if(!Number.isInteger(t)||t<0||t>=e.length||r<0||r>=e.length)return e;let o=e.slice();return o[t]=e[r],o[r]=e[t],o}var dr="/dsh-folio/fonts/";var cn=/^(?:GreatVibes-Regular|NotoSansCJKsc-(?:Regular|Light|Bold)|MaShanZheng-Regular|LXGWWenKaiGBLite-(?:Regular|Light))-Subset\.woff2$/;async function yo(e,t){let n=AbortSignal.timeout(6500),r=await fetch(e,{signal:t?AbortSignal.any([t,n]):n,redirect:"error"});if(!r.ok||r.redirected)throw Error("字体不可用");if(e.startsWith(dr)&&r.headers.get("X-Folio-Bundled")!=="1")throw Error("导出时只能嵌入画页内置字体");let o=await r.arrayBuffer();if(o.byteLength>16*1024*1024)throw Error("字体过大");return new Promise((a,i)=>{let c=new FileReader;c.onerror=i,c.onload=()=>a(String(c.result)),c.readAsDataURL(new Blob([o],{type:"font/woff2"}))})}async function dn(e,t){let n=/url\(\s*(['"]?)(\/dsh-folio\/(?:fonts\/[\w-]+|vendor\/fonts\/KaTeX_[\w-]+)\.woff2)\1\s*\)/g,r=new Set(Array.from(e.matchAll(n),a=>a[2]).filter(a=>a.startsWith("/dsh-folio/vendor/fonts/")||cn.test(a.slice(dr.length)))),o=new Map;return await Promise.all([...r].map(async a=>{try{o.set(a,await yo(a,t))}catch{t?.throwIfAborted()}})),{css:e.replace(n,(a,i,c)=>o.has(c)?"url("+o.get(c)+")":'local("")'),skipped:o.size!==r.size,licensed:o.size>0||e.includes("FolioKaTeX_")}}function pn({read:e,engine:t,catalog:n,signal:r},o){let a;return async function(c,l){r.throwIfAborted();let s=await e(c);r.throwIfAborted();let d=tt(t,s),p=d.root.querySelectorAll("details:not([open])");if(o&&p.length){for(let k of p)k.setAttribute("open","");d.frame.source=d.root.outerHTML}let f=document.createElement("div"),m="",w=!1,u=t.mount(f,{call:async()=>{throw Error("导出仅使用离线内容。")},reply:()=>!1},k=>{m=k.failure||"",w||=k.warnings.length>0},{readOnly:!0,offline:!0,collect:()=>{}}),b=0,g,y=new Promise((k,h)=>{g=()=>h(r.reason),r.addEventListener("abort",g,{once:!0}),b=window.setTimeout(()=>h(Error("静态排版超时，请重试。")),15e3)});try{u.update({...d.frame,catalog:n}),await Promise.race([u.settle(),y]),r.throwIfAborted();let k=f.shadowRoot,h=k.getElementById("vcp-root");if(m||!h)throw Error("有作品未能生成静态卡面。");if(h.querySelectorAll("*").length>=12e3)throw Error("单张作品过长，请减少内容后重试。");let A=k.querySelector('style[data-folio-layer="media"]'),P=/@font-face\s*\{[^}]*\}/g,q=A.textContent||"",j=q.match(P)?.join(`
`);j&&(A.textContent=q.replace(P,""),a??=await dn(j,r),w||=a.skipped),await Promise.race([Pt(f,r),y]),r.throwIfAborted();let re=j&&a?a.css:"";return await Promise.race([l({root:h,shadow:k,expandable:!!p.length,fonts:re,skipped:w}),y])}finally{clearTimeout(b),r.removeEventListener("abort",g),u.destroy(),f.remove()}}}var un=`Folio · 画页 | Font and math rendering notices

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
`;var fn=`body {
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
`;var mn=`MIT License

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
`;function ut(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;")}function gn(e){let t="margin:1rem;font:13px/1.6 system-ui,sans-serif",n=r=>'<pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+ut(r)+"</pre>";return'<details data-folio-code-license style="'+t+'"><summary>画页代码许可</summary><p>以下 MIT 许可仅适用于画页随文件提供的代码和样式，不涵盖作品内容或第三方资源。</p>'+n(mn)+"</details>"+(e?'<details data-folio-licenses style="'+t+'"><summary>字体与公式排版许可</summary>'+n(e)+"</details>":"")}var pr=[{name:"海湾",dark:"#153963",light:"#b3e7e2",sun:"#ffce71",hill:"#23688b"},{name:"林间",dark:"#174737",light:"#c5e7bb",sun:"#ffd580",hill:"#458275"},{name:"暮霞",dark:"#533558",light:"#f7d5c4",sun:"#fda471",hill:"#8c5579"}];function ur(e){let t=[];return e.cover&&t.push({type:"cover"}),e.contents&&t.push({type:"contents"}),e.chapters.forEach((n,r)=>t.push({type:"chapter",chapter:n,index:r})),t}function fr({dark:e,light:t,sun:n,hill:r}){return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 320" width="800" height="320" aria-hidden="true">
    <path fill="${t}" d="M0 0h800v320H0z"/>
    <circle fill="${n}" cx="569" cy="123" r="90"/>
    <path fill="${r}" d="M0 120Q132 59 315 187T800 94v226H0z"/>
    <path fill="${e}" d="M0 164Q155 108 343 228T800 139v181H0z"/>
    <path fill="none" stroke="${t}" stroke-width="3" d="M110 230h75m-50 14h117m326 27h80m-22-16h77"/>
    <path stroke="${e}" stroke-width="5" fill="none" stroke-linecap="round" d="M283 65q21 1 28 18q10-17 29-18m40-25q13 0 20 12q7-11 20-12"/>
  </svg>`}function ko(e,t){let n=[...t.querySelectorAll('style[data-folio-layer]:not([data-folio-layer="controls"])')].map(r=>r.textContent).join(`
`).replace(/<\/style/gi,"\\3c /style");for(let r of e.querySelectorAll("[data-folio-inspect],.vcp-mermaid-toolbar"))r.remove();return'<div class="card"><template shadowrootmode="open"><style>'+n+"</style><div data-folio-stage>"+e.outerHTML+"</div></template></div>"}async function hn(e,t){let{items:n}=e,r=pn(e,t);if(n.length<2||n.length>12||new Set(n.map(l=>l.id)).size!==n.length)throw Error("请选择 2 至 "+12+" 张不同的卡片。");let o=new Map,a=0,i="",c=!1;for(let l of n){let s=await r(l,({root:d,shadow:p,fonts:f,skipped:m})=>(i||=f,c||=m,new Blob([ko(d,p)])));if(a+=s.size,a+i.length>32*1024*1024)throw Error("作品集过大，请减少作品数量。");o.set(l.id,s)}return{cards:o,faces:i,skipped:c}}function bn(e,{cards:t,faces:n}){let r=ur(e),o=r.findIndex(d=>d.type==="contents"),a=ut(e.title),{dark:i,light:c}=e.ink,l=(d,p)=>`<a href="#p${d+1}">${p}</a>`,s=['<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">','<meta name="viewport" content="width=device-width,initial-scale=1">','<meta name="referrer" content="no-referrer">',`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; base-uri 'none'; form-action 'none'">`,`<title>${a}</title><style>${n}:root{--ink:${i};--mist:${c}}${fn}</style></head><body><main>`];for(let[d,p]of r.entries()){if(s.push(`<section id="p${d+1}" class="${p.type}">`),p.type==="cover")s.push(`<header><small>FOLIO　/　${e.chapters.length} 篇</small><h1>${a}</h1><p>${ut(e.subtitle)}</p></header>`,fr(e.ink));else if(p.type==="contents")s.push(`<small>${a}</small><h1>目录</h1><ol>`),r.forEach((f,m)=>{if(f.type!=="chapter")return;let w=e.numbers?`<b>${m+1}</b>`:"";s.push("<li>"+l(m,`<span>${ut(f.chapter.label)}</span>${w}`)+"</li>")}),s.push("</ol>");else{let f=t.get(p.chapter.work.id);if(!f)throw Error("请重新打开作品集。");s.push(`<small>${a}</small><h1>${ut(p.chapter.label)}</h1>`,f)}s.push('<nav aria-label="翻页">',d?l(d-1,"上一页"):"",e.cover&&d===o?l(0,"封面"):"",o>=0&&d>o?l(o,"目录"):"",e.numbers?`<span>${d+1} / ${r.length}</span>`:"<span></span>",d+1<r.length?l(d+1,p.type==="cover"?"开始阅读 →":"下一页"):l(0,"回到开头"),"</nav></section>")}return s.push("</main>",gn(n?un:void 0),"</body></html>"),new Blob(s,{type:"text/html;charset=utf-8"})}function So(e){let t=[],n=[0],r=0;function o(l){t.push(l),r+=typeof l=="string"?l.length:l.size}function a(...l){n.push(r),o(n.length-1+` 0 obj
`);for(let s of l)o(s);o(`
endobj
`)}let i=l=>3+3*l+" 0 R";o(`%PDF-1.4
`),a("<< /Type /Catalog /Pages 2 0 R >>"),a(`<< /Type /Pages /Count ${e.length} /Kids [${e.map((l,s)=>i(s)).join(" ")}] >>`);for(let[l,s]of e.entries()){let{width:d,height:p,jpeg:f,links:m}=s,w=595,u=Math.round(w*p/d),b=`q ${w} 0 0 ${u} 0 0 cm /Artwork Do Q`,g=l*3+4,y=m.map(({top:k,bottom:h,destination:A})=>{let P=q=>Math.round(u-q*w/rt);return`<< /Type /Annot /Subtype /Link /Rect [15 ${P(h)} ${w-15} ${P(k)}] /Border [0 0 0] /Dest [${i(A)} /Fit] >>`});a(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${u}]`,` /Resources << /XObject << /Artwork ${g} 0 R >> >> /Contents ${g+1} 0 R /Annots [${y.join(" ")}] >>`),a(`<< /Type /XObject /Subtype /Image /Width ${d} /Height ${p} /ColorSpace /DeviceRGB`,` /BitsPerComponent 8 /Filter /DCTDecode /Length ${f.size} >>
stream
`,f,`
endstream`),a(`<< /Length ${b.length} >>
stream
${b}
endstream`)}let c=r;o(`xref
0 ${n.length}
0000000000 65535 f 
`);for(let l of n.slice(1))o(String(l).padStart(10,"0")+` 00000 n 
`);return o(`trailer
<< /Root 1 0 R /Size ${n.length} >>
startxref
${c}
%%EOF
`),new Blob(t,{type:"application/pdf"})}var rt=840,Ro=1188,nt='system-ui, "PingFang SC", "Microsoft YaHei", sans-serif';function Rt(e,t,n,r,o,a,i,c=!1){let l=typeof Intl.Segmenter=="function"?Array.from(new Intl.Segmenter("zh").segment(t),d=>d.segment):Array.from(t),s;do{e.font="650 "+a+"px "+(c?'Charter, "Songti SC", SimSun, serif':nt),s=[""];for(let d of l){let p=s.length-1;s[p]&&e.measureText(s[p]+d).width>o?s.push(d):s[p]+=d}if(s.length<=i||a<=10)break;a-=1}while(!0);return s.forEach((d,p)=>e.fillText(d,n,r+p*a*1.35,o)),r+s.length*a*1.35}async function yn(e,t,n){let r=ur(e),o=r.findIndex(p=>p.type==="contents"),a=[],{dark:i,light:c}=e.ink,l=document.createElement("canvas"),s=0;try{for(let[p,f]of r.entries()){let g=function(P){l.width=Math.floor(rt*P),l.height=Math.floor(u*P);let q=l.getContext("2d",{alpha:!1});if(!q)throw Error("浏览器无法生成 PDF 页面。");if(l.height>8192&&(q.fillStyle="#fff",q.fillRect(0,l.height-1,1,1),q.getImageData(0,l.height-1,1,1).data[0]!==255))throw Error("页面超出绘图范围。");return q};var d=g;n.throwIfAborted();let m=f.type==="chapter"?t.get(f.chapter.work.id):void 0;if(f.type==="chapter"&&!m)throw Error("作品图像缺失，请重新打开作品集。");let w=m?760*m.height/m.width:0,u=Math.max(Ro,Math.ceil(200+w));if(u>17e3)throw Error("有作品过长，请改用离线 HTML。");let b=Math.min(2,16384/u,Math.sqrt(16e6/(rt*u))),y;try{y=g(b)}catch(P){if(u*b<=8192)throw P;y=g(8192/u)}let k=[];y.scale(l.width/rt,l.height/u),y.textBaseline="top";let h=f.type==="cover";if(y.fillStyle=h?c:"#fff",y.fillRect(0,0,rt,u),y.fillStyle=i,h){y.font="600 20px "+nt,y.fillText("FOLIO　/　"+e.chapters.length+" 篇",74,100);let P=Rt(y,e.title,74,288,692,66,4,!0);Rt(y,e.subtitle,74,P+28,692,25,3);let q=new Image;q.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(fr(e.ink)),await q.decode(),n.throwIfAborted(),y.drawImage(q,0,u-416,rt,336),y.fillRect(0,u-81,rt,82),y.fillStyle="#fff",y.font="600 18px "+nt,y.fillText("开始阅读 →",40,u-44),k.push({top:0,bottom:u,destination:1})}else if(y.font="500 16px "+nt,y.fillText(e.title,40,30,760),f.type==="contents")Rt(y,"目录",40,80,760,42,1),r.forEach((P,q)=>{if(P.type!=="chapter")return;let j=158+P.index*78;y.fillStyle="#dfe7ea",y.fillRect(40,j,760,1),y.fillStyle=i,Rt(y,P.chapter.label,40,j+13,680,20,2),e.numbers&&(y.textAlign="right",y.font="600 19px "+nt,y.fillText(String(q+1),800,j+13),y.textAlign="left"),k.push({top:j,bottom:j+78,destination:q})});else if(f.type==="chapter"&&m){Rt(y,f.chapter.label,40,64,760,24,2);let P=await createImageBitmap(m.blob);try{n.throwIfAborted(),y.imageSmoothingQuality="high",y.drawImage(P,40,138,760,w)}finally{P.close()}o>=0&&(y.font="600 16px "+nt,y.fillText("返回目录",40,u-44),k.push({top:u-60,bottom:u,destination:o}))}e.numbers&&(y.font="550 16px "+nt,y.textAlign="right",y.fillText(p+1+" / "+r.length,800,u-44));let A=await new Promise(P=>l.toBlob(P,"image/jpeg",.96));if(n.throwIfAborted(),!A||A.type!=="image/jpeg")throw Error("无法编码 PDF 页面，请改用离线 HTML。");if(s+=A.size,s>64*1024*1024)throw Error("PDF 文件过大，请减少作品数量。");a.push({width:l.width,height:l.height,jpeg:A,links:k})}return So(a)}finally{l.width=l.height=0}}var xn=`.fl-album {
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
`;var Ue=e=>Me(e.title,e.issue,e.branch);function vn({items:e,latest:t,refresh:n,engine:r,read:o,verifyCopies:a,catalog:i,authorize:c,onOrder:l,signal:s,back:d}){let[p,f]=N.useState(e),[m,w]=N.useState(()=>e.map(v=>v.id)),u=N.useMemo(()=>m.map(v=>p.find(Z=>Z.id===v)),[m,p]),[b,g]=N.useState(()=>new Map),y=N.useMemo(()=>new Map(t.map(v=>[v.id,v])),[t]),k=u.map((v,Z)=>({work:v,index:Z,next:y.get(v.id)})).filter(({work:v,next:Z})=>ve(Z)!==ve(v)),h=k.length>0,A=k.some(v=>!v.next),[P,q]=N.useState("我的作品集"),[j,re]=N.useState(""),[ne,E]=N.useState(pr[0]),[Q,le]=N.useState(!0),[ce,de]=N.useState(!0),[se,oe]=N.useState(!0),[ae,U]=N.useState(!1),[{target:ue,jump:M},H]=N.useReducer((v,Z)=>({target:Z,jump:v.jump+1}),{target:0,jump:0}),[x,W]=N.useState(),[X,B]=N.useState(),[fe,he]=N.useState(0),[ie,me]=N.useState(""),[pe,ke]=N.useState(),[Ne,Se]=N.useState(""),[D,J]=N.useState(""),ee=N.useRef(),$=N.useRef(null),O=N.useRef(),Y=N.useMemo(()=>({title:P.trim()||"我的作品集",subtitle:j.trim(),ink:ne,cover:Q,contents:ce,numbers:se,expanded:ae,chapters:u.map(v=>({work:v,label:b.get(v.id)?.trim()||Ue(v)}))}),[P,j,ne,Q,ce,se,ae,u,b]),T=Number(Q)+Number(ce),V=u.length+T,te=N.useCallback(async v=>{try{return await o(v)}catch(Z){throw s.aborted||n(),Z}},[o,n,s]);N.useLayoutEffect(()=>{if(W(void 0),me(""),h){ee.current?.abort(),ee.current=void 0,ke(void 0);return}let v=new AbortController,Z=AbortSignal.any([v.signal,s]);return hn({items:p,engine:r,catalog:i,read:te,signal:Z},ae).then(G=>{Z.aborted||W(G)},G=>{Z.aborted||me(ge(G,"暂时无法读取作品。"))}),()=>v.abort()},[p,r,te,i,s,ae,fe,h]),N.useLayoutEffect(()=>{if(Se(""),J(""),B(void 0),!x||s.aborted)return;let v="",Z=setTimeout(()=>{if(!s.aborted)try{let G=bn(Y,x);v=URL.createObjectURL(G),B({book:Y,blob:G,url:v})}catch(G){me(ge(G,"无法生成作品集，请重试。"))}},130);return()=>{clearTimeout(Z),v&&URL.revokeObjectURL(v)}},[Y,x,s]);function ye(v,Z){if(ee.current||h)return;let G=pt(m,v,Z);m!==G&&(O.current={index:v+Z,button:Z===1?"down":"up"},w(G),l(G),H(T+v+Z))}N.useLayoutEffect(()=>{let v=O.current;if(!v)return;let Z=$.current?.children[v.index],G=Z?.querySelector('[data-album="'+v.button+'"]:enabled'),Ae=Z?.querySelector("[data-album=pick]");(G||Ae)?.focus(),O.current=void 0},[u]),N.useLayoutEffect(()=>()=>ee.current?.abort(),[]);async function xe(v){if(h||ee.current||!X||X.book!==Y||s.aborted)return;let Z=ee.current=new AbortController,G=AbortSignal.any([s,Z.signal]);ke(v),J(""),Se("正在核对作品…");try{await c(),G.throwIfAborted();let Ae=X.blob,Re=!!x?.skipped;if(v==="pdf"){let Xe=await(await(0,wn.exporting)()).posterCards({items:u,read:te,engine:r,catalog:i,signal:G},ae,jt=>{G.aborted||Se("正在绘制 "+jt+" / "+u.length)},"pdf");G.throwIfAborted(),Se("正在生成 PDF…"),Ae=await yn(Y,Xe,G),Re=[...Xe.values()].some(jt=>jt.skipped)}G.throwIfAborted(),await c(),G.throwIfAborted(),await a(p,G),G.throwIfAborted(),Qe(Ae,Xt(Y.title)+"."+v),Se(Re?"已导出，部分资源未能呈现，请核对文件。":"已导出整本 "+v.toUpperCase()+" · "+V+" 页")}catch(Ae){if(G.aborted)return;Se(""),J(ge(Ae,"导出失败，请重试。"))}finally{ee.current===Z&&(ee.current=void 0,G.aborted||ke(void 0))}}function K(){ee.current?.abort(),ee.current=void 0,Se("已取消导出。"),ke(void 0)}return N.createElement("div",{className:"fl-album"},N.createElement("style",null,xn),N.createElement("div",{className:"fa-grid"},N.createElement("section",{className:"fa-config","aria-label":"作品集设置"},N.createElement("h3",null,"装帧"),N.createElement("label",{className:"fa-line"},"作品集名称",N.createElement("input",{"data-album":"title",value:P,maxLength:48,placeholder:"我的作品集",disabled:!!pe,onChange:v=>{q(v.target.value),H(0)}})),Q&&N.createElement("label",{className:"fa-line"},"封面副标题",N.createElement("input",{"data-album":"subtitle",value:j,maxLength:72,disabled:!!pe,placeholder:"可填作者、日期或一句话",onChange:v=>{re(v.target.value),H(0)}})),N.createElement("div",{className:"fa-palette",role:"group","aria-label":"主题色"},pr.map(v=>N.createElement("button",{key:v.name,type:"button","aria-pressed":ne===v,disabled:!!pe,onClick:()=>{E(v),H(0)}},N.createElement("i",{style:{background:"linear-gradient(135deg,"+v.light+" 50%,"+v.dark+" 50%)"}}),v.name))),N.createElement("div",{className:"fa-switches"},N.createElement("label",null,N.createElement("input",{type:"checkbox","data-album":"cover",disabled:!!pe,checked:Q,onChange:v=>{le(v.target.checked),H(0)}}),"封面"),N.createElement("label",null,N.createElement("input",{type:"checkbox","data-album":"contents",disabled:!!pe,checked:ce,onChange:v=>{de(v.target.checked),H(Number(Q))}}),"目录"),N.createElement("label",null,N.createElement("input",{type:"checkbox","data-album":"numbers",disabled:!!pe,checked:se,onChange:v=>oe(v.target.checked)}),"页码"),N.createElement("label",null,N.createElement("input",{type:"checkbox","data-album":"expanded",disabled:!!pe,checked:ae,onChange:v=>{U(v.target.checked),H(Math.max(T,ue))}}),"展开折叠内容")),N.createElement("h3",null,"章节与顺序",N.createElement("small",null,"每张作品一章")),N.createElement("ol",{ref:$},u.map((v,Z)=>N.createElement("li",{key:v.id,"data-work":v.id,onKeyDown:G=>{pe||G.nativeEvent.isComposing||!G.altKey||!["ArrowUp","ArrowDown"].includes(G.key)||(G.preventDefault(),ye(Z,G.key==="ArrowDown"?1:-1))}},N.createElement("button",{type:"button","data-album":"pick",disabled:h,title:"预览本章","aria-label":"预览第 "+(Z+1)+" 章",onClick:()=>H(Z+T)},Z+1),N.createElement("input",{"data-album":"chapter","aria-label":"第 "+(Z+1)+" 章名称",value:b.get(v.id)??Ue(v),title:Ue(v),placeholder:Ue(v),maxLength:100,disabled:!!pe,onChange:G=>{g(new Map(b).set(v.id,G.target.value)),H(Z+T)}}),[-1,1].map(G=>N.createElement("button",{key:G,type:"button","data-album":G===1?"down":"up","aria-label":(G===1?"下移":"上移")+"第 "+(Z+1)+" 章",title:G===1?"下移 (Alt+↓)":"上移 (Alt+↑)",disabled:!!pe||h||!u[Z+G],onClick:()=>ye(Z,G)},N.createElement(mr.Icon,{name:"down"})))))),N.createElement("small",null,"点击序号预览。章节名称只用于本次导出。")),N.createElement("section",{className:"fa-preview","aria-label":"作品集预览"},N.createElement("h3",null,"离线预览",N.createElement("small",null,"共 ",V," 页"),Q&&!h&&N.createElement("button",{type:"button",className:"fl-link",onClick:()=>H(0)},"封面"),ce&&!h&&N.createElement("button",{type:"button",className:"fl-link",onClick:()=>H(Number(Q))},"目录")),h?N.createElement("div",{className:"fl-empty",role:"alert","data-album":"changes"},N.createElement("strong",null,"所选作品有变化，已暂停导出"),k.map(({work:v,index:Z,next:G})=>N.createElement("p",{key:v.id},"第 ",Z+1," 章《",Ue(v),"》",G?Ue(G)===Ue(v)?"已更新":"已更名为《"+Ue(G)+"》":"已删除或暂时不可用")),A?N.createElement(N.Fragment,null,N.createElement("p",null,"缺少章节，无法导出整本。返回作品库后，本次装帧和章名将清空。"),N.createElement("button",{type:"button",onClick:d},"返回作品库重选")):N.createElement(N.Fragment,null,N.createElement("p",null,"保留装帧、顺序和自定章名，默认章名随作品更新。"),N.createElement("button",{type:"button","data-album":"accept",onClick:()=>{f(p.map(v=>y.get(v.id))),H(T+k[0].index)}},"使用新版并预览"))):ie?N.createElement("div",{className:"fl-empty",role:"alert"},ie,N.createElement("button",{type:"button","data-album":"retry",onClick:()=>he(v=>v+1)},"重试")):X?N.createElement("iframe",{sandbox:"",referrerPolicy:"no-referrer",title:"作品集离线预览","data-album":"preview",key:M,src:X.url+"#p"+(ue+1)}):N.createElement("div",{className:"fl-empty",role:"status"},"正在排版…")),N.createElement("footer",{className:"fa-export"},D?N.createElement("p",{role:"alert"},D):N.createElement("p",{role:"status"},Ne||(x?.skipped?"部分资源未能呈现，请核对预览。":"HTML 可翻页和展开正文。PDF 为静态图像，按设置展开。")),pe?N.createElement("button",{type:"button","data-album":"cancel",onClick:K},"取消导出"):["html","pdf"].map(v=>N.createElement("button",{type:"button",key:v,disabled:h||!X||!!ie,className:v==="html"?"fl-main":"","data-album":v,onClick:()=>{xe(v)}},N.createElement(mr.Icon,{name:"export"}),v==="html"?"离线 HTML":"多页 PDF")))))}var _=Ie(require("react"),1),gr=require("folio:assets"),hr=require("folio:icon");var kn=`.fl-collage {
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
`;function Sn(e){let{signal:t}=e;if(_.useSyncExternalStore(o=>(t.addEventListener("abort",o),()=>t.removeEventListener("abort",o)),()=>t.aborted))return null;let r=e.items.map(o=>o.id+"."+o.revision).join("/");return _.createElement(No,{key:r,...e})}function No({items:e,engine:t,catalog:n,read:r,verifyCopies:o,authorize:a,signal:i}){let[c,l]=_.useState(e),[s,d]=_.useState(16),[p,f]=_.useState(!1),[m,w]=_.useState(!1),[u,b]=_.useState(),[g,y]=_.useState(),[k,h]=_.useState(""),[A,P]=_.useState(0),[q,j]=_.useState(0),[re,ne]=_.useState(""),[E,Q]=_.useState(""),[le,ce]=_.useState(!1),de=_.useRef(!1),se=_.useRef(null),oe=_.useRef();_.useLayoutEffect(()=>{let x=new AbortController,W=AbortSignal.any([x.signal,i]);b(void 0),ne(""),j(0);async function X(){try{let B=await(0,gr.exporting)();W.throwIfAborted();let fe=await B.posterCards({items:e,engine:t,catalog:n,read:r,signal:W},p,j);if(W.aborted)return;w([...fe.values()].some(he=>he.expandable)),b(fe)}catch(B){W.aborted||ne(ge(B,"未能生成卡片，请重试"))}}return X(),()=>x.abort()},[e,t,n,r,i,p,A]),_.useLayoutEffect(()=>{if(y(void 0),Q(""),!u||i.aborted)return;ne("");let x=new AbortController,W=AbortSignal.any([x.signal,i]),X=window.setTimeout(async()=>{try{let fe=await(await(0,gr.exporting)()).posterPng(c.map(ie=>u.get(ie.id)),s,W);if(W.aborted)return;let he=URL.createObjectURL(fe.blob);W.addEventListener("abort",()=>URL.revokeObjectURL(he),{once:!0}),y({...fe,url:he,signal:W})}catch(B){W.aborted||ne(ge(B,"未能拼成长图，请重试"))}},110);return()=>{clearTimeout(X),x.abort()}},[c,s,u,i]);function ae(x,W){if(de.current)return;let X=pt(c,x,W);X!==c&&(oe.current={index:x+W,direction:W},l(X))}_.useLayoutEffect(()=>{if(!oe.current)return;let{index:x,direction:W}=oe.current,X=se.current?.children[x],B=W>0?"down":"up";(X?.querySelector('[data-move="'+B+'"]:enabled')||X?.querySelector("button:enabled"))?.focus(),oe.current=void 0},[c]);let U=g&&k===g.url&&!re;async function ue(){if(!(!U||de.current||g.signal.aborted)){de.current=!0,ce(!0),Q("");try{if(await a(),await o(e,g.signal),g.signal.aborted)return;Qe(g.blob,"画页长图.png"),Q("已导出长图")}catch(x){g.signal.aborted||Q(ge(x,"导出失败，请重试"))}finally{de.current=!1,i.aborted||ce(!1)}}}let M=u?"正在拼接…":"正在生成 "+q+" / "+c.length,H=g&&(g.scaled?"已缩小 · ":"")+g.width+" × "+g.height+" px";return _.createElement("div",{className:"fl-collage"},_.createElement("style",null,kn),_.createElement("div",{className:"fl-composer"},_.createElement("section",{className:"fl-settings","aria-label":"长图设置"},_.createElement("h3",null,"拼接顺序",_.createElement("small",null,c.length," 张")),_.createElement("ol",{className:"fl-order",ref:se},c.map((x,W)=>{let X=Me(x.title,x.issue,x.branch);return _.createElement("li",{key:x.id,"data-work":x.id,onKeyDown:B=>{!B.altKey||!["ArrowUp","ArrowDown"].includes(B.key)||(B.preventDefault(),B.stopPropagation(),ae(W,B.key==="ArrowUp"?-1:1))}},_.createElement("span",{"aria-hidden":"true"},W+1),_.createElement("strong",{title:X},X),[-1,1].map(B=>{let fe=B>0?"下移":"上移";return _.createElement("button",{key:B,type:"button","data-move":B>0?"down":"up",title:fe+(B>0?" (Alt+↓)":" (Alt+↑)"),"aria-keyshortcuts":B>0?"Alt+ArrowDown":"Alt+ArrowUp","aria-label":fe+"第 "+(W+1)+" 张，"+X,disabled:le||!c[W+B],onClick:()=>ae(W,B)},_.createElement(hr.Icon,{name:"down",size:18}))}))})),_.createElement("label",{className:"fl-gap"},"卡片间距",_.createElement("span",null,s," px"),_.createElement("input",{type:"range","aria-label":"卡片间距","aria-valuetext":s+" 像素",min:0,max:64,value:s,disabled:le,onChange:x=>d(x.currentTarget.valueAsNumber)})),m&&_.createElement("label",{className:"fl-disclosures"},_.createElement("input",{type:"checkbox","aria-label":"展开折叠内容",checked:p,disabled:le,onChange:x=>f(x.currentTarget.checked)}),"展开折叠内容"),_.createElement("button",{type:"button","data-export":"poster",disabled:!U||le,onClick:ue},_.createElement(hr.Icon,{name:"export"}),le?"正在导出…":"导出长图 PNG"),_.createElement("p",{role:"status"},E||(g?.skipped?"部分资源未能呈现，请核对预览。":"仅导出预览中的静态内容。"))),_.createElement("section",{className:"fl-poster","aria-label":"长图预览",tabIndex:0},_.createElement("h3",null,"长图预览",_.createElement("small",{role:"status"},!re&&(U?H:M))),re&&_.createElement("p",{role:"alert"},re,_.createElement("button",{type:"button",onClick:()=>P(x=>x+1)},"重试")),g&&!re&&_.createElement("img",{alt:c.map(x=>Me(x.title,x.issue,x.branch)).join("、"),src:g.url,width:g.width,height:g.height,draggable:!1,onLoad:()=>h(g.url),onError:()=>{g.signal.aborted||ne("浏览器无法显示长图，请减少卡片后重试")}}))))}var S=Ie(require("react"),1);var De=require("folio:icon"),Tn=require("folio:assets");var ft=require("folio:registry");function br(e,t){let n=e.designFrom?t.find(r=>r.key===e.designFrom):e;if(n)return n;if(e.designOrigin)return{...e,origin:e.designOrigin}}function yr({selection:e,scope:t,work:n,items:r}){let o=br(n,r);if(o?.origin?.scope!==(0,ft.fingerprint)(t))return[];let a=e.library.saved(t),i=e.registry.entries(t).map(p=>p.card),c=Nt(o,t,i,a,r);if(!c)return[];if(!n.designFrom&&!n.designOrigin)return[c];let l=c.edition?.series,s=(0,ft.originOf)(c),d=a.filter(p=>l?p.edition?.series===l:(0,ft.sameOrigin)(s,p.edition?.origin));return new Set(d.map(p=>p.edition?.series)).size>1?[c]:[c,...d.filter(p=>p.id!==c.id).sort((p,f)=>f.edition.issue-p.edition.issue)]}function Rn(e){let{selection:t,scope:n,close:r,work:o,frame:a,parentId:i}=e;if(t.isBot(n)||!t.navigation.isCurrent(n))return!1;let c=yr(e),l=i?c.find(s=>s.edition?.id===i):c[0];return!l||l.frame.streaming||a.streaming?!1:(r(),t.openReuse({mode:"next",scope:n,card:l,design:{frame:a,title:o.title}}),!0)}function Cn({original:e,selection:t,scope:n,close:r,extra:o,initial:a,latest:i,items:c,viewer:l,current:s,authorize:d,save:p,remove:f,locate:m,visit:w,open:u,trend:b,revise:g,back:y}){let[k,h]=S.useState(a),[A,P]=S.useState(e.title),[q,j]=S.useState(e.category),[re,ne]=S.useState(e.tags.join("，")),[E,Q]=S.useState(e.sourceName),[le,ce]=S.useState(!1),[de,se]=S.useState(!1),[oe,ae]=S.useState(""),[U,ue]=S.useState(""),[M,H]=S.useState(""),[x,W]=S.useState(""),[X,B]=S.useState(0),fe=S.useRef(),he=S.useRef(),ie=!!a,me=!ie&&ve(i)!==ve(e),pe=e.origin?.scope===s,[ke,Ne]=S.useState(""),Se={selection:t,scope:n,work:e,items:c},D=br(e,c)?.origin,J=!!(e.designFrom||e.designOrigin),ee=!ie&&J?yr(Se):[],$=!!k&&/data-folio-(?:trend|bars)\s*=/i.test(k.source),O=!ie&&$&&D?.scope===s,Y=Rr(re),T=le||A!==e.title||q!==e.category||re!==e.tags.join("，")||E!==e.sourceName,V=A.trim()?Y.some(K=>K.length>24)?"每个标签最多 24 个字符。":Y.length>12?"每张作品最多 12 个标签。":"":"请填写作品名称。",te=S.useMemo(()=>ie&&!le&&Nr(c,e),[ie,le,c,e]),ye=S.useMemo(()=>Array.from(new Set(c.map(K=>K.category).filter(Boolean))).slice(0,100),[c]);S.useLayoutEffect(()=>()=>he.current?.abort(),[me]),S.useEffect(()=>{if(ie||me)return;let K=!0;return ae(""),l.read(e).then(v=>{K&&h(v)},v=>{K&&ae(ge(v,"预览读取失败。"))}),()=>{K=!1}},[l.read,e,ie,me,X]);async function xe(K){if(he.current||me)return;let v=he.current=new AbortController;W(K),H(""),ue("");try{if(K==="save"){let Z={...e,title:A.trim(),category:q.trim(),tags:Y,sourceName:E.trim()};await p(le?at(Z):Z,v.signal,a)}else if(K==="remove")await f(e,v.signal);else{if(await d(),v.signal.aborted)return;if(K==="next"){let Re=await l.read(e);if(v.signal.aborted)return;Rn({...Se,close:r,frame:Re,parentId:ke})||H("来源未加载、已更改或无法唯一定位。请先在来源会话中加载原卡或期次。");return}if(K==="visit"){!await w?.(v.signal)&&!v.signal.aborted&&H("暂时无法打开来源会话，已保留此副本。");return}if(K==="source"){m(e)||H("来源未加载、已更改或无法唯一定位。作品库中的副本仍可用。");return}let Z=await(0,Tn.exporting)(),G=fe.current;if(!G||v.signal.aborted||(await G.stable,v.signal.aborted))return;let Ae=await Z.save(G.host,K,Me(e.title,e.issue,e.branch),v.signal,()=>l.verifyCopies([e],v.signal));v.signal.aborted||ue(Ae?"已导出，部分资源未能嵌入。":"已导出 "+K.toUpperCase())}}catch(Z){v.signal.aborted||H(ge(Z,"操作失败，已保留当前内容。"))}finally{he.current=void 0,v.signal.aborted||W("")}}return me?S.createElement("section",{className:"fl-paper fl-empty"},S.createElement(De.Icon,{name:"refresh",size:30}),S.createElement("p",{role:"status"},i?"作品已在其他窗口或设备修改。":"作品已从作品库删除。"),S.createElement("button",{type:"button",onClick:()=>i?u(i):y()},i?"查看最新版本":"返回作品库")):S.createElement("section",{className:"fl-detail"},S.createElement("div",{className:"fl-paper"},k?S.createElement(Ze,{...l,frame:k,handle:fe}):S.createElement("div",{className:"fl-empty",role:"status"},oe||"正在读取作品…",oe&&S.createElement("button",{type:"button",onClick:()=>B(X+1)},"重试"))),S.createElement("div",{className:"fl-inspector"},S.createElement("form",{onSubmit:K=>{K.preventDefault(),!me&&!x&&!te&&!V&&!de&&xe("save")}},S.createElement("fieldset",{disabled:!!x||me||de},S.createElement("legend",null,ie?"保存独立副本":"作品信息"),Ve(e)&&S.createElement("span",{className:"fl-issue"},Ve(e)),ie&&S.createElement("p",null,"仅存入这张卡片的静态版式、正文和读数。脚本、快捷回复、表单及外部资源不会保留。"),S.createElement("label",null,"作品名称",S.createElement("input",{"data-library":"name",required:!0,maxLength:80,value:A,onChange:K=>P(K.currentTarget.value)})),S.createElement("label",null,"分类",S.createElement("input",{"data-library":"edit-category",list:"fl-categories",maxLength:24,placeholder:"例如，周报",value:q,onChange:K=>j(K.currentTarget.value)})),S.createElement("datalist",{id:"fl-categories"},ye.map(K=>S.createElement("option",{value:K,key:K}))),S.createElement("label",null,"标签",S.createElement("input",{"data-library":"tags",maxLength:400,placeholder:"用逗号分隔，例如，海岛，投递量",value:re,onChange:K=>ne(K.currentTarget.value)})),!!Y.length&&S.createElement("div",{className:"fl-tags"},Y.map(K=>S.createElement("span",{key:K},K))),e.origin?S.createElement(S.Fragment,null,S.createElement("div",{className:"fl-from"},S.createElement("strong",null,"来源"),S.createElement("span",null,pe?"当前会话":"其他会话"," · ",e.origin.edition?"已存期次":"原卡"),!ie&&pe&&!le&&S.createElement("button",{type:"button",className:"fl-link","data-library":"trace",onClick:()=>{xe("source")}},S.createElement(De.Icon,{name:"locate",size:14}),e.origin.edition?"查看来源期次":"回到原文"),!ie&&!pe&&!le&&w&&S.createElement("button",{type:"button",className:"fl-link","data-library":"visit",onClick:()=>{xe("visit")}},S.createElement(De.Icon,{name:"locate",size:14}),"打开来源会话")),!le&&S.createElement("input",{"data-library":"source-name","aria-label":"来源名称",value:E,maxLength:60,placeholder:"来源名称，可填写会话名",onChange:K=>Q(K.currentTarget.value)}),!pe&&!le&&S.createElement("p",null,"切回来源会话后，可在这里定位原卡或已存期次。"),S.createElement("label",{className:"fl-unlink"},S.createElement("input",{"data-library":"detach",type:"checkbox",checked:le,onChange:K=>ce(K.currentTarget.checked)}),ie?"不保存来源关联":"解除来源关联"),le&&S.createElement("p",{className:"fl-warning"},"保存后将移除来源名称和系列关系，此副本不再参与多期趋势。")):J?S.createElement(S.Fragment,null,S.createElement("p",null,D?"已保留设计来源，可沿用此版式。设计版本不计入系列读数。":"这张作品与其他设计版本关联。"),S.createElement("label",{className:"fl-unlink"},S.createElement("input",{type:"checkbox","data-library":"detach",checked:le,onChange:K=>ce(K.currentTarget.checked)}),"解除设计关联"),le&&S.createElement("p",{className:"fl-warning"},"保存后将移除这份作品的设计来源和版本关联。")):S.createElement("p",null,"已解除来源关联")),ie?S.createElement("p",null,S.createElement(De.Icon,{name:"shield",size:14})," 保存在当前 DSH 实例中，能使用作品库的人都可以查看、修改或删除作品。切换或退出账户不会移除作品。"):S.createElement("p",null,"存入时间 · ",new Date(e.created).toLocaleString("zh-CN",{hour12:!1})),te&&S.createElement("p",{className:"fl-warning"},"已在作品库中。",S.createElement("button",{type:"button",className:"fl-link","data-library":"existing",onClick:()=>u(te)},"打开已有作品")),V&&S.createElement("p",{className:"fl-error"},V),M&&S.createElement("p",{role:"alert",className:"fl-error"},M),U&&S.createElement("p",{role:"status"},U),!de&&S.createElement("button",{className:"fl-main fl-submit",type:"submit","data-library":"save",disabled:!!(te||me||V||x)},S.createElement(De.Icon,{name:"check"}),x==="save"?"正在保存…":ie?"存入作品库":"保存修改")),!ie&&!de&&J&&$&&D&&(D.scope!==s?S.createElement("p",null,"在来源会话打开这张作品，可沿用版式做下一期。"):ee.length>1?S.createElement("label",null,"沿用此版式，选择数据来源",S.createElement("select",{style:{width:"100%",marginTop:6},"data-library":"parent",value:ke,disabled:!!x||T,onChange:K=>Ne(K.currentTarget.value)},ee.map(({edition:K},v)=>S.createElement("option",{key:v,value:v?K.id:""},v?"第 "+K.issue+" 期 · "+(K.branch?"分支 "+K.branch:"主线"):"改版时的原卡"+(e.issue?" · 第 "+e.issue+" 期":""))))):null),!ie&&!me&&(de?S.createElement("div",{role:"alert",className:"fl-confirm"},S.createElement("strong",null,"从作品库删除《",e.title,"》？"),S.createElement("p",null,"将永久删除此副本。原消息、已存期次、模板和其他作品会保留。"),S.createElement("button",{type:"button",disabled:!!x,"data-library":"cancel-delete",onClick:()=>se(!1)},"取消"),S.createElement("button",{type:"button",disabled:!!x,className:"fl-danger","data-library":"confirm-delete",onClick:()=>{xe("remove")}},"确认删除")):S.createElement("div",{className:"fl-tools"},S.createElement("button",{type:"button","data-library":"revise",disabled:!!x||!k||T,title:T?"请先保存作品信息":"修改选中区域并另存新版",onClick:()=>k&&g(k)},S.createElement(De.Icon,{name:"spark"}),"局部创作"),O&&S.createElement("button",{type:"button","data-library":"next",disabled:!!x||T,title:T?"请先保存作品信息":"使用此版式和所选期次的读数",onClick:()=>{xe("next")}},S.createElement(De.Icon,{name:"plus"}),J?"沿用版式续作":"做下一期"),!!b&&S.createElement("button",{type:"button","data-library":"trend",disabled:!!x,onClick:b},S.createElement(De.Icon,{name:"trend"}),"多期趋势"),["html","png"].map(K=>S.createElement("button",{type:"button",key:K,"data-library":K,disabled:!k||!!x,onClick:()=>{xe(K)}},S.createElement(De.Icon,{name:K}),K.toUpperCase())),S.createElement("button",{type:"button","data-library":"delete",className:"fl-danger",disabled:!!x,onClick:()=>se(!0)},S.createElement(De.Icon,{name:"trash"}),"删除"))),!ie&&!me&&!de&&!x&&!T&&o&&S.createElement("div",{className:"fl-tools"},o)))}var R=Ie(require("react"),1),Ee=require("folio:icon");var xr=36;function Ao(e,t){let n=new Map,r=new Map,o=new Map;for(let c of e){let l="c:"+Te(c.category),s=n.get(l)||{title:c.category||"未分类",count:0};s.count++,n.set(l,s);for(let p of c.tags)r.has(Te(p))||r.set(Te(p),p);let d=c.origin?.scope||"detached";o.has(d)||o.set(d,c.origin?(d===t?"当前会话 · ":"")+(c.sourceName||"会话 "+d.slice(0,6)):"已解除关联")}let a=new Set,i=new Set;for(let c of o.values())a.has(c)&&i.add(c),a.add(c);for(let[c,l]of o)i.has(l)&&c!=="detached"&&o.set(c,l+" · "+c.slice(0,5));return{categories:[...n],tags:[...r],sessions:o}}function En(e,t,n,r){if(r||e.length<=n)return e;let o=e.slice(0,n);if(t&&!o.some(([a])=>a===t)){let a=e.find(([i])=>i===t);a&&o.push(a)}return o}var Nn="(max-width:860px)",Io=()=>matchMedia(Nn).matches;function Mo(e){let t=matchMedia(Nn);return t.addEventListener("change",e),()=>t.removeEventListener("change",e)}function An({items:e,viewer:t,current:n,filter:r,search:o,page:a,turn:i,selected:c,choose:l,open:s,compare:d,compose:p,refresh:f,offset:m}){let{categories:w,tags:u,sessions:b}=R.useMemo(()=>Ao(e,n),[e,n]),g=R.useMemo(()=>Tr(e,r.order),[e,r.order]),y=R.useMemo(()=>g(r),[g,r]),k=Math.max(1,Math.ceil(y.length/xr)),h=Math.min(a,k-1),A=R.useRef(null),[P,q]=R.useState(!1),[j,re]=R.useState(!1),[ne,E]=R.useState(!1),Q=R.useSyncExternalStore(Mo,Io),le=R.useRef(null),ce=R.useRef(null);R.useLayoutEffect(()=>{if(!P)return;if(!Q){q(!1);return}let M=le.current,H=M?.closest("section");H&&(H.inert=!0),ce.current?.querySelector("button")?.focus();let x=W=>{W.key!=="Escape"||W.isComposing||(W.preventDefault(),W.stopPropagation(),q(!1))};return window.addEventListener("keydown",x,!0),()=>{window.removeEventListener("keydown",x,!0),H&&(H.inert=!1),M?.isConnected&&M.focus({preventScroll:!0})}},[P,Q]);let de=!!(r.category||r.source||r.tag),se=c.length,oe=h*xr;R.useLayoutEffect(()=>{A.current&&(A.current.scrollTop=m.current)},[h,r,m]);function ae(M){m.current=0,o({...r,...M}),i(0),A.current&&(A.current.scrollTop=0)}R.useLayoutEffect(()=>{let M=w.some(([W])=>W===r.category)?r.category:"",H=u.some(([W])=>W===r.tag)?r.tag:"",x=b.has(r.source)?r.source:"";(M!==r.category||H!==r.tag||x!==r.source)&&ae({category:M,tag:H,source:x})},[w,u,b,r]);function U(M){m.current=0,i(M),A.current?.focus()}let ue=(M,H,x)=>R.createElement("button",{type:"button",key:M,"data-library":"category","aria-pressed":r.category===M,onClick:()=>ae({category:r.category===M?"":M})},R.createElement(Ee.Icon,{name:M?"folder":"stack"}),R.createElement("span",null,H),R.createElement("small",null,x));return e.length?R.createElement("div",{className:"fl-gallery"},P&&Q&&R.createElement("div",{"aria-hidden":"true",className:"fl-curtain",onClick:()=>q(!1)}),R.createElement("div",{className:"fl-filters",ref:ce,"data-open":P||void 0},(!Q||P)&&R.createElement(R.Fragment,null,R.createElement("div",{className:"fl-facet"},R.createElement("strong",null,"分类"),ue("","全部作品",e.length),En(w,r.category,18,ne).map(([M,{title:H,count:x}])=>ue(M,H,x)),w.length>18&&R.createElement("button",{type:"button",className:"fl-link","data-library":"more-categories","aria-expanded":ne,onClick:()=>E(!ne)},ne?"收起分类":"全部 "+w.length+" 个分类")),R.createElement("label",{className:"fl-facet"},"来源",R.createElement("select",{"aria-label":"筛选来源","data-library":"source",value:r.source,onChange:M=>ae({source:M.currentTarget.value})},R.createElement("option",{value:""},"所有会话"),[...b].map(([M,H])=>R.createElement("option",{key:M,value:M},H)))),!!u.length&&R.createElement("div",{className:"fl-facet"},R.createElement("strong",null,"标签"),R.createElement("div",{className:"fl-tags"},En(u,r.tag,36,j).map(([M,H])=>R.createElement("button",{type:"button",key:M,"data-library":"tag","aria-pressed":r.tag===M,onClick:()=>ae({tag:r.tag===M?"":M})},H))),u.length>36&&R.createElement("button",{type:"button",className:"fl-link","data-library":"more-tags","aria-expanded":j,onClick:()=>re(!j)},j?"收起标签":"全部 "+u.length+" 个标签")),de&&R.createElement("button",{type:"button",className:"fl-link",onClick:()=>ae({source:"",category:"",tag:""})},"清除筛选"),R.createElement("button",{type:"button",className:"fl-filter-done fl-main",onClick:()=>q(!1)},"查看 ",y.length," 张作品"))),R.createElement("section",{className:"fl-list"},R.createElement("div",{className:"fl-bar"},R.createElement("label",{className:"fl-search"},R.createElement(Ee.Icon,{name:"search",size:17}),R.createElement("input",{type:"search","aria-label":"搜索作品库","data-library":"search",value:r.text,placeholder:"搜索标题、指标、标签或来源",onChange:M=>ae({text:M.currentTarget.value})})),R.createElement("button",{type:"button","data-library":"filters",ref:le,"aria-expanded":P,"data-active":de||void 0,onClick:()=>q(!P)},R.createElement(Ee.Icon,{name:"sliders"}),"筛选",de?" ·":""),R.createElement("select",{"aria-label":"排列方式","data-library":"sort",value:r.order,onChange:M=>ae({order:M.currentTarget.value})},R.createElement("option",{value:"newest"},"最新存入"),R.createElement("option",{value:"oldest"},"最早存入"),R.createElement("option",{value:"updated"},"最近修改"),R.createElement("option",{value:"title"},"按标题")),R.createElement("button",{type:"button","data-library":"refresh",title:"重新读取","aria-label":"重新读取",onClick:f},R.createElement(Ee.Icon,{name:"refresh"}))),R.createElement("div",{className:"fl-results",tabIndex:-1,ref:A,onScroll:M=>{m.current=M.currentTarget.scrollTop}},(r.text||de)&&!!y.length&&R.createElement("div",{className:"fl-count"},R.createElement("span",null,"找到 ",y.length," 张作品"),R.createElement("button",{type:"button",className:"fl-link",onClick:()=>ae(ot)},"清除筛选")),y.length?R.createElement("div",{className:"fl-grid"},y.slice(oe,oe+xr).map(M=>{let H=c.indexOf(M.id),x=Ve(M);return R.createElement("article",{className:"fl-tile","data-work":M.id,"data-issue":M.issue,"data-selected":H>=0||void 0,key:M.id,"aria-label":M.title},R.createElement("button",{type:"button","data-library":"view",className:"fl-card",onClick:()=>s(M)},R.createElement(jr,{work:M,viewer:t}),R.createElement("span",{className:"fl-card-text"},R.createElement("strong",{title:M.title},qe(M)),R.createElement("small",null,[x,M.summary||M.metrics[0]||M.sourceName||"静态卡片"].filter(Boolean).join(" · ")))),R.createElement("button",{type:"button","data-library":"pick",className:"fl-pick","aria-pressed":H>=0,"aria-label":(H>=0?"取消选择 ":"选择 ")+M.title,disabled:H<0&&se>=12,onClick:()=>l(H<0?[...c,M.id]:c.filter(W=>W!==M.id))},H<0?R.createElement(Ee.Icon,{name:"plus",size:15}):H+1),R.createElement("div",{className:"fl-caption"},R.createElement("span",{title:[M.category,...M.tags].filter(Boolean).join(" · ")},M.category||"未分类",M.tags.length?" · #"+M.tags.join(" #"):""),M.series&&R.createElement("button",{type:"button",className:"fl-link","data-library":"trend",onClick:()=>d(M)},R.createElement(Ee.Icon,{name:"trend",size:14}),"趋势")))})):R.createElement("div",{className:"fl-empty","data-library":"no-match"},R.createElement(Ee.Icon,{name:"search",size:26}),R.createElement("h2",null,"没找到相符的作品"),R.createElement("button",{type:"button",onClick:()=>ae(ot)},"清除搜索和筛选")),k>1&&R.createElement("nav",{className:"fl-pages","aria-label":"作品库分页"},R.createElement("button",{type:"button","data-library":"prev-page",disabled:!h,onClick:()=>U(h-1)},"上一页"),R.createElement("span",null,"第 ",h+1," / ",k," 页"),R.createElement("button",{type:"button","data-library":"next-page",disabled:h===k-1,onClick:()=>U(h+1)},"下一页"))),R.createElement("footer",{className:"fl-batch"},R.createElement("span",{"aria-live":"polite"},se?"已选 "+se+" / "+12+" 张":"点右上角的 + 选择作品"),!!se&&R.createElement("button",{type:"button",className:"fl-link","aria-label":"清空选择",onClick:()=>l([])},"清空选择"),R.createElement("button",{type:"button","data-library":"presentation",disabled:se<2,onClick:()=>p("presentation")},R.createElement(Ee.Icon,{name:"play",size:16}),"多卡演示"),R.createElement("button",{type:"button","data-library":"album",disabled:se<2,onClick:()=>p("album")},R.createElement(Ee.Icon,{name:"stack",size:16}),"作品集"),R.createElement("button",{type:"button",className:"fl-main","data-library":"collage",disabled:se<2,onClick:()=>p("collage")},R.createElement(Ee.Icon,{name:"poster",size:17}),"拼成长图")))):R.createElement("section",{className:"fl-empty","data-library":"empty"},R.createElement("div",{className:"fl-covers","aria-hidden":"true"},R.createElement("i",null),R.createElement("i",null),R.createElement("i",null,R.createElement(Ee.Icon,{name:"folder",size:38}))),R.createElement("h2",null,"把喜欢的卡片放在一起"),R.createElement("p",null,"打开卡片的「复用」菜单，选择「存入作品库」。也可以在会话目录中点卡片旁的文件夹。"),R.createElement("p",null,"只收录你主动存入的作品。原有星标、期次和模板不会自动加入。"),R.createElement("button",{type:"button","data-library":"refresh",onClick:f},R.createElement(Ee.Icon,{name:"refresh"}),"重新读取"))}var I=Ie(require("react"),1),zn=require("folio:assets"),He=require("folio:icon");function In(e,t,n,r=!1,o=!1){if(!(!Number.isInteger(t)||!Number.isInteger(n)||t<0||t>=n)){if(e===" "&&!r)return o?Math.max(0,t-1):Math.min(n-1,t+1);if(!o){if(e==="Home")return 0;if(e==="End")return n-1;if(["ArrowLeft","ArrowUp","PageUp"].includes(e))return Math.max(0,t-1);if(["ArrowRight","ArrowDown","PageDown"].includes(e))return Math.min(n-1,t+1)}}}function Mn(e,t,n){return![e,t,n].every(Number.isFinite)||n<=0||Math.abs(e)<Math.max(44,Math.min(n/7,104))||Math.abs(e)<Math.abs(t)*1.6?0:e<0?1:-1}function Ln(e,t,n,r,o){if(![e,t,n,r].every(i=>Number.isFinite(i)&&i>0))return 1;let a=Math.min(2,e/n);return o?Math.min(a,t/r):a}function Pn(e){let t=e.shadowRoot;if(!t)return;let n=document.createElement("style");n.dataset.folioLayer="backing",n.textContent=":where(#vcp-root){background-color:var(--fl-panel,#fff);color:var(--fl-ink,#17243f)}",t.prepend(n)}function Fn(e,t,n){let r=t.parentElement;function o(){let l=e.clientWidth,s=e.clientHeight;if(!l||!s)return;let d=Math.min(760,l);t.style.width=d+"px";let p=t.offsetHeight,f=Ln(l,s,d,p,n);t.style.transform="scale("+f+")",r.style.width=Math.min(l,Math.ceil(d*f))+"px";let m=Math.ceil(p*f);r.style.height=(n?Math.min(s,m):m)+"px"}function a(){let l=e.clientWidth;o(),l!==e.clientWidth&&o()}a();let i=0,c=new ResizeObserver(()=>{cancelAnimationFrame(i),i=requestAnimationFrame(a)});return c.observe(t),c.observe(e),()=>{c.disconnect(),cancelAnimationFrame(i)}}var On=`/* The native dialog remains the focus boundary even if fullscreen is blocked. */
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
`;function Po(){let[e]=I.useState(()=>matchMedia("(prefers-reduced-motion: reduce)"));return I.useSyncExternalStore(t=>(e.addEventListener("change",t),()=>e.removeEventListener("change",t)),()=>e.matches)}function Ht(e){document.fullscreenElement===e&&document.exitFullscreen().catch(()=>{})}function Wn(e){return e instanceof Element&&!!e.closest("button,summary,a[href],select,input,textarea,[contenteditable]")}function Dn({items:e,read:t,verifyCopies:n,engine:r,catalog:o,call:a,signal:i,authorize:c,onOrder:l}){let[s,d]=I.useState(e),[p,f]=I.useState(0),[m,w]=I.useState(!1),[u,b]=I.useState(!1),[g,y]=I.useState(!0),k=Po(),[h,A]=I.useState(!0),[P,q]=I.useState(0),[j,re]=I.useState(),[ne,E]=I.useState(!1),[Q,le]=I.useState(""),[ce,de]=I.useState(""),[se,oe]=I.useState(!1),ae=I.useRef(null),U=I.useRef(null),ue=I.useRef(null),M=I.useRef(),H=I.useRef(),x=I.useRef(),W=I.useRef(),X=I.useRef(),B=s[p],fe=Me(B.title,B.issue,B.branch),he=s.length;I.useLayoutEffect(()=>{let D=new AbortController,J=AbortSignal.any([i,D.signal]);return re(void 0),E(!1),le(""),de(""),oe(!1),W.current=void 0,U.current&&(U.current.scrollTop=0),t(B).then(ee=>{J.aborted||re(ee)},ee=>{J.aborted||le(ge(ee,"暂时无法读取这张作品。"))}),()=>{D.abort(),H.current?.abort(),H.current=void 0}},[B,P,t,i]),I.useLayoutEffect(()=>{let D=M.current;if(!j||!D)return;let J=new AbortController,ee=AbortSignal.any([i,J.signal]);return Pn(D.host),D.stable.then(()=>{ee.aborted||E(!0)},$=>{ee.aborted||le(ge($,"无法准备静态画面。"))}),()=>J.abort()},[j,i]),I.useLayoutEffect(()=>{let D=M.current?.host;if(ne&&D&&U.current)return Fn(U.current,D,h)},[j,ne,h]);function ie(D,J){let ee=pt(s,D,J);ee!==s&&(X.current={index:D+J,direction:J},d(ee),f(D+J),l(ee.map($=>$.id)))}I.useLayoutEffect(()=>{if(!X.current)return;let{index:D,direction:J}=X.current,ee=ue.current?.children[D],$=J>0?"down":"up",O=ee?.querySelector('[data-stage="'+$+'"]:enabled'),Y=ee?.querySelector("[data-stage=pick]");(O||Y)?.focus(),X.current=void 0},[s]);function me(){let D=ae.current;if(!(!D||i.aborted||x.current)&&(x.current={native:!1},f(0),w(!0),!(!D.requestFullscreen||!document.fullscreenEnabled||document.fullscreenElement||navigator.userActivation&&!navigator.userActivation.isActive)))try{D.requestFullscreen().then(()=>{x.current||Ht(D)}).catch(()=>{})}catch{}}let pe=I.useCallback(()=>{x.current&&(x.current=void 0,H.current?.abort(),H.current=void 0,oe(!1),w(!1),b(!1),de(""),ae.current&&Ht(ae.current))},[]);I.useLayoutEffect(()=>{let D=ae.current,J=()=>{let ee=x.current;if(document.fullscreenElement===D){if(!ee)return Ht(D);ee.native=!0,b(!0)}else ee?.native&&pe()};return document.addEventListener("fullscreenchange",J),i.addEventListener("abort",pe),()=>{i.removeEventListener("abort",pe),document.removeEventListener("fullscreenchange",J),x.current=void 0,Ht(D)}},[i,pe]),I.useLayoutEffect(()=>{let D=ae.current;m?U.current&&(U.current.scrollTop=0):D.querySelector("[data-stage=start]")?.focus({preventScroll:!0})},[m]),I.useLayoutEffect(()=>{if(!m)return;let D=ae.current.closest("dialog"),J=$=>{$.preventDefault(),$.stopImmediatePropagation(),pe()},ee=$=>{if($.isComposing||$.defaultPrevented||$.ctrlKey||$.metaKey||$.altKey)return;if($.key==="Escape")return J($);let O=In($.key,p,he,Wn($.composedPath()[0]),$.shiftKey);O!==void 0&&($.preventDefault(),$.stopImmediatePropagation(),f(O))};return window.addEventListener("keydown",ee,!0),D?.addEventListener("cancel",J,!0),U.current?.focus({preventScroll:!0}),()=>{window.removeEventListener("keydown",ee,!0),D?.removeEventListener("cancel",J,!0)}},[m,p,he,pe]);async function ke(D){let J=M.current;if(!J||!ne||H.current||i.aborted)return;let ee=H.current=new AbortController,$=AbortSignal.any([i,ee.signal]);oe(!0),de("");try{await c(),$.throwIfAborted();let O=await(0,zn.exporting)();await J.surface.settle(),$.throwIfAborted();let Y=await O.save(J.host,D,fe,$,()=>n([B],$));$.aborted||de(Y?"已导出，部分资源未能嵌入。":"已导出本页 "+D.toUpperCase())}catch(O){$.aborted||de(ge(O,"导出失败，请重试。"))}finally{H.current===ee&&(H.current=void 0,oe(!1))}}let Ne=g&&!k,Se=k?"已遵循系统减少动态效果设置":Ne?"关闭翻页动效":"开启翻页动效";return I.createElement("section",{className:"fl-stage","data-playing":m||void 0,"data-motion":m&&Ne||void 0,ref:ae,"aria-label":m?"正在演示":"演示准备"},I.createElement("style",null,On),!m&&I.createElement("div",{className:"fls-plan"},I.createElement("h3",null,"演示顺序",I.createElement("small",null,he," 张")),I.createElement("ol",{ref:ue,"aria-label":"演示顺序"},s.map((D,J)=>{let ee=Me(D.title,D.issue,D.branch);return I.createElement("li",{key:D.id,"data-work":D.id,"data-current":J===p||void 0,onKeyDown:$=>{!$.altKey||!["ArrowUp","ArrowDown"].includes($.key)||($.preventDefault(),$.stopPropagation(),ie(J,$.key==="ArrowUp"?-1:1))}},I.createElement("button",{type:"button","data-stage":"pick","aria-current":J===p?"page":void 0,title:ee,onClick:()=>f(J)},I.createElement("span",null,J+1),I.createElement("span",null,I.createElement("strong",null,qe(D)),I.createElement("small",null,Ve(D)||D.category||D.summary||"静态卡片"))),[-1,1].map($=>I.createElement("button",{key:$,type:"button","data-stage":$<0?"up":"down",title:$<0?"上移 (Alt+↑)":"下移 (Alt+↓)","aria-label":($<0?"上移":"下移")+"第 "+(J+1)+" 页，"+ee,"aria-keyshortcuts":$<0?"Alt+ArrowUp":"Alt+ArrowDown",disabled:!s[J+$],onClick:()=>ie(J,$)},I.createElement(He.Icon,{name:"down",size:17}))))})),I.createElement("div",{className:"fls-launch"},I.createElement("p",null,"方向键或空格翻页，Home 和 End 跳到首尾，Esc 退出。触屏可左右轻扫。"),I.createElement("button",{type:"button","data-stage":"start",className:"fl-main",onClick:me},I.createElement(He.Icon,{name:"play",size:17}),"开始演示"))),I.createElement("div",{className:"fls-screen",key:"screen"},I.createElement("div",{className:"fls-title"},I.createElement("strong",{title:fe,"aria-live":"polite","aria-atomic":"true"},fe),m&&!u&&I.createElement("span",null,"窗口演示"),I.createElement("button",{type:"button","data-stage":"motion","aria-pressed":Ne,disabled:k,title:Se,"aria-label":Se,onClick:()=>y(!g)},I.createElement(He.Icon,{name:"spark"}),k?"动效已停用":Ne?"动效开":"动效关"),m&&I.createElement("button",{type:"button","data-stage":"end",title:"退出演示 (Esc)","aria-label":"退出演示",onClick:pe},I.createElement(He.Icon,{name:"close"}),"退出")),I.createElement("div",{className:"fls-view",tabIndex:0,ref:U,role:"region","aria-label":"第 "+(p+1)+" 页，共 "+he+" 页","aria-busy":!Q&&!ne,onPointerDown:D=>{if(!m||D.pointerType!=="touch"||!D.isPrimary||Wn(D.nativeEvent.composedPath()[0])){W.current=void 0;return}W.current={x:D.clientX,y:D.clientY,id:D.pointerId}},onPointerCancel:()=>{W.current=void 0},onPointerUp:D=>{let J=W.current;if(W.current=void 0,!m||!J||J.id!==D.pointerId)return;let ee=p+Mn(D.clientX-J.x,D.clientY-J.y,D.currentTarget.clientWidth);s[ee]&&f(ee)}},Q?I.createElement("div",{role:"alert",className:"fl-empty"},I.createElement("p",null,Q),I.createElement("button",{type:"button","data-stage":"retry",onClick:()=>q(D=>D+1)},"重试")):I.createElement(I.Fragment,null,!ne&&I.createElement("p",{role:"status"},"正在准备画面…"),j&&I.createElement("div",{key:B.id,className:"fls-paper","data-ready":ne||void 0},I.createElement(Ze,{frame:j,engine:r,catalog:o,call:a,handle:M})))),I.createElement("footer",{className:"fls-controls"},I.createElement("button",{type:"button","data-stage":"fit","aria-label":h?"适合宽度":"显示整张",title:h?"适合宽度，可上下滚动":"显示整张",onClick:()=>A(!h)},I.createElement(He.Icon,{name:h?"expand":"collapse"}),I.createElement("span",null,h?"适合宽度":"显示整张")),I.createElement("nav",{"aria-label":"翻页"},I.createElement("button",{type:"button","data-stage":"prev","aria-label":"上一页",title:"上一页 (←)",disabled:!p,onClick:()=>f(p-1)},I.createElement(He.Icon,{name:"next",size:18})),I.createElement("span",{"aria-live":"polite","aria-atomic":"true"},p+1," / ",he),I.createElement("button",{type:"button","data-stage":"next","aria-label":"下一页",title:"下一页 (→)",disabled:p===he-1,onClick:()=>f(p+1)},I.createElement(He.Icon,{name:"next",size:18}))),I.createElement("div",null,!m&&I.createElement("button",{type:"button","data-stage":"html",disabled:!ne||se,"aria-label":"导出本页 HTML",title:"导出本页 HTML",onClick:()=>ke("html")},I.createElement(He.Icon,{name:"html"}),I.createElement("span",null,"HTML")),I.createElement("button",{type:"button","data-stage":"png",disabled:!ne||se,"aria-label":"导出本页 PNG",title:"导出本页 PNG",onClick:()=>ke("png")},I.createElement(He.Icon,{name:"export"}),I.createElement("span",null,"PNG")))),(ce||se)&&I.createElement("div",{role:"status",className:"fl-toast"},se?"正在导出…":ce)))}var L=Ie(require("react"),1);function Hn(e){let t=new Map;for(let n of e){if(!n.label||t.has(n.label))return;t.set(n.label,n)}return t}function Oo(e,t,n){let r=et(t.rows),o=et(n.rows);if(r.invalid||o.invalid)return"时间坐标需完整且严格递增。";if(r.custom!==o.custom)return"只有一张卡指定了时间坐标，无法对齐时间轴。";if(r.custom){let s=new Set;for(let{a:d,b:p}of e){let f=(d??p).time;if(d&&p&&d.time!==p.time||s.has(f))return"时间坐标与标签不一致，无法对齐时间轴。";s.add(f)}return e.sort((d,p)=>(d.a??d.b).time-(p.a??p.b).time)}let a=new Map(e.map(s=>[s.label,s])),i=[],c=0,l=0;for(;c<t.rows.length||l<n.rows.length;){let s=a.get(t.rows[c]?.label),d=a.get(n.rows[l]?.label);if(s&&s===d)i.push(s),c++,l++;else if(s&&!s.b&&(!d||d.a))i.push(s),c++;else if(d&&!d.a&&(!s||s.b))i.push(d),l++;else return"时间点顺序冲突或不明确，无法对齐时间轴。"}return i}function jn(e){return e.target!==void 0&&Number.isFinite(e.target)&&e.target>0&&!e.rows.some(t=>t.value!==null&&t.value<0)}function wr(e,t){let n=e.unit.replaceAll("％","%");if(n!==t.unit.replaceAll("％","%"))return{reason:"单位不同，无法直接计算差异。"};if(e.metric&&t.metric&&e.metric!==t.metric)return{reason:"指标不同，不能仅凭单位相同计算差异。"};if(e.kind!==t.kind)return{reason:"图表类型不同，无法对齐分类和时间点。"};let r=e.target!==void 0||t.target!==void 0;if(r&&(!jn(e)||!jn(t)))return{reason:"两张卡都需有有效目标和非负数值，才能比较完成率。"};let o=Hn(e.rows),a=Hn(t.rows);if(!o||!a)return{reason:"标签为空或重复，无法唯一定位原卡中的数据。"};let i=Array.from(new Set([...o.keys(),...a.keys()]),s=>({label:s,a:o.get(s),b:a.get(s)}));if(!i.some(s=>s.a&&s.b))return{reason:"没有同名标签，无法逐项对齐。"};let c=e.kind==="trend"?Oo(i,e,t):i;if(typeof c=="string")return{reason:c};let l=!n||!e.metric||!t.metric;return{ordered:c,unit:n,goal:r,confirm:l}}function Bn(e,t){let n=e.filter(u=>t.series&&u.series===t.series&&Number.isSafeInteger(u.issue)&&u.issue>0).sort((u,b)=>u.issue-b.issue||u.created-b.created||u.id.localeCompare(b.id)),r=new Map(n.map(u=>[u.key,u])),o=n.find(u=>u.origin&&!u.origin.edition&&u.key===u.series),a=new Set,i=new Map;for(let u of n){let b=u.branch??0,g=i.get(b);g&&(g.issue===u.issue||u.parent&&r.has(u.parent)&&u.parent!==g.key)&&a.add(b),i.set(b,u)}i.clear();let c=new Map,l=new Set;for(let u of n){let b=u.branch??0,g=a.has(b)?o:i.get(b)??o,y=u.parent?r.get(u.parent):void 0;!y&&g&&g.issue+1<u.issue&&(y=g),y&&y.issue<u.issue&&(c.set(u,y),(y.branch===u.branch||!c.has(y))&&l.add(y)),i.set(b,u)}let s=n.filter(u=>!l.has(u)).sort((u,b)=>(u.branch??0)-(b.branch??0));function d(u){let b=[];for(let g=u;g;g=c.get(g))b.push(g);return b.reverse()}let p=u=>d(u).some(b=>b.key===t.key),f=s.findIndex(u=>u.branch===t.branch&&p(u));f<0&&(f=s.findIndex(p));let m=0,w=s.map((u,b)=>{m=b&&s[b-1].branch===u.branch?m+1:1;let g=u.branch?"分支 "+u.branch:"主线",y=m>1||s[b+1]&&s[b+1].branch===u.branch;return g+(y?"（"+m+"）":"")+" · 至第 "+u.issue+" 期"});return{tips:s,names:w,path:d,selected:Math.max(0,f),collision:!!a.size}}function Wo(e){return JSON.stringify([e.metric,e.unit,e.kind,e.key,e.target!==void 0])}function zo(e){let t=e.metric.trim(),n=e.key?.trim();return{...e,metric:t,unit:e.unit.trim().replaceAll("％","%"),key:n&&n!==t?n:void 0,rows:e.rows.map(r=>({...r,label:r.label.trim()}))}}function Do(e,t,n,r){if(t.target!==void 0){let l=wr(t,t);if("reason"in l){r.add("第 "+n+" 期 · "+l.reason);return}}let o="",a=e.find(l=>l.samples.has(n-1)),i=a&&a!==e[0]?[a,...e.filter(l=>l!==a)]:e;for(let l of i){if(l.axis.target!==t.target){o||="同名指标的目标值不同。";continue}if(t.kind==="trend"||t.target!==void 0){let s=wr(l.axis,t);if("reason"in s){o=s.reason;continue}l.axis={...t,rows:s.ordered.map(d=>d.a??d.b)}}return l}o&&r.add(o+"已分开显示。");let c={axis:t,start:n,samples:new Map,counts:new Map,sum:!0};return e.push(c),c}function Kn(e){let t=new Set,n=new Map,r=new Map,o=new Map,a=[...e].sort((l,s)=>l.issue-s.issue),i=[];for(let[l,s]of a.entries()){if(i.at(-1)===s.issue)continue;if(i.push(s.issue),a[l+1]?.issue===s.issue){t.add("第 "+s.issue+" 期有多个版本，已略过。请选择对应的分支。");continue}let d=new Map;for(let p of s.charts){let f=zo(p),{metric:m,unit:w,kind:u}=f;if(!m||!w){t.add("已略过未标明指标或单位的图表。");continue}r.has(m)&&r.get(m)!==w&&t.add("同名指标的单位不同，已分开显示。"),o.has(m)&&o.get(m)!==u&&t.add("条形图与趋势图已分开显示。"),r.set(m,w),o.set(m,u);let b=Wo(f);d.has(b)?(t.add("同一期有多张同名图，无法区分。请为各图设置不同且跨期一致的图表键。"),d.set(b,void 0)):d.set(b,f)}for(let[p,f]of d){if(!f)continue;let m=new Set(f.rows.map(b=>b.label));if(!m.size||m.has("")||m.size!==f.rows.length){t.add("已略过项目标签为空或重复的图表。");continue}if(f.kind==="trend"&&(m.size<2||et(f.rows).invalid)){t.add("趋势图需至少两个时间点，时间坐标应完整且严格递增。");continue}let w=n.get(p)??[],u=Do(w,f,s.issue,t);if(u){n.set(p,w),u.samples.set(s.issue,new Map(f.rows.map(b=>[b.label,b])));for(let{label:b,value:g}of f.rows)u.counts.set(b,(u.counts.get(b)??0)+ +(g!==null));u.sum&&=wt(f)}}}let c=[];for(let l of n.values())for(let{axis:s,start:d,samples:p,counts:f,sum:m}of l){let{metric:w,unit:u,kind:b,key:g,target:y}=s,k=[...f.keys()],h=m&&[...p.values()].some(j=>j.size!==k.length);h&&t.add(w+"的项目有增减，请逐项查看。");let A=k.reduce((j,re)=>f.get(re)>f.get(j)?re:j),P=f.get(A)>=2,q=[w+"（"+u+"）",b==="bars"?"条形图":"趋势图",g,y===void 0?"":"目标 "+ze(String(y),u),l.length>1?"第 "+d+" 期起":""].filter(Boolean).join(" · ");c.push({name:q,unit:u,issues:i,samples:p,labels:k,initial:A,sum:m&&!h&&P,comparable:P})}return c.sort((l,s)=>Number(s.comparable)-Number(l.comparable)),{metrics:c,notes:[...t]}}function Vn(e,t=""){let{samples:n,issues:r,unit:o}=e,a=t||(e.sum?"":e.initial),i=1/0,c=-1/0,l=0,s=[],d=!1,p=0;for(let f of r){let m=n.get(f),w=n.get(f-1),u=[],b=[],g=a?m?.get(a):void 0;for(let j of a?g?[g]:[]:m?.values()??[]){if(j.value===null)continue;u.push([0,j.value]);let re=w?.get(j.label)?.value;re!=null&&b.push([re,j.value])}let y=u.length?g?g.value:Ge(u)[1]:null,k=y!==null&&Number.isFinite(y),h=m?a&&!g?"未记录":g?.raw?"读数无效":"缺失":"无匹配图表";y!==null&&!k&&(h="超出计算范围"),k&&(c=Math.max(c,y),i=Math.min(i,y),l++,h=ze(g?g.raw:Pe(y),o),!a&&u.length<e.labels.length&&(h+="（"+u.length+"/"+e.labels.length+" 项）",d=!0));let A="—",P=!1;if(b.length&&k&&s.at(-1)?.value!=null){let j=Ge(b)[2];A=Number.isFinite(j)?j?ze(dt(j),o==="%"?"个百分点":o):"持平":"变化超出范围",!a&&b.length<e.labels.length&&(A="可比 "+b.length+" 项 · "+A),P=b.length===u.length&&b.length===p}p=u.length;let q=$e(f,r[0],r.at(-1));s.push({issue:f,x:q,join:P,reading:h,change:A,value:k?y:null})}for(let f of s)f.value!==null&&(f.y=1-$e(f.value,i,c));return{points:s,scale:l?{low:i,high:c}:void 0,count:l,partial:d}}var qn=`.fl-trend {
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
`;var Tt=e=>e*100+"%",$n="从原卡「做下一期」，保存后选择「存入作品库」。";function jo({plot:e,item:t,metric:n}){let{points:r,count:o}=e,{high:a,low:i}=e.scale,[c,l]=L.useState(r.length-1),s=r[c],d=i===a?[i]:[a,i],p=$e(0,i,a);p>.14&&p<.86&&i<0&&a>0&&d.push(0);let f=L.useMemo(()=>r.map(k=>k.y===void 0?"":(k.join?"L":"M")+k.x*1e3+" "+k.y*300).join(" "),[r]);function m(k){if(!k.isPrimary)return;let h=k.currentTarget.getBoundingClientRect();h.width&&l($r(r,(k.clientX-h.left)/h.width))}function w(k){if(!(k.altKey||k.ctrlKey||k.metaKey)){switch(k.key){case"ArrowLeft":case"ArrowDown":l(Math.max(0,c-1));break;case"ArrowRight":case"ArrowUp":l(Math.min(r.length-1,c+1));break;case"Home":l(0);break;case"End":l(r.length-1);break;default:return}k.preventDefault(),k.stopPropagation()}}let u="第 "+s.issue+" 期 · "+t,b=s.change==="—"?"":"较上期 "+s.change,g=r[0].issue,y=r.at(-1).issue;return L.createElement("section",{className:"flt-figure"},L.createElement("header",{"data-trend":"reading"},L.createElement("div",null,u),L.createElement("strong",null,s.reading),b&&L.createElement("span",null,b)),L.createElement("div",{className:"flt-axes"},L.createElement("div",{className:"flt-ticks","aria-hidden":"true"},d.map(k=>L.createElement("span",{key:k,style:{top:Tt(1-$e(k,i,a))}},Pe(k)))),L.createElement("div",{className:"flt-plot","data-trend":"plot",tabIndex:0,role:"slider","aria-label":n+"，"+t+"，按方向键逐期查看","aria-valuemin":1,"aria-valuemax":r.length,"aria-valuenow":c+1,"aria-valuetext":[u,s.reading,b].filter(Boolean).join("，"),onPointerDown:m,onPointerMove:m,onKeyDown:w},d.map(k=>L.createElement("i",{key:k,className:"flt-grid",style:{top:Tt(1-$e(k,i,a))}})),L.createElement("svg",{viewBox:"0 0 1000 300",preserveAspectRatio:"none","aria-hidden":"true"},L.createElement("path",{d:f,vectorEffect:"non-scaling-stroke"})),L.createElement("i",{className:"flt-guide",style:{left:Tt(s.x)}}),r.map((k,h)=>k.y!==void 0&&(r.length<50||h===c||!k.join||!r[h+1]?.join)&&L.createElement("i",{key:k.issue,className:"flt-dot","data-active":h===c||void 0,style:{left:Tt(k.x),top:Tt(k.y)}}))),L.createElement("div",{className:"flt-dates","aria-hidden":"true"},L.createElement("span",null,"第 ",g," 期"),(y-g)%2===0&&L.createElement("span",null,"第 ",g+(y-g)/2," 期"),L.createElement("span",null,"第 ",y," 期"))),L.createElement("small",null,o," 期有读数 · 点按图表或用方向键查看"))}function Bo({points:e}){return L.createElement("div",{className:"flt-ledger",tabIndex:e.length>8?0:void 0},L.createElement("table",{"data-trend":"table","aria-label":"各期读数与变化"},L.createElement("thead",null,L.createElement("tr",null,L.createElement("th",{scope:"col"},"期号"),L.createElement("th",{scope:"col"},"读数"),L.createElement("th",{scope:"col"},"较上期"))),L.createElement("tbody",null,e.map((t,n)=>{let r=n?e[n-1].issue+1:t.issue;return L.createElement(L.Fragment,{key:t.issue},r<t.issue&&L.createElement("tr",{className:"flt-gap"},L.createElement("td",{colSpan:3},"第 ",r,r+1<t.issue&&"–"+(t.issue-1)," 期未收录")),L.createElement("tr",{"data-issue":t.issue},L.createElement("th",{scope:"row"},"第 ",t.issue," 期"),L.createElement("td",null,t.reading),L.createElement("td",null,t.change)))}))))}function Ko({result:e}){let{metrics:t,notes:n}=e,[r,o]=L.useState(0),[a,i]=L.useState(),c=t[r],l=a??(c?.sum?"":c?.initial),s=L.useMemo(()=>c&&Vn(c,l),[c,l]),d=s&&s.count>=2&&s.points.some((p,f)=>f>0&&!p.join);return L.createElement(L.Fragment,null,c&&L.createElement("div",{className:"flt-selects"},L.createElement("label",null,"指标",L.createElement("select",{"data-trend":"metric",value:r,onChange:p=>{o(Number(p.currentTarget.value)),i(void 0)}},t.map((p,f)=>L.createElement("option",{key:f,value:f},p.name)))),L.createElement("label",null,c.sum?"查看":"项目",L.createElement("select",{"data-trend":"item",value:l,onChange:p=>i(p.currentTarget.value)},c.sum&&L.createElement("option",{value:""},"合计"),c.labels.map(p=>L.createElement("option",{value:p,key:p},p==="合计"?"项目 · 合计":p))))),(!s||s.count<2)&&L.createElement("p",{role:"status","data-trend":"note"},c?.comparable?"这项读数不足两期，请切换项目。":(c?"没有两期能对齐的读数。":"未找到可用的原生图表。")+"同类图表需标明相同的指标、单位和项目。"+$n),s&&L.createElement("div",{className:"flt-results","data-chart":s.count>=2||void 0},s.count>=2&&L.createElement(jo,{key:JSON.stringify([r,l]),plot:s,item:l||"合计",metric:c.name}),L.createElement(Bo,{points:s.points})),(n.length>0||d||s?.partial)&&L.createElement("p",{className:"flt-notes","data-trend":"note"},s?.partial&&"合计按各期有效项目计算，增减只算两期都有读数的项目。",d&&"缺期、缺测或合计范围变化处不连线。",n.join("")))}function Vo({path:e,signal:t,read:n,engine:r,authorize:o}){let[a,i]=L.useState(),[c,l]=L.useState(""),[s,d]=L.useState(0);return L.useLayoutEffect(()=>{let p=!0,f=()=>!p||t.aborted;async function m(){if(f())return;await o();let w=[];for(let u of e){if(f())return;let b=await n(u);if(f())return;let g=r.staticCard(b.source,!1,!0),y=r.chartSources(g).map(({element:k,series:h})=>({...h,key:k.dataset.folioKey}));w.push({issue:u.issue,charts:y})}f()||(await o(),f()||i(Kn(w)))}return m().catch(()=>{f()||l("部分期次无法读取，请重试或返回作品库核对作品。")}),()=>{p=!1}},[e,t,n,r,o,s]),c?L.createElement("p",{role:"alert","data-trend":"note"},c,L.createElement("button",{type:"button","data-trend":"retry",onClick:()=>{l(""),d(s+1)}},"重试")):a?L.createElement(Ko,{result:a}):L.createElement("p",{role:"status"},"正在读取这 ",e.length," 期的图表…")}function Gn(e){let{items:t,focus:n}=e,r=L.useMemo(()=>Bn(t,n),[t,n]),[o,a]=L.useState(),i=r.tips.find(l=>l.id===o)??r.tips[r.selected],c=L.useMemo(()=>i?r.path(i):[],[r,i]);return L.createElement("div",{className:"fl-trend"},L.createElement("style",null,qn),L.createElement("div",{className:"flt-context"},L.createElement("h2",null,qe(n)||n.title),r.tips.length>1&&L.createElement("label",{className:"flt-branch"},"分支",L.createElement("select",{"data-trend":"branch",value:i.id,onChange:l=>a(l.currentTarget.value)},r.names.map((l,s)=>L.createElement("option",{key:r.tips[s].id,value:r.tips[s].id},l)))),r.tips.length===1&&i.branch&&L.createElement("div",{className:"flt-caption"},r.names[0])),r.collision&&L.createElement("p",{"data-trend":"note"},"同一分支有多条路径，已按保存时的上期记录分开显示。"),c.length<2?L.createElement("p",{role:"status","data-trend":"note"},"这条路径还没有两期作品。",$n):L.createElement(Vo,{...e,key:c.map(l=>l.id+"."+l.revision).join("/"),path:c}))}var Un=`/* The collection is a native modal, with no styles applied to the chat. */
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
`;var $o={gallery:"作品库",workspace:"画页工作室",history:"设计历史",backup:"备份与恢复",album:"作品集",collect:"存入作品库",view:"查看作品",revise:"局部创作",trend:"多期趋势",collage:"拼成长图",presentation:"多卡演示"};function Go(e){let{request:t,access:n,engine:r,catalog:o,call:a,selection:i,close:c,signal:l}=e,s=String(t.scope),d=(0,Xn.fingerprint)(s),[p]=F.useState(i.library.version),[f,m]=F.useState(""),[w,u]=F.useState(),[b,g]=F.useState(0),[y,k]=F.useState(""),[h,A]=F.useState(ot),[P,q]=F.useState(0),[j,re]=F.useState([]),[ne]=F.useState(()=>{if(!(t.mode!=="collect"&&t.mode!=="revise"))try{return Jr(e)}catch(T){return{error:ge(T,"无法保留这张卡片的静态版式。")}}}),[E,Q]=F.useState(()=>ne&&"work"in ne&&ne.work?t.mode==="revise"?{type:"revise",work:ne.work,frame:ne.frame,stored:!1}:{type:"collect",work:ne.work,frame:ne.frame}:t.mode==="workspace"?{type:"workspace"}:{type:"gallery"}),le=F.useRef(0),ce=F.useRef(0),de=F.useRef(!1),se=F.useRef(E);se.current=E;let oe=()=>{E.type==="gallery"||E.type==="collect"?c():E.type==="history"?Q({type:"view",work:E.work}):E.type==="workspace"&&E.initial?Q({type:"view",work:E.initial}):E.type==="revise"?E.stored?Q({type:"view",work:E.work}):c():E.type==="trend"&&E.returnTo?Q({type:"view",work:E.returnTo}):(de.current=E.type==="presentation",Q({type:"gallery"}))},ae=kr(oe),U=F.useCallback(()=>!l.aborted&&i.library.version===p&&!i.isBot(s)&&i.navigation.isCurrent(s),[l,p,i,s]),ue=F.useCallback(async()=>{if(!U()||!n.libraryId)throw Error("实例或会话已切换。");let T=await i.library.access(s);if(!U()||T.blocked||T.problem||T.libraryId!==n.libraryId||T.scope!==s){let V=i.library.status(s);throw!l.aborted&&(V?.blocked||V?.libraryId&&V.libraryId!==n.libraryId)&&c(),Error("无法确认当前实例，请检查连接后重试。")}},[s,U,n.libraryId,i,l,c]),M=F.useRef(),H=F.useRef(),x=F.useRef(new Map);F.useLayoutEffect(()=>{let T=M.current=new It(a,n,ue,l,!1);return()=>{T.close(),H.current=void 0,M.current=void 0}},[a,n,ue,l]);let W=F.useCallback(async(T,V=!1)=>{if(!U())throw Error("会话已切换。");let te=x.current.get(T.id);if(!te||ve(te)!==ve(T))throw Error("作品已更改，请刷新后重试。");let ye=M.current,xe=await(V?ye.readPreview(te):ye.read(te));if(!U())throw Error("会话已切换。");return tt(r,xe).frame},[r,U]),X=F.useCallback(T=>W(T,!0),[W]),B=F.useCallback(async(T=!0,V=!1)=>{let te=++ce.current;try{T&&await ue();let ye=se.current;if(ye.type==="revise"&&!ye.stored&&!V){U()&&ce.current===te&&m("");return}if(!U()||ce.current!==te)return;let xe=M.current,K=H.current;if(T==="visible"&&K!==void 0){let{revision:Oe,domains:Xe}=await xe.vaultRead({op:"revision"});if(!U()||ce.current!==te||Oe===K||Oe>K&&Xe&&Xe.works<=K)return}let{works:v,damaged:Z,revision:G}=await xe.listWithStatus();if(!U()||ce.current!==te)return;H.current=G;let Ae=new Map(v.map(Oe=>[Oe.id,Oe]));u(v),g(Z),re(Oe=>Oe.filter(Xe=>Ae.has(Xe)));let Re=se.current;((Re.type==="collage"||Re.type==="trend"||Re.type==="presentation")&&Re.items.some(Oe=>ve(Ae.get(Oe.id))!==ve(Oe))||Re.type==="revise"&&Re.stored&&ve(Ae.get(Re.work.id))!==ve(Re.work))&&(Q({type:"gallery"}),k("所选作品已更改，请重新打开。")),m("")}catch(ye){U()&&ce.current===te&&(H.current=void 0,x.current.clear(),u(void 0),g(0),re([]),m(ge(ye,"暂时无法读取作品库。")))}},[ue,U]);F.useEffect(()=>{let T=()=>{B()},V=M.current.subscribe(T);return B(!1),()=>{ce.current++,V()}},[B,a,n]),F.useEffect(()=>{let T=()=>{document.visibilityState==="visible"&&B("visible")};return document.addEventListener("visibilitychange",T),()=>document.removeEventListener("visibilitychange",T)},[B]),F.useLayoutEffect(()=>{let T=ae.current,V=E.type==="gallery"&&de.current;de.current=!1,matchMedia("(pointer:coarse)").matches||T.querySelector(E.type==="presentation"?"[data-stage=start]":E.type==="gallery"?V?"[data-library=presentation]:enabled":"[data-library=search]":E.type==="collect"?"[data-library=name]":"[data-library=back]")?.focus({preventScroll:!0})},[E,!!w]),F.useEffect(()=>{if(!y)return;let T=setTimeout(()=>k(""),3600);return()=>clearTimeout(T)},[y]),x.current=F.useMemo(()=>new Map((w||[]).map(T=>[T.id,T])),[w]);let fe=F.useMemo(()=>Ar(w||[]),[w]),he=F.useCallback(async(T,V)=>{if(V.throwIfAborted(),!U())throw Error("会话已切换。");try{await M.current.verifyCopies(T,V)}catch(te){throw U()&&!V.aborted&&se.current.type!=="presentation"&&B(!1),te}if(V.throwIfAborted(),!U())throw Error("会话已切换。")},[U,B]),ie={engine:r,catalog:o,call:a,read:W,readPreview:X,verifyCopies:he};function me(T){let V=w?.find(te=>te.id===T.id);V&&Q({type:"view",work:V})}function pe(T){let V=fe.find(te=>te.id===T.id);V?.series&&Q({type:"trend",items:fe.filter(te=>te.series===V.series),focus:V,returnTo:E.type==="view"?T:void 0})}function ke(T){let V=j.map(te=>fe.find(ye=>ye.id===te)).filter(te=>!!te);k(""),V.length>1&&Q({type:T,items:V,focus:V[0]})}function Ne(T){let V=Nt(T,s,i.registry.entries(s).map(te=>te.card),i.library.saved(s),w);if(!V)return!1;if(V.edition)c(),i.openReuse({mode:"view",scope:s,card:V});else{if(!i.trace(V))return!1;c()}return!0}async function Se(T,V,te){let ye=M.current,xe=E.type==="revise",K=xe&&E.stored?E.work:void 0,v=te?await ye.add(T,te,V,K):await ye.update(T,V);if(U()){if(V.aborted)return B(!1);ce.current++,u(Z=>[v,...(Z||[]).filter(G=>G.id!==v.id)]),te&&(A(ot),q(0),le.current=0),Q(xe?{type:"view",work:v}:{type:"gallery"}),k(xe?"新版已存入作品库，原卡保持不变。":te?"已存入作品库":"作品信息已更新"),B(!1,xe)}}async function D(T,V,te,ye){let xe=await M.current.add(T,te,V,ye);return!U()||V.aborted||(ce.current++,u(K=>[xe,...(K||[]).filter(v=>v.id!==xe.id)]),k("已保存到作品库"),B(!1)),xe}async function J(T,V){if(await M.current.remove(T,V),!!U()){if(V.aborted)return B(!1);ce.current++,u(te=>te?.filter(ye=>ye.id!==T.id)),re(te=>te.filter(ye=>ye!==T.id)),Q({type:"gallery"}),k("已删除库内副本，原卡保持不变。"),B(!1)}}let ee=E.type==="trend"?Gn:Sn,$=$o[E.type],O=E.type==="gallery",Y=ne&&"error"in ne&&ne.error;return F.createElement("dialog",{"data-folio-dialog":"",className:"vcp-collection",ref:ae,"aria-label":$,"data-page":E.type,onClick:T=>T.stopPropagation(),onKeyDown:T=>T.stopPropagation(),onCancel:T=>{T.preventDefault(),oe()}},F.createElement("style",null,Un),F.createElement("header",{className:"fl-head"},O||E.type==="collect"||E.type==="revise"&&!E.stored?F.createElement(Fe.Cover,{size:24}):F.createElement("button",{type:"button","data-library":"back","aria-label":"返回",onClick:oe},F.createElement(Fe.Icon,{name:"next",size:17})),F.createElement("strong",null,$),O&&w&&F.createElement("small",{"data-library":"count"},w.length),F.createElement("span",{title:"保存在当前 DSH 实例中，能使用作品库的人都可以查看、修改或删除作品。"},F.createElement(Fe.Icon,{name:"shield",size:15}),"实例保存 · 共享访问"),O&&w&&F.createElement(F.Fragment,null,F.createElement("button",{type:"button","data-library":"workspace",onClick:()=>Q({type:"workspace"})},F.createElement(Fe.Icon,{name:"edit"}),"工作室"),F.createElement("button",{type:"button","data-library":"backup",onClick:()=>Q({type:"backup"})},F.createElement(Fe.Icon,{name:"export"}),"备份与恢复")),F.createElement("button",{type:"button","data-library":"close","aria-label":"关闭作品库",onClick:c},F.createElement(Fe.Icon,{name:"close",size:18}))),F.createElement("div",{className:"fl-body"},f&&!Y&&F.createElement("div",{role:"alert",className:"fl-empty"},F.createElement(Fe.Icon,{name:"shield",size:26}),F.createElement("p",null,f),F.createElement("button",{type:"button","data-library":"retry",onClick:()=>{B()}},F.createElement(Fe.Icon,{name:"refresh"}),"重新读取")),Y?F.createElement("div",{role:"alert",className:"fl-empty"},Y):E.type==="revise"?F.createElement(Lt,{key:E.work.id,engine:r,catalog:o,call:a,signal:l,save:Se,back:oe,stored:E.stored,paused:!!f,libraryId:n.libraryId,sessionId:s,original:E.work,frame:E.frame,authorize:async()=>{await ue(),E.stored&&await W(E.work)}}):f?null:w?E.type==="backup"?F.createElement(ln,{engine:r,access:n,signal:l,authorize:ue,selected:j,damaged:b,items:w,store:M.current,refresh:()=>B()}):E.type==="workspace"?F.createElement(Kr,{...ie,signal:l,authorize:ue,back:oe,list:w,libraryId:n.libraryId,sessionId:s,templates:i.library.templates(n),initial:E.initial,apply:T=>{if(!i.library.templates(n).some(V=>Sr(V,T)))throw B(!1),Error("模板已删除或更改，请重新选择。");c(),i.openReuse({mode:"shelf",scope:s,template:T})},save:D}):E.type==="history"?F.createElement(Vr,{viewer:ie,signal:l,authorize:ue,original:E.work,items:w,save:D,open:T=>Q({type:"view",work:T})}):E.type==="album"?F.createElement(vn,{...ie,signal:l,authorize:ue,back:oe,refresh:B,items:E.items,latest:fe,focus:E.focus,onOrder:re}):E.type==="gallery"?F.createElement(An,{viewer:ie,current:d,filter:h,search:A,page:P,turn:q,selected:j,choose:re,open:me,compose:ke,offset:le,items:fe,compare:pe,refresh:()=>{B()}}):E.type==="collect"||E.type==="view"?F.createElement(Cn,{key:E.type+E.work.id+ve(E.work),original:E.work,selection:i,scope:s,close:c,extra:F.createElement("div",{className:"fl-tools"},F.createElement("button",{type:"button","data-library":"edit-work",onClick:()=>Q({type:"workspace",initial:E.work})},F.createElement(Fe.Icon,{name:"edit"}),"工作室"),Ft(E.work,w).length>1&&F.createElement("button",{type:"button","data-library":"history",onClick:()=>Q({type:"history",work:E.work})},F.createElement(Fe.Icon,{name:"compare"}),"设计历史")),revise:T=>Q({type:"revise",work:E.work,frame:T,stored:!0}),initial:E.type==="collect"?E.frame:void 0,latest:w.find(T=>T.id===E.work.id),viewer:ie,authorize:ue,save:Se,remove:J,locate:Ne,open:me,back:oe,current:d,visit:E.work.origin&&E.work.origin.scope!==d?e.sourceSession?.(E.work.origin.scope):void 0,items:w,trend:fe.find(T=>T.id===E.work.id)?.series?()=>pe(E.work):void 0}):E.type==="presentation"?F.createElement(Dn,{...ie,signal:l,authorize:ue,back:oe,items:E.items,focus:E.focus,onOrder:re}):F.createElement(ee,{...ie,signal:l,authorize:ue,back:oe,items:E.items,focus:E.focus}):F.createElement("div",{className:"fl-empty",role:"status"},"正在读取作品库…")),y&&F.createElement("div",{className:"fl-toast",role:"status"},y))}

return module.exports;
}
