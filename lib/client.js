// Folio 1.1.0 | generated from src/client/index.tsx | npm run build
window.__ModuleLoader__.load({ id: "dsh-folio", factory(require) {
"use strict"; const module={exports:{}};
"use strict";var er=Object.create;var He=Object.defineProperty;var tr=Object.getOwnPropertyDescriptor;var nr=Object.getOwnPropertyNames;var rr=Object.getPrototypeOf,or=Object.prototype.hasOwnProperty;var xe=(t,e)=>{for(var n in e)He(t,n,{get:e[n],enumerable:!0})},Wt=(t,e,n,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let o of nr(e))!or.call(t,o)&&o!==n&&He(t,o,{get:()=>e[o],enumerable:!(r=tr(e,o))||r.enumerable});return t};var W=(t,e,n)=>(n=t!=null?er(rr(t)):{},Wt(e||!t||!t.__esModule?He(n,"default",{value:t,enumerable:!0}):n,t)),ir=t=>Wt(He({},"__esModule",{value:!0}),t);var to={};xe(to,{apply:()=>eo});module.exports=ir(to);var ge=W(require("react"),1);var Zt=W(require("react"),1);function Ae(t){return t!==null&&typeof t=="object"&&!Array.isArray(t)?t:{}}function Kt(t,e="操作失败，请重试"){return t instanceof Error?t.message:e}var Ut={render:!0,aesthetic:!1,preferredStyle:"",styleLabel:"",swatches:[],fontsRoot:"",extraFonts:[]};function sr(t){return async function(n,...r){let o=t?.rpc;if(!o?.call)throw new Error("请检查 DSH 连接");let i=r[1]instanceof AbortSignal?r[1]:void 0,s=await o.call("/dsh-folio",n,r[0]||{},i),a=Ae(s),c=Ae(a.value??a),d=Ae(c.error||a.error);if(c.error||a.error||a.ok===!1)throw new Error(typeof d.message=="string"?d.message:"DSH 服务未能完成请求");return n==="cancel-revision"||n==="cancel-draft"?(a.value??s)===!0:c}}var Pe=class{call;connected;listeners=new Set;state;confirmed;queue=Promise.resolve();revision=0;constructor(e){this.connected=!!e?.rpc?.call,this.call=sr(e),this.confirmed={...Ut,render:!this.connected},this.state={...this.confirmed,instance:0,trusted:!1,revision:0,problem:"",disposed:!1}}reset(){this.state.disposed||(this.revision++,this.queue=Promise.resolve(),this.confirmed={...Ut,render:!this.connected},this.set({...this.confirmed,hostVersion:void 0,instance:this.state.instance+1,trusted:!1,problem:""}),this.restore())}get snapshot(){return this.state}subscribe=e=>(this.listeners.add(e),()=>{this.listeners.delete(e)});get=()=>this.state;set(e){if(this.state.disposed)return;let n={...this.state,...e};(!n.render||n.disposed)&&(n.trusted=n.aesthetic=!1),(!n.render||n.trusted!==this.state.trusted||n.instance!==this.state.instance)&&n.revision++,this.state=n;for(let r of this.listeners)r()}serialize(e){let n=this.state.instance,r=this.queue.then(()=>{if(!this.state.disposed&&n===this.state.instance)return e(n)});return this.queue=r.then(()=>{},()=>{}),r}commit(e,n,r){if(this.state.disposed||e!==this.state.instance)return;let{render:o,aesthetic:i,preferredStyle:s,styleLabel:a,swatches:c,fontsRoot:d,extraFonts:l,hostVersion:f}={...this.confirmed,...r};this.confirmed={render:o,aesthetic:i,preferredStyle:s,styleLabel:a,swatches:c,fontsRoot:d,extraFonts:l,hostVersion:f},n===this.revision&&this.set({...this.confirmed,problem:""})}async restore(){if(!this.connected||this.state.disposed)return;let e=++this.revision,n=this.state.instance;try{let r=await this.call("get-state");if(typeof r.render!="boolean")throw Error("无效设置");e===this.revision&&this.commit(n,e,r)}catch{e===this.revision&&this.set({problem:"未能读取设置，请检查 DSH 连接并重新读取偏好。"})}}toggle(e){if(e!=="render"&&!this.state.render||this.state.disposed)return;if(e==="trusted"){this.set({trusted:!this.state.trusted});return}let n=++this.revision;this.set({[e]:!this.state[e],problem:""});let{render:r,aesthetic:o}=this.state;this.connected&&this.serialize(async i=>{try{let s=await this.call("set-state",{render:r,aesthetic:o});if(typeof s.render!="boolean")throw Error("无效设置");this.commit(i,n,{...s,render:r,aesthetic:o})}catch{n===this.revision&&this.set({...this.confirmed,problem:"保存失败，已恢复上次设置。请检查 DSH 连接。"})}})}async choose(e){let n=++this.revision;await this.serialize(async r=>{let o=await this.call("set-style",{style:e,activate:!0});this.commit(r,n,{...this.confirmed,...o})})}dispose(){this.set({disposed:!0,render:!1}),this.listeners.clear()}},ee=t=>Zt.useSyncExternalStore(t.subscribe,t.get);var I=W(require("react"),1),Vn=require("react-dom");function Ne(t,e){let n=/<(\/?)([a-z][a-z0-9.:-]*|!doctype)(?=[\s/>])/iy;n.lastIndex=e;let r=n.exec(t);if(!r)return null;let o="";for(let i=n.lastIndex;i<t.length;i++){let s=t[i];if(o)s===o&&(o="");else if(s==='"'||s==="'")o=s;else{if(s==="<")return null;if(s===">")return{name:r[2].toLowerCase(),closing:!!r[1],attrs:t.slice(n.lastIndex,i),end:i+1}}}}function ar(t,e){let n=/([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;for(let r of t.attrs.matchAll(n))if(r[1].toLowerCase()===e)return r[2]??r[3]??r[4]??"";return""}function ze(t){let e=t.search(/\S/);if(e<0)return"";let n=Ne(t,e);return n?.name==="div"?ar(n,"data-vcp-style").trim().toLowerCase():""}function Jt(t){return/\sdata-folio-(?:bars|trend)(?=[\s=/>])/i.test(t)&&!/<style(?=[\s>])|\sstyle\s*=/i.test(t)}function pt(t,e){for(;e.pos<t.length;){if(e.raw){let o=e.raw==="comment"?/-->/g:new RegExp("</"+e.raw+"\\s*>","ig");if(o.lastIndex=e.pos,!o.exec(t)){let s=e.raw==="comment"?t.length-2:t.lastIndexOf("<");return e.pos=Math.max(e.pos,s),-1}e.pos=o.lastIndex,e.raw=void 0;continue}let n;if(e.preDepth===0){Gt.lastIndex=e.pos;let o=Gt.exec(t);if(!o){e.pos=Math.max(e.pos,t.lastIndexOf(`
`)+1);break}if(o[1])return e.fence=o.index,-1;n=o.index}else n=t.indexOf("<",e.pos);if(n<0){e.pos=t.length;break}if(e.pos=n,t.startsWith("<!--",n)){e.raw="comment",e.pos+=4;continue}let r=Ne(t,n);if(!r){if(r===void 0||t.indexOf("<",n+1)<0&&t.indexOf(">",n+1)<0)break;e.pos=n+1;continue}if(e.pos=r.end,r.name==="pre"&&e.preDepth!==void 0&&(e.preDepth=Math.max(0,e.preDepth+(r.closing?-1:1))),r.name===e.root){if(r.closing&&--e.depth===0)return r.end;!r.closing&&e.root!=="html"&&e.depth++}else!r.closing&&Xt.test(r.name)&&(e.raw=r.name)}return-1}function cr(t,e){return pt(t,{root:"html",depth:1,pos:e})}function lr(t){let e=/[ \t\r\n\f]+([^\s"'=<>/\x60]+)(?:[ \t\r\n\f]*=[ \t\r\n\f]*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+)))?/y,n=t.attrs.trimEnd();if(/[^ \t\r\n\f]/.test(t.attrs.slice(n.length)))return!1;let r=!1;for(;e.lastIndex<n.length;){let o=e.exec(n);if(!o)return!1;if(o[1].toLowerCase()==="id"){if(r||(o[2]??o[3]??o[4])!=="vcp-root")return!1;r=!0}}return r}var dr=/^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/,Xt=/^(?:script|style|textarea|title|xmp|iframe|noembed|noframes)$/;function pr(t,e){if(e.name==="html"||e.name==="!doctype")return cr(t,e.end);if(dr.test(e.name))return e.end;if(Xt.test(e.name)){let n=new RegExp("</"+e.name+"\\s*>","ig");return n.lastIndex=e.end,n.test(t)?n.lastIndex:-1}return pt(t,{root:e.name,depth:1,pos:e.end})}var Yt=/^[ \t]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)*(\x60{3,}|~{3,})/m,Gt=new RegExp("<|"+Yt.source,"gm"),ur=/^ {0,3}(<[a-z][a-z0-9.:-]*(?=[\s>])|<!doctype\s+html\b)|<!--/im,fr=/^ {0,3}(?:(?:>|[-*+]|\d{1,9}[.)])[ \t]*)*(\$\$(?!\$)|\\\[)/m;function mr(t,e,n,r){if(n<2)return!1;for(let o=e-1;o>r;){let i=t.lastIndexOf(`
`,o-1)+1,s=t.slice(i,o),a=s.search(/\S/);if(a>=0&&a<n){let c=/^ *(?:[-+*]|\d{1,9}[.)])(?=\s|$)/.exec(s);return!!c&&c[0].length<n}o=i-1}return!1}function dt(t,e,{save:n,resume:r,literal:o}={}){if(!t)return[];if(!r&&!t.includes("vcp-root"))return[{type:"md",text:t}];let i=r?.parts.slice()??[],s=r?.cursor??0,a=new RegExp([Yt.source,ur.source,fr.source].join("|"),"gim");function c(d,l){let f=pt(t,l);if(l.fence!==void 0)return a.lastIndex=l.fence,!0;if(f<0){if(!e)return!1;n?.({parts:i.slice(),cursor:s,pending:{start:d,state:{...l}}})}return d>s&&i.push({type:"md",text:t.slice(s,d)}),f<0?(i.push({type:"pending",text:t.slice(d)}),!1):(i.push({type:"vcp",html:t.slice(d,f)}),a.lastIndex=s=f,!0)}if(a.lastIndex=s,r?.pending&&!c(r.pending.start,{...r.pending.state}))return i;for(;;){let d=s>0&&a.lastIndex===s&&t[s]==="<"&&(!o||o(s))?Ne(t,s):null,l=d&&!d.closing?null:a.exec(t),f=l?a.lastIndex-(l[1]??l[2]??l[3]??l[0]).length:s;if(l&&o&&!o(f))continue;if(l?.[1]){let m=l[1],u=l[0].slice(0,-m.length),h=/^ {0,3}$/.test(u)?" {0,3}":"[ \\t]*",y=t.indexOf(`
`,a.lastIndex),v=new RegExp("^"+h+m[0]+"{"+m.length+",}[ \\t]*\\r?$","gm");if(v.lastIndex=y+1,y<0||!v.exec(t))break;a.lastIndex=v.lastIndex;continue}if(l?.[3]){let m=l[3]==="$$"?/(?<![\\$])\$\$[ \t]*\r?$/gm:/(?<!\\)\\\][ \t]*\r?$/gm;if(m.lastIndex=a.lastIndex,!m.exec(t))break;a.lastIndex=m.lastIndex;continue}if(l&&!l[2]){if(t[f-1]==="`"&&t[a.lastIndex]==="`")continue;let m=t.indexOf("-->",a.lastIndex);if(m<0)break;a.lastIndex=m+3;continue}let p=l?Ne(t,f):d;if(!p||p.closing){if(!l)break;continue}if(p.name!=="div"||!lr(p)||l&&mr(t,l.index,f-l.index,s)){let m=pr(t,p);if(m<0)break;a.lastIndex=m;continue}if(!c(f,{root:"div",pos:p.end,depth:1,preDepth:0})){if(e)return i;break}}return s&&n&&n({parts:i.slice(),cursor:s}),s<t.length&&i.push({type:"md",text:t.slice(s)}),i}var Oe=(t,e=!1,n)=>dt(t,e,{literal:n}),we=class{previous="";resume;read(e,n){let r=n&&this.previous&&e.startsWith(this.previous)?this.resume:void 0;return this.resume=void 0,this.previous=n?e:"",n?dt(e,!0,{resume:r,save:o=>{this.resume=o}}):dt(e,!1)}};function Qt(t){return/<script(?=[\s>])|\s(on(?:click|input|change|submit|load|pointerdown|keydown))\s*=\s*(?!['"]\s*(?:window\.)?input\()/i.test(t)}function ke(t){return t&&t.kind!=="reasoning"&&t.kind!=="tool-call"}function rn(t){return t.data.blocks.filter(ke)}function on(t,e,n){let r=t.get(e);if(r?.kind!=="assistant-step"||r.key!==e||!Array.isArray(r.data?.blocks))return;let i=rn(r).findIndex(s=>s===n);if(!(i<0))return{node:r.id,position:i}}var hr='[data-chat-flow-kind="assistant-step"][data-chat-node-key]:not([data-chat-group-part="reasoning"])',ht="[data-reader-body][data-reader-key][data-reader-source-start]",ne=hr+","+ht,ut="[data-conversation-scroll]",mt="[data-folio-mount]",gr=':scope > [data-plugin="@deepseek-ai/dsh-client-ui-chat"]',vr='div:is([data-text-interaction-source],[class*="_markdown"])',br="[data-slot],[data-plugin],[data-chat-node-key],[data-text-interaction-exclude],[contenteditable],[role=button],[role=link]";function sn(t,e=0){let n=[],r=e;for(let[o,i]of t.entries()){let s=r,a=i.type==="vcp"?i.html:i.text;r+=a.length,i.type!=="md"&&n.push({start:s,end:r,part:o,source:a,closed:i.type==="vcp"})}return n}function ft(t){for(let[e,{before:n,after:r}]of t.masks)e.data===r&&(e.data=n);for(let e of t.extra)e.remove();for(let{target:e}of t.cards.values())e.remove()}function en(t){let e=[],n=t.source.replace(/\r\n?/g,`
`).trimEnd(),r=n.replace(/\n((?:[ \t]*\n)*)( {1,3}(?=\S))?/g,(i,s,a="")=>(e.push(s?-a.length:a.length),`
`)),o=t.closed?"closed":"pending";return{key:o+r,indents:e,text:o+n.replace(/\n(?:[ \t]*\n)+/g,`
`)}}function Ve(t,e){return t.text===e.text?!0:t.key===e.key&&t.indents.every((n,r)=>Math.abs(n)===Math.abs(e.indents[r])||n<0&&!e.indents[r])}function yr(t,e,n){let r=n?.normalized;if(n&&(n.normalized=new Map),!e.length||e.length>t.length)return[];if(n&&t.length===e.length&&e.every((u,h)=>u.closed===t[h].closed&&u.source===t[h].source))return t.map((u,h)=>({...u,start:e[h].start,end:e[h].end}));function o(u){if(!n||!u.closed)return en(u);let h=n.normalized.get(u.source)??r?.get(u.source)??en(u);return n.normalized.set(u.source,h),h}let i=t.map(o),s=e.map(o),a=new Map,c=new Map;for(let u of i){if(a.set(u.text,!0),!u.indents.some(y=>y<0))continue;let h=c.get(u.key);h?h.push(u):c.set(u.key,[u])}let d=i.length-s.length,l=[],f=-1;for(let u of s){if(i[f+1]&&Ve(i[f+1],u)){l.push(++f);continue}if(a.has(u.text)||a.set(u.text,c.get(u.key)?.some(h=>Ve(h,u))??!1),!a.get(u.text)){l.push(-1);continue}for(;++f<i.length&&!Ve(i[f],u););if(f===i.length)return[];l.push(f)}let p=[],m=i.length;for(let u=s.length-1;u>=0;u--){if(l[u]<0)continue;for(;--m>=0&&!Ve(i[m],s[u]););if(m!==l[u]||m<u||m>u+d)continue;let{start:h,end:y}=e[u];p.push({...t[m],start:h,end:y})}return p.reverse()}function tn(t,e){if(t instanceof Text)return t;if(e&&t instanceof HTMLSpanElement&&t.hasAttribute("data-reader-word")&&t.hasAttribute("data-source-start")&&t.childNodes.length===1&&t.firstChild instanceof Text)return t.firstChild}function xr(t,e,n,r,o,i){let s="",a=[];for(let p of t.childNodes){if(p instanceof HTMLElement&&p.matches(mt))continue;let m=p instanceof HTMLParagraphElement?Array.from(p.childNodes,u=>tn(u,o)):[tn(p,o)];if(!m.length||m.some(u=>!u)){s+="\0";continue}for(let u of m){if(!(u instanceof Text)||e?.extra.has(u))continue;let h=e?.masks.get(u),y=h&&u.data===h.after?h.before:u.data,v=s.length;s+=y,a.push({text:u,anchor:p,value:y,start:v,end:s.length})}}if(!s.includes("vcp-root"))return;let c=[],d=0,l=0;for(let p of s.split("\0")){if(p.includes("vcp-root")){let m=r&&l+p.length===s.length,h=i&&m&&!a.some(({anchor:y,value:v})=>y instanceof HTMLParagraphElement&&/[<$\\~`]/.test(v))?i.cursor.read(p,!0):Oe(p,m,y=>{let v=l+y;for(;a[d]?.end<=v;)d++;let x=a[d];return!!x&&x.start<=v&&!(x.anchor instanceof HTMLParagraphElement)});for(let y of sn(h,l))c.push(y)}l+=p.length+1}let f=yr(n,c,i);if(f.length)return{spans:a,visible:f}}function wr(t,e,n){let r=t.parentElement;if(!r||r!==e.parentElement||!(e instanceof Text)||!r.parentElement?.matches('[data-reader-text][data-text-transform="final"]')||r.isContentEditable||!document.getSelection()?.isCollapsed)return;let o=new Set;for(let s of n)if(s.target===r)for(let a of s.addedNodes)o.add(a);let i=[];for(let s=t.nextSibling;s!==e;s=s.nextSibling){if(!s)return;if(s instanceof Text&&s.data===`
`){i.push(s);continue}if(!(s instanceof HTMLParagraphElement)||!o.has(s)||s.attributes.length)return;for(let a of s.childNodes)if(!(a instanceof Text)&&(!(a instanceof HTMLElement)||!a.matches("strong,em")||a.attributes.length||a.childNodes.length!==1||!(a.firstChild instanceof Text)))return;i.push(s)}i.some(s=>s instanceof HTMLParagraphElement)&&t.before(...i)}function kr(t,e,n){if(t.nextSibling===e)return;let r=e.parentElement;t.isConnected&&r?.moveBefore?r.moveBefore(t,e):!t.isConnected||!(t instanceof HTMLElement&&t.querySelector("iframe"))?e.before(t):n&&wr(t,e,n)}function Sr(t,e,n){if(t.nextSibling===e)return;let r=e.parentElement;if(r?.isConnected&&t.isConnected&&typeof r.moveBefore=="function")try{r.moveBefore(t,e);return}catch(s){if(!(s instanceof DOMException))throw s}if(!t.isConnected||!(t instanceof HTMLElement&&t.querySelector("iframe"))){e.before(t);return}if(!n||!r||t.parentElement!==r||!(e instanceof Text)||r.isContentEditable||!document.getSelection()?.isCollapsed)return;let o=new Set;for(let s of n)if(s.target===r)for(let a of s.addedNodes)o.add(a);let i=[];for(let s=t.nextSibling;s!==e;s=s.nextSibling){if(!s||!o.has(s)||(s instanceof Text?s.data!==`
`:!(s instanceof HTMLParagraphElement)||s.attributes.length||Array.from(s.childNodes).some(a=>!(a instanceof Text))))return;i.push(s)}t.before(...i)}function Rr(t,e,n,r,o,i,s,a,c){let d;a&&!s&&(d=o?.node.key===e.key&&o.projections?.get(n)||{cursor:new we,normalized:new Map},i.projections??=new Map,i.projections.set(n,d));let l=xr(t,o,r,a,s,d);if(!l)return;let{spans:f,visible:p}=l,m=0;for(let{text:u,anchor:h,value:y,start:v,end:x}of f){if(m>=p.length)break;if(p[m].start>=x)continue;let w=0,k;for(;m<p.length&&p[m].start<x;){let S=p[m];if(S.start>=v){k??=[];let E=n+":"+S.part,L=JSON.stringify([e.key,e.id,E]),V=o?.cards.get(L),H=V?.target.isConnected?V:void 0,M=H?.target;if(M||(M=document.createElement("div"),M.dataset.folioMount="",M.setAttribute("data-text-interaction-exclude","")),S.start>v+w){let A=y.slice(w,S.start-v),F=M.previousSibling,D=F instanceof Text&&o?.extra.has(F)&&F.data===A?F:document.createTextNode(A);i.extra.add(D),k.push(D)}k.push(M);let N=S.closed&&!a&&e.data.status==="settled";H&&H.time===e.data.time&&H.source===S.source&&H.running===a&&H.complete===N?i.cards.set(L,H):i.cards.set(L,{target:M,id:L,node:e.id,time:e.data.time,part:E,source:S.source,running:a,complete:N})}if(w=S.end-v,S.end>x)break;m++}let R=h;if(k)for(let S of k.reverse())s?kr(S,R,a?void 0:c):Sr(S,R,c),R=S;if(w>0){let S=y.slice(w);i.masks.set(u,{before:y,after:S}),u.data!==S&&(u.data=S)}}}function nn(t){return t.hasAttribute("data-text-interaction-source")||Array.from(t.classList).some(e=>e.endsWith("_markdown"))}function Cr(t,e){if(t.closest("[data-dsh-better-display]"))return;let n=rn(e).map((o,i)=>({kind:o.kind,text:o.text,position:i})).filter(o=>o.kind==="text"),r=[];for(let o of t.querySelectorAll(gr))e:for(let i of o.querySelectorAll(vr))if(nn(i)){for(let s=i;s!==o;s=s.parentElement){if(!(s instanceof HTMLDivElement)||s.matches(br))continue e;if(s!==i&&nn(s))return}r.push(i)}if(r.length===n.length)return n.map((o,i)=>({...o,root:r[i],running:e.data.status==="running"}))}function Er(t,e){let n=Number(t.dataset.readerSourceStart),r=e.data.blocks;if(!Number.isSafeInteger(n)||n<0||String(n)!==t.dataset.readerSourceStart||!ke(r[n])||n>0&&ke(r[n-1]))return;let o=r.slice(0,n).filter(ke).length,i=t.querySelectorAll(':scope > [data-plugin="dsh-better-display"] > div > [data-slot="dsh-better-display.block"]'),s=n;for(;s<r.length&&ke(r[s]);)s++;if(i.length!==s-n)return;let a=[];for(let[c,d]of i.entries()){let l=r[n+c];if(l.kind!=="text"||typeof l.text!="string"||d.dataset.plugin!=="dsh-better-display")continue;let f=d.querySelector(':scope > [data-reader-text][data-reader-text-kind="body"]'),p=f?.firstElementChild;if(!f||!(p instanceof HTMLDivElement)||f.childElementCount!==1)continue;let m=l.text,u=e.data.status==="running"||e.data.status!=="interrupted"&&(f.dataset.textTransform==="live"||f.dataset.presentationPending==="true");if(!f.hasAttribute("data-text-transform")){let h=Number(f.dataset.shownLength);if(Number(f.dataset.receivedLength)!==m.length||!Number.isSafeInteger(h)||h<0||h>m.length)continue;if(h<m.length){if(e.data.status==="interrupted")continue;m=m.slice(0,h),u=!0}}a.push({position:o+c,root:p,text:m,running:u})}return a}function Mr(t,e,n,r){let o=t.matches(ht);if(o&&!t.closest("[data-dsh-better-display]"))return;let i=o?t.dataset.readerKey:t.dataset.chatNodeKey,s=i&&e.get(i);if(!s||s.kind!=="assistant-step"||s.key!==i||!Array.isArray(s.data?.blocks)||!s.data.blocks.some(d=>d?.kind==="text"&&typeof d.text=="string"&&d.text.includes("vcp-root")))return;let a=o?Er(t,s):Cr(t,s),c={node:s,cards:new Map,cursors:new Map,masks:new Map,extra:new Set};for(let{root:d,text:l,position:f,running:p}of a??[]){if(typeof l!="string"||!l.includes("vcp-root"))continue;let m=n?.node.key===i&&n.cursors.get(f)||new we,u=sn(m.read(l,p));u.length&&(p&&c.cursors.set(f,m),Rr(d,s,f,u,n,c,o,p,r))}if(c.cards.size||o&&e.source)return c}function an(t,e,n,r){let o=t.closest(ut),i=o?.closest("[data-conversation-session]");if(!o||!i||i.dataset.conversationSession!==n||!e?.get)return;let s=new Map,a=()=>new Set(o.querySelectorAll(ne));function c(p,m){let u=e.source?.(m);if(!u)return;let h=0,y=u.subscribe(()=>{h||(h=requestAnimationFrame(()=>{h=0,s.get(p)?.node!==e.get(m)&&d(new Set([p]))}))});return()=>{cancelAnimationFrame(h),y()}}function d(p,m=!1,u){let h=i.dataset.conversationSession===n,y=!1;if(m||!h)for(let[v,x]of s)(!h||!v.matches(ne)||v.closest(ut)!==o)&&(x.unsubscribe?.(),ft(x),s.delete(v),y=!0);for(let v of p){if(!h||v.closest(ut)!==o||!v.matches(ne))continue;let x=s.get(v),w=Mr(v,e,x,u);if(!(!x&&!w)){w&&v.matches(ht)&&(w.unsubscribe=x?.node.key===w.node.key?x.unsubscribe:c(v,w.node.key)),x?.unsubscribe!==w?.unsubscribe&&x?.unsubscribe?.(),(x?.cards.size??0)!==(w?.cards.size??0)&&(y=!0);for(let[k,R]of w?.cards??[])R!==x?.cards.get(k)&&(y=!0);if(x){for(let k of w?.masks.keys()??[])x.masks.delete(k);for(let k of w?.extra??[])x.extra.delete(k);for(let[k,R]of w?.cards??[])x.cards.get(k)?.target===R.target&&x.cards.delete(k);ft(x)}w?s.set(v,w):s.delete(v)}}f.takeRecords(),y&&r(Array.from(s.values()).flatMap(v=>Array.from(v.cards.values())))}function l(p){for(let m of p){if(m.type!=="characterData"||!(m.target instanceof Text))continue;let u=m.target.parentElement;if(!u||u.closest(mt))continue;let h=u.closest(ne);h&&s.get(h)?.masks.delete(m.target)}}let f=new MutationObserver(p=>{l(p);let m=!1,u=new Set;for(let h of p){if(h.target===i&&h.attributeName==="data-conversation-session"||h.attributeName==="data-dsh-better-display"){u=a(),m=!0;continue}let y=h.target instanceof Element?h.target:h.target.parentElement;if(!y||y.closest(mt))continue;let v=y.closest(ne);if(v){u.add(v);continue}(h.removedNodes.length||h.type==="attributes")&&(m=!0);for(let x of h.addedNodes)if(x instanceof HTMLElement){x.matches(ne)&&u.add(x);for(let w of x.querySelectorAll(ne))u.add(w)}}(u.size||m)&&d(u,m,p)});return o!==i&&f.observe(i,{attributeFilter:["data-conversation-session"]}),f.observe(o,{subtree:!0,childList:!0,characterData:!0,attributeFilter:["data-conversation-session","data-streaming","data-chat-node-key","data-chat-group-part","data-chat-flow-kind","data-plugin","data-slot","data-dsh-better-display","data-reader-body","data-reader-key","data-reader-source-start","data-answer-status","data-reader-text","data-reader-text-kind","data-received-length","data-shown-length","data-text-transform","data-presentation-pending","data-text-interaction-source","data-text-interaction-exclude","contenteditable","role"]}),d(a()),()=>{l(f.takeRecords()),f.disconnect();for(let p of s.values())p.unsubscribe?.(),ft(p);s.clear()}}var cn=W(require("react"),1),Z=class extends cn.Component{state={};static getDerivedStateFromError(){return{failed:"error"}}componentDidUpdate(e){this.state.failed&&e.version!==this.props.version&&this.setState({failed:void 0})}render(){return this.state.failed?this.props.fallback():this.props.children}};var g=W(require("react"),1);var X={unknown:"未匹配风格",unavailable:"风格加载失败",retry:"风格加载失败，请重新打开",loading:"正在读取风格…",picker:"临时换肤",currentCard:"只更改这张卡",original:"原始样式",personal:"我的风格",builtins:"内置风格",switchCard:"仅切换当前卡片的风格"};var gt={};xe(gt,{Cover:()=>me,Icon:()=>O});var De=W(require("react"),1);var ln='data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">%0A  <title>Folio · 画页</title>%0A  <rect x="3" y="4" width="24" height="26" rx="5" fill="%2332429b" />%0A  <path d="M8 23H26V28H8a2.5 2.5 0 0 1 0-5Z" fill="%23e7eeff" />%0A  <path d="M6 25.5H25" stroke="%23a5b8f1" />%0A  <path d="M3 7a5 5 0 0 1 5-5h17a3 3 0 0 1 3 3v17H8a5 5 0 0 0-5 5Z" fill="%23526deb" />%0A  <circle cx="20" cy="8.5" r="3.2" fill="%23ffdb75" />%0A  <path d="m8 17 5-6 6 6 4-3 5 4v4H8Z" fill="%23a7edec" />%0A  <path d="M8 18q6-3 12 0l8-3v7H8Z" fill="%2332c0ab" />%0A  <path d="M8 2v20a5 5 0 0 0-5 5V7a5 5 0 0 1 5-5" fill="%23394eb7" />%0A  <path d="M17 21h5v10l-2.5-2-2.5 2Z" fill="%23ff876a" />%0A</svg>%0A';var Ir={sliders:"M4 7h7m5 0h4M4 17h3m5 0h8M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",poster:"M6 3h12v18H6zM6 11h12M9 7h6M9 15h3M9 18h6",shield:"M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5zM8.5 11.5l2.5 2.5 4.5-5",stack:"m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5",touch:"M9 12V5a2 2 0 0 1 4 0v5l5 1a3 3 0 0 1 2 3l-1 7H9l-6-8a2 2 0 0 1 3-2l3 3M5 6V5a6 6 0 0 1 2-4m9 0a6 6 0 0 1 2 4v1",star:"M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z",locate:"M7 4H4v4m13-4h3v4M7 20H4v-4m13 4h3v-4M7 12h10",bars:"M5 19v-7m7 7V4m7 15V9",trend:"m3 17 6-7 4 3 8-9m-6 0h6v6",export:"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",source:"m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",preview:"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0",compare:"M12 2v20M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4M16 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4M5 14v-4m14 6V8",copy:"M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2",refresh:"M20 10a8 8 0 1 0-1 7M20 4v6h-6",html:"M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10l-7-7v7h7M12 12v6m-3-3 3 3 3-3",png:"M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M3 17l5-5 4 4 4-5 5 6M8 9h.1",expand:"M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5",collapse:"M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5",down:"m6 9 6 6 6-6",next:"m9 6 6 6-6 6",close:"M6 6l12 12M6 18 18 6",play:"M6 4v16l13-8z",stop:"M5 5h14v14H5z",more:"M5 12h.5M12 12h.5M19 12h.5",check:"m4 12 5 5L20 6",plus:"M12 5v14M5 12h14",minus:"M5 12h14",search:"M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0m12 5 6 6",edit:"m4 16 13-13 4 4-13 13-5 1zM14 6l4 4",trash:"M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7",folder:"M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",spark:"M10 4c0 6-2 8-8 8 6 0 8 2 8 8 0-6 2-8 8-8-6 0-8-2-8-8ZM19 2v6m-3-3h6m-3 11v5m-2-2h4"};function me({size:t=30}){return De.createElement("img",{src:ln,alt:"",width:t,height:t,draggable:!1})}function O({name:t,size:e=16}){return De.createElement("svg",{width:e,height:e,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},De.createElement("path",{d:Ir[t]}))}var T=W(require("react"),1);function dn(t,e,n){let[r,o]=T.useState(""),[i,s]=T.useState(!1),a=T.useCallback(()=>{o(""),s(!1)},[]);return T.useLayoutEffect(a,[t,a]),{ask:T.useCallback(l=>typeof l!="string"||!l.trim()||l.length>2e3?!1:(o(f=>f||l),!0),[]),confirmation:r&&T.createElement("div",{className:"vcp-confirm",role:"group","aria-label":"确认快捷回复"},T.createElement("span",null,"卡片请求发送以下内容"),T.createElement("p",{dir:"auto",tabIndex:0},r),i&&T.createElement("span",{role:"alert"},"未发送，请检查草稿、附件和当前会话"),T.createElement("div",null,T.createElement("button",{type:"button",onClick:a},"取消"),T.createElement("button",{type:"button",onClick:l=>{l.isTrusted&&(n()&&e.reply(r)?a():s(!0))}},"确认发送")))}}var Fe=new WeakMap;function pn({frame:t,engine:e,runtime:n,canReply:r,view:o,id:i,report:s}){let a=T.useRef(null),{ask:c,confirmation:d}=dn(t.source,n,r);return T.useLayoutEffect(()=>{if(!a.current)return;let l=e.mount(a.current,{call:n.call,reply:c},s),f=a.current;return Fe.set(f,l),o.current={host:f,surface:l},()=>{Fe.delete(f),l.destroy(),o.current={host:null}}},[n,o,s,e,c]),T.useLayoutEffect(()=>o.current.surface?.update(t),[t,o]),T.createElement(T.Fragment,null,T.createElement("div",{ref:a,className:"vcp-surface","data-vcp-card":i}),d)}function un({frame:t,engine:e,runtime:n,canReply:r,view:o,id:i,report:s}){let a=T.useRef(null),c=T.useRef(null),[d,l]=T.useState(144),f=!t.personal&&t.override||ze(t.source),p=t.catalog?.presetSlug(f)||f,m=t.catalog?.themeCss(p)||"",u=T.useMemo(()=>e.frameDocument(t.source,m),[e,t.source,m]),{ask:h,confirmation:y}=dn(u,n,r);return T.useLayoutEffect(()=>{o.current={host:c.current};let v=t.source.match(/<(?:title|h[1-3])(?:\s[^>]*)?>([^<>]+)</i)?.[1]?.trim()||"";s({title:v,theme:m?t.catalog.builtins[p].label:"",themeState:m?"ready":p?t.catalog?"unknown":"unavailable":"none",warnings:[]});let x=w=>{let k=a.current?.contentWindow;if(!k||w.source!==k||w.origin!=="null"||!w.data)return;let{vcp:R,text:S,height:E}=w.data;R==="size"&&Number.isFinite(E)&&l(Math.min(2400,Math.max(48,Math.ceil(E)))),R==="input"&&h(S)};return window.addEventListener("message",x),()=>{window.removeEventListener("message",x),o.current={host:null}}},[u,t.catalog,t.source,m,p,s,o,h]),T.createElement(T.Fragment,null,T.createElement("div",{ref:c,"data-vcp-card":i},T.createElement("iframe",{ref:a,className:"vcp-frame",title:"交互卡片",srcDoc:u,sandbox:"allow-scripts",referrerPolicy:"no-referrer",style:{height:d}})),y)}var zr=W(require("react"),1);function re(t){let e,n=0;return()=>e??=t(n++).catch(r=>{throw e=void 0,r})}var oe=(t,e=0)=>"/dsh-folio/vendor/"+t+"?v=1.1.0"+(e?"&retry="+e:"");var Tt={};xe(Tt,{Library:()=>Me,newId:()=>Pr,snapshot:()=>Et,template:()=>Mt});var xt={};xe(xt,{VaultConflict:()=>se,vaultCommit:()=>bt,vaultRead:()=>Se,watchVault:()=>yt});var Lr="dsh.dsh-folio.vault",Hr="实例或会话已切换，请重新打开。",ie="服务端资料响应不完整，请刷新后重试。";var se=class extends Error{revision;constructor(e){super("服务端资料已变化，请刷新后重试。"),this.name="VaultConflict",this.revision=e}};function qe(t,e){e?.throwIfAborted();let{libraryId:n,scope:r,blocked:o,problem:i}=t;if(o!==!1||i||typeof n!="string"||!n.trim()||typeof r!="string"||!r.trim())throw Error(i||"无法确认实例或会话，不能访问服务端资料。");return{sessionId:r,expectedLibraryId:n}}function _e(t,e,n){let r=qe(t,n);if(r.expectedLibraryId!==e.expectedLibraryId||r.sessionId!==e.sessionId)throw Error(Hr)}function je(t){return Number.isSafeInteger(t)&&t>=0}function vt({namespace:t,scope:e,id:n}){return JSON.stringify([t,e,n])}function Ar(t,e){if(!je(e?.revision)||!Array.isArray(e.entries))throw Error(ie);let n=t.op==="get"&&new Set(t.keys.map(vt)),r=new Set;for(let o of e.entries){if(!o||typeof o.id!="string"||!o.id||o.scope!==void 0&&typeof o.scope!="string")throw Error(ie);let i=vt(o);if(r.has(i)||t.op==="revision"||n&&!n.has(i)||t.op==="list"&&(o.namespace!==t.namespace||t.scope!==void 0&&o.scope!==t.scope)||(t.op==="get"||!!t.values)!=(o.value!==void 0))throw Error(ie);r.add(i)}}async function Se(t,e,n,r){let o=qe(e,r);async function i(d){let l=await t("vault-read",{...o,request:d},r);if(_e(e,o,r),Ar(d,l),d.op==="revision"&&l.domains){let{works:f,templates:p,editions:m,stars:u}=l.domains;if(![f,p,m,u].every(h=>je(h)&&h<=l.revision))return{revision:l.revision,entries:l.entries}}return l}if(n.op!=="get"||n.keys.length<=1024)return i(n);let{keys:s}=n;if(new Set(s.map(vt)).size!==s.length)throw Error("资料请求包含重复记录。");let a=await i({op:"get",keys:s.slice(0,1024)}),c=a.entries.slice();for(let d=1024;d<s.length;d+=1024){_e(e,o,r);let l=await i({op:"get",keys:s.slice(d,d+1024)});if(l.revision!==a.revision)throw new se(l.revision);c.push(...l.entries)}return{revision:a.revision,entries:c}}function fn(){try{if(typeof window<"u")return new BroadcastChannel(Lr)}catch{}}var Be=new WeakMap;async function bt(t,e,n,r,o,i){let s=qe(e,o);if(!je(n)||!r.length)throw Error("请先读取最新资料并确认更改。");let a=await t("vault-commit",{...s,request:{revision:n,changes:r}},o);if(_e(e,s,o),!je(a?.revision))throw Error(ie);if(a.conflict===!0)throw new se(a.revision);if(a.conflict!==!1||a.revision!==n+1)throw Error(ie);let c=i&&Be.get(i),d=c??fn();try{d?.postMessage(null)}catch{}finally{c||d?.close()}return a.revision}function yt(t,e,n,r,o,i,s,a=!0){if(o?.aborted||typeof window>"u")return()=>{};let c=qe(e,o),d=new AbortController,l=fn(),f=!1,p=!1,m=!1;async function u(){if(!d.signal.aborted){if(f){p=!0;return}f=!0;try{_e(e,c,d.signal);let x=s?s():n,w=await Se(t,e,{op:"revision"},d.signal);if(d.signal.aborted)return;let k=s?s():n;if(k!==void 0&&w.revision<k&&x!==k){p=!0;return}(m||w.revision!==k)&&(await r(w.revision,m?void 0:w.domains),n=w.revision),m=!1}catch(x){!d.signal.aborted&&!m&&i?.(x),m=!0}finally{f=!1,p&&(p=!1,u())}}}function h(){document.hidden||u()}function y(){d.signal.aborted||(d.abort(),o?.removeEventListener("abort",y),window.clearInterval(v),window.removeEventListener("focus",h),a&&document.removeEventListener("visibilitychange",h),o&&Be.get(o)===l&&Be.delete(o),l?.close())}let v=window.setInterval(h,5e3);return window.addEventListener("focus",h),a&&document.addEventListener("visibilitychange",h),l&&(l.onmessage=u,o&&Be.set(o,l)),o?.addEventListener("abort",y,{once:!0}),u(),y}function mn(t,e,n){if(!e)return t;let r="第 "+e+" 期";return[t.includes(r)?"":r,n?"分支 "+n:"",t].filter(Boolean).join(" · ")}function wt(t,e){return t.id===e.id&&t.created===e.created&&t.name===e.name&&t.category===e.category&&t.source===e.source}var kt={};xe(kt,{CardRegistry:()=>Ce,fingerprint:()=>G,originOf:()=>$e,portOf:()=>Re,sameOrigin:()=>We});function G(t){let e=2166136261,n=2654435769;for(let r=0;r<t.length;r++){let o=t.charCodeAt(r);e=Math.imul(e^o,16777619),n=Math.imul(n^o,2246822519)}return(e>>>0).toString(36)+"-"+(n>>>0).toString(36)}var hn=new WeakMap;function $e(t){if(!t.node&&!t.time)return{live:t.id};let e=hn.get(t);if(e)return e;let n=G(t.frame.source),r=i=>G(JSON.stringify([i,t.part,n])),o={live:t.id,node:t.node?r(t.node):void 0,stamp:t.time?r(t.time):void 0};return hn.set(t,o),o}function We(t,e){return!t||!e?!1:t.live&&t.live===e.live?!0:t.node&&e.node?t.node===e.node:!!t.stamp&&t.stamp===e.stamp}function Re(t){return t.closest("[data-conversation-scroll]")}var Ce=class{saved;roots=new WeakMap;conversations=new Map;listeners=new Set;queued=!1;revision=0;next=0;constructor(e){this.saved=e}subscribe=e=>(this.listeners.add(e),()=>{this.listeners.delete(e)});get=()=>this.revision;rowsChanged(){this.queued||(this.queued=!0,queueMicrotask(()=>{this.queued&&this.notify()}))}notify(){this.queued=!1,this.revision++;for(let e of this.listeners)e()}scope(e,n){if(e)return e;let r=n&&Re(n)||document.body;return this.roots.has(r)||this.roots.set(r,Symbol()),this.roots.get(r)}toolbarScope(e,n){if(!e&&!(n&&Re(n))&&this.conversations.size===1){let[r]=this.conversations.keys();if(typeof r=="symbol")return r}return this.scope(e,n)}register(e,n,r){let o=this.scope(n,r),i=this.conversations.get(o)??new Map;return e.scope=o,i.set(e.id,{card:e,anchor:r,serial:++this.next}),this.conversations.set(o,i),this.rowsChanged(),()=>(i.delete(e.id),i.size||this.conversations.delete(o),this.rowsChanged(),!i.size)}find(e){return e.scope?this.conversations.get(e.scope)?.get(e.id):void 0}unambiguous(e){let n=this.find(e)?.card;if(!n||!e.scope)return!1;if(!n.time)return!!n.node;for(let{card:r}of this.conversations.get(e.scope).values())if(!(r.id===n.id||r.time!==n.time||r.part!==n.part)&&r.frame.source===n.frame.source)return!1;return!0}source(e){if(!e.edition)return this.find(e)?.card;let{origin:n,series:r}=e.edition;if(!n||!e.scope)return;let o=this.conversations.get(e.scope),i=n.live&&o?.get(n.live);if(i)return i.card;let s;for(let c of o?.values()??[]){let d=$e(c.card);if(We(n,d)){if(n.node&&d.node===n.node)return c.card;s=c.card}}return!s||!this.unambiguous(s)||this.saved?.(e.scope).some(({edition:c})=>c&&c.series!==r&&c.origin?.stamp===n.stamp)?void 0:s}size(e){return this.conversations.get(e)?.size??0}entries(e){return Array.from(this.conversations.get(e)?.values()??[]).sort(({anchor:r},{anchor:o})=>{let i=r.compareDocumentPosition(o);return i&Node.DOCUMENT_POSITION_FOLLOWING?-1:i&Node.DOCUMENT_POSITION_PRECEDING?1:0})}};function Pr(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),t=>t.toString(16).padStart(2,"0")).join("")}var q="资料库或会话已切换，请重新打开。",St="当前会话不支持卡片复用。",gn="DSH 存储不可用，请重试或导出 HTML、PNG。",Ke="暂时无法连接 DSH 资料库，可预览并导出。",Nr=/^[\w-]{1,80}$/,Ee=t=>typeof t=="string"&&Nr.test(t),Ct=t=>typeof t=="string"&&/^[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(t),vn=t=>t===void 0||Ct(t),ae=t=>typeof t=="number"&&Number.isSafeInteger(t)&&t>0;function Et(t){return ae(t.issue)&&t.issue<=999999999&&Ee(t.series)&&typeof t.summary=="string"&&t.summary.length<=320&&typeof t.title=="string"&&t.title.length<=160&&typeof t.override=="string"&&t.override.length<=512&&(t.personal===void 0||typeof t.personal?.label=="string"&&t.personal.label.length<=512&&typeof t.personal.css=="string"&&t.personal.css.length<=1024*1024&&!/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(t.personal.css))&&(t.origin===void 0||t.origin&&typeof t.origin=="object"&&!Array.isArray(t.origin)&&t.origin.live===void 0&&vn(t.origin.node)&&vn(t.origin.stamp))&&(t.template===void 0||typeof t.template=="string"&&t.template.length<=48)&&(t.parent===void 0||Ee(t.parent)&&t.parent!==t.id)&&(t.branch===void 0||ae(t.branch))&&(t.parentIssue===void 0||ae(t.parentIssue)&&t.parentIssue+1===t.issue)&&(t.rootIssue===void 0||ae(t.rootIssue))}function Mt(t){return typeof t.name=="string"&&!!t.name.trim()&&t.name.length<=48&&typeof t.category=="string"&&t.category.length<=24}function bn(t,e,n){let r=[];for(let{namespace:o,id:i,value:s}of t){let a=s;a&&Ee(i)&&i===a.id&&ae(a.created)&&typeof a.source=="string"&&a.source.trim()&&n(a)?r.push(a):e.add(o+"/"+i)}return r.sort((o,i)=>o.created-i.created||o.id.localeCompare(i.id))}function yn(t,e){let{source:n,override:r,personal:o,title:i,created:s,...a}=e;return{id:Symbol(),scope:t,edition:a,title:i,time:s,part:a.id,frame:{source:n,override:r,personal:o,page:!1,streaming:!1}}}function Rt(t,e){if(t===e)return!0;let n=t.edition,r=e.edition;return!!n&&!!r&&n.id===r.id&&n.series===r.series&&n.issue===r.issue&&n.summary===r.summary&&n.template===r.template&&n.branch===r.branch&&n.parent===r.parent&&n.parentIssue===r.parentIssue&&n.rootIssue===r.rootIssue&&n.origin?.node===r.origin?.node&&n.origin?.stamp===r.origin?.stamp&&t.time===e.time&&t.title===e.title&&t.frame.source===e.frame.source&&t.frame.override===e.frame.override&&t.frame.personal?.label===e.frame.personal?.label&&t.frame.personal?.css===e.frame.personal?.css}function xn(t,e){if(!e)return;let n,r=!1;for(let{edition:o}of t)if(!(!o||!We(e,o.origin))){if(e.live&&e.live===o.origin?.live||e.node&&e.node===o.origin?.node)return o;n&&n.series!==o.series&&(r=!0),n=o}return r?void 0:n}var Me=class{constructor(e,n,r,o){this.call=e;this.notify=n;this.closeViews=r;this.stable=o}call;notify;closeViews;stable;books=new Map;opening=new WeakMap;latest=new Map;bots=new Map;denied=new Set;probes=new Map;requests=0;resolved=0;libraryId;version=0;reset(){this.version++,this.probes.clear(),this.libraryId=void 0;for(let{life:e,watch:n}of this.latest.values())e.abort(),n?.abort();this.latest.clear(),this.books.clear(),this.notify()}revoke(){this.reset(),this.closeViews?.()}saved(e){return this.books.get(e)?.cards??[]}status(e){return this.isBot(e)||this.denied.has(e)?{scope:e,blocked:!0}:typeof e!="string"?{scope:e,blocked:!1}:this.latest.get(e)?.access}isBot(e){return this.bots.has(e)}scriptVersion(e){if(typeof e=="string"&&!this.isBot(e)&&!this.denied.has(e))return this.version}checkScripts(e,n){if(n.aborted||this.scriptVersion(e)===void 0)return Promise.resolve(!1);let r=this.probes.get(e);if(r&&[...r.users].some(s=>!s.aborted))return r.users.add(n),r.check;let o=new Set([n]),i=this.call("reuse-access",{sessionId:e}).then(s=>this.probes.get(e)?.check!==i||this.scriptVersion(e)===void 0||[...o].every(a=>a.aborted)?!1:s.blocked===!0?(this.denied.add(e),this.forget(e),this.notify(),!1):s.blocked!==!1||!s.libraryId||typeof s.libraryId!="string"?!1:this.libraryId&&this.libraryId!==s.libraryId?(this.revoke(),!1):(this.libraryId=s.libraryId,!0)).catch(()=>!1).finally(()=>{this.probes.get(e)?.check===i&&this.probes.delete(e)});return this.probes.set(e,{check:i,users:o}),i}origin(e){let n=$e(e);return n.stamp&&this.stable&&!this.stable(e)?{live:n.live,node:n.node}:n}markBot(e){let n=this.bots.get(e)??0;if(this.bots.set(e,n+1),!n){this.probes.delete(e);let o=this.latest.get(e);o?.life.abort(),o?.watch?.abort(),this.latest.delete(e),this.books.delete(e),this.notify()}let r=!1;return()=>{if(r)return;r=!0;let o=this.bots.get(e)-1;o?this.bots.set(e,o):(this.bots.delete(e),this.notify())}}rootIssue(e){if(e.edition)return e.edition.issue;let n=e.scope&&this.saved(e.scope);if(n&&n.length)return xn(n,this.origin(e))?.rootIssue}forget(e,n=!1){let r=this.latest.get(e);r&&(r.life.abort(),r.life=new AbortController,n||(r.watch?.abort(),r.watch=void 0)),this.books.delete(e)&&this.notify()}publish(e,n){let r=this.books.get(e);if(!(r&&r.revision>n.revision)){this.books.set(e,n);for(let o of this.books.values())o!==n&&o.revision<=n.revision&&(o.templates=n.templates);(!r||r.cards.length!==n.cards.length||n.cards.some((o,i)=>o!==r.cards[i])||r.templates.length!==n.templates.length||n.templates.some((o,i)=>!wt(o,r.templates[i]))||r.stars.size!==n.stars.size||[...n.stars].some(o=>!r.stars.has(o)))&&this.notify()}}async load(e,n){let{scope:r,libraryId:o}=e,i=this.books.get(r),s=[...this.books.values()].reduce((l,f)=>Math.max(l,f.revision),0),a=l=>{if(n.throwIfAborted(),l<s)throw this.revoke(),Error(q)},c;if(i&&i.libraryId===o&&(c=await Se(this.call,e,{op:"revision"},n),a(c.revision),i.revision===c.revision))return;let d=G(String(r));for(let l=0;l<6;l++){let f=!l&&i&&c&&c.revision>i.revision?c.domains:void 0,p=R=>{if(!(f&&f[R]<=i.revision))return Se(this.call,e,{op:"list",namespace:R,...R==="templates"?{}:{scope:d},values:!0},n)},[m,u,h]=await Promise.all([p("editions"),p("templates"),p("stars")]),y=f?c.revision:m.revision;if(a(y),[m,u,h].some(R=>R&&R.revision!==y)||[...this.books.values()].some(R=>R.revision>y))continue;if(!m&&!u&&!h){this.books.get(r)===i&&(i.revision=y);return}let v=new Set;if(f)for(let R of i.damaged)(!m&&R.startsWith("editions/")||!u&&R.startsWith("templates/")||!h&&R.startsWith("stars/"))&&v.add(R);let x=i?.cards??[];if(m){let R=new Map(this.books.get(r)?.cards.map(S=>[S.edition.id,S]));x=bn(m.entries,v,Et).map(S=>{let E=R.get(S.id),L=yn(r,S);return E&&Rt(E,L)?E:L})}let w=u?bn(u.entries,v,Mt).reverse():i.templates,k=h?new Set:i.stars;for(let{id:R,value:S}of h?.entries??[])Ct(R)&&S===!0?k.add(R):v.add("stars/"+R);this.publish(r,{libraryId:o,revision:y,cards:x,templates:w,stars:k,damaged:v});return}throw Error(gn)}watch(e,n){let{scope:r}=e,o=this.books.get(r);if(!o||n.watch)return;n.watch=new AbortController;let{signal:i}=n.watch;yt(this.call,e,o.revision,async s=>{i.aborted||this.books.get(r)?.revision===s||await this.access(r)},i,()=>{i.aborted||(n.access={scope:r,blocked:!1,problem:Ke},this.forget(r,!0),this.access(r))},()=>this.books.get(r)?.revision)}async access(e){let n={scope:e,blocked:!0,problem:St};if(this.isBot(e))return n;let r=this.version,o=++this.requests;if(typeof e!="string")return{scope:e,blocked:!1,problem:"会话标识不可用，可预览并导出。"};let i=this.latest.get(e)??{ticket:0,life:new AbortController};this.latest.set(e,i);let s,a=i.life.signal;try{s=await this.call("reuse-access",{sessionId:e},a)}catch{}if(this.isBot(e))return n;if(a.aborted||r!==this.version||i!==this.latest.get(e)||o<this.resolved&&s?.libraryId&&this.libraryId!==s.libraryId||o<i.ticket&&(!s?.libraryId||s.blocked!==!1))return{scope:e,blocked:!0,problem:q};i.ticket=Math.max(o,i.ticket);let c=f=>{let p=i.access;return(p?.blocked!==f.blocked||p.libraryId!==f.libraryId||p.problem!==f.problem)&&(i.access=f,this.notify()),f};if(s?.blocked===!0&&(this.probes.delete(e),this.denied.add(e)),s?.blocked===!1&&this.denied.delete(e)&&this.notify(),s?.blocked!==!1||typeof s.libraryId!="string"||!s.libraryId){let f=this.denied.has(e),p=f&&i.watch;return this.forget(e,!f),p&&this.closeViews?.(),c(f?n:{scope:e,blocked:!1,problem:Ke})}this.libraryId&&this.libraryId!==s.libraryId&&(this.revoke(),i.life=new AbortController,i.watch=void 0,i.access=void 0),this.latest.set(e,i),this.resolved=Math.max(o,this.resolved),this.libraryId=s.libraryId;let d={scope:e,libraryId:s.libraryId,blocked:!1},{signal:l}=i.life;try{if(this.books.has(e))await this.load(d,l);else{let f=this.opening.get(l);f||(f=this.load(d,l).finally(()=>this.opening.delete(l)),this.opening.set(l,f)),await f}return l.aborted?{scope:e,blocked:!0,problem:q}:(this.watch(d,i),c(d))}catch{return l.aborted||o<i.ticket?{scope:e,blocked:!0,problem:q}:(this.forget(e),c({...d,problem:gn}))}}async verify(e,n){if(this.isBot(e.scope))throw Error(St);if(!e.libraryId||e.blocked)throw Error(e.problem||Ke);if(n?.aborted||this.libraryId!==e.libraryId)throw Error(q);let r=this.version,o=await this.access(e.scope);if(n?.aborted||r!==this.version||o.problem===q)throw Error(q);if(o.blocked||o.libraryId&&o.libraryId!==e.libraryId)throw Error(o.problem||q);if(o.problem)throw Error(o.problem);let i=this.books.get(e.scope);if(!i||i.libraryId!==e.libraryId)throw Error(q);return i}async edit(e,n,r){let{scope:o}=e;if(this.isBot(o))throw Error(St);if(!e.libraryId||e.blocked)throw Error(e.problem||Ke);let i=this.latest.get(o);if(!i)throw Error(q);let s=i.life.signal,a=n?AbortSignal.any([s,n]):s;for(let c=0;;c++){let d=await this.verify(e,n),l=this.status(o);if(a.aborted||!l||l.libraryId!==d.libraryId)throw Error(q);let f={...d,cards:[...d.cards],templates:[...d.templates],stars:new Set(d.stars)},p=[],m=r(f,p);if(!p.length)return m;if(p.some(u=>d.damaged.has(u.namespace+"/"+u.id)))throw Error("已有同一标识的记录，请重新打开。");try{f.revision=await bt(this.call,l,d.revision,p,a,i.watch?.signal)}catch(u){if(a.aborted)throw Error(q);if(u instanceof se&&c<5)continue;throw u}if(a.aborted)throw Error(q);return this.publish(o,f),m}}prepareIssue(e,n,r,o){let{id:i,base:s,source:a,title:c,issue:d,summary:l}=n;if(!Ee(i)||!ae(d)||!a)throw Error("请核对期号和卡片内容。");if(s&&s.scope!==e.scope)throw Error(q);let f=r.find(S=>S.edition?.id===i);if(f){if(f.frame.source===a&&f.edition?.issue===d&&f.edition.summary===l.slice(0,320)&&f.title===c.slice(0,160))return f;throw Error("此草稿已经保存，请从已存卡片继续。")}let p=s?.edition;if(p&&!r.some(S=>Rt(S,s)))throw Error("上期记录已删除或更改，可先导出此草稿。");let m=p?.origin??(s&&!p?this.origin(s):void 0),u=p??xn(r,m),h=p?.issue??u?.rootIssue;if(s&&(d<2||h&&d!==h+1))throw Error("上期期号与已存系列不一致，请核对期号。");let y=u?.series??i,v=r.map(S=>S.edition).filter(S=>S.series===y),x=p?.branch;if(v.some(S=>!p||S.parent===p.id||S.branch===p.branch&&S.issue>p.issue)){x=1;for(let S of v)x=Math.max(x,(S.branch??0)+1)}let w=n.layout||s?.frame,k={id:i,source:a,series:y,issue:d,origin:m,branch:x,created:Date.now(),template:p?.template??n.template,parent:p?.id,parentIssue:p?.issue??(s&&d>1?d-1:void 0),rootIssue:p?p.rootIssue:s&&d>1?d-1:void 0,title:c.slice(0,160),summary:l.slice(0,320),override:w?.override||"",personal:w?.personal&&{label:w.personal.label,css:w.personal.css}};o.push(k);let R=yn(e.scope,k);return r.push(R),R}async save(e,n,r){return(await this.saveBatch(e,[n],r))[0]}async saveBatch(e,n,r){if(!n.length||n.length>24||new Set(n.map(o=>o.id)).size!==n.length)throw Error("每批可连续保存 1 至 24 期，各期标识不能重复。");return this.edit(e,r,({cards:o},i)=>{let s=[],a=[];for(let c of n){let d=a.at(-1);if(d&&(c.base||c.issue!==d.edition.issue+1))throw Error("批量导入的期号需连续。");let l=this.prepareIssue(e,d?{...c,base:d}:c,o,s);if(d&&l.edition.parent!==d.edition.id)throw Error("已存期次与此批次不一致。");a.push(l)}for(let c of s){let{origin:d}=c,l={...c,origin:d&&{node:d.node,stamp:d.stamp}};if(!Et(l))throw Error("请核对期号和卡片内容。");i.push({op:"put",namespace:"editions",scope:G(String(e.scope)),id:c.id,value:l})}return o.sort((c,d)=>c.time-d.time||c.edition.id.localeCompare(d.edition.id)),a})}async remove(e,n,r){return this.edit(e,r,({cards:o},i)=>{let s=o.findIndex(a=>a.id===n.id);if(!n.edition||s<0||!Rt(o[s],n))throw Error("期次已删除或更新，请重新核对。");i.push({op:"delete",namespace:"editions",scope:G(String(e.scope)),id:n.edition.id}),o.splice(s,1)})}templates(e){let n=this.books.get(e.scope);return e.blocked||!e.libraryId||n?.libraryId!==e.libraryId?[]:n.templates}async saveTemplate(e,n,r){if(!Ee(n.id)||!Mt(n)||!n.source?.trim()||!ae(n.created))throw Error("请核对模板名称和内容。");let{id:o,name:i,category:s,source:a,created:c}=n,d={id:o,name:i,category:s,source:a,created:c};return this.edit(e,r,({templates:l},f)=>{let p=l.find(m=>m.id===o);if(p){if(p.source===a&&p.name===i&&p.category===s)return;throw Error("此模板已保存，请重新打开。")}f.push({op:"put",namespace:"templates",id:o,value:d}),l.push(d),l.sort((m,u)=>u.created-m.created||u.id.localeCompare(m.id))})}async removeTemplate(e,n,r){let o=typeof n=="string"?this.templates(e).find(i=>i.id===n):{...n};return this.edit(e,r,({templates:i},s)=>{let a=o?i.findIndex(c=>wt(c,o)):-1;if(a<0)throw Error("模板已删除或更改，请重新选择。");s.push({op:"delete",namespace:"templates",id:i[a].id}),i.splice(a,1)})}stars(e){return this.books.get(e)?.stars??new Set}async setStar(e,n,r,o){if(!Ct(n))throw Error("无法确认卡片标识。");return this.edit(e,o,({stars:i},s)=>{if(i.has(n)===r)return;let a={namespace:"stars",scope:G(String(e.scope)),id:n};r?(i.add(n),s.push({...a,op:"put",value:!0})):(i.delete(n),s.push({...a,op:"delete"}))})}};var Q=re(t=>import(oe("folio-render.js",t))),wn=re(t=>import(oe("folio-compare.js",t))),Y=re(t=>import(oe("vcp-themes.js",t))),ce=re(t=>import(oe("folio-export.js",t)));function kn(t){switch(t){case"react":return zr;case"folio:icon":return gt;case"folio:library":return Tt;case"folio:registry":return kt;case"folio:vault":return xt;case"folio:assets":return{rendering:Q,exporting:ce,revising:Or};default:throw Error("画页模块不匹配，请刷新页面")}}function Ue(t){return re(async e=>(await import(oe(t,e))).default(kn))}var Sn=Ue("folio-collection.js"),Rn=Ue("folio-revision.js"),Cn=Ue("folio-reuse.js"),En=Ue("folio-studio.js"),It=new WeakMap;function Mn(t){let e=Rn();It.set(t,e),e.catch(()=>{})}function Or(t,e){return e&&It.delete(t),It.get(t)??Rn()}var Tn=re(async t=>{let[e,n]=await Promise.all([import(oe("folio-directory.js",t)),Q()]);return{...e.default(kn),describe:n.describeCard}});var $=W(require("react"),1);function Ge(t){if(!t.closest("[data-dsh-better-display]"))return 0;let e=getComputedStyle(t),n=r=>Math.max(0,parseFloat(e.getPropertyValue("--reader-"+r+"-height"))||0);return n("toolbar")+n("status")+n("summary")}var Lt=new WeakMap,Ht=new WeakMap,Ze=new WeakSet;function Vr(t){let e=Ht.get(t);return e||(e=new IntersectionObserver(n=>{for(let{target:r,isIntersecting:o}of n)o?Ze.add(r):Ze.delete(r)},{root:t,rootMargin:"-8px 0px 0px"}),Ht.set(t,e)),e}function Dr(t,e,n,r){let o=[],i=0;for(let p of r){let m=p.target,u=n.get(m),h=p.borderBoxSize?.[0]?.blockSize??p.contentRect.height;if(u===void 0||h===u||(n.set(m,h),!h||!u))continue;let y=h-u;o.push({bottom:m.getBoundingClientRect().bottom,delta:y}),i+=y}if(!o.length||!e.isConnected||t.scrollTop<=0)return;let s=t.scrollHeight-t.clientHeight-t.scrollTop;if(s<=1||s-i<25||getComputedStyle(t).overflowAnchor==="auto")return;let a=document.getSelection();if(a&&!a.isCollapsed&&t.contains(a.anchorNode))return;let c=t.getBoundingClientRect().top+t.clientTop,d=e.getBoundingClientRect(),l=c+Ge(e);if(d.top>l||d.bottom-i<=c+8||d.bottom<=c+8&&!Ze.has(e))return;let f=0;for(let p of o.sort((m,u)=>m.bottom-u.bottom)){if(p.bottom-f-p.delta>l+1)break;f+=p.delta}Math.abs(f)>=.5&&(t.scrollTop+=f)}function Fr(t,e){let n=new Map,r=new Map,o=t.clientWidth,i=0;function s(d){Dr(t,e,n,d);for(let{target:l}of d){let f=l,p=n.get(f);p&&f.style.setProperty("--fo-row-height",p+"px")}}function a(){i=0,s([...r.values()]),r.clear()}let c=new ResizeObserver(d=>{let l=t.clientWidth,f=o!==l;if(o=l,!i&&(!f||d.every(p=>p.contentRect.width>=256)))return s(d);for(let p of d)r.set(p.target,p);f&&(cancelAnimationFrame(i),i=requestAnimationFrame(()=>{i=requestAnimationFrame(a)}))});return Vr(t).observe(e),d=>(n.set(d,0),c.observe(d),()=>{c.unobserve(d),r.delete(d),n.delete(d),d.style.removeProperty("--fo-row-height"),!n.size&&(cancelAnimationFrame(i),c.disconnect(),Ht.get(t)?.unobserve(e),Ze.delete(e),Lt.delete(e))})}function In(t,e){let n=t.closest("[data-reader-body]");if(!e||!n?.closest("[data-dsh-better-display]"))return;let r=Lt.get(n);return r||(r=Fr(e,n),Lt.set(n,r)),r(t)}function Ln(t){if(!t?.closest("[data-dsh-better-display] [data-reader-body]"))return 0;let e=t.closest("[data-conversation-scroll]"),n=t.classList.contains("vcp-full")?t.closest(".vcp-row"):t.querySelector(".vcp-rendered");if(!e||!n)return 0;let r=e.scrollHeight-e.clientHeight-e.scrollTop;return Math.max(0,n.getBoundingClientRect().height-Math.max(0,r-32))}function Je(t){let e=t?.closest(".vcp-row");e?.style.getPropertyValue("--fo-row-height")&&(e.style.minHeight=e.getBoundingClientRect().height+"px",e.offsetHeight,requestAnimationFrame(()=>e.style.removeProperty("min-height")))}function Hn(t,e){let n=t.scrollTop,r=e.closest("[data-dsh-better-display]");if(r&&n>0){if(t.scrollHeight-t.clientHeight-n<=1)return()=>{t.scrollTop=t.scrollHeight};let o=t.getBoundingClientRect(),i,s="bottom";for(let a of r.querySelectorAll("[data-reader-body] .vcp-row")){let c=a.getBoundingClientRect();if(c.top>=o.bottom)break;if(c.height&&(i=a,!(c.bottom<=o.top||c.bottom<=o.top+Ge(a)))){s="top";break}}if(i){let a=i,c=a.getBoundingClientRect()[s]-o.top;return()=>{r.contains(a)&&t.contains(r)&&a.getClientRects().length?t.scrollTop+=a.getBoundingClientRect()[s]-t.getBoundingClientRect().top-c:t.scrollTop=n}}}return()=>{t.scrollTop=n}}var At=new Map;function Br(t,e){let n=t.closest("[data-conversation-scroll]"),r=In(t,n),o=At.get(n);if(!o){let i=new Map;o={observer:new IntersectionObserver(a=>{for(let c of a)i.get(c.target)?.(c.isIntersecting)},{root:n,rootMargin:"1600px 0px"}),callbacks:i},At.set(n,o)}return o.callbacks.set(t,e),o.observer.observe(t),()=>{r?.(),o.observer.unobserve(t),o.callbacks.delete(t),o.callbacks.size||(o.observer.disconnect(),At.delete(n))}}function An({active:t,children:e,anchor:n}){let[r,o]=$.useState(t||!window.IntersectionObserver?null:88);return $.useLayoutEffect(()=>{let i=n.current;if(!i||t||!window.IntersectionObserver){o(null);return}let s=0,a=Br(i,c=>{clearTimeout(s),c?o(null):s=window.setTimeout(()=>{if(i.matches(":focus-within")||i.contains(i.ownerDocument.activeElement)||i.querySelector(".vcp-full,iframe,.vcp-source,.vcp-confirm,[data-folio-customized],[aria-busy=true]"))return;let d=i.querySelector("[data-vcp-card]");if(d&&(d.shadowRoot?.querySelector("input,textarea,select,iframe")||Fe.get(d)?.disclosuresChanged()))return;let l=parseFloat(i.style.getPropertyValue("--fo-row-height"))||i.offsetHeight;l>0&&o(l)},900)});return()=>{clearTimeout(s),a()}},[t]),$.createElement("div",{ref:n,tabIndex:-1,className:"vcp-row",style:r!==null?{height:r}:void 0},r===null?e:null)}function Pn(t){let[e,n]=$.useState(!1),[r,o]=$.useState(100),i=$.useRef(0),s=$.useCallback(()=>{i.current++;let c=t.current;Je(c),c&&document.fullscreenElement===c&&document.exitFullscreen().catch(()=>{}),c?.hasAttribute("popover")&&(c.matches(":popover-open")&&c.hidePopover(),c.removeAttribute("popover")),o(100),n(!1)},[t]);async function a(){let c=t.current;if(!c)return;if(e)return s();let d=++i.current;try{await c.requestFullscreen()}catch{if(!c.isConnected||d!==i.current)return;if(c.showPopover){c.setAttribute("popover","manual");try{c.showPopover()}catch{c.removeAttribute("popover")}}}c.isConnected&&d===i.current&&n(!0)}return $.useEffect(()=>{if(!e)return;let c=l=>{l.key==="Escape"&&s()},d=()=>{document.fullscreenElement||s()};return document.addEventListener("keydown",c),document.addEventListener("fullscreenchange",d),()=>{document.removeEventListener("keydown",c),document.removeEventListener("fullscreenchange",d)}},[e,s]),{full:e,zoom:r,toggle:a,resize:c=>o(d=>c?Math.min(240,Math.max(50,d+c)):100)}}var Te=W(require("react"),1);function he(t,e){let n=Te.useRef(null),r=Te.useRef(e);return r.current=e,Te.useLayoutEffect(()=>{let o=t.current,i=n.current;if(!o||!i)return;let s=0,a=()=>{s=0;let u=o.getBoundingClientRect(),h=8,y=u.top>innerHeight-u.bottom,v=(y?u.top:innerHeight-u.bottom)-h*2,x=Math.min(460,Math.max(100,v))+"px";i.style.maxHeight!==x&&(i.style.maxHeight=x);let w=Math.max(h,Math.min(innerWidth-i.offsetWidth-h,u.left))+"px",k=Math.max(h,y?u.top-i.offsetHeight-h:u.bottom+h)+"px";i.style.left!==w&&(i.style.left=w),i.style.top!==k&&(i.style.top=k)},c=()=>{s||(s=requestAnimationFrame(a))},d=u=>{u.composedPath().includes(i)||c()};i.showPopover&&(i.setAttribute("popover","manual"),i.showPopover()),a(),i.tabIndex=-1,(i.querySelector("button:enabled")??i).focus({preventScroll:!0});let f=u=>{let h=u.composedPath();!h.includes(i)&&!h.includes(o)&&r.current()},p=u=>{u.key==="Escape"&&!u.defaultPrevented&&!u.isComposing&&(u.preventDefault(),u.stopPropagation(),r.current(),o.focus({preventScroll:!0}))},m=new ResizeObserver(c);return m.observe(i),document.addEventListener("pointerdown",f,!0),document.addEventListener("keydown",p,!0),window.addEventListener("resize",c),window.addEventListener("scroll",d,{capture:!0,passive:!0}),()=>{m.disconnect(),document.removeEventListener("pointerdown",f,!0),document.removeEventListener("keydown",p,!0),window.removeEventListener("resize",c),window.removeEventListener("scroll",d,!0),s&&cancelAnimationFrame(s),i.hasAttribute("popover")&&i.matches(":popover-open")&&i.hidePopover()}},[t]),n}var C=W(require("react"),1);function _r({anchor:t,close:e,run:n}){let r=he(t,e);return C.useLayoutEffect(()=>{r.current?.querySelector("button")?.focus({preventScroll:!0})},[r]),C.createElement("div",{ref:r,className:"vcp-popup vcp-picker vcp-reuse-menu",role:"group","aria-label":"复用卡片"},["next","revise","collect","template","quote"].map((o,i)=>C.createElement("button",{type:"button",key:o,"data-reuse":o,onClick:()=>n(o)},["做下一期","局部创作","存入作品库","保存为模板","引用此卡"][i],C.createElement(O,{name:o==="next"?"plus":o==="revise"?"spark":o==="collect"?"folder":o==="quote"?"edit":"stack"}))))}function zn({selection:t,card:e,disabled:n}){return C.useSyncExternalStore(t.registry.subscribe,()=>!!e.scope&&t.isBot(e.scope))?null:C.createElement(jr,{selection:t,card:e,disabled:n})}function jr({selection:t,card:e,disabled:n}){let[r,o]=C.useState(!1),i=C.useRef(null),s=()=>o(!1);return C.createElement(C.Fragment,null,C.createElement("button",{ref:i,type:"button",className:"vcp-use","data-action":"reuse",disabled:n,title:"复用卡片","aria-label":"复用卡片","aria-expanded":r,onClick:()=>o(!r)},C.createElement(O,{name:"stack",size:15}),C.createElement("span",null,"复用")),r&&!n&&C.createElement(_r,{anchor:i,close:s,run:a=>{s(),i.current?.focus({preventScroll:!0}),e.scope&&t.registry.find(e)&&t.openReuse({card:e,scope:e.scope,mode:a})}}))}function Nn({error:t,again:e,close:n}){let r=C.useRef(null);return C.useLayoutEffect(()=>{let o=r.current;return o.showModal(),()=>o.close()},[]),C.createElement("dialog",{className:"vcp-compare-hint vcp-reuse-notice","aria-label":"复用卡片",ref:r,onCancel:o=>{o.preventDefault(),n()},onClick:o=>o.stopPropagation()},C.createElement("span",{role:"status"},t||"正在准备静态副本…"),t&&e&&C.createElement("button",{type:"button",onClick:e},"重试"),C.createElement("button",{type:"button",onClick:n},"关闭"))}function qr({selection:t,session:e,request:n,composer:r}){let[o,i]=C.useState(),[s,a]=C.useState(""),[c,d]=C.useReducer(E=>E+1,0),{desk:l,library:f,navigation:p}=t,{scope:m}=n,u=C.useRef(new AbortController),h=r?.useInput?.(E=>E),y=n.mode==="workspace"||n.mode==="collect"||n.mode==="collection"||n.mode==="revise",v=r?.useSessions?.(E=>y?E.byId:void 0),x=n.mode==="collect"&&typeof m=="string"?v?.[m]?.title:void 0,w=C.useRef(v),k=C.useRef(h);C.useLayoutEffect(()=>{k.current=h,w.current=v},[h,v]),C.useLayoutEffect(()=>{u.current.signal.aborted&&(u.current=new AbortController);let E=u.current;return()=>E.abort()},[]),C.useEffect(()=>{let E=!0;return a(""),n.mode==="revise"&&Mn(u.current.signal),Promise.all([y?Sn():Cn(),Q(),Y(),f.access(m)]).then(([{Workbench:L},V,H,M])=>{if(!(!E||n!==l.get())){if(M.blocked)return a(y?"此会话不支持作品库。":"此会话不支持复用或引用卡片。");if(y&&(!M.libraryId||M.problem))return a(M.problem||"无法确认当前实例，请检查连接后重新打开作品库。");i({Workbench:L,engine:V,catalog:H,access:M})}},()=>{E&&a(y?"未能加载作品库，请检查连接后重试。":"未能加载编辑器，请检查连接后重试。")}),()=>{E=!1}},[c,m,n,f,l,y]);function R(E){let L=r?.workspace;if(!L?.openSession||!o?.access.libraryId)return;function V(A){if(!A)return;let F=Object.keys(A).filter(nt=>G(nt)===E);if(F.length!==1)return;let D=F[0];if(!(D===m||t.isBot(D)||/^aurabot(?:-|$)/i.test(A[D]?.projectionValues?.agentPreset||"")))return D}let H=V(v);if(!H)return;let M=o.access.libraryId,N=f.version;return async A=>{let F=()=>!A.aborted&&!u.current.signal.aborted&&n===l.get()&&N===f.version&&p.isCurrent(m)&&!t.isBot(m)&&e.snapshot.render&&H===V(w.current);if(!F())return!1;try{let D=await e.call("reuse-access",{sessionId:H},A);return!F()||D.blocked!==!1||D.libraryId!==M?!1:(L.openSession(H),n===l.get()&&l.close(),!0)}catch{return!1}}}function S(E){let L=r?.inputActions;if(!E.trim()||!o?.access.libraryId||!L)return;let V=f.version,H=()=>{let N=k.current;if(!N||N.phase!=="plain"||typeof N.draft!="string"||!Number.isSafeInteger(N.draftRev)||N.occurrences?.length||n!==l.get()||V!==f.version||u.current.signal.aborted||!e.snapshot.render||!p.isCurrent(m)||t.isBot(m))return;let{start:A,end:F,draftRev:D}=L.captureInsertion();if(!(D!==N.draftRev||A!==F||F!==N.draft.length))return{draft:N.draft,span:{start:A,end:F,draftRev:D}}},M=H();if(M)return()=>{let N=H();if(!N||N.draft!==M.draft||N.span.draftRev!==M.span.draftRev||!L.insertText((M.draft?`

`:"")+E,M.span))return!1;try{L.persistDraft?.()}catch{}return!0}}return o?C.createElement(Z,{version:String(c),fallback:()=>C.createElement(Nn,{error:"无法解析这张卡片，原消息保持不变。",close:l.close})},C.createElement(o.Workbench,{...o,selection:t,request:n,prepareInsert:S,sessionTitle:x,sourceSession:R,call:e.call,close:l.close,signal:u.current.signal})):C.createElement(Nn,{error:s,again:d,close:l.close})}function Xe({selection:t,session:e,scope:n,card:r,composer:o}){let{desk:i}=t,[s]=C.useState(()=>Symbol());C.useLayoutEffect(()=>{if(r)return()=>i.detachCard(r.id);if(n)return i.register(n,s)},[r,i,n,s]);let a=C.useSyncExternalStore(i.subscribe,()=>i.forHost(s,n,r?.id));return a?C.createElement(qr,{key:a.mode,selection:t,session:e,request:a,composer:o}):null}async function $r(t){try{await navigator.clipboard.writeText(t);return}catch{}let e=document.activeElement,n=document.createElement("textarea");n.style.cssText="position:fixed;inset:0;opacity:0;pointer-events:none",n.value=t,document.body.append(n);try{if(n.select(),!document.execCommand("copy"))throw Error("请打开源码后手动复制")}finally{n.remove(),e instanceof HTMLElement&&e.focus({preventScroll:!0})}}var Pt={theme:"",title:"",warnings:[]},Wr=0;function Kr({anchor:t,current:e,onClose:n,select:r,call:o}){let[i,s]=g.useState([]),a=he(t,n),[c,d]=g.useState(),[l,f]=g.useState(!1);return g.useEffect(()=>{let p=!0;return Y().then(m=>{p&&d(m)},()=>{p&&f(!0)}),o("personal-themes").then(({styles:m})=>{p&&Array.isArray(m)&&s(m)},()=>{}),()=>{p=!1}},[o]),g.createElement("div",{ref:a,className:"vcp-popup vcp-picker","aria-label":X.picker,role:"group"},g.createElement("strong",null,X.currentCard),c?g.createElement(g.Fragment,null,g.createElement("button",{type:"button","aria-pressed":!e,onClick:()=>r({slug:""},c)},X.original,!e&&g.createElement(O,{name:"check"})),i.length>0&&g.createElement(g.Fragment,null,g.createElement("strong",null,X.personal),i.map(({slug:p,name:m,visual:u,fontCats:h})=>g.createElement("button",{type:"button",key:p,"data-personal":p,"aria-pressed":e===p,title:m,onClick:()=>r({slug:p,personal:{label:m,css:c.previewCss(p,u,"vcp-root",h)}},c)},g.createElement("i",{style:{background:`linear-gradient(120deg,${u.paper} 45%,${u.accent} 45%)`}}),g.createElement("span",null,m),p===e&&g.createElement(O,{name:"check"}))),g.createElement("strong",null,X.builtins)),Object.entries(c.builtins).map(([p,m])=>g.createElement("button",{type:"button",key:p,"data-theme":p,"aria-pressed":p===e,onClick:()=>r({slug:p},c)},g.createElement("i",{style:{background:`linear-gradient(120deg,${m.paper} 45%,${m.accent} 45%)`}}),m.label,p===e&&g.createElement(O,{name:"check"})))):g.createElement("span",null,l?X.retry:X.loading))}function Ur(t,e,n,r,o){let{library:i,registry:s}=t,a=g.useSyncExternalStore(s.subscribe,()=>n&&s.find(e)?i.scriptVersion(e.scope):void 0),c=g.useMemo(()=>a!==void 0&&typeof e.scope=="string"?{scope:e.scope}:void 0,[e,a,r,o]),[d,l]=g.useState();return g.useEffect(()=>{if(!c)return;let f=new AbortController;return i.checkScripts(c.scope,f.signal).then(p=>{!f.signal.aborted&&p&&l(c)}),()=>f.abort()},[c,i]),!!c&&d===c}function On({session:t,runtime:e,source:n,page:r,running:o,complete:i,card:s,selection:a}){let c=ee(t),d=g.useSyncExternalStore(a.subscribe,a.get),l=d?.id===s.id,f=g.useSyncExternalStore(a.registry.subscribe,()=>!!d&&i&&d.scope===s.scope),p=g.useRef(null),m=g.useRef(null),u=g.useRef({host:null}),h=Pn(p),[y]=g.useState(()=>`vcp-msg-${++Wr}`),[v,x]=g.useState(),[w,k]=g.useState(),[R,S]=g.useState({slug:""}),{slug:E,personal:L}=R,[V,H]=g.useState(!1),[M,N]=g.useState(!1),[A,F]=g.useReducer(P=>P+1,0),[D,nt]=g.useState(),[rt,Vt]=g.useState(),J=rt!==void 0,[B,Dt]=g.useState(Pt),[ot,de]=g.useState(""),[K,it]=g.useState(!1),[pe,Ft]=g.useState(),Bt=Qt(n),ve=Bt&&i&&!o&&c.render&&!c.disposed,st=pe?.id===s.id&&pe.revision===c.revision?pe.run:void 0,Zn=Ur(a,s,ve&&c.trusted&&st===void 0,c.revision,A),_=ve&&(st??Zn),Gn=_||/(?:\s(?:src|poster|background)\s*=|<(?:image|use|feimage)\b[^<>]*\bhref\s*=|\b(?:url|image-set)\s*\()(?!\s*(?:['"]\s*)?(?:#|data:|blob:|about:blank))/i.test(n),Jn=B.externalLink||/<(?:a|area)\b[^<>]*\bhref\s*=\s*(?:['"]\s*)?https?:\/\//i.test(n),Xn=/<(?:input|textarea|select)\b/i.test(n),Ie=[Gn?"外部图片等资源可能自动联网。":Jn&&"点击外部链接将访问其他网站。",_?"下载的 HTML 保留交互脚本，再次打开时会在隔离框中运行。":Xn&&"下载的 HTML 可能包含当前输入值和勾选状态，分享前请检查。"].filter(Boolean).join(""),be=!!ze(n)||!_&&Jt(n),Le=g.useRef(),[Yn,Qn]=g.useState(0);g.useLayoutEffect(()=>{(!ve||pe?.id!==s.id||pe?.revision!==c.revision)&&Ft(void 0)},[s.id,ve,c.revision,pe]),g.useLayoutEffect(()=>(Le.current?.abort(),it(!1),de(""),()=>Le.current?.abort()),[n,A,_,R,D,c.instance]),g.useEffect(()=>{let P=!0;N(!1);let j=_?ce().then(U=>({sandbox:U,themed:be})):Q().then(U=>({paper:U})),te=be?Y().catch(()=>{}):void 0;return Promise.all([j,te]).then(([U,ye])=>{P&&(be&&k(ye),x(U))},()=>{P&&N(!0)}),()=>{P=!1}},[_,be,Yn]),g.useEffect(()=>{if(!ot||K)return;let P=setTimeout(()=>de(""),3200);return()=>clearTimeout(P)},[ot,K]);let at=i&&!o&&!r&&!Bt&&!E?D===n?"original":"auto":void 0,ct=g.useMemo(()=>({source:n,page:r,streaming:o,override:E,personal:L,catalog:w,desktop:at}),[n,r,o,E,L,w,at]),_t={frame:ct,view:u,id:y,runtime:e,report:Dt,canReply:()=>i&&!o&&!!s.scope&&!!a.registry.find(s)?.anchor.isConnected&&a.navigation.isCurrent(s.scope)&&!a.isBot(s.scope)&&t.snapshot.instance===c.instance},jt=c.instance+":"+A;g.useLayoutEffect(()=>{s.frame=ct,s.title=B.title.slice(0,100)},[s,ct,B.title]);let ue=!!v&&(_?"sandbox"in v&&v.themed===be:"paper"in v),qt=()=>{Dt(Pt),Vt(void 0),(M||B.themeState==="unavailable")&&(x(void 0),Qn(P=>P+1)),F()};async function lt(P){if(K)return;Le.current?.abort();let j=Le.current=new AbortController,te=u.current;it(!0),de(P==="copy"?"正在复制…":"正在导出…");try{if(P==="copy")await $r(n),j.signal.aborted||de("源码已复制");else{let[U]=await Promise.all([ce(),te.surface?.settle()]);if(!te.host||j.signal.aborted)return;let ye=await U.save(te.host,P,B.title,j.signal);j.signal.aborted||de(ye?"已下载，部分外部资源未嵌入":"已下载 "+P.toUpperCase())}}catch(U){j.signal.aborted||de("操作失败 · "+Kt(U))}finally{j.signal.aborted||it(!1)}}let fe=(P,j,te,U=!1,ye=P)=>g.createElement("button",{type:"button","data-action":P,onClick:te,title:P==="html"&&Ie?j+" · "+Ie:j,"aria-label":j,"aria-pressed":P==="source"?J:P==="expand"?h.full:void 0,disabled:U},g.createElement(O,{name:ye}));if(M||B.failure)return g.createElement("div",{className:"vcp-failure"},g.createElement("button",{type:"button",onClick:qt},"重新加载卡片"),g.createElement("details",null,g.createElement("summary",null,"查看原始 HTML"),g.createElement("pre",{className:"vcp-source"},n)));let $t=(B.themeState==="unknown"||B.themeState==="unavailable"?X[B.themeState]:B.theme)||(r?"整页 HTML":_?"交互卡片":"HTML 卡片");return g.createElement("div",{ref:p,"data-folio-customized":E||V||D===n||st!==void 0||void 0,className:"vcp-shell"+(h.full?" vcp-full":""),"aria-busy":K||!ue||B===Pt},g.createElement("div",{className:"vcp-bar"},r||_?g.createElement("span",{className:"vcp-kind"},$t):g.createElement("button",{type:"button",className:"vcp-kind",ref:m,onClick:()=>H(P=>!P),"aria-expanded":V,title:X.switchCard},g.createElement("span",null,$t),g.createElement(O,{name:"down",size:13})),at&&B.compact!==void 0&&g.createElement("button",{type:"button",className:"vcp-layout","data-action":"compact","aria-label":"紧凑排版","aria-pressed":B.compact,disabled:K||J,title:B.compact?"当前为桌面紧凑排版，点击恢复原版":"按桌面宽度紧凑排版",onClick:()=>nt(B.compact?n:void 0)},B.compact?"恢复原版":"紧凑排版"),V&&!r&&!_&&g.createElement(Kr,{call:e.call,anchor:m,current:E,onClose:()=>H(!1),select:(P,j)=>{k(j),S(P),H(!1),m.current?.focus({preventScroll:!0})}}),i&&g.createElement(zn,{card:s,selection:a,disabled:!ue||K||h.full||c.disposed||!c.render}),g.createElement("div",{className:"vcp-tools",role:"group","aria-label":"卡片工具"},g.createElement("button",{type:"button","data-action":"compare","aria-pressed":l,"aria-label":l?"取消基准卡":f?"与基准卡对比":"对比","data-pairing":f||void 0,title:i?h.full?"退出全屏后对比":l?"取消基准卡":f?"与基准卡对比":"设为基准卡，选择另一张对比":"完整卡片可参与对比",disabled:!i||!ue||K||h.full||c.disposed||!c.render,onMouseDown:P=>{!f&&P.button===0&&P.preventDefault()},onClick:()=>{a.choose(s)}},g.createElement(O,{name:"compare"}),g.createElement("span",null,l?"基准":f?"与基准对比":"对比")),fe("source",J?"返回预览":"查看源码",()=>{J&&Je(p.current),Vt(J?void 0:Ln(p.current))},!1,J?"preview":"source"),fe("copy","复制源码",()=>{lt("copy")},K),fe("refresh","重新渲染",qt,K),fe("html","下载 HTML",()=>{lt("html")},!ue||K||o||J),fe("png","下载 PNG",()=>{lt("png")},!ue||K||o||J),fe("expand",h.full?"退出全屏":"全屏查看",()=>{h.toggle()},!1,h.full?"collapse":"expand"))),h.full&&g.createElement("div",{className:"vcp-zoom"},g.createElement("button",{type:"button","aria-label":"缩小",onClick:()=>h.resize(-10)},g.createElement(O,{name:"minus"})),g.createElement("button",{type:"button","aria-label":"还原缩放",onClick:()=>h.resize(0)},h.zoom,"%"),g.createElement("button",{type:"button","aria-label":"放大",onClick:()=>h.resize(10)},g.createElement(O,{name:"plus"}))),Ie&&g.createElement("div",{className:"vcp-alert","data-folio-risk":"",role:"note",style:{fontSize:12,margin:"4px 0 8px"}},Ie),ve&&g.createElement("div",{className:"vcp-run"},g.createElement("span",null,_?"脚本在隔离框中运行":"已暂停脚本，仅预览静态内容"),g.createElement("button",{type:"button",onClick:()=>Ft({id:s.id,revision:c.revision,run:!_}),title:_?"返回静态预览":"请先检查来源和源码。脚本在隔离框中运行，可能通过外部图片联网。"},g.createElement(O,{name:_?"stop":"play",size:13}),_?"停止运行":"仅运行此卡")),g.createElement("div",{className:"vcp-content"},g.createElement("div",{className:"vcp-rendered",style:{zoom:h.zoom/100},hidden:J},ue&&v?"paper"in v?g.createElement(pn,{key:jt,..._t,engine:v.paper}):g.createElement(un,{key:jt,..._t,engine:v.sandbox}):g.createElement("div",{className:"vcp-wait"},"正在排版…")),J&&g.createElement("pre",{className:"vcp-source",tabIndex:0,style:rt&&!h.full?{minHeight:"min("+rt+"px, 64dvh)"}:void 0},n)),B.warnings.length>0&&g.createElement("div",{className:"vcp-warning"},B.warnings.join("、"),"未加载，可重新渲染"),g.createElement("span",{className:"vcp-status",role:"status"},ot),i&&g.createElement(Xe,{card:s,session:t,selection:a}))}function Zr({sessionId:t,node:e,part:n,time:r,source:o,complete:i,running:s,...a}){let c=I.useRef(null),d=I.useMemo(()=>({id:Symbol(),node:e,part:n,time:r,title:"",frame:{source:o,page:!1,streaming:s,override:""}}),[o,s,e,n,r,t]);return I.useLayoutEffect(()=>{if(i&&c.current)return a.selection.register(d,t,c.current)},[d,i,a.selection,t]),I.createElement(An,{anchor:c,active:s},I.createElement(On,{...a,page:!1,card:d,source:o,complete:i,running:s}))}var Dn=I.memo(function(e){return I.createElement(Z,{version:e.source,fallback:()=>I.createElement("pre",{className:"vcp-source"},e.source)},I.createElement(Zr,{...e}))});function Gr({ports:t,sessionId:e,useChat:n}){let r=I.useRef(null),o=n(a=>a.nodes),[i,s]=I.useState([]);return I.useLayoutEffect(()=>{if(s([]),r.current)return an(r.current,o,e,s)},[e,o]),I.createElement(I.Fragment,null,I.createElement("template",{ref:r}),i.map(({target:a,id:c,...d})=>(0,Vn.createPortal)(I.createElement("div",{className:"vcp-message","data-streaming":d.running||void 0},I.createElement(Dn,{...t,...d,sessionId:e})),a,c)))}function Fn(t){function e({sessionId:r,useChat:o}){return!ee(t.session).render||!r||!o?null:I.createElement(Z,{version:r,fallback:()=>null},I.createElement(Gr,{key:r,ports:t,sessionId:r,useChat:o}))}function n(r){let o=r.sessionId||r.folioScope,i=!!r.streaming,s=r.presentation?.startedAt,a=r.matched??Nt(r),c=I.useRef(null),d=r.useChat?.(m=>m.nodes),[l,f]=I.useState();if(I.useLayoutEffect(()=>{let m=c.current?.closest("[data-reader-key]")?.dataset.readerKey??null;l!==m&&f(m)}),!a)return null;let p=d&&l&&r.block?on(d,l,r.block):void 0;return I.createElement("div",{ref:c,className:"vcp-message","data-streaming":i||void 0},l!==void 0&&I.createElement(I.Fragment,{key:JSON.stringify([o,l,p?.node??s])},a.map((m,u)=>{if(m.type==="md")return null;let h=m.type==="vcp"?m.html:m.text,y=m.type==="vcp"&&!r.presentation?.interrupted&&!i;return I.createElement(Dn,{key:u,...t,sessionId:o,time:s,source:h,complete:y,running:i,node:p?.node,part:(p?.position??0)+":"+u})})))}return{Chat:e,Reader:n}}function Nt(t){let e=t?.block?.text;if(t?.source!=="assistant"||t.liveText||t.presentation?.liveText||t.block?.kind!=="text"||typeof e!="string"||!e.includes("vcp-root"))return null;let n=Oe(e,!!t.streaming);return n.some(r=>r.type==="md"&&r.text.trim())?null:n}var b=W(require("react"),1);var z=W(require("react"),1);var le="dsh-folio-cards";function zt(t){let e=document.createElement("div");e.className="vcp-compare-hint";let n=document.createElement("span");n.setAttribute("role","status"),n.textContent=t;function r(a,c){let d=document.createElement("button");return d.type="button",d.textContent=a,d.onclick=c,e.append(d),d}e.append(n);let o=document.querySelector("[data-composer-card]"),i=()=>{let a=o?.getBoundingClientRect();a?.width&&(e.style.left=a.left+a.width/2+"px",e.style.maxWidth=Math.min(560,a.width)+"px",e.style.bottom=Math.max(12,Math.min(innerHeight*.66,innerHeight-a.top+10))+"px")},s=new ResizeObserver(i);return o&&s.observe(o),window.addEventListener("resize",i),document.body.append(e),i(),{bar:e,text:n,action:r,remove(){s.disconnect(),window.removeEventListener("resize",i),e.remove()}}}var Ye=class{constructor(e){this.registry=e}registry;right;fallback;reading;floating=new Set;active;trackFloat(e,n){let r={scope:e,id:n};return this.floating.add(r),()=>{this.floating.delete(r)}}get sheet(){return this.fallback}get sheetVisible(){return!this.reading?.sheet}get current(){return this.active}get paused(){return!!this.reading?.end}isCurrent(e){return typeof e!="string"||!this.right?.mounted||this.right.mounted.getSnapshot()===e}open=e=>{if(!this.isCurrent(e))return;this.paused||this.finish();let n=this.right;if(n&&typeof e=="string")try{let r=n.openTabs?.getSnapshot().find(o=>o.sessionId===e&&o.kind===le);r&&n.focus?(n.focus(r.tabId),![...this.floating].some(i=>i.scope===e&&i.id===r.tabId)&&n.isExpanded?.()===!1&&n.toggleExpanded?.()):n.openTab(le);return}catch{}this.fallback=e,this.registry.notify()};hideSheet=()=>{this.fallback!==void 0&&(this.fallback=void 0,this.registry.notify())};finish(e=!0){let n=this.reading;this.reading=void 0,n?.stop(),e&&n?.sheet&&this.hideSheet(),this.active&&(this.active=void 0,this.registry.notify()),e&&n?.end?.()}detach(e){this.active===e.id&&!this.paused&&this.finish()}reset(e){(!e||this.reading?.scope===e)&&this.finish(),(!e||this.fallback===e)&&this.hideSheet()}read(e,n,r){let o=this.registry.find(e),i=e.scope;if(!o||!o.anchor.isConnected||!i||!this.isCurrent(i))return!1;let s=!n&&this.reading?.scope===i?this.reading.resume:void 0,a=s?this.reading?.end:r;this.finish(!s);let{anchor:c}=o,d=c.closest("[data-dsh-better-display] [data-reader-body]"),l=Re(c)||document.scrollingElement,f=n&&l?Hn(l,c):void 0,p=document.activeElement,m=p?.matches(":focus-visible"),u=this.right,h=!s&&this.sheet===i,y=u?.isFullscreen?.()&&u.active?.()?.kind===le,v=n?.(),x=v?()=>{f?.(),v()}:s;h||this.hideSheet(),y&&u?.toggleExpanded?.(),this.active=e.id;let w=new AbortController,{signal:k}=w,R=0,S=0,E=()=>{this.finish(!1),this.isCurrent(i)&&(y&&this.right===u&&!u?.isExpanded?.()&&u?.active?.()?.kind===le&&u?.toggleExpanded?.(),x?(document.activeElement===c&&c.blur(),x()):p instanceof HTMLElement&&p.isConnected&&p.focus({preventScroll:!0}))},L=x||y||h?zt(e.title||"查看原文"):void 0;L&&(L.bar.classList.add("vcp-return"),d&&(L.bar.dataset.folioReader=""),L.action(x?"返回对比":"返回目录",E),L.action(x?"结束对比":"关闭",()=>this.finish()).className="vcp-quiet",document.addEventListener("keydown",A=>{A.key!=="Escape"||A.defaultPrevented||(A.preventDefault(),A.stopPropagation(),E())},{capture:!0,signal:k}));let V=()=>{if(!c.isConnected||k.aborted||!l)return;let A=l===document.scrollingElement?0:l.getBoundingClientRect().top,F=Math.max(Math.min(84,l.clientHeight*.15),Ge(c)+8),D=c.getBoundingClientRect().top-A-F;Math.abs(D)>1&&(l.scrollTop+=D)},H=new ResizeObserver(V),M=new AbortController,N=()=>{M.abort(),cancelAnimationFrame(R),H.disconnect(),clearTimeout(S)};this.reading={scope:i,end:a,resume:x,sheet:h,stop:()=>{w.abort(),N(),L?.remove(),delete c.dataset.folioOrigin}},this.registry.notify(),c.dataset.folioOrigin="true",R=requestAnimationFrame(()=>{V(),m&&c.focus({preventScroll:!0}),H.observe(c),d&&H.observe(d),l&&H.observe(l),S=window.setTimeout(()=>{N(),V()},650)});for(let A of["wheel","touchstart","pointerdown","keydown"])document.addEventListener(A,N,{capture:!0,passive:!0,signal:M.signal});return!0}};var Qe=t=>({folioScope:t});function Bn({selection:t,session:e,scope:n,close:r,visible:o=!0}){let[i,s]=z.useState(),[a,c]=z.useState(!1),[d,l]=z.useReducer(m=>m+1,0),f=ee(e);if(z.useEffect(()=>{if(!f.render||!o||i)return;let m=!0;return c(!1),Tn().then(u=>{m&&s(u)},()=>{m&&c(!0)}),()=>{m=!1}},[d,f.render,i,o]),!o&&!i)return null;let p=()=>z.createElement("button",{type:"button",className:"vcp-directory-empty",onClick:l},"目录加载失败，点此重试");return f.render?i?z.createElement(Z,{version:String(d),fallback:p},z.createElement(i.Directory,{selection:t,scope:n,close:r,visible:o,describe:i.describe})):z.createElement("div",{className:"vcp-directory-empty"},a?p():"正在整理卡片…",r&&z.createElement("button",{type:"button",onClick:r},"关闭")):z.createElement("div",{className:"vcp-directory-empty"},"请在画页设置中开启「渲染 HTML」",r&&z.createElement("button",{type:"button",onClick:r},"关闭"))}function _n({selection:t,session:e,scope:n}){let r=z.useRef(null),o=t.navigation.hideSheet,i=z.useSyncExternalStore(t.registry.subscribe,()=>t.navigation.sheetVisible);return z.useLayoutEffect(()=>{let s=r.current;if(i)return s.showModal(),()=>s.close()},[i]),z.createElement("dialog",{ref:r,"aria-label":"会话卡片",className:"vcp-directory-sheet",onCancel:s=>{s.preventDefault(),o()},onClick:s=>{s.target===r.current&&o()}},z.createElement(Bn,{selection:t,session:e,scope:n,visible:i,close:o}))}function jn(t,e,n,r){let o=n.navigation,i=s=>{let a=s.get("sidebarRight"),c=s.get("sidebarRightTabs");if(!a?.openTab||!c?.register)return;let d=[],l=()=>{o.right===a&&(o.right=void 0);for(let f of d.splice(0).reverse())f()};try{let f="dsh-folio/cards",p=()=>"会话卡片";return d.push(c.register({id:f,kind:le,title:p,guide:[{id:le,order:45,title:p,description:()=>"查找画页卡片，比较数据并返回原文",icon:()=>z.createElement(me,{size:24})}]})),d.push(e.inject("sidebar.right.pane.tab",()=>e.register({name:"sidebar.right.pane.tab",key:f,inject:Qe},({folioScope:m,useTabInfo:u})=>{let h=u?.(),y=h?.tab.visible,v=h?.panel.isFloating?h.tab.id:void 0;return z.useLayoutEffect(()=>{if(v)return o.trackFloat(m,v)},[m,v]),z.createElement(Bn,{key:m,scope:m,selection:n,session:r,visible:y})}))),o.right=a,a.mounted?.subscribe&&d.push(a.mounted.subscribe(()=>n.switchSession(a.mounted?.getSnapshot()))),l}catch{l(),console.warn("[Folio] 原生侧边栏不可用，已改用独立目录")}};try{if(t.inject){let s=t.inject(["sidebarRightTabs","sidebarRight"],i);return()=>s?.dispose?.()}return i(t)||(()=>{})}catch{return()=>{}}}function Jr({session:t,current:e,anchor:n,close:r,open:o,loading:i,error:s,selection:a,scope:c}){let d=he(n,r),{registry:l,navigation:f,library:p}=a;b.useSyncExternalStore(l.subscribe,l.get);let m=e.render&&typeof c=="string"&&!a.isBot(c),u=p.status(c);b.useEffect(()=>{m&&p.access(c)},[m,p,c,p.version]);let h=l.size(c),y=m&&!u?"读取中…":u?.problem&&!u.blocked?"原卡 "+h+" 张":h+p.saved(c).length+" 张",[v,x]=b.useState(!1);function w(k,R,S){return b.createElement("button",{type:"button",className:"vcp-setting","data-setting":k,role:"switch","aria-label":R,"aria-checked":e[k],disabled:!e.render&&k!=="render",onClick:()=>t.toggle(k)},b.createElement("span",{className:"vcp-setting-icon"},b.createElement(O,{name:k==="render"?"preview":k==="trusted"?"shield":"spark",size:17})),b.createElement("span",{className:"vcp-setting-copy"},b.createElement("b",null,R),b.createElement("small",null,S)),b.createElement("i",{"aria-hidden":"true"}))}return b.createElement("div",{ref:d,id:"dsh-folio-panel",className:"vcp-popup vcp-settings",role:"group","aria-label":"画页设置",onClick:k=>k.stopPropagation()},b.createElement("div",{className:"vcp-head"},b.createElement(me,null),b.createElement("strong",null,"Folio · 画页"),b.createElement("span",null,"v","1.1.0"),b.createElement("button",{type:"button","aria-expanded":v,title:"更多操作","aria-label":"更多操作",onClick:()=>x(!v)},b.createElement(O,{name:"more",size:18}))),v&&b.createElement("div",{className:"vcp-more"},b.createElement("button",{type:"button",onClick:()=>{t.restore(),x(!1)}},"重新读取偏好"),b.createElement("button",{type:"button",onClick:()=>window.location.reload()},"重新加载 DSH 页面")),b.createElement("button",{type:"button",className:"vcp-list-cards","data-action":"directory",disabled:!e.render,onClick:()=>{r(),f.open(c)}},b.createElement(O,{name:"stack",size:18}),b.createElement("span",null,"会话卡片"),b.createElement("small",null,y),b.createElement(O,{name:"next",size:14})),m&&!u?.blocked&&b.createElement("button",{type:"button",className:"vcp-list-cards vcp-library","data-action":"collection",onClick:()=>{r(),a.openReuse({scope:c,mode:"collection"})}},b.createElement(O,{name:"folder",size:18}),b.createElement("span",null,"作品库"),b.createElement("small",null,"实例共享"),b.createElement(O,{name:"next",size:14})),m&&!u?.blocked&&b.createElement("button",{type:"button",className:"vcp-list-cards","data-action":"workspace",onClick:()=>{r(),a.openReuse({scope:c,mode:"workspace"})}},b.createElement(O,{name:"edit",size:18}),b.createElement("span",null,"画页工作室"),b.createElement("small",null,"创作与排版"),b.createElement(O,{name:"next",size:14})),w("render","渲染 HTML","预览带 vcp-root 标记的卡片，外部图片等资源可能自动联网"),w("aesthetic","美学注入","让模型主动用画页汇报结果，优先适配桌面和窄屏"),b.createElement("button",{type:"button",className:"vcp-browse",disabled:i,onClick:o},b.createElement("span",{className:"vcp-swatches"},(e.swatches.length?e.swatches:["#596de6","#1dc4b2","#ff8a76","#ffcd5a"]).slice(0,4).map((k,R)=>b.createElement("i",{key:R,style:{backgroundColor:k}}))),b.createElement("span",null,i?"正在加载…":e.styleLabel||"自由设计"),b.createElement("small",null,"风格库"),b.createElement(O,{name:"next",size:14})),w("trusted","可信模式","本页已确认的普通会话可自动运行完整卡片的脚本，包括历史卡片。受限或未确认的会话不会自动运行"),e.hostVersion&&e.hostVersion!=="1.1.0"&&b.createElement("p",{className:"vcp-alert vcp-version-notice",role:"status"},"画页服务仍为",e.hostVersion,"。请重启 dsh web 并重新打开页面，以同步全部功能。"),e.trusted&&b.createElement("p",{className:"vcp-alert"},"仅对可信内容开启。刷新页面、连接重置或切换作品库后自动关闭。"),b.createElement("p",{className:"vcp-pref-problem",role:"alert",hidden:!e.problem&&!s},s||e.problem))}function qn({session:t,selection:e,sessionId:n,composer:r,cancelReply:o}){let i=b.useRef(null),s=ee(t),{registry:a,navigation:c}=e,d=b.useSyncExternalStore(a.subscribe,()=>c.sheet),l=b.useSyncExternalStore(a.subscribe,()=>a.toolbarScope(n||c.right?.mounted?.getSnapshot(),i.current)),f=r?.useSessions?.(M=>typeof l=="string"?M.byId[l]?.projectionValues?.agentPreset:void 0),p=typeof f=="string"&&/^aurabot(?:-|$)/i.test(f),m=b.useSyncExternalStore(a.subscribe,()=>e.isBot(l));b.useLayoutEffect(()=>o,[l,o]);let u=b.useRef(l);b.useLayoutEffect(()=>{u.current!==l&&(u.current=l,e.switchSession(l))},[e,l]),b.useLayoutEffect(()=>e.setBot(l,p),[p,e,l]);let[h,y]=b.useState(!1),[v,x]=b.useState(!1),[w,k]=b.useState(),[R,S]=b.useState(""),E=b.useRef(0),L=b.useCallback(()=>{k(void 0),i.current?.focus({preventScroll:!0})},[]),V=()=>{E.current++,y(!1),x(!1)};b.useLayoutEffect(()=>(k(void 0),x(!1),S(""),()=>{E.current++}),[s.instance]);async function H(){S(""),x(!0);let M=++E.current;try{let[{Studio:N},A]=await Promise.all([En(),Y()]);if(E.current!==M)return;k({Studio:N,catalog:A}),V()}catch{if(E.current!==M)return;S("风格库未加载，请再试一次"),x(!1)}}return s.disposed?null:b.createElement(b.Fragment,null,b.createElement("button",{type:"button",className:"vcp-open",ref:i,id:"dsh-folio-toggle",title:s.trusted?"可信模式已开启，刷新页面后关闭":"Folio · 画页设置","aria-label":s.trusted?"画页设置，可信模式已开启":"画页设置","data-trusted":s.trusted,"aria-expanded":h,"data-active":s.render,onClick:M=>{M.stopPropagation(),h?V():y(!0)}},b.createElement(me,{size:19}),b.createElement("span",null,"画页"),s.trusted&&b.createElement("b",null,"可信")),h&&b.createElement(Jr,{session:t,current:s,anchor:i,loading:v,error:R,selection:e,scope:l,open:()=>{H()},close:V}),s.render&&d===l&&b.createElement(_n,{selection:e,session:t,scope:l}),s.render&&b.createElement(Xe,{selection:e,session:t,scope:l,composer:r}),w&&b.createElement(Z,{version:"studio",fallback:()=>b.createElement("button",{type:"button",onClick:L},"风格库加载失败，点此关闭")},b.createElement(w.Studio,{call:t.call,current:s,choose:M=>t.choose(M),sync:()=>t.restore(),close:L,catalog:w.catalog,templates:s.render&&!p&&!m?()=>{L(),e.openReuse({scope:l,mode:"shelf"})}:void 0})))}function $n(){let t=document.querySelectorAll("[data-composer-card]"),e=t.length===1?t[0]:void 0,n=e?.querySelector('[data-composer-input],textarea,[contenteditable="true"]'),r=Array.from(e?.querySelectorAll("button[aria-label]")||[]).find(i=>/^(发送消息|发送|send(?: message)?|submit)$/i.test(i.ariaLabel?.trim()||"")),o=!!e?.querySelector("[data-attachment-id]")||Array.from(e?.querySelectorAll('input[type="file"]')??[]).some(i=>i.files?.length);return{input:n,send:r,attached:o}}function Ot(t){return t instanceof HTMLTextAreaElement||t instanceof HTMLInputElement?t.value:t.textContent?t.innerText||t.textContent:""}function Xr(t,e){if(t.focus(),t.isContentEditable){let r=window.getSelection();return(!r?.anchorNode||!t.contains(r.anchorNode))&&r?.collapse(t,0),document.execCommand("insertText",!1,e)}let n=t instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;return Object.getOwnPropertyDescriptor(n,"value")?.set?.call(t,e),t.dispatchEvent(new Event("input",{bubbles:!0})),Ot(t)===e}function Wn(t){let e=0,n=0,r=()=>{n++,clearTimeout(e),e=0};function o(i){let{input:s,send:a,attached:c}=$n();if(!t.snapshot.render||!s||!a||e||!i.trim()||i.length>2e3)return!1;if(Ot(s)||!a.disabled||c)return s.focus(),!1;let d=n;if(!Xr(s,i)||d!==n)return!1;let l=0;function f(){if(d!==n)return;e=0;let p=$n();!t.snapshot.render||!s?.isConnected||p.input!==s||p.attached||Ot(s)!==i||(p.send&&!p.send.disabled?p.send.click():p.send&&++l<10&&(e=window.setTimeout(f,80)))}return e=window.setTimeout(f,80),!0}return{sendText:o,cancel:r}}var et=class{current;listeners=new Set;hosts=new Map;owner;get=()=>this.current;subscribe=e=>(this.listeners.add(e),()=>{this.listeners.delete(e)});notify(){for(let e of this.listeners)e()}open(e){this.current||(this.owner=this.hosts.get(e.scope)?.values().next().value,!(!this.owner&&(!e.card||e.card.edition))&&(this.current=e,this.notify()))}close=()=>{this.current=void 0,this.owner=void 0,this.notify()};forHost(e,n,r){let o=this.current;if(o)return r?!this.owner&&o.card?.id===r?o:void 0:this.owner===e&&n===o.scope?o:void 0}detachCard(e){!this.owner&&this.current?.card?.id===e&&this.close()}register(e,n){let r=this.hosts.get(e)??new Set;return r.add(n),this.hosts.set(e,r),()=>{r.delete(n)&&(r.size||this.hosts.delete(e),this.current?.scope===e&&this.owner===n&&this.close())}}};function Yr(t,e){let n=zt(""),r=n.action("取消对比",t);r.className="vcp-quiet";let o=n.action("找可比卡",e);o.className="vcp-find";let i=s=>{s.key==="Escape"&&!s.defaultPrevented&&!document.querySelector("dialog.vcp-directory-sheet[open]")&&t()};return document.addEventListener("keydown",i),{label:n.text,find:o,remove(){document.removeEventListener("keydown",i),n.remove()}}}var tt=class{constructor(e,n){this.call=e;this.library=new Me(e,()=>this.registry.notify(),()=>{this.closeViews(),n?.()},r=>this.registry.unambiguous(r))}call;registry=new Ce(e=>this.library.saved(e));navigation=new Ye(this.registry);listeners=new Set;pending;life;prompt;opening=!1;active;library;desk=new et;available(e){return e.edition?!!e.scope&&this.library.saved(e.scope).some(n=>n.id===e.id):!!this.registry.find(e)}isBot(e){return this.library.isBot(e)}setBot(e,n){if(!n)return;let r=this.library.markBot(e);return this.desk.get()?.scope===e&&this.desk.close(),this.pending?.scope===e&&this.clear(),this.navigation.reset(e),r}openReuse(e){let{scope:n,card:r}=e;this.isBot(n)||!this.navigation.isCurrent(n)||r&&(r.scope!==n||!this.available(r))||(this.pending&&this.clear(),this.navigation.finish(),this.desk.open(r?{...e,card:{...r,frame:{...r.frame}}}:e))}closeViews(){this.desk.close(),this.clear(),this.navigation.reset()}resetAccess(){this.closeViews(),this.library.reset()}rootIssue(e){return this.library.rootIssue(e)}title(e,n=e.title){return mn(n,this.rootIssue(e),e.edition?.branch)}previous(e){if(!e.scope||!e.edition||!this.available(e))return;let{parent:n}=e.edition;return n?this.library.saved(e.scope).find(r=>r.edition?.id===n):this.registry.source(e)}trace(e,n){if(!this.available(e))return!1;let r=e.edition?this.registry.source(e):e;return!!r&&this.navigation.read(r,n,n?this.clear:void 0)}pair(e,n){e.id===n.id||e.scope!==n.scope||!this.available(e)||!this.available(n)||(this.clear(),this.choose(e),this.choose(n))}register(e,n,r){let o=this.registry.register(e,n,r);return()=>{if(this.navigation.detach(e),!o())return;let i=e.scope;this.library.saved(i).length||(this.navigation.reset(i),this.pending?.scope===i&&this.clear())}}switchSession(e){e&&e===this.active||(this.active=e,this.desk.get()?.scope!==e&&this.desk.close(),this.library.reset(),this.pending&&this.pending.scope!==e&&this.clear(),this.navigation.reset())}subscribe=e=>(this.listeners.add(e),()=>this.listeners.delete(e));get=()=>this.pending;clear=()=>{this.opening&&this.navigation.finish(!1),this.life?.abort(),this.prompt?.remove(),this.prompt=this.life=this.pending=void 0,this.opening=!1;for(let e of this.listeners)e()};hint(e){this.prompt??=Yr(this.clear,()=>{this.pending?.scope&&this.navigation.open(this.pending.scope)}),this.prompt.find.hidden=this.opening,this.prompt.label.textContent=e}async save(e,n,r,o){let[i,s,a]=await Promise.all([ce(),Q(),Y().catch(()=>{})]);if(o.aborted||!this.available(e))return;let c=document.createElement("div");c.style.cssText="position:fixed;left:-16000px;top:0;width:760px;pointer-events:none;contain:layout paint",c.inert=!0;let d=s.mount(c,{call:this.call,reply:()=>!1},()=>{},{readOnly:!0,collect:()=>{}}),l=()=>{d.destroy(),c.remove()};document.body.append(c),o.addEventListener("abort",l,{once:!0});try{return d.update({...e.frame,streaming:!1,catalog:e.frame.catalog||a}),await d.settle(),o.aborted||!this.available(e)?void 0:await i.save(c,n,this.title(e,r),o)}finally{o.removeEventListener("abort",l),o.aborted||l()}}async choose(e,n=e.title){let r=e.scope;if(!r||!this.available(e)||this.opening&&!this.navigation.paused||!this.navigation.isCurrent(r))return;if(this.navigation.finish(),n=this.title(e,n),this.pending?.id===e.id)return this.clear();if(this.pending&&this.pending.scope!==e.scope&&this.clear(),!this.pending){this.life=new AbortController,this.pending={...e,title:n};let a=n.length>24?n.slice(0,24)+"…":n;this.hint("基准 · "+(a||"已选卡片"));for(let c of this.listeners)c();return}let{signal:o}=this.life;this.navigation.hideSheet();let i=this.pending,s={...e,title:n};this.opening=!0,this.hint("正在准备卡片对比…");try{let[a,c,d]=await Promise.all([wn(),Q(),Y().catch(()=>{})]);if(o.aborted)return;let l=[...this.registry.entries(r).map(({card:f})=>({...f,title:this.title(f)})),...this.library.saved(r).map(f=>({...f,title:this.title(f)}))];this.prompt?.remove(),this.prompt=void 0,a.open({first:i,second:s,choices:l,engine:c,catalog:d,exporting:ce,signal:o,close:this.clear,trace:(f,p)=>this.trace(f,p),runtime:{call:this.call,reply:()=>!1}})}catch{if(o.aborted)return;this.opening=!1,this.hint("对比加载失败，再点一次「对比」重试")}}};var Kn=`/* Keep the palette local to Folio controls. A host theme overrides the OS,
   including when DSH switches while a dialog is open. */
:is(
  .vcp-shell,
  .vcp-popup,
  .vcp-open,
  .vcp-failure,
  .vcp-compare-hint,
  .vcp-directory,
  .vcp-directory-empty,
  .vcp-directory-sheet,
  dialog.vcp-comparison,
  dialog.vcp-reuse,
  dialog.vcp-collection,
  dialog.aes-folio
) {
  color-scheme: light dark;
  :is(.light, [data-theme='light'], [data-color-scheme='light']) & {
    color-scheme: light;
  }
  :is(.dark, [data-theme='dark'], [data-color-scheme='dark']) & {
    color-scheme: dark;
  }
  --fo-ink: light-dark(#1b2946, #f1f4ff);
  --fo-muted: light-dark(#566580, #b1bed6);
  --fo-line: light-dark(#dfe5f2, #394766);
  --fo-paper: light-dark(#fff, #1a2236);
  --fo-soft: light-dark(#f4f6fc, #242f48);
  --fo-accent: light-dark(#344fc1, #a9c4ff);
  --fo-tint: light-dark(#eaf0ff, #293c6b);
  --fo-mint: light-dark(#007669, #60dfca);
  --fo-sea: light-dark(#dcf7ee, #123f42);
  --fo-violet: light-dark(#7840b6, #d6afff);
  --fo-lilac: light-dark(#f2eaff, #412d60);
  --fo-warn: light-dark(#995006, #ffca76);
  --fo-honey: light-dark(#fff1d5, #49351e);
  --fo-rose: light-dark(#b63761, #ffacc3);
  --fo-petal: light-dark(#ffebf1, #52293f);
  --fo-action: light-dark(#4059ce, #475ed0);
  --fo-shadow: 0 14px 48px light-dark(#243a7021, #03081966), 0 2px 9px #1628560a;
}
:is(
  .vcp-shell,
  .vcp-popup,
  .vcp-open,
  .vcp-failure,
  .vcp-compare-hint,
  .vcp-directory,
  .vcp-directory-empty,
  .vcp-directory-sheet
) {
  font:
    14px/1.45 system-ui,
    'PingFang SC',
    'Microsoft YaHei',
    sans-serif;
  color: var(--fo-ink);
  text-align: start;
  box-sizing: border-box;
  letter-spacing: normal;
  font-variant-numeric: tabular-nums;
}
:is(.vcp-shell, .vcp-popup, .vcp-failure, .vcp-compare-hint) button,
button.vcp-open {
  all: unset;
  cursor: pointer;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  color: inherit;
  gap: 6px;
  font-family: inherit;
  font-size: inherit;
  line-height: 1.4;
  min-width: 0;
  border-radius: 7px;
  transition:
    background 0.12s,
    color 0.12s;
  -webkit-tap-highlight-color: transparent;
}
:is(.vcp-shell, .vcp-popup, .vcp-failure, .vcp-compare-hint) button:focus-visible,
button.vcp-open:focus-visible,
.vcp-source:focus-visible {
  outline: 2px solid var(--fo-accent);
  outline-offset: 1px;
}
:is(.vcp-shell, .vcp-popup, .vcp-failure, .vcp-compare-hint) button:disabled {
  opacity: 0.48;
  cursor: default;
}
:is(.vcp-shell, .vcp-popup, .vcp-failure, .vcp-compare-hint) button:not(:disabled):hover,
button.vcp-open:hover {
  background: var(--fo-soft);
  color: var(--fo-ink);
}
:is(.vcp-shell, .vcp-popup, .vcp-open) svg {
  display: block;
  flex: none;
}
.vcp-message {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 16px;
  line-height: 1.75;
  font-size: 16px;
  color: var(--dsw-alias-label-primary, inherit);
}
.vcp-row {
  min-width: 0;
  width: 100%;
  max-width: 100%;
  overflow-anchor: auto;
}
/* Keep the last measured footprint while a recycled preview loads or its
   shell moves into the top layer. Otherwise the browser clamps scrollTop. */
[data-dsh-better-display]
  [data-reader-body]
  .vcp-row:has(> .vcp-shell:is(.vcp-full, :fullscreen, [popover], [aria-busy='true'])) {
  min-height: var(--fo-row-height, 0);
}
.vcp-shell {
  position: relative;
  max-width: 100%;
  min-width: 0;
  scroll-margin-block: 100px 16px;
  container: folio-card / inline-size;
}
.vcp-bar,
.vcp-tools,
.vcp-run,
.vcp-zoom {
  display: flex;
  align-items: center;
}
.vcp-bar {
  gap: 6px;
  justify-content: space-between;
  color: var(--fo-muted);
  margin: 0 0 7px;
  min-height: 30px;
}
.vcp-shell .vcp-kind {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-size: 12px;
  font-weight: 550;
  letter-spacing: 0.01em;
  border-radius: 6px;
  min-width: 0;
  padding: 4px 6px;
}
.vcp-shell .vcp-layout {
  flex: none;
  white-space: nowrap;
  padding: 4px 8px;
  font-size: 12px;
  border-radius: 6px;
  color: var(--fo-accent);
  background: var(--fo-tint);
}
.vcp-kind span,
.vcp-browse > span:nth-child(2) {
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.vcp-kind::before {
  content: '';
  display: block;
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--fo-mint);
  margin-right: 4px;
}
.vcp-tools {
  gap: 1px;
  margin-left: auto;
}
.vcp-shell .vcp-use {
  margin-left: auto;
  color: var(--fo-accent);
  font-weight: 550;
  gap: 4px;
  font-size: 12px;
  padding: 0 7px;
  height: 29px;
  flex: none;
}
.vcp-use ~ .vcp-tools {
  margin-left: 0;
}
.vcp-shell .vcp-use[aria-expanded='true'] {
  background: var(--fo-tint);
}
@container folio-card (width<480px) {
  .vcp-use span {
    display: none;
  }
  .vcp-shell .vcp-use {
    padding: 0 4px;
  }
}
@container folio-card (width<256px) {
  .vcp-bar {
    flex-wrap: wrap;
  }
}
.vcp-tools button {
  width: 29px;
  height: 29px;
}
.vcp-tools button[aria-pressed='true'],
.vcp-kind[aria-expanded='true'] {
  background: var(--fo-tint);
  color: var(--fo-accent);
}
.vcp-zoom {
  justify-content: center;
  gap: 3px;
  margin-bottom: 12px;
}
.vcp-zoom button {
  padding: 5px 9px;
}
.vcp-rendered {
  display: block;
  min-width: 0;
}
.vcp-rendered[hidden],
.vcp-pref-problem[hidden] {
  display: none !important;
}
.vcp-content {
  min-width: 0;
  position: relative;
  isolation: isolate;
}
.vcp-surface {
  contain: layout paint style;
  display: block;
  min-width: 0;
  max-width: 100%;
  overflow: clip;
  overflow-clip-margin: 6px;
}
.vcp-surface[data-folio-wide] {
  overflow: auto;
}
.vcp-frame {
  display: block;
  width: 100%;
  border: none;
  max-height: 72vh;
  border-radius: 10px;
  background: white;
  color: #222;
}
.vcp-wait,
.vcp-warning,
.vcp-failure,
.vcp-run {
  font-size: 13px;
  line-height: 1.5;
  color: var(--fo-muted);
  padding: 9px 12px;
  background: var(--fo-soft);
  border-radius: 10px;
}
.vcp-failure button,
.vcp-run button,
.vcp-confirm button {
  padding: 5px 9px;
  color: var(--fo-accent);
  font-weight: 600;
  white-space: nowrap;
}
.vcp-run {
  flex-wrap: wrap;
  gap: 4px;
  justify-content: space-between;
  margin-bottom: 8px;
  font-size: 12px;
  padding: 6px 8px 6px 12px;
}
.vcp-run button,
.vcp-confirm button:last-child {
  background: var(--fo-tint);
}
.vcp-warning,
.vcp-alert,
.vcp-pref-problem {
  color: var(--fo-warn);
}
.vcp-settings .vcp-alert {
  background: var(--fo-honey);
  margin: 2px 0 4px;
  padding: 7px 10px;
  border-radius: 9px;
}
.vcp-confirm {
  margin-top: 12px;
  border: 1px solid var(--fo-line);
  padding: 14px 16px;
  border-radius: 12px;
  font-size: 13px;
}
.vcp-confirm p {
  padding: 10px;
  background: var(--fo-soft);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  max-height: 160px;
  overflow: auto;
}
.vcp-confirm div {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
}
.vcp-shell .vcp-source,
.vcp-failure .vcp-source {
  display: block;
  margin: 0;
  overflow: auto;
  background: var(--fo-soft);
  color: var(--fo-ink);
  padding: 16px;
  border-radius: 12px;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font:
    13px/1.65 ui-monospace,
    monospace;
  max-height: 64vh;
  text-align: left;
}
.vcp-status {
  position: absolute;
  bottom: 8px;
  left: 50%;
  transform: translateX(-50%);
  max-width: 95%;
  width: max-content;
  pointer-events: none;
  z-index: 2;
  box-sizing: border-box;
  padding: 6px 12px;
  border-radius: 10px;
  color: var(--fo-paper);
  background: var(--fo-ink);
  font-size: 12px;
}
.vcp-status:empty {
  display: none;
}
.vcp-shell.vcp-full,
.vcp-shell:fullscreen {
  display: flex;
  flex-direction: column;
  position: fixed;
  inset: 0;
  z-index: 2147483600;
  width: 100vw;
  height: 100dvh;
  max-width: none;
  max-height: none;
  padding: 14px clamp(12px, 3vw, 44px) 26px;
  margin: 0;
  background: var(--fo-paper);
  border: 0;
  overflow: hidden;
  border-radius: 0;
}
.vcp-full .vcp-content {
  flex: 1;
  overflow: auto;
  overscroll-behavior: contain;
  padding: 10px;
  display: flex;
  flex-direction: column;
}
.vcp-full .vcp-rendered {
  margin: auto;
  width: 100%;
  max-width: 1140px;
  flex: none;
}
.vcp-full .vcp-frame {
  max-height: none;
}
.vcp-full .vcp-source {
  max-height: none;
  width: 100%;
  flex: none;
}
@container folio-card (width<330px) {
  .vcp-tools button {
    width: 25px;
    height: 28px;
  }
  .vcp-kind::before {
    display: none;
  }
  .vcp-bar {
    gap: 2px;
  }
}
@container folio-card (width<230px) {
  .vcp-bar,
  .vcp-tools {
    flex-wrap: wrap;
  }
}
button.vcp-open {
  height: 30px;
  gap: 5px;
  color-scheme: light dark;
  border-radius: 15px;
  padding: 0 10px;
  border: 1px solid var(--fo-line);
  color: var(--fo-muted);
  font-size: 13px;
  font-weight: 550;
  white-space: nowrap;
  vertical-align: middle;
}
button.vcp-open[data-active='true'] {
  color: var(--fo-accent);
  background-color: var(--fo-tint);
  border-color: transparent;
}
button.vcp-open[aria-expanded='true'] {
  border-color: var(--fo-accent);
}
.vcp-popup {
  position: fixed;
  inset: auto;
  z-index: 2147483601;
  overflow: auto;
  overscroll-behavior: contain;
  margin: 0;
  background: var(--fo-paper);
  border: 1px solid var(--fo-line);
  border-radius: 17px;
  padding: 10px;
  box-shadow: var(--fo-shadow);
  width: min(338px, 100vw - 16px);
}
.vcp-picker {
  width: min(232px, 100vw - 16px);
  padding: 7px;
  border-radius: 14px;
}
.vcp-picker > strong {
  display: block;
  font-size: 12px;
  padding: 7px 10px;
  color: var(--fo-muted);
}
.vcp-picker > button {
  width: 100%;
  justify-content: start;
  gap: 10px;
  font-size: 13px;
  padding: 7px 10px;
}
.vcp-picker button span {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.vcp-picker i {
  flex: none;
  width: 16px;
  height: 16px;
  box-shadow: 0 0 0 1px var(--fo-line);
  border-radius: 6px;
}
.vcp-picker svg {
  margin-left: auto;
}
.vcp-picker [aria-pressed='true'] {
  background: var(--fo-tint);
  color: var(--fo-accent);
}
.vcp-settings {
  width: min(360px, 100vw - 16px);
  padding: 12px;
  background:
    radial-gradient(ellipse 76% 95px at top left, var(--fo-tint), transparent),
    radial-gradient(ellipse 74% 95px at top right, var(--fo-lilac), transparent), var(--fo-paper);
}
.vcp-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 38px;
  margin: 0 4px 12px;
}
.vcp-head img,
button.vcp-open img {
  display: block;
  flex: none;
}
.vcp-head strong {
  font-size: 16px;
  font-weight: 680;
  letter-spacing: -0.02em;
}
.vcp-head span {
  margin-left: auto;
  color: var(--fo-muted);
  font-size: 12px;
}
.vcp-settings .vcp-setting {
  --setting-ink: var(--fo-mint);
  --setting-bg: var(--fo-sea);
  --setting-on: #008576;
  width: 100%;
  padding: 11px 6px;
  text-align: left;
  gap: 10px;
  border-radius: 10px;
}
.vcp-setting[data-setting='aesthetic'] {
  --setting-ink: var(--fo-violet);
  --setting-bg: var(--fo-lilac);
  --setting-on: #8151ce;
}
.vcp-setting[data-setting='trusted'] {
  --setting-ink: var(--fo-warn);
  --setting-bg: var(--fo-honey);
  --setting-on: #b36310;
}
.vcp-setting-icon {
  display: grid;
  place-items: center;
  width: 31px;
  height: 31px;
  flex: none;
  color: var(--setting-ink);
  background: var(--setting-bg);
  border-radius: 10px;
}
.vcp-setting-copy {
  flex: 1;
  min-width: 0;
  overflow-wrap: anywhere;
}
.vcp-setting b {
  font-size: 14px;
  font-weight: 620;
}
.vcp-settings small {
  display: block;
  font:
    12px/1.55 system-ui,
    sans-serif;
  color: var(--fo-muted);
}
.vcp-setting small {
  margin-top: 3px;
  text-wrap: pretty;
}
.vcp-setting i {
  width: 34px;
  height: 20px;
  flex: none;
  border-radius: 11px;
  background: #79869e;
  box-sizing: border-box;
  padding: 3px;
  transition: background-color 0.16s;
}
.vcp-setting i:after {
  content: '';
  display: block;
  width: 14px;
  height: 14px;
  background: white;
  border-radius: 50%;
  box-shadow: 0 1px 3px #0002;
  transition: transform 0.16s;
}
.vcp-setting[aria-checked='true'] i {
  background: var(--setting-on);
}
.vcp-setting[aria-checked='true'] i:after {
  transform: translateX(14px);
}
.vcp-settings .vcp-list-cards,
.vcp-settings .vcp-browse {
  display: flex;
  width: 100%;
  padding: 10px 12px;
  gap: 8px;
  border-radius: 11px;
  justify-content: start;
  font-size: 13px;
  font-weight: 580;
}
.vcp-settings .vcp-list-cards {
  background: var(--fo-tint);
  color: var(--fo-accent);
  margin: 6px 0 3px;
}
.vcp-settings .vcp-list-cards.vcp-library {
  margin-top: 0;
  color: var(--fo-mint);
  background: var(--fo-sea);
}
.vcp-settings .vcp-browse {
  background: linear-gradient(108deg, var(--fo-lilac), var(--fo-petal));
  color: var(--fo-violet);
  margin: 0 0 3px;
}
.vcp-settings :is(.vcp-list-cards, .vcp-browse):not(:disabled):hover {
  color: var(--fo-accent);
  box-shadow: inset 0 0 0 1px currentColor;
}
.vcp-list-cards small,
.vcp-browse small {
  margin-left: auto;
  white-space: nowrap;
  color: inherit;
}
.vcp-list-cards small {
  padding: 1px 8px;
  border-radius: 20px;
  background: var(--fo-paper);
  font-weight: 600;
}
.vcp-swatches {
  display: flex;
  padding-right: 4px;
}
.vcp-swatches i {
  border: 1.5px solid var(--fo-paper);
  height: 16px;
  width: 16px;
  border-radius: 50%;
  margin-right: -5px;
  box-sizing: border-box;
}
@media (width < 350px) {
  .vcp-settings .vcp-setting {
    gap: 7px;
  }
  .vcp-setting-icon {
    width: 25px;
    height: 27px;
  }
  .vcp-settings .vcp-browse {
    gap: 6px;
  }
}
.vcp-settings p {
  margin: 1px 9px 8px;
  font-size: 12px;
  line-height: 1.6;
}
@media (max-width: 480px) {
  button.vcp-open {
    padding: 0 7px;
  }
  .vcp-open span {
    display: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .vcp-setting i,
  .vcp-setting i:after,
  .vcp-shell button {
    transition: none;
  }
}

.vcp-head button {
  width: 26px;
  height: 26px;
  color: var(--fo-muted);
}
.vcp-head button svg {
  stroke-width: 3;
}
.vcp-more {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  padding: 5px;
  border-bottom: 1px solid var(--fo-line);
}
.vcp-more .vcp-setting {
  grid-column: 1 / -1;
}
.vcp-more button:not(.vcp-setting) {
  padding: 6px 0;
  font-size: 12px;
  color: var(--fo-muted);
}
button.vcp-open[data-trusted='true'] {
  border-color: var(--fo-warn);
}
.vcp-open b {
  color: var(--fo-warn);
  font-size: 11px;
  line-height: 1.3;
  font-weight: 600;
}
.vcp-tools [data-action='compare'] {
  width: auto;
  padding: 0 7px;
  gap: 4px;
  font-size: 12px;
  font-weight: 550;
  white-space: nowrap;
}
.vcp-tools [data-action='source'] svg {
  color: var(--fo-violet);
}
.vcp-tools [data-action='png'] svg {
  color: var(--fo-mint);
}
.vcp-tools [data-action='compare'] {
  color: var(--fo-accent);
}
.vcp-tools [data-pairing] {
  color: var(--fo-accent);
  background: var(--fo-tint);
}
@container folio-card (width<425px) {
  .vcp-tools [data-action='compare'] span {
    display: none;
  }
}
@container folio-card (width<330px) {
  .vcp-tools [data-action='compare'] {
    padding: 0 4px;
  }
}
.vcp-compare-hint {
  position: fixed;
  z-index: 2147483645;
  pointer-events: none;
  bottom: max(22px, env(safe-area-inset-bottom));
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 14px;
  width: max-content;
  max-width: min(560px, 94vw);
  padding: 9px 10px 9px 16px;
  background: var(--fo-paper);
  border: 1px solid var(--fo-line);
  border-radius: 14px;
  box-shadow: var(--fo-shadow);
}
.vcp-compare-hint span {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.vcp-compare-hint button {
  pointer-events: auto;
  flex: none;
  font-size: 13px;
  padding: 7px 10px;
  color: var(--fo-accent);
  background: var(--fo-tint);
}
.vcp-compare-hint .vcp-quiet {
  order: 2;
  color: var(--fo-muted);
  background: transparent;
}
dialog.vcp-reuse-notice {
  inset: 0;
  margin: auto;
  transform: none;
  pointer-events: auto;
}
dialog.vcp-reuse-notice:not([open]) {
  display: none;
}
dialog.vcp-reuse-notice span {
  white-space: normal;
}
dialog.vcp-reuse-notice::backdrop {
  background: transparent;
}
.vcp-compare-hint button[hidden],
body:has(.vcp-directory[data-matching]) .vcp-compare-hint:has(.vcp-find:not([hidden])),
body:has(.vcp-return) .vcp-compare-hint:not(.vcp-return) {
  display: none;
}
@media (max-width: 520px) {
  .vcp-compare-hint {
    padding: 6px 5px 6px 12px;
    gap: 5px;
    font-size: 13px;
  }
  .vcp-compare-hint button {
    padding: 7px;
  }
}
/* In a short landscape Reader the composer, follow button and sticky lanes
   leave only one line. Keep the return actions between the kind and tools. */
@media (pointer: coarse) and (orientation: landscape) and (max-height: 480px) {
  @container folio-card (width >= 420px) {
    [data-dsh-better-display] [data-reader-body] .vcp-shell:not(.vcp-full, :fullscreen, [popover]) .vcp-bar {
      padding-inline-end: 42px;
      .vcp-kind {
        max-width: 20%;
      }
      .vcp-use span,
      [data-action='compare'] span {
        display: none;
      }
      .vcp-use,
      [data-action='compare'] {
        padding: 0 5px;
      }
    }
    [data-reader-body] .vcp-row[data-folio-origin] .vcp-shell:not(.vcp-full, :fullscreen, [popover]) .vcp-bar {
      position: relative;
      /* Keep both edges of the icons clear while the usable gap shrinks. */
      bottom: clamp(0px, 192px - 50dvh, 18px);
    }
  }
  .vcp-return[data-folio-reader] {
    transform: translateX(calc(-100% - 14px));
    gap: 2px;
    padding: 3px;
    border-radius: 10px;
  }
  .vcp-return[data-folio-reader] span {
    width: 0;
  }
  .vcp-return[data-folio-reader] button {
    padding: 5px 6px;
  }
}
.vcp-row[data-folio-origin] {
  outline: 2px solid transparent;
  outline-offset: 2px;
  border-radius: 12px;
  animation: folio-locate 2.8s ease-out;
}
@keyframes folio-locate {
  0%,
  55% {
    outline-color: #229789;
    box-shadow: 0 0 0 5px #22978920;
  }
}
@media (prefers-reduced-motion: reduce) {
  .vcp-row[data-folio-origin] {
    animation: none;
    outline-color: #229789;
  }
}
dialog.vcp-directory-sheet {
  margin: auto 10px auto auto;
  inset: 10px 0;
  width: min(390px, calc(100vw - 20px));
  height: calc(100dvh - 20px);
  max-width: none;
  max-height: none;
  padding: 0;
  border: 1px solid var(--fo-line);
  border-radius: 16px;
  background: var(--fo-paper);
  box-shadow: var(--fo-shadow);
  overflow: hidden;
}
dialog.vcp-directory-sheet::backdrop {
  background: #10212742;
}
.vcp-directory-empty {
  text-align: center;
  display: grid;
  gap: 16px;
  place-items: center;
  padding: 32px 12px;
  color: var(--fo-muted);
}
`;function Un(t){let e=t.get?.("slots")||t.slots;if(!e?.inject)return()=>{};let n;try{n=t.get?.("connection")||t.connection}catch{}let r=new Pe(n),{sendText:o,cancel:i}=Wn(r),s=()=>{i(),r.reset()},a=new tt(r.call,s),c=t.on?.("connection/reset",()=>{a.resetAccess(),s()}),{Chat:d,Reader:l}=Fn({session:r,selection:a,runtime:{call:r.call,reply:o}}),f=document.createElement("style");f.dataset.pluginCss="dsh-folio-toggle",f.textContent=Kn,document.head.append(f);function p(x,w){try{return e.inject(x.name,()=>e.register(x,w))||(()=>{})}catch{return console.warn("[Folio] 未能挂载 "+x.name),()=>{}}}let m=jn(t,e,a,r);function u(){try{return t.get?.("uiWorkspace")}catch{}}let h=p({name:"conversation.input.left",id:"dsh-folio",inject:Qe},({folioScope:x,sessionId:w,useChat:k,...R})=>ge.createElement(ge.Fragment,null,ge.createElement(d,{sessionId:x||w,useChat:k}),ge.createElement(qn,{session:r,selection:a,cancelReply:i,sessionId:x||w,composer:{...R,workspace:u()}}))),y;function v(){r.snapshot.render?y||(y=p({name:"dsh-better-display.block",id:"dsh-folio",select:Nt,inject:Qe},l)):(i(),a.resetAccess(),y?.(),y=void 0)}return r.subscribe(v),v(),r.restore(),()=>{c?.(),r.dispose(),m(),h(),f.remove()}}function eo(t){if(t.effect)t.effect(()=>Un(t),"Folio");else return Un(t)}

return module.exports;
}});
