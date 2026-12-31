// Folio 1.0.1 | generated from src/client/index.tsx | npm run build
window.__ModuleLoader__.load({ id: "dsh-folio", factory(require) {
"use strict"; const module={exports:{}};
"use strict";var Bn=Object.create;var Ee=Object.defineProperty;var _n=Object.getOwnPropertyDescriptor;var Dn=Object.getOwnPropertyNames;var jn=Object.getPrototypeOf,qn=Object.prototype.hasOwnProperty;var $n=(t,e)=>{for(var n in e)Ee(t,n,{get:e[n],enumerable:!0})},Ht=(t,e,n,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let o of Dn(e))!qn.call(t,o)&&o!==n&&Ee(t,o,{get:()=>e[o],enumerable:!(r=_n(e,o))||r.enumerable});return t};var $=(t,e,n)=>(n=t!=null?Bn(jn(t)):{},Ht(e||!t||!t.__esModule?Ee(n,"default",{value:t,enumerable:!0}):n,t)),Kn=t=>Ht(Ee({},"__esModule",{value:!0}),t);var Nr={};$n(Nr,{apply:()=>Pr});module.exports=Kn(Nr);var he=$(require("react"),1);var Nt=$(require("react"),1);function Me(t){return t!==null&&typeof t=="object"&&!Array.isArray(t)?t:{}}function At(t,e="操作失败，请重试"){return t instanceof Error?t.message:e}var Pt={render:!0,aesthetic:!1,preferredStyle:"",styleLabel:"",swatches:[],fontsRoot:"",extraFonts:[]};function Wn(t){return async function(n,...r){let o=t?.rpc;if(!o?.call)throw new Error("请检查 DSH 连接");let i=r[1]instanceof AbortSignal?r[1]:void 0,s=await o.call("/dsh-folio",n,r[0]||{},i),a=Me(s),c=Me(a.value??a),d=Me(c.error||a.error);if(c.error||a.error||a.ok===!1)throw new Error(typeof d.message=="string"?d.message:"DSH 服务未能完成请求");return n==="cancel-revision"?(a.value??s)===!0:c}}var Te=class{call;connected;listeners=new Set;state;confirmed;queue=Promise.resolve();revision=0;constructor(e){this.connected=!!e?.rpc?.call,this.call=Wn(e),this.confirmed={...Pt,render:!this.connected},this.state={...this.confirmed,instance:0,trusted:!1,revision:0,problem:"",disposed:!1}}reset(){this.state.disposed||(this.revision++,this.queue=Promise.resolve(),this.confirmed={...Pt,render:!this.connected},this.set({...this.confirmed,hostVersion:void 0,instance:this.state.instance+1,trusted:!1,problem:""}),this.restore())}get snapshot(){return this.state}subscribe=e=>(this.listeners.add(e),()=>{this.listeners.delete(e)});get=()=>this.state;set(e){if(this.state.disposed)return;let n={...this.state,...e};(!n.render||n.disposed)&&(n.trusted=n.aesthetic=!1),(!n.render||n.trusted!==this.state.trusted||n.instance!==this.state.instance)&&n.revision++,this.state=n;for(let r of this.listeners)r()}serialize(e){let n=this.state.instance,r=this.queue.then(()=>{if(!this.state.disposed&&n===this.state.instance)return e(n)});return this.queue=r.then(()=>{},()=>{}),r}commit(e,n,r){if(this.state.disposed||e!==this.state.instance)return;let{render:o,aesthetic:i,preferredStyle:s,styleLabel:a,swatches:c,fontsRoot:d,extraFonts:l,hostVersion:u}={...this.confirmed,...r};this.confirmed={render:o,aesthetic:i,preferredStyle:s,styleLabel:a,swatches:c,fontsRoot:d,extraFonts:l,hostVersion:u},n===this.revision&&this.set({...this.confirmed,problem:""})}async restore(){if(!this.connected||this.state.disposed)return;let e=++this.revision,n=this.state.instance;try{let r=await this.call("get-state");if(typeof r.render!="boolean")throw Error("无效设置");e===this.revision&&this.commit(n,e,r)}catch{e===this.revision&&this.set({problem:"未能读取设置，请检查 DSH 连接并重新读取偏好。"})}}toggle(e){if(e!=="render"&&!this.state.render||this.state.disposed)return;if(e==="trusted"){this.set({trusted:!this.state.trusted});return}let n=++this.revision;this.set({[e]:!this.state[e],problem:""});let{render:r,aesthetic:o}=this.state;this.connected&&this.serialize(async i=>{try{let s=await this.call("set-state",{render:r,aesthetic:o});if(typeof s.render!="boolean")throw Error("无效设置");this.commit(i,n,{...s,render:r,aesthetic:o})}catch{n===this.revision&&this.set({...this.confirmed,problem:"保存失败，已恢复上次设置。请检查 DSH 连接。"})}})}async choose(e){let n=++this.revision;await this.serialize(async r=>{let o=await this.call("set-style",{style:e,activate:!0});this.commit(r,n,{...this.confirmed,...o})})}dispose(){this.set({disposed:!0,render:!1}),this.listeners.clear()}},ee=t=>Nt.useSyncExternalStore(t.subscribe,t.get);var M=$(require("react"),1),pn=require("react-dom");function Ie(t,e){let n=/<(\/?)([a-z][a-z0-9.:-]*|!doctype)(?=[\s/>])/iy;n.lastIndex=e;let r=n.exec(t);if(!r)return null;let o="";for(let i=n.lastIndex;i<t.length;i++){let s=t[i];if(o)s===o&&(o="");else if(s==='"'||s==="'")o=s;else{if(s==="<")return null;if(s===">")return{name:r[2].toLowerCase(),closing:!!r[1],attrs:t.slice(n.lastIndex,i),end:i+1}}}}function Un(t,e){let n=/([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;for(let r of t.attrs.matchAll(n))if(r[1].toLowerCase()===e)return r[2]??r[3]??r[4]??"";return""}function He(t){let e=t.search(/\S/);if(e<0)return"";let n=Ie(t,e);return n?.name==="div"?Un(n,"data-vcp-style").trim().toLowerCase():""}function Ot(t){return/\sdata-folio-(?:bars|trend)(?=[\s=/>])/i.test(t)&&!/<style(?=[\s>])|\sstyle\s*=/i.test(t)}function rt(t,e){for(;e.pos<t.length;){if(e.raw){let o=e.raw==="comment"?/-->/g:new RegExp("</"+e.raw+"\\s*>","ig");if(o.lastIndex=e.pos,!o.exec(t)){let s=e.raw==="comment"?t.length-2:t.lastIndexOf("<");return e.pos=Math.max(e.pos,s),-1}e.pos=o.lastIndex,e.raw=void 0;continue}let n=t.indexOf("<",e.pos);if(n<0){e.pos=t.length;break}if(e.pos=n,t.startsWith("<!--",n)){e.raw="comment",e.pos+=4;continue}let r=Ie(t,n);if(!r){if(r===void 0||t.indexOf("<",n+1)<0&&t.indexOf(">",n+1)<0)break;e.pos=n+1;continue}if(e.pos=r.end,r.name===e.root){if(r.closing&&--e.depth===0)return r.end;!r.closing&&e.root!=="html"&&e.depth++}else!r.closing&&Vt.test(r.name)&&(e.raw=r.name)}return-1}function Zn(t,e){return rt(t,{root:"html",depth:1,pos:e})}function Gn(t){let e=/[ \t\r\n\f]+([^\s"'=<>/\x60]+)(?:[ \t\r\n\f]*=[ \t\r\n\f]*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+)))?/y,n=t.attrs.trimEnd();if(/[^ \t\r\n\f]/.test(t.attrs.slice(n.length)))return!1;let r=!1;for(;e.lastIndex<n.length;){let o=e.exec(n);if(!o)return!1;if(o[1].toLowerCase()==="id"){if(r||(o[2]??o[3]??o[4])!=="vcp-root")return!1;r=!0}}return r}var Jn=/^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/,Vt=/^(?:script|style|textarea|title|xmp|iframe|noembed|noframes)$/;function Xn(t,e){if(e.name==="html"||e.name==="!doctype")return Zn(t,e.end);if(Jn.test(e.name))return e.end;if(Vt.test(e.name)){let n=new RegExp("</"+e.name+"\\s*>","ig");return n.lastIndex=e.end,n.test(t)?n.lastIndex:-1}return rt(t,{root:e.name,depth:1,pos:e.end})}var zt=/^[ \t]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)*(\x60{3,}|~{3,})/m,Yn=/^ {0,3}(<[a-z][a-z0-9.:-]*(?=[\s>])|<!doctype\s+html\b)|<!--/im,Qn=/^ {0,3}(?:(?:>|[-*+]|\d{1,9}[.)])[ \t]*)*(\$\$(?!\$)|\\\[)/m;function er(t,e,n,r){if(n<2)return!1;for(let o=e-1;o>r;){let i=t.lastIndexOf(`
`,o-1)+1,s=t.slice(i,o),a=s.search(/\S/);if(a>=0&&a<n){let c=/^ *(?:[-+*]|\d{1,9}[.)])(?=\s|$)/.exec(s);return!!c&&c[0].length<n}o=i-1}return!1}function nt(t,e,{save:n,resume:r,literal:o}={}){if(!t)return[];if(!t.includes("vcp-root"))return[{type:"md",text:t}];let i=r?.parts.slice()??[],s=r?.cursor??0,a=new RegExp([zt.source,Yn.source,Qn.source].join("|"),"gim");function c(d,l){let u=d===r?.start?Math.max(d,t.lastIndexOf(`
`,l.pos-1)+1):d,p=rt(t,l),f=zt.exec(t.slice(u,p<0?void 0:p));if(f)return a.lastIndex=u+f.index,!0;if(p<0){if(!e)return!1;n?.({parts:i.slice(),cursor:s,start:d,state:{...l}})}return d>s&&i.push({type:"md",text:t.slice(s,d)}),p<0?(i.push({type:"pending",text:t.slice(d)}),!1):(i.push({type:"vcp",html:t.slice(d,p)}),a.lastIndex=s=p,!0)}if(r&&!c(r.start,{...r.state}))return i;for(;;){let d=s>0&&a.lastIndex===s&&t[s]==="<"&&(!o||o(s))?Ie(t,s):null,l=d&&!d.closing?null:a.exec(t),u=l?a.lastIndex-(l[1]??l[2]??l[3]??l[0]).length:s;if(l&&o&&!o(u))continue;if(l?.[1]){let f=l[1],m=l[0].slice(0,-f.length),h=/^ {0,3}$/.test(m)?" {0,3}":"[ \\t]*",x=t.indexOf(`
`,a.lastIndex),b=new RegExp("^"+h+f[0]+"{"+f.length+",}[ \\t]*\\r?$","gm");if(b.lastIndex=x+1,x<0||!b.exec(t))break;a.lastIndex=b.lastIndex;continue}if(l?.[3]){let f=l[3]==="$$"?/(?<![\\$])\$\$[ \t]*\r?$/gm:/(?<!\\)\\\][ \t]*\r?$/gm;if(f.lastIndex=a.lastIndex,!f.exec(t))break;a.lastIndex=f.lastIndex;continue}if(l&&!l[2]){if(t[u-1]==="`"&&t[a.lastIndex]==="`")continue;let f=t.indexOf("-->",a.lastIndex);if(f<0)break;a.lastIndex=f+3;continue}let p=l?Ie(t,u):d;if(!p||p.closing){if(!l)break;continue}if(p.name!=="div"||!Gn(p)||l&&er(t,l.index,u-l.index,s)){let f=Xn(t,p);if(f<0)break;a.lastIndex=f;continue}if(!c(u,{root:"div",pos:p.end,depth:1})){if(e)return i;break}}return s<t.length&&i.push({type:"md",text:t.slice(s)}),i}var Ae=(t,e=!1,n)=>nt(t,e,{literal:n}),Le=class{previous="";resume;read(e,n){let r=n&&this.previous&&e.startsWith(this.previous)?this.resume:void 0;return this.resume=void 0,this.previous=n?e:"",n?nt(e,!0,{resume:r,save:o=>{this.resume=o}}):nt(e,!1)}};function Ft(t){return/<script(?=[\s>])|\s(on(?:click|input|change|submit|load|pointerdown|keydown))\s*=\s*(?!['"]\s*(?:window\.)?input\()/i.test(t)}function be(t){return t&&t.kind!=="reasoning"&&t.kind!=="tool-call"}function Dt(t){return t.data.blocks.filter(be)}function jt(t,e,n){let r=t.get(e);if(r?.kind!=="assistant-step"||r.key!==e||!Array.isArray(r.data?.blocks))return;let i=Dt(r).findIndex(s=>s===n);if(!(i<0))return{node:r.id,position:i}}var tr='[data-chat-flow-kind="assistant-step"][data-chat-node-key]:not([data-chat-group-part="reasoning"])',at="[data-reader-body][data-reader-key][data-reader-source-start]",re=tr+","+at,ot="[data-conversation-scroll]",st="[data-folio-mount]",nr=':scope > [data-plugin="@deepseek-ai/dsh-client-ui-chat"] > div > div > div';function qt(t,e=0){let n=[],r=e;for(let[o,i]of t.entries()){let s=r,a=i.type==="vcp"?i.html:i.text;r+=a.length,i.type!=="md"&&n.push({start:s,end:r,part:o,source:a,closed:i.type==="vcp"})}return n}function it(t){for(let[e,{before:n,after:r}]of t.masks)e.data===r&&(e.data=n);for(let e of t.extra)e.remove();for(let{target:e}of t.cards.values())e.remove()}function Bt(t){let e=[],n=t.source.replace(/\r\n?/g,`
`).trimEnd(),r=n.replace(/\n((?:[ \t]*\n)*)( {1,3}(?=\S))?/g,(i,s,a="")=>(e.push(s?-a.length:a.length),`
`)),o=t.closed?"closed":"pending";return{key:o+r,indents:e,text:o+n.replace(/\n(?:[ \t]*\n)+/g,`
`)}}function Pe(t,e){return t.text===e.text?!0:t.key===e.key&&t.indents.every((n,r)=>Math.abs(n)===Math.abs(e.indents[r])||n<0&&!e.indents[r])}function rr(t,e){if(!e.length||e.length>t.length)return[];let n=t.map(Bt),r=e.map(Bt),o=new Map,i=new Map;for(let u of n){if(o.set(u.text,!0),!u.indents.some(f=>f<0))continue;let p=i.get(u.key);p?p.push(u):i.set(u.key,[u])}let s=n.length-r.length,a=[],c=-1;for(let u of r){if(n[c+1]&&Pe(n[c+1],u)){a.push(++c);continue}if(o.has(u.text)||o.set(u.text,i.get(u.key)?.some(p=>Pe(p,u))??!1),!o.get(u.text)){a.push(-1);continue}for(;++c<n.length&&!Pe(n[c],u););if(c===n.length)return[];a.push(c)}let d=[],l=n.length;for(let u=r.length-1;u>=0;u--){if(a[u]<0)continue;for(;--l>=0&&!Pe(n[l],r[u]););if(l!==a[u]||l<u||l>u+s)continue;let{start:p,end:f}=e[u];d.push({...t[l],start:p,end:f})}return d.reverse()}function _t(t,e){if(t instanceof Text)return t;if(e&&t instanceof HTMLSpanElement&&t.hasAttribute("data-reader-word")&&t.hasAttribute("data-source-start")&&t.childNodes.length===1&&t.firstChild instanceof Text)return t.firstChild}function or(t,e,n,r,o){let i="",s=[];for(let u of t.childNodes){if(u instanceof HTMLElement&&u.matches(st))continue;let p=u instanceof HTMLParagraphElement?Array.from(u.childNodes,f=>_t(f,o)):[_t(u,o)];if(!p.length||p.some(f=>!f)){i+="\0";continue}for(let f of p){if(!(f instanceof Text)||e?.extra.has(f))continue;let m=e?.masks.get(f),h=m&&f.data===m.after?m.before:f.data,x=i.length;i+=h,s.push({text:f,anchor:u,value:h,start:x,end:i.length})}}if(!i.includes("vcp-root"))return;let a=[],c=0,d=0;for(let u of i.split("\0")){if(u.includes("vcp-root")){let p=Ae(u,r&&d+u.length===i.length,f=>{let m=d+f;for(;s[c]?.end<=m;)c++;let h=s[c];return!!h&&h.start<=m&&!(h.anchor instanceof HTMLParagraphElement)});for(let f of qt(p,d))a.push(f)}d+=u.length+1}let l=rr(n,a);if(l.length)return{spans:s,visible:l}}function ir(t,e,n){let r=t.parentElement;if(!r||r!==e.parentElement||!(e instanceof Text)||!r.parentElement?.matches('[data-reader-text][data-text-transform="final"]')||r.isContentEditable||!document.getSelection()?.isCollapsed)return;let o=new Set;for(let s of n)if(s.target===r)for(let a of s.addedNodes)o.add(a);let i=[];for(let s=t.nextSibling;s!==e;s=s.nextSibling){if(!s)return;if(s instanceof Text&&s.data===`
`){i.push(s);continue}if(!(s instanceof HTMLParagraphElement)||!o.has(s)||s.attributes.length)return;for(let a of s.childNodes)if(!(a instanceof Text)&&(!(a instanceof HTMLElement)||!a.matches("strong,em")||a.attributes.length||a.childNodes.length!==1||!(a.firstChild instanceof Text)))return;i.push(s)}i.some(s=>s instanceof HTMLParagraphElement)&&t.before(...i)}function sr(t,e,n){if(t.nextSibling===e)return;let r=e.parentElement;t.isConnected&&r?.moveBefore?r.moveBefore(t,e):!t.isConnected||!(t instanceof HTMLElement&&t.querySelector("iframe"))?e.before(t):n&&ir(t,e,n)}function ar(t,e,n,r,o,i,s,a,c){let d=or(t,o,r,a,s);if(!d)return;let{spans:l,visible:u}=d,p=0;for(let{text:f,anchor:m,value:h,start:x,end:b}of l){if(p>=u.length)break;if(u[p].start>=b)continue;let y=0,w;for(;p<u.length&&u[p].start<b;){let R=u[p];if(R.start>=x){w??=[];let T=n+":"+R.part,C=JSON.stringify([e.key,e.id,T]),P=o?.cards.get(C),N=P?.target.isConnected?P:void 0,L=N?.target;if(L||(L=document.createElement("div"),L.dataset.folioMount="",L.setAttribute("data-text-interaction-exclude","")),R.start>x+y){let z=h.slice(y,R.start-x),H=L.previousSibling,B=H instanceof Text&&o?.extra.has(H)&&H.data===z?H:document.createTextNode(z);i.extra.add(B),w.push(B)}w.push(L);let I=R.closed&&!a&&e.data.status==="settled";N&&N.time===e.data.time&&N.source===R.source&&N.running===a&&N.complete===I?i.cards.set(C,N):i.cards.set(C,{target:L,id:C,node:e.id,time:e.data.time,part:T,source:R.source,running:a,complete:I})}if(y=R.end-x,R.end>b)break;p++}let S=m;if(w)for(let R of w.reverse())sr(R,S,s&&!a?c:void 0),S=R;if(y>0){let R=h.slice(y);i.masks.set(f,{before:h,after:R}),f.data!==R&&(f.data=R)}}}function cr(t,e){if(t.closest("[data-dsh-better-display]"))return;let n=Dt(e).map((o,i)=>({kind:o.kind,text:o.text,position:i})).filter(o=>o.kind==="text"),r=Array.from(t.querySelectorAll(nr)).filter(o=>o.hasAttribute("data-text-interaction-source")||Array.from(o.classList).some(i=>i.endsWith("_markdown")));if(r.length===n.length)return n.map((o,i)=>({...o,root:r[i],running:e.data.status==="running"}))}function lr(t,e){let n=Number(t.dataset.readerSourceStart),r=e.data.blocks;if(!Number.isSafeInteger(n)||n<0||String(n)!==t.dataset.readerSourceStart||!be(r[n])||n>0&&be(r[n-1]))return;let o=r.slice(0,n).filter(be).length,i=t.querySelectorAll(':scope > [data-plugin="dsh-better-display"] > div > [data-slot="dsh-better-display.block"]'),s=n;for(;s<r.length&&be(r[s]);)s++;if(i.length!==s-n)return;let a=[];for(let[c,d]of i.entries()){let l=r[n+c];if(l.kind!=="text"||typeof l.text!="string"||d.dataset.plugin!=="dsh-better-display")continue;let u=d.querySelector(':scope > [data-reader-text][data-reader-text-kind="body"]'),p=u?.firstElementChild;if(!u||!(p instanceof HTMLDivElement)||u.childElementCount!==1)continue;let f=l.text,m=e.data.status==="running"||e.data.status!=="interrupted"&&(u.dataset.textTransform==="live"||u.dataset.presentationPending==="true");if(!u.hasAttribute("data-text-transform")){let h=Number(u.dataset.shownLength);if(Number(u.dataset.receivedLength)!==f.length||!Number.isSafeInteger(h)||h<0||h>f.length)continue;if(h<f.length){if(e.data.status==="interrupted")continue;f=f.slice(0,h),m=!0}}a.push({position:o+c,root:p,text:f,running:m})}return a}function dr(t,e,n,r){let o=t.matches(at);if(o&&!t.closest("[data-dsh-better-display]"))return;let i=o?t.dataset.readerKey:t.dataset.chatNodeKey,s=i&&e.get(i);if(!s||s.kind!=="assistant-step"||s.key!==i||!Array.isArray(s.data?.blocks)||!s.data.blocks.some(d=>d?.kind==="text"&&typeof d.text=="string"&&d.text.includes("vcp-root")))return;let a=o?lr(t,s):cr(t,s),c={node:s,cards:new Map,cursors:new Map,masks:new Map,extra:new Set};for(let{root:d,text:l,position:u,running:p}of a??[]){if(typeof l!="string"||!l.includes("vcp-root"))continue;let f=n?.node.key===i&&n.cursors.get(u)||new Le,m=qt(f.read(l,p));m.length&&(p&&c.cursors.set(u,f),ar(d,s,u,m,n,c,o,p,r))}if(c.cards.size||o&&e.source)return c}function $t(t,e,n,r){let o=t.closest(ot),i=o?.closest("[data-conversation-session]");if(!o||!i||i.dataset.conversationSession!==n||!e?.get)return;let s=new Map,a=()=>new Set(o.querySelectorAll(re));function c(p,f){let m=e.source?.(f);if(!m)return;let h=0,x=m.subscribe(()=>{h||(h=requestAnimationFrame(()=>{h=0,s.get(p)?.node!==e.get(f)&&d(new Set([p]))}))});return()=>{cancelAnimationFrame(h),x()}}function d(p,f=!1,m){let h=i.dataset.conversationSession===n,x=!1;if(f||!h)for(let[b,y]of s)(!h||!b.matches(re)||b.closest(ot)!==o)&&(y.unsubscribe?.(),it(y),s.delete(b),x=!0);for(let b of p){if(!h||b.closest(ot)!==o||!b.matches(re))continue;let y=s.get(b),w=dr(b,e,y,m);if(!(!y&&!w)){w&&b.matches(at)&&(w.unsubscribe=y?.node.key===w.node.key?y.unsubscribe:c(b,w.node.key)),y?.unsubscribe!==w?.unsubscribe&&y?.unsubscribe?.(),(y?.cards.size??0)!==(w?.cards.size??0)&&(x=!0);for(let[S,R]of w?.cards??[])R!==y?.cards.get(S)&&(x=!0);if(y){for(let S of w?.masks.keys()??[])y.masks.delete(S);for(let S of w?.extra??[])y.extra.delete(S);for(let[S,R]of w?.cards??[])y.cards.get(S)?.target===R.target&&y.cards.delete(S);it(y)}w?s.set(b,w):s.delete(b)}}u.takeRecords(),x&&r(Array.from(s.values()).flatMap(b=>Array.from(b.cards.values())))}function l(p){for(let f of p){if(f.type!=="characterData"||!(f.target instanceof Text))continue;let m=f.target.parentElement;if(!m||m.closest(st))continue;let h=m.closest(re);h&&s.get(h)?.masks.delete(f.target)}}let u=new MutationObserver(p=>{l(p);let f=!1,m=new Set;for(let h of p){if(h.target===i&&h.attributeName==="data-conversation-session"||h.attributeName==="data-dsh-better-display"){m=a(),f=!0;continue}let x=h.target instanceof Element?h.target:h.target.parentElement;if(!x||x.closest(st))continue;let b=x.closest(re);if(b){m.add(b);continue}(h.removedNodes.length||h.type==="attributes")&&(f=!0);for(let y of h.addedNodes)if(y instanceof HTMLElement){y.matches(re)&&m.add(y);for(let w of y.querySelectorAll(re))m.add(w)}}(m.size||f)&&d(m,f,p)});return o!==i&&u.observe(i,{attributeFilter:["data-conversation-session"]}),u.observe(o,{subtree:!0,childList:!0,characterData:!0,attributeFilter:["data-conversation-session","data-streaming","data-chat-node-key","data-chat-group-part","data-chat-flow-kind","data-plugin","data-slot","data-dsh-better-display","data-reader-body","data-reader-key","data-reader-source-start","data-answer-status","data-reader-text","data-reader-text-kind","data-received-length","data-shown-length","data-text-transform","data-presentation-pending","data-text-interaction-source"]}),d(a()),()=>{l(u.takeRecords()),u.disconnect();for(let p of s.values())p.unsubscribe?.(),it(p);s.clear()}}var Kt=$(require("react"),1),Z=class extends Kt.Component{state={};static getDerivedStateFromError(){return{failed:"error"}}componentDidUpdate(e){this.state.failed&&e.version!==this.props.version&&this.setState({failed:void 0})}render(){return this.state.failed?this.props.fallback():this.props.children}};var g=$(require("react"),1);var Ne=$(require("react"),1);var Wt='data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">%0A  <title>Folio · 画页</title>%0A  <rect x="3" y="4" width="24" height="26" rx="5" fill="%2332429b" />%0A  <path d="M8 23H26V28H8a2.5 2.5 0 0 1 0-5Z" fill="%23e7eeff" />%0A  <path d="M6 25.5H25" stroke="%23a5b8f1" />%0A  <path d="M3 7a5 5 0 0 1 5-5h17a3 3 0 0 1 3 3v17H8a5 5 0 0 0-5 5Z" fill="%23526deb" />%0A  <circle cx="20" cy="8.5" r="3.2" fill="%23ffdb75" />%0A  <path d="m8 17 5-6 6 6 4-3 5 4v4H8Z" fill="%23a7edec" />%0A  <path d="M8 18q6-3 12 0l8-3v7H8Z" fill="%2332c0ab" />%0A  <path d="M8 2v20a5 5 0 0 0-5 5V7a5 5 0 0 1 5-5" fill="%23394eb7" />%0A  <path d="M17 21h5v10l-2.5-2-2.5 2Z" fill="%23ff876a" />%0A</svg>%0A';var ur={sliders:"M4 7h7m5 0h4M4 17h3m5 0h8M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",poster:"M6 3h12v18H6zM6 11h12M9 7h6M9 15h3M9 18h6",shield:"M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5zM8.5 11.5l2.5 2.5 4.5-5",stack:"m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5",touch:"M9 12V5a2 2 0 0 1 4 0v5l5 1a3 3 0 0 1 2 3l-1 7H9l-6-8a2 2 0 0 1 3-2l3 3M5 6V5a6 6 0 0 1 2-4m9 0a6 6 0 0 1 2 4v1",star:"M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z",locate:"M7 4H4v4m13-4h3v4M7 20H4v-4m13 4h3v-4M7 12h10",bars:"M5 19v-7m7 7V4m7 15V9",trend:"m3 17 6-7 4 3 8-9m-6 0h6v6",export:"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",source:"m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",preview:"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0",compare:"M12 2v20M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4M16 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4M5 14v-4m14 6V8",copy:"M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2",refresh:"M20 10a8 8 0 1 0-1 7M20 4v6h-6",html:"M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10l-7-7v7h7M12 12v6m-3-3 3 3 3-3",png:"M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M3 17l5-5 4 4 4-5 5 6M8 9h.1",expand:"M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5",collapse:"M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5",down:"m6 9 6 6 6-6",next:"m9 6 6 6-6 6",close:"M6 6l12 12M6 18 18 6",play:"M6 4v16l13-8z",stop:"M5 5h14v14H5z",more:"M5 12h.5M12 12h.5M19 12h.5",check:"m4 12 5 5L20 6",plus:"M12 5v14M5 12h14",minus:"M5 12h14",search:"M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0m12 5 6 6",edit:"m4 16 13-13 4 4-13 13-5 1zM14 6l4 4",trash:"M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7",folder:"M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",spark:"M10 4c0 6-2 8-8 8 6 0 8 2 8 8 0-6 2-8 8-8-6 0-8-2-8-8ZM19 2v6m-3-3h6m-3 11v5m-2-2h4"};function ye({size:t=30}){return Ne.createElement("img",{src:Wt,alt:"",width:t,height:t,draggable:!1})}function V({name:t,size:e=16}){return Ne.createElement("svg",{width:e,height:e,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},Ne.createElement("path",{d:ur[t]}))}var E=$(require("react"),1);function Ut(t,e,n){let[r,o]=E.useState(""),[i,s]=E.useState(!1),a=E.useCallback(()=>{o(""),s(!1)},[]);return E.useLayoutEffect(a,[t,a]),{ask:E.useCallback(l=>typeof l!="string"||!l.trim()||l.length>2e3?!1:(o(u=>u||l),!0),[]),confirmation:r&&E.createElement("div",{className:"vcp-confirm",role:"group","aria-label":"确认快捷回复"},E.createElement("span",null,"卡片请求发送以下内容"),E.createElement("p",{dir:"auto",tabIndex:0},r),i&&E.createElement("span",{role:"alert"},"未发送，请检查草稿、附件和当前会话"),E.createElement("div",null,E.createElement("button",{type:"button",onClick:a},"取消"),E.createElement("button",{type:"button",onClick:l=>{l.isTrusted&&(n()&&e.reply(r)?a():s(!0))}},"确认发送")))}}function Zt({frame:t,engine:e,runtime:n,canReply:r,view:o,id:i,report:s}){let a=E.useRef(null),{ask:c,confirmation:d}=Ut(t.source,n,r);return E.useLayoutEffect(()=>{if(!a.current)return;let l=e.mount(a.current,{call:n.call,reply:c},s);return o.current={host:a.current,surface:l},()=>{l.destroy(),o.current={host:null}}},[n,o,s,e,c]),E.useLayoutEffect(()=>o.current.surface?.update(t),[t,o]),E.createElement(E.Fragment,null,E.createElement("div",{ref:a,className:"vcp-surface","data-vcp-card":i}),d)}function Gt({frame:t,engine:e,runtime:n,canReply:r,view:o,id:i,report:s}){let a=E.useRef(null),c=E.useRef(null),[d,l]=E.useState(144),u=!t.personal&&t.override||He(t.source),p=t.catalog?.presetSlug(u)||u,f=t.catalog?.themeCss(p)||"",m=E.useMemo(()=>e.frameDocument(t.source,f),[e,t.source,f]),{ask:h,confirmation:x}=Ut(m,n,r);return E.useLayoutEffect(()=>{o.current={host:c.current};let b=t.source.match(/<(?:title|h[1-3])(?:\s[^>]*)?>([^<>]+)</i)?.[1]?.trim()||"";s({title:b,theme:f?t.catalog.builtins[p].label:"",warnings:[]});let y=w=>{let S=a.current?.contentWindow;if(!S||w.source!==S||w.origin!=="null"||!w.data)return;let{vcp:R,text:T,height:C}=w.data;R==="size"&&Number.isFinite(C)&&l(Math.min(2400,Math.max(48,Math.ceil(C)))),R==="input"&&h(T)};return window.addEventListener("message",y),()=>{window.removeEventListener("message",y),o.current={host:null}}},[m,t.catalog,t.source,f,p,s,o,h]),E.createElement(E.Fragment,null,E.createElement("div",{ref:c,"data-vcp-card":i},E.createElement("iframe",{ref:a,className:"vcp-frame",title:"交互卡片",srcDoc:m,sandbox:"allow-scripts",referrerPolicy:"no-referrer",style:{height:d}})),x)}var xe=$(require("react"),1);function J(t){let e,n=0;return()=>e??=t(n++).catch(r=>{throw e=void 0,r})}var X=(t,e=0)=>"/dsh-folio/vendor/"+t+"?v=1.0.1"+(e?"&retry="+e:"");var te=J(t=>import(X("folio-render.js",t))),Jt=J(t=>import(X("folio-compare.js",t))),Y=J(t=>import(X("vcp-themes.js",t))),pe=J(t=>import(X("folio-export.js",t))),Xt=J(async t=>{let e=(await import(X("folio-collection.js",t))).default;return e(n=>{if(n==="react")return xe;throw Error("作品库依赖不可用")})}),to=J(async t=>{let e=(await import(X("folio-revision.js",t))).default;return e(n=>{if(n==="react")return xe;throw Error("局部创作依赖不可用")})}),Yt=J(async t=>{let e=(await import(X("folio-reuse.js",t))).default;return e(n=>{if(n==="react")return xe;throw Error("编辑器依赖不可用")})}),Qt=J(async t=>{let[e,n]=await Promise.all([import(X("folio-directory.js",t)),te()]);return{...e.default(o=>{if(o==="react")return xe;throw Error("目录依赖不可用")}),describe:n.describeCard}}),en=J(async t=>{let e=(await import(X("folio-studio.js",t))).default;return e(n=>{if(n==="react")return xe;throw Error("风格库依赖不可用")})});var q=$(require("react"),1);function Oe(t){if(!t.closest("[data-dsh-better-display]"))return 0;let e=getComputedStyle(t),n=r=>Math.max(0,parseFloat(e.getPropertyValue("--reader-"+r+"-height"))||0);return n("toolbar")+n("status")+n("summary")}var ct=new WeakMap,lt=new WeakMap,ze=new WeakSet;function fr(t){let e=lt.get(t);return e||(e=new IntersectionObserver(n=>{for(let{target:r,isIntersecting:o}of n)o?ze.add(r):ze.delete(r)},{root:t,rootMargin:"-8px 0px 0px"}),lt.set(t,e)),e}function mr(t,e,n,r){let o=[],i=0;for(let p of r){let f=p.target,m=n.get(f),h=p.borderBoxSize?.[0]?.blockSize??p.contentRect.height;if(m===void 0||h===m||(n.set(f,h),!h||!m))continue;let x=h-m;o.push({bottom:f.getBoundingClientRect().bottom,delta:x}),i+=x}if(!o.length||!e.isConnected||t.scrollTop<=0)return;let s=t.scrollHeight-t.clientHeight-t.scrollTop;if(s<=1||s-i<25||getComputedStyle(t).overflowAnchor==="auto")return;let a=document.getSelection();if(a&&!a.isCollapsed&&t.contains(a.anchorNode))return;let c=t.getBoundingClientRect().top+t.clientTop,d=e.getBoundingClientRect(),l=c+Oe(e);if(d.top>l||d.bottom-i<=c+8||d.bottom<=c+8&&!ze.has(e))return;let u=0;for(let p of o.sort((f,m)=>f.bottom-m.bottom)){if(p.bottom-u-p.delta>l+1)break;u+=p.delta}Math.abs(u)>=.5&&(t.scrollTop+=u)}function hr(t,e){let n=new Map,r=new Map,o=t.clientWidth,i=0;function s(d){mr(t,e,n,d);for(let{target:l}of d){let u=l,p=n.get(u);p&&u.style.setProperty("--fo-row-height",p+"px")}}function a(){i=0,s([...r.values()]),r.clear()}let c=new ResizeObserver(d=>{let l=t.clientWidth,u=o!==l;if(o=l,!i&&(!u||d.every(p=>p.contentRect.width>=256)))return s(d);for(let p of d)r.set(p.target,p);u&&(cancelAnimationFrame(i),i=requestAnimationFrame(()=>{i=requestAnimationFrame(a)}))});return fr(t).observe(e),d=>(n.set(d,0),c.observe(d),()=>{c.unobserve(d),r.delete(d),n.delete(d),d.style.removeProperty("--fo-row-height"),!n.size&&(cancelAnimationFrame(i),c.disconnect(),lt.get(t)?.unobserve(e),ze.delete(e),ct.delete(e))})}function tn(t,e){let n=t.closest("[data-reader-body]");if(!e||!n?.closest("[data-dsh-better-display]"))return;let r=ct.get(n);return r||(r=hr(e,n),ct.set(n,r)),r(t)}function nn(t){if(!t?.closest("[data-dsh-better-display] [data-reader-body]"))return 0;let e=t.closest("[data-conversation-scroll]"),n=t.classList.contains("vcp-full")?t.closest(".vcp-row"):t.querySelector(".vcp-rendered");if(!e||!n)return 0;let r=e.scrollHeight-e.clientHeight-e.scrollTop;return Math.max(0,n.getBoundingClientRect().height-Math.max(0,r-32))}function Ve(t){let e=t?.closest(".vcp-row");e?.style.getPropertyValue("--fo-row-height")&&(e.style.minHeight=e.getBoundingClientRect().height+"px",e.offsetHeight,requestAnimationFrame(()=>e.style.removeProperty("min-height")))}function rn(t,e){let n=t.scrollTop,r=e.closest("[data-dsh-better-display]");if(r&&n>0){if(t.scrollHeight-t.clientHeight-n<=1)return()=>{t.scrollTop=t.scrollHeight};let o=t.getBoundingClientRect(),i,s="bottom";for(let a of r.querySelectorAll("[data-reader-body] .vcp-row")){let c=a.getBoundingClientRect();if(c.top>=o.bottom)break;if(c.height&&(i=a,!(c.bottom<=o.top||c.bottom<=o.top+Oe(a)))){s="top";break}}if(i){let a=i,c=a.getBoundingClientRect()[s]-o.top;return()=>{r.contains(a)&&t.contains(r)&&a.getClientRects().length?t.scrollTop+=a.getBoundingClientRect()[s]-t.getBoundingClientRect().top-c:t.scrollTop=n}}}return()=>{t.scrollTop=n}}var dt=new Map;function gr(t,e){let n=t.closest("[data-conversation-scroll]"),r=tn(t,n),o=dt.get(n);if(!o){let i=new Map;o={observer:new IntersectionObserver(a=>{for(let c of a)i.get(c.target)?.(c.isIntersecting)},{root:n,rootMargin:"1600px 0px"}),callbacks:i},dt.set(n,o)}return o.callbacks.set(t,e),o.observer.observe(t),()=>{r?.(),o.observer.unobserve(t),o.callbacks.delete(t),o.callbacks.size||(o.observer.disconnect(),dt.delete(n))}}function on({active:t,children:e,anchor:n}){let[r,o]=q.useState(t||!window.IntersectionObserver?null:88);return q.useLayoutEffect(()=>{let i=n.current;if(!i||t||!window.IntersectionObserver){o(null);return}let s=0,a=gr(i,c=>{clearTimeout(s),c?o(null):s=window.setTimeout(()=>{if(i.matches(":focus-within")||i.querySelector(".vcp-full,iframe,.vcp-source,.vcp-run,[data-folio-customized],[aria-busy=true]")||i.querySelector("[data-vcp-card]")?.shadowRoot?.querySelector('input,textarea,select,details[open],details:not([data-folio-readings="chart"])'))return;let l=parseFloat(i.style.getPropertyValue("--fo-row-height"))||i.offsetHeight;l>0&&o(l)},900)});return()=>{clearTimeout(s),a()}},[t]),q.createElement("div",{ref:n,tabIndex:-1,className:"vcp-row",style:r!==null?{height:r}:void 0},r===null?e:null)}function sn(t){let[e,n]=q.useState(!1),[r,o]=q.useState(100),i=q.useRef(0),s=q.useCallback(()=>{i.current++;let c=t.current;Ve(c),c&&document.fullscreenElement===c&&document.exitFullscreen().catch(()=>{}),c?.hasAttribute("popover")&&(c.matches(":popover-open")&&c.hidePopover(),c.removeAttribute("popover")),o(100),n(!1)},[t]);async function a(){let c=t.current;if(!c)return;if(e)return s();let d=++i.current;try{await c.requestFullscreen()}catch{if(!c.isConnected||d!==i.current)return;if(c.showPopover){c.setAttribute("popover","manual");try{c.showPopover()}catch{c.removeAttribute("popover")}}}c.isConnected&&d===i.current&&n(!0)}return q.useEffect(()=>{if(!e)return;let c=l=>{l.key==="Escape"&&s()},d=()=>{document.fullscreenElement||s()};return document.addEventListener("keydown",c),document.addEventListener("fullscreenchange",d),()=>{document.removeEventListener("keydown",c),document.removeEventListener("fullscreenchange",d)}},[e,s]),{full:e,zoom:r,toggle:a,resize:c=>o(d=>c?Math.min(240,Math.max(50,d+c)):100)}}var we=$(require("react"),1);function ue(t,e){let n=we.useRef(null),r=we.useRef(e);return r.current=e,we.useLayoutEffect(()=>{let o=t.current,i=n.current;if(!o||!i)return;let s=()=>{let l=o.getBoundingClientRect(),u=8,p=l.top>innerHeight-l.bottom,f=(p?l.top:innerHeight-l.bottom)-u*2;i.style.maxHeight=Math.min(460,Math.max(100,f))+"px";let m=Math.max(u,Math.min(innerWidth-i.offsetWidth-u,l.left));i.style.left=m+"px",i.style.top=Math.max(u,p?l.top-i.offsetHeight-u:l.bottom+u)+"px"};i.showPopover&&(i.setAttribute("popover","manual"),i.showPopover()),s();let a=l=>{let u=l.composedPath();!u.includes(i)&&!u.includes(o)&&r.current()},c=l=>{l.key==="Escape"&&(l.stopPropagation(),r.current(),o.focus())},d=new ResizeObserver(s);return d.observe(i),document.addEventListener("pointerdown",a,!0),document.addEventListener("keydown",c,!0),window.addEventListener("resize",s),window.addEventListener("scroll",s,!0),()=>{d.disconnect(),document.removeEventListener("pointerdown",a,!0),document.removeEventListener("keydown",c,!0),window.removeEventListener("resize",s),window.removeEventListener("scroll",s,!0),i.hasAttribute("popover")&&i.matches(":popover-open")&&i.hidePopover()}},[t]),n}var k=$(require("react"),1);function Q(t){let e=2166136261,n=2654435769;for(let r=0;r<t.length;r++){let o=t.charCodeAt(r);e=Math.imul(e^o,16777619),n=Math.imul(n^o,2246822519)}return(e>>>0).toString(36)+"-"+(n>>>0).toString(36)}var an=new WeakMap;function pt(t){if(!t.node&&!t.time)return{live:t.id};let e=an.get(t);if(e)return e;let n=Q(t.frame.source),r=i=>Q(JSON.stringify([i,t.part,n])),o={live:t.id,node:t.node?r(t.node):void 0,stamp:t.time?r(t.time):void 0};return an.set(t,o),o}function ut(t,e){return!t||!e?!1:t.live&&t.live===e.live?!0:t.node&&e.node?t.node===e.node:!!t.stamp&&t.stamp===e.stamp}function Fe(t){return t.closest("[data-conversation-scroll]")}var Be=class{saved;roots=new WeakMap;conversations=new Map;listeners=new Set;revision=0;next=0;constructor(e){this.saved=e}subscribe=e=>(this.listeners.add(e),()=>{this.listeners.delete(e)});get=()=>this.revision;notify(){this.revision++;for(let e of this.listeners)e()}scope(e,n){if(e)return e;let r=n&&Fe(n)||document.body;return this.roots.has(r)||this.roots.set(r,Symbol()),this.roots.get(r)}toolbarScope(e,n){if(!e&&!(n&&Fe(n))&&this.conversations.size===1){let[r]=this.conversations.keys();if(typeof r=="symbol")return r}return this.scope(e,n)}register(e,n,r){let o=this.scope(n,r),i=this.conversations.get(o)??new Map;return e.scope=o,i.set(e.id,{card:e,anchor:r,serial:++this.next}),this.conversations.set(o,i),this.notify(),()=>(i.delete(e.id),i.size||this.conversations.delete(o),this.notify(),!i.size)}find(e){return e.scope?this.conversations.get(e.scope)?.get(e.id):void 0}unambiguous(e){let n=this.find(e)?.card;if(!n||!e.scope)return!1;if(!n.time)return!!n.node;for(let{card:r}of this.conversations.get(e.scope).values())if(!(r.id===n.id||r.time!==n.time||r.part!==n.part)&&r.frame.source===n.frame.source)return!1;return!0}source(e){if(!e.edition)return this.find(e)?.card;let{origin:n,series:r}=e.edition;if(!n||!e.scope)return;let o=this.conversations.get(e.scope),i=n.live&&o?.get(n.live);if(i)return i.card;let s;for(let c of o?.values()??[]){let d=pt(c.card);if(ut(n,d)){if(n.node&&d.node===n.node)return c.card;s=c.card}}return!s||!this.unambiguous(s)||this.saved?.(e.scope).some(({edition:c})=>c&&c.series!==r&&c.origin?.stamp===n.stamp)?void 0:s}size(e){return this.conversations.get(e)?.size??0}entries(e){return Array.from(this.conversations.get(e)?.values()??[]).sort(({anchor:r},{anchor:o})=>{let i=r.compareDocumentPosition(o);return i&Node.DOCUMENT_POSITION_FOLLOWING?-1:i&Node.DOCUMENT_POSITION_PRECEDING?1:0})}};function vr({anchor:t,close:e,run:n}){let r=ue(t,e);return k.useLayoutEffect(()=>{r.current?.querySelector("button")?.focus({preventScroll:!0})},[r]),k.createElement("div",{ref:r,className:"vcp-popup vcp-picker vcp-reuse-menu",role:"group","aria-label":"复用卡片"},["next","revise","collect","template","quote"].map((o,i)=>k.createElement("button",{type:"button",key:o,"data-reuse":o,onClick:()=>n(o)},["做下一期","局部创作","存入作品库","保存为模板","引用此卡"][i],k.createElement(V,{name:o==="next"?"plus":o==="revise"?"spark":o==="collect"?"folder":o==="quote"?"edit":"stack"}))))}function ln({selection:t,card:e,disabled:n}){return k.useSyncExternalStore(t.registry.subscribe,()=>!!e.scope&&t.isBot(e.scope))?null:k.createElement(br,{selection:t,card:e,disabled:n})}function br({selection:t,card:e,disabled:n}){let[r,o]=k.useState(!1),i=k.useRef(null),s=()=>o(!1);return k.createElement(k.Fragment,null,k.createElement("button",{ref:i,type:"button",className:"vcp-use","data-action":"reuse",disabled:n,title:"复用卡片","aria-label":"复用卡片","aria-expanded":r,onClick:()=>o(!r)},k.createElement(V,{name:"stack",size:15}),k.createElement("span",null,"复用")),r&&!n&&k.createElement(vr,{anchor:i,close:s,run:a=>{s(),i.current?.focus({preventScroll:!0}),e.scope&&t.registry.find(e)&&t.openReuse({card:e,scope:e.scope,mode:a})}}))}function cn({error:t,again:e,close:n}){let r=k.useRef(null);return k.useLayoutEffect(()=>{let o=r.current;return o.showModal(),()=>o.close()},[]),k.createElement("dialog",{className:"vcp-compare-hint vcp-reuse-notice","aria-label":"复用卡片",ref:r,onCancel:o=>{o.preventDefault(),n()},onClick:o=>o.stopPropagation()},k.createElement("span",{role:"status"},t||"正在准备静态副本…"),t&&e&&k.createElement("button",{type:"button",onClick:e},"重试"),k.createElement("button",{type:"button",onClick:n},"关闭"))}function yr({selection:t,session:e,request:n,composer:r}){let[o,i]=k.useState(),[s,a]=k.useState(""),[c,d]=k.useReducer(C=>C+1,0),{desk:l,library:u,navigation:p}=t,{scope:f}=n,m=k.useRef(new AbortController),h=r?.useInput?.(C=>C),x=n.mode==="workspace"||n.mode==="collect"||n.mode==="collection"||n.mode==="revise",b=r?.useSessions?.(C=>x?C.byId:void 0),y=n.mode==="collect"&&typeof f=="string"?b?.[f]?.title:void 0,w=k.useRef(b),S=k.useRef(h);k.useLayoutEffect(()=>{S.current=h,w.current=b},[h,b]),k.useLayoutEffect(()=>{m.current.signal.aborted&&(m.current=new AbortController);let C=m.current;return()=>C.abort()},[]),k.useEffect(()=>{let C=!0;return a(""),Promise.all([x?Xt():Yt(),te(),Y(),u.access(f)]).then(([{Workbench:P},N,L,I])=>{if(!(!C||n!==l.get())){if(I.blocked)return a(x?"此会话不支持作品库。":"此会话不支持复用或引用卡片。");if(x&&(!I.libraryId||I.problem))return a(I.problem||"无法确认当前实例，请检查连接后重新打开作品库。");i({Workbench:P,engine:N,catalog:L,access:I})}},()=>{C&&a(x?"未能加载作品库，请检查连接后重试。":"未能加载编辑器，请检查连接后重试。")}),()=>{C=!1}},[c,f,n,u,l,x]);function R(C){let P=r?.workspace;if(!P?.openSession||!o?.access.libraryId)return;function N(H){if(!H)return;let B=Object.keys(H).filter(Ge=>Q(Ge)===C);if(B.length!==1)return;let F=B[0];if(!(F===f||t.isBot(F)||/^aurabot(?:-|$)/i.test(H[F]?.projectionValues?.agentPreset||"")))return F}let L=N(b);if(!L)return;let I=o.access.libraryId,z=u.version;return async H=>{let B=()=>!H.aborted&&!m.current.signal.aborted&&n===l.get()&&z===u.version&&p.isCurrent(f)&&!t.isBot(f)&&e.snapshot.render&&L===N(w.current);if(!B())return!1;try{let F=await e.call("reuse-access",{sessionId:L},H);return!B()||F.blocked!==!1||F.libraryId!==I?!1:(P.openSession(L),n===l.get()&&l.close(),!0)}catch{return!1}}}function T(C){let P=r?.inputActions;if(!C.trim()||!o?.access.libraryId||!P)return;let N=u.version,L=()=>{let z=S.current;if(!z||z.phase!=="plain"||typeof z.draft!="string"||!Number.isSafeInteger(z.draftRev)||z.occurrences?.length||n!==l.get()||N!==u.version||m.current.signal.aborted||!e.snapshot.render||!p.isCurrent(f)||t.isBot(f))return;let{start:H,end:B,draftRev:F}=P.captureInsertion();if(!(F!==z.draftRev||H!==B||B!==z.draft.length))return{draft:z.draft,span:{start:H,end:B,draftRev:F}}},I=L();if(I)return()=>{let z=L();if(!z||z.draft!==I.draft||z.span.draftRev!==I.span.draftRev||!P.insertText((I.draft?`

`:"")+C,I.span))return!1;try{P.persistDraft?.()}catch{}return!0}}return o?k.createElement(Z,{version:String(c),fallback:()=>k.createElement(cn,{error:"无法解析这张卡片，原消息保持不变。",close:l.close})},k.createElement(o.Workbench,{...o,selection:t,request:n,prepareInsert:T,sessionTitle:y,sourceSession:R,call:e.call,close:l.close,signal:m.current.signal})):k.createElement(cn,{error:s,again:d,close:l.close})}function _e({selection:t,session:e,scope:n,card:r,composer:o}){let{desk:i}=t,[s]=k.useState(()=>Symbol());k.useLayoutEffect(()=>{if(r)return()=>i.detachCard(r.id);if(n)return i.register(n,s)},[r,i,n,s]);let a=k.useSyncExternalStore(i.subscribe,()=>i.forHost(s,n,r?.id));return a?k.createElement(yr,{key:a.mode,selection:t,session:e,request:a,composer:o}):null}async function xr(t){try{await navigator.clipboard.writeText(t);return}catch{}let e=document.activeElement,n=document.createElement("textarea");n.style.cssText="position:fixed;inset:0;opacity:0;pointer-events:none",n.value=t,document.body.append(n);try{if(n.select(),!document.execCommand("copy"))throw Error("请打开源码后手动复制")}finally{n.remove(),e instanceof HTMLElement&&e.focus({preventScroll:!0})}}var ft={theme:"",title:"",warnings:[]},wr=0;function kr({anchor:t,current:e,onClose:n,select:r,call:o}){let[i,s]=g.useState([]),a=ue(t,n),[c,d]=g.useState(),[l,u]=g.useState(!1);return g.useEffect(()=>{let p=!0;return Y().then(f=>{p&&d(f)},()=>{p&&u(!0)}),o("personal-themes").then(({styles:f})=>{p&&Array.isArray(f)&&s(f)},()=>{}),()=>{p=!1}},[o]),g.createElement("div",{ref:a,className:"vcp-popup vcp-picker","aria-label":"临时换肤",role:"group"},g.createElement("strong",null,"只更改这张卡"),c?g.createElement(g.Fragment,null,g.createElement("button",{type:"button","aria-pressed":!e,onClick:()=>r({slug:""},c)},"原始样式",!e&&g.createElement(V,{name:"check"})),i.length>0&&g.createElement(g.Fragment,null,g.createElement("strong",null,"我的风格"),i.map(({slug:p,name:f,visual:m,fontCats:h})=>g.createElement("button",{type:"button",key:p,"data-personal":p,"aria-pressed":e===p,title:f,onClick:()=>r({slug:p,personal:{label:f,css:c.previewCss(p,m,"vcp-root",h)}},c)},g.createElement("i",{style:{background:`linear-gradient(120deg,${m.paper} 45%,${m.accent} 45%)`}}),g.createElement("span",null,f),p===e&&g.createElement(V,{name:"check"}))),g.createElement("strong",null,"内置风格")),Object.entries(c.builtins).map(([p,f])=>g.createElement("button",{type:"button",key:p,"data-theme":p,"aria-pressed":p===e,onClick:()=>r({slug:p},c)},g.createElement("i",{style:{background:`linear-gradient(120deg,${f.paper} 45%,${f.accent} 45%)`}}),f.label,p===e&&g.createElement(V,{name:"check"})))):g.createElement("span",null,l?"风格加载失败，请重新打开":"正在读取风格…"))}function dn({session:t,runtime:e,source:n,page:r,running:o,complete:i,card:s,selection:a}){let c=ee(t),d=g.useSyncExternalStore(a.subscribe,a.get),l=d?.id===s.id,u=d&&d.scope===s.scope&&i,p=g.useRef(null),f=g.useRef(null),m=g.useRef({host:null}),h=sn(p),[x]=g.useState(()=>`vcp-msg-${++wr}`),[b,y]=g.useState(),[w,S]=g.useState(),[R,T]=g.useState({slug:""}),{slug:C,personal:P}=R,[N,L]=g.useState(!1),[I,z]=g.useState(!1),[H,B]=g.useReducer(A=>A+1,0),[F,Ge]=g.useState(),[Je,St]=g.useState(),G=Je!==void 0,[D,Rt]=g.useState(ft),[Xe,ae]=g.useState(""),[W,Ye]=g.useState(!1),[ce,Ct]=g.useState(),Et=Ft(n),Se=Et&&i&&!o&&c.render&&!c.disposed,Pn=ce?.source===n&&ce.revision===c.revision?ce.run:void 0,_=Se&&(Pn??c.trusted),Nn=_||/(?:\s(?:src|poster|background)\s*=|<(?:image|use|feimage)\b[^<>]*\bhref\s*=|\b(?:url|image-set)\s*\()(?!\s*(?:['"]\s*)?(?:#|data:|blob:|about:blank))/i.test(n),zn=/<(?:a|area)\b[^<>]*\bhref\s*=\s*(?:['"]\s*)?https?:\/\//i.test(n),On=/<(?:input|textarea|select)\b/i.test(n),Re=[Nn?"外部图片等资源可能自动联网。":zn&&"点击外部链接将访问其他网站。",_?"下载的 HTML 保留交互脚本，再次打开时会在隔离框中运行。":On&&"下载的 HTML 可能包含当前输入值和勾选状态，分享前请检查。"].filter(Boolean).join(""),ge=!!He(n)||!_&&Ot(n),Ce=g.useRef(),[Vn,Fn]=g.useState(0);g.useLayoutEffect(()=>{(!Se||ce?.source!==n||ce?.revision!==c.revision)&&Ct(void 0)},[n,Se,c.revision,ce]),g.useLayoutEffect(()=>(Ce.current?.abort(),Ye(!1),ae(""),()=>Ce.current?.abort()),[n,H,_,R,F,c.instance]),g.useEffect(()=>{let A=!0;z(!1);let j=_?pe().then(U=>({sandbox:U,themed:ge})):te().then(U=>({paper:U})),ne=ge?Y().catch(()=>{}):void 0;return Promise.all([j,ne]).then(([U,ve])=>{A&&(ge&&S(ve),y(U))},()=>{A&&z(!0)}),()=>{A=!1}},[_,ge,Vn]),g.useEffect(()=>{if(!Xe||W)return;let A=setTimeout(()=>ae(""),3200);return()=>clearTimeout(A)},[Xe,W]);let Qe=i&&!o&&!r&&!Et&&!C?F===n?"original":"auto":void 0,et=g.useMemo(()=>({source:n,page:r,streaming:o,override:C,personal:P,catalog:w,desktop:Qe}),[n,r,o,C,P,w,Qe]),Mt={frame:et,view:m,id:x,runtime:e,report:Rt,canReply:()=>i&&!o&&!!s.scope&&!!a.registry.find(s)?.anchor.isConnected&&a.navigation.isCurrent(s.scope)&&!a.isBot(s.scope)&&t.snapshot.instance===c.instance},Tt=c.instance+":"+H;g.useLayoutEffect(()=>{s.frame=et,s.title=D.title.slice(0,100)},[s,et,D.title]);let le=!!b&&(_?"sandbox"in b&&b.themed===ge:"paper"in b),It=()=>{Rt(ft),St(void 0),(I||D.theme==="未匹配风格")&&(y(void 0),Fn(A=>A+1)),B()};async function tt(A){if(W)return;Ce.current?.abort();let j=Ce.current=new AbortController,ne=m.current;Ye(!0),ae(A==="copy"?"正在复制…":"正在导出…");try{if(A==="copy")await xr(n),j.signal.aborted||ae("源码已复制");else{let[U]=await Promise.all([pe(),ne.surface?.settle()]);if(!ne.host||j.signal.aborted)return;let ve=await U.save(ne.host,A,D.title,j.signal);j.signal.aborted||ae(ve?"已下载，部分外部资源未嵌入":"已下载 "+A.toUpperCase())}}catch(U){j.signal.aborted||ae("操作失败 · "+At(U))}finally{j.signal.aborted||Ye(!1)}}let de=(A,j,ne,U=!1,ve=A)=>g.createElement("button",{type:"button","data-action":A,onClick:ne,title:A==="html"&&Re?j+" · "+Re:j,"aria-label":j,"aria-pressed":A==="source"?G:A==="expand"?h.full:void 0,disabled:U},g.createElement(V,{name:ve}));if(I||D.failure)return g.createElement("div",{className:"vcp-failure"},g.createElement("button",{type:"button",onClick:It},"重新加载卡片"),g.createElement("details",null,g.createElement("summary",null,"查看原始 HTML"),g.createElement("pre",{className:"vcp-source"},n)));let Lt=D.theme||(r?"整页 HTML":_?"交互卡片":"HTML 卡片");return g.createElement("div",{ref:p,"data-folio-customized":C||N||F===n||void 0,className:"vcp-shell"+(h.full?" vcp-full":""),"aria-busy":W||!le||D===ft},g.createElement("div",{className:"vcp-bar"},r||_?g.createElement("span",{className:"vcp-kind"},Lt):g.createElement("button",{type:"button",className:"vcp-kind",ref:f,onClick:()=>L(A=>!A),"aria-expanded":N,title:"仅切换当前卡片的风格"},g.createElement("span",null,Lt),g.createElement(V,{name:"down",size:13})),Qe&&D.compact!==void 0&&g.createElement("button",{type:"button",className:"vcp-layout","data-action":"compact","aria-label":"紧凑排版","aria-pressed":D.compact,disabled:W||G,title:D.compact?"当前为桌面紧凑排版，点击恢复原版":"按桌面宽度紧凑排版",onClick:()=>Ge(D.compact?n:void 0)},D.compact?"恢复原版":"紧凑排版"),N&&!r&&!_&&g.createElement(kr,{call:e.call,anchor:f,current:C,onClose:()=>L(!1),select:(A,j)=>{S(j),T(A),L(!1),f.current?.focus({preventScroll:!0})}}),i&&g.createElement(ln,{card:s,selection:a,disabled:!le||W||h.full||c.disposed||!c.render}),g.createElement("div",{className:"vcp-tools",role:"group","aria-label":"卡片工具"},g.createElement("button",{type:"button","data-action":"compare","aria-pressed":l,"aria-label":l?"取消基准卡":u?"与基准卡对比":"对比","data-pairing":u||void 0,title:i?h.full?"退出全屏后对比":l?"取消基准卡":u?"与基准卡对比":"设为基准卡，选择另一张对比":"完整卡片可参与对比",disabled:!i||!le||W||h.full||c.disposed||!c.render,onMouseDown:A=>{!u&&A.button===0&&A.preventDefault()},onClick:()=>{a.choose(s)}},g.createElement(V,{name:"compare"}),g.createElement("span",null,l?"基准":u?"与基准对比":"对比")),de("source",G?"返回预览":"查看源码",()=>{G&&Ve(p.current),St(G?void 0:nn(p.current))},!1,G?"preview":"source"),de("copy","复制源码",()=>{tt("copy")},W),de("refresh","重新渲染",It,W),de("html","下载 HTML",()=>{tt("html")},!le||W||o||G),de("png","下载 PNG",()=>{tt("png")},!le||W||o||G),de("expand",h.full?"退出全屏":"全屏查看",()=>{h.toggle()},!1,h.full?"collapse":"expand"))),h.full&&g.createElement("div",{className:"vcp-zoom"},g.createElement("button",{type:"button","aria-label":"缩小",onClick:()=>h.resize(-10)},g.createElement(V,{name:"minus"})),g.createElement("button",{type:"button","aria-label":"还原缩放",onClick:()=>h.resize(0)},h.zoom,"%"),g.createElement("button",{type:"button","aria-label":"放大",onClick:()=>h.resize(10)},g.createElement(V,{name:"plus"}))),Re&&g.createElement("div",{className:"vcp-alert","data-folio-risk":"",role:"note",style:{fontSize:12,margin:"4px 0 8px"}},Re),Se&&g.createElement("div",{className:"vcp-run"},g.createElement("span",null,_?"脚本在隔离框中运行":"已暂停脚本，仅预览静态内容"),g.createElement("button",{type:"button",onClick:()=>Ct({source:n,revision:c.revision,run:!_}),title:_?"返回静态预览":"请先检查来源和源码。脚本在隔离框中运行，可能通过外部图片联网。"},g.createElement(V,{name:_?"stop":"play",size:13}),_?"停止运行":"仅运行此卡")),g.createElement("div",{className:"vcp-content"},g.createElement("div",{className:"vcp-rendered",style:{zoom:h.zoom/100},hidden:G},le&&b?"paper"in b?g.createElement(Zt,{key:Tt,...Mt,engine:b.paper}):g.createElement(Gt,{key:Tt,...Mt,engine:b.sandbox}):g.createElement("div",{className:"vcp-wait"},"正在排版…")),G&&g.createElement("pre",{className:"vcp-source",tabIndex:0,style:Je&&!h.full?{minHeight:"min("+Je+"px, 64dvh)"}:void 0},n)),D.warnings.length>0&&g.createElement("div",{className:"vcp-warning"},D.warnings.join("、"),"未加载，可重新渲染"),g.createElement("span",{className:"vcp-status",role:"status"},Xe),i&&g.createElement(_e,{card:s,session:t,selection:a}))}function Sr({sessionId:t,node:e,part:n,time:r,source:o,complete:i,running:s,...a}){let c=M.useRef(null),d=M.useMemo(()=>({id:Symbol(),node:e,part:n,time:r,title:"",frame:{source:o,page:!1,streaming:s,override:""}}),[o,s,e,n,r]);return M.useLayoutEffect(()=>{if(i&&c.current)return a.selection.register(d,t,c.current)},[d,i,a.selection,t]),M.createElement(on,{anchor:c,active:s},M.createElement(dn,{...a,page:!1,card:d,source:o,complete:i,running:s}))}var un=M.memo(function(e){return M.createElement(Z,{version:e.source,fallback:()=>M.createElement("pre",{className:"vcp-source"},e.source)},M.createElement(Sr,{...e}))});function Rr({ports:t,sessionId:e,useChat:n}){let r=M.useRef(null),o=n(a=>a.nodes),[i,s]=M.useState([]);return M.useLayoutEffect(()=>{if(s([]),r.current)return $t(r.current,o,e,s)},[e,o]),M.createElement(M.Fragment,null,M.createElement("template",{ref:r}),i.map(({target:a,id:c,...d})=>(0,pn.createPortal)(M.createElement("div",{className:"vcp-message","data-streaming":d.running||void 0},M.createElement(un,{...t,...d,sessionId:e})),a,c)))}function fn(t){function e({sessionId:r,useChat:o}){return!ee(t.session).render||!r||!o?null:M.createElement(Z,{version:r,fallback:()=>null},M.createElement(Rr,{key:r,ports:t,sessionId:r,useChat:o}))}function n(r){let o=r.sessionId||r.folioScope,i=!!r.streaming,s=r.presentation?.startedAt,a=r.matched??mt(r),c=M.useRef(null),d=r.useChat?.(f=>f.nodes),[l,u]=M.useState();if(M.useLayoutEffect(()=>{let f=c.current?.closest("[data-reader-key]")?.dataset.readerKey??null;l!==f&&u(f)}),!a)return null;let p=d&&l&&r.block?jt(d,l,r.block):void 0;return M.createElement("div",{ref:c,className:"vcp-message","data-streaming":i||void 0},l!==void 0&&M.createElement(M.Fragment,{key:JSON.stringify([o,l,p?.node??s])},a.map((f,m)=>{if(f.type==="md")return null;let h=f.type==="vcp"?f.html:f.text,x=f.type==="vcp"&&!r.presentation?.interrupted&&!i;return M.createElement(un,{key:m,...t,sessionId:o,time:s,source:h,complete:x,running:i,node:p?.node,part:(p?.position??0)+":"+m})})))}return{Chat:e,Reader:n}}function mt(t){let e=t?.block?.text;if(t?.source!=="assistant"||t.liveText||t.presentation?.liveText||t.block?.kind!=="text"||typeof e!="string"||!e.includes("vcp-root"))return null;let n=Ae(e,!!t.streaming);return n.some(r=>r.type==="md"&&r.text.trim())?null:n}var v=$(require("react"),1);var O=$(require("react"),1);var oe="dsh-folio-cards";function ht(t){let e=document.createElement("div");e.className="vcp-compare-hint";let n=document.createElement("span");n.setAttribute("role","status"),n.textContent=t;function r(a,c){let d=document.createElement("button");return d.type="button",d.textContent=a,d.onclick=c,e.append(d),d}e.append(n);let o=document.querySelector("[data-composer-card]"),i=()=>{let a=o?.getBoundingClientRect();a?.width&&(e.style.left=a.left+a.width/2+"px",e.style.maxWidth=Math.min(560,a.width)+"px",e.style.bottom=Math.max(12,Math.min(innerHeight*.66,innerHeight-a.top+10))+"px")},s=new ResizeObserver(i);return o&&s.observe(o),window.addEventListener("resize",i),document.body.append(e),i(),{bar:e,text:n,action:r,remove(){s.disconnect(),window.removeEventListener("resize",i),e.remove()}}}var De=class{constructor(e){this.registry=e}registry;right;fallback;reading;floating=new Set;active;trackFloat(e,n){let r={scope:e,id:n};return this.floating.add(r),()=>{this.floating.delete(r)}}get sheet(){return this.fallback}get sheetVisible(){return!this.reading?.sheet}get current(){return this.active}get paused(){return!!this.reading?.end}isCurrent(e){return typeof e!="string"||!this.right?.mounted||this.right.mounted.getSnapshot()===e}open=e=>{if(!this.isCurrent(e))return;this.paused||this.finish();let n=this.right;if(n&&typeof e=="string")try{let r=n.openTabs?.getSnapshot().find(o=>o.sessionId===e&&o.kind===oe);r&&n.focus?(n.focus(r.tabId),![...this.floating].some(i=>i.scope===e&&i.id===r.tabId)&&n.isExpanded?.()===!1&&n.toggleExpanded?.()):n.openTab(oe);return}catch{}this.fallback=e,this.registry.notify()};hideSheet=()=>{this.fallback!==void 0&&(this.fallback=void 0,this.registry.notify())};finish(e=!0){let n=this.reading;this.reading=void 0,n?.stop(),e&&n?.sheet&&this.hideSheet(),this.active&&(this.active=void 0,this.registry.notify()),e&&n?.end?.()}detach(e){this.active===e.id&&!this.paused&&this.finish()}reset(e){(!e||this.reading?.scope===e)&&this.finish(),(!e||this.fallback===e)&&this.hideSheet()}read(e,n,r){let o=this.registry.find(e),i=e.scope;if(!o||!o.anchor.isConnected||!i||!this.isCurrent(i))return!1;let s=!n&&this.reading?.scope===i?this.reading.resume:void 0,a=s?this.reading?.end:r;this.finish(!s);let{anchor:c}=o,d=c.closest("[data-dsh-better-display] [data-reader-body]"),l=Fe(c)||document.scrollingElement,u=n&&l?rn(l,c):void 0,p=document.activeElement,f=p?.matches(":focus-visible"),m=this.right,h=!s&&this.sheet===i,x=m?.isFullscreen?.()&&m.active?.()?.kind===oe,b=n?.(),y=b?()=>{u?.(),b()}:s;h||this.hideSheet(),x&&m?.toggleExpanded?.(),this.active=e.id;let w=new AbortController,{signal:S}=w,R=0,T=0,C=()=>{this.finish(!1),this.isCurrent(i)&&(x&&this.right===m&&!m?.isExpanded?.()&&m?.active?.()?.kind===oe&&m?.toggleExpanded?.(),y?(document.activeElement===c&&c.blur(),y()):p instanceof HTMLElement&&p.isConnected&&p.focus({preventScroll:!0}))},P=y||x||h?ht(e.title||"查看原文"):void 0;P&&(P.bar.classList.add("vcp-return"),d&&(P.bar.dataset.folioReader=""),P.action(y?"返回对比":"返回目录",C),P.action(y?"结束对比":"关闭",()=>this.finish()).className="vcp-quiet",document.addEventListener("keydown",H=>{H.key!=="Escape"||H.defaultPrevented||(H.preventDefault(),H.stopPropagation(),C())},{capture:!0,signal:S}));let N=()=>{if(!c.isConnected||S.aborted||!l)return;let H=l===document.scrollingElement?0:l.getBoundingClientRect().top,B=Math.max(Math.min(84,l.clientHeight*.15),Oe(c)+8),F=c.getBoundingClientRect().top-H-B;Math.abs(F)>1&&(l.scrollTop+=F)},L=new ResizeObserver(N),I=new AbortController,z=()=>{I.abort(),cancelAnimationFrame(R),L.disconnect(),clearTimeout(T)};this.reading={scope:i,end:a,resume:y,sheet:h,stop:()=>{w.abort(),z(),P?.remove(),delete c.dataset.folioOrigin}},this.registry.notify(),c.dataset.folioOrigin="true",R=requestAnimationFrame(()=>{N(),f&&c.focus({preventScroll:!0}),L.observe(c),d&&L.observe(d),l&&L.observe(l),T=window.setTimeout(()=>{z(),N()},650)});for(let H of["wheel","touchstart","pointerdown","keydown"])document.addEventListener(H,z,{capture:!0,passive:!0,signal:I.signal});return!0}};var je=t=>({folioScope:t});function mn({selection:t,session:e,scope:n,close:r,visible:o=!0}){let[i,s]=O.useState(),[a,c]=O.useState(!1),[d,l]=O.useReducer(f=>f+1,0),u=ee(e);if(O.useEffect(()=>{if(!u.render||!o||i)return;let f=!0;return c(!1),Qt().then(m=>{f&&s(m)},()=>{f&&c(!0)}),()=>{f=!1}},[d,u.render,i,o]),!o&&!i)return null;let p=()=>O.createElement("button",{type:"button",className:"vcp-directory-empty",onClick:l},"目录加载失败，点此重试");return u.render?i?O.createElement(Z,{version:String(d),fallback:p},O.createElement(i.Directory,{selection:t,scope:n,close:r,visible:o,describe:i.describe})):O.createElement("div",{className:"vcp-directory-empty"},a?p():"正在整理卡片…",r&&O.createElement("button",{type:"button",onClick:r},"关闭")):O.createElement("div",{className:"vcp-directory-empty"},"请在画页设置中开启「渲染 HTML」",r&&O.createElement("button",{type:"button",onClick:r},"关闭"))}function hn({selection:t,session:e,scope:n}){let r=O.useRef(null),o=t.navigation.hideSheet,i=O.useSyncExternalStore(t.registry.subscribe,()=>t.navigation.sheetVisible);return O.useLayoutEffect(()=>{let s=r.current;if(i)return s.showModal(),()=>s.close()},[i]),O.createElement("dialog",{ref:r,"aria-label":"会话卡片",className:"vcp-directory-sheet",onCancel:s=>{s.preventDefault(),o()},onClick:s=>{s.target===r.current&&o()}},O.createElement(mn,{selection:t,session:e,scope:n,visible:i,close:o}))}function gn(t,e,n,r){let o=n.navigation,i=s=>{let a=s.get("sidebarRight"),c=s.get("sidebarRightTabs");if(!a?.openTab||!c?.register)return;let d=[],l=()=>{o.right===a&&(o.right=void 0);for(let u of d.splice(0).reverse())u()};try{let u="dsh-folio/cards",p=()=>"会话卡片";return d.push(c.register({id:u,kind:oe,title:p,guide:[{id:oe,order:45,title:p,description:()=>"查找画页卡片，比较数据并返回原文",icon:()=>O.createElement(ye,{size:24})}]})),d.push(e.inject("sidebar.right.pane.tab",()=>e.register({name:"sidebar.right.pane.tab",key:u,inject:je},({folioScope:f,useTabInfo:m})=>{let h=m?.(),x=h?.tab.visible,b=h?.panel.isFloating?h.tab.id:void 0;return O.useLayoutEffect(()=>{if(b)return o.trackFloat(f,b)},[f,b]),O.createElement(mn,{key:f,scope:f,selection:n,session:r,visible:x})}))),o.right=a,a.mounted?.subscribe&&d.push(a.mounted.subscribe(()=>n.switchSession(a.mounted?.getSnapshot()))),l}catch{l(),console.warn("[Folio] 原生侧边栏不可用，已改用独立目录")}};try{if(t.inject){let s=t.inject(["sidebarRightTabs","sidebarRight"],i);return()=>s?.dispose?.()}return i(t)||(()=>{})}catch{return()=>{}}}function Cr({session:t,current:e,anchor:n,close:r,open:o,loading:i,error:s,selection:a,scope:c}){let d=ue(n,r),{registry:l,navigation:u,library:p}=a;v.useSyncExternalStore(l.subscribe,l.get);let f=e.render&&typeof c=="string"&&!a.isBot(c),m=p.status(c);v.useEffect(()=>{f&&p.access(c)},[f,p,c,p.version]);let h=l.size(c),x=f&&!m?"读取中…":m?.problem&&!m.blocked?"原卡 "+h+" 张":h+p.saved(c).length+" 张",[b,y]=v.useState(!1);function w(S,R,T){return v.createElement("button",{type:"button",className:"vcp-setting","data-setting":S,role:"switch","aria-label":R,"aria-checked":e[S],disabled:!e.render&&S!=="render",onClick:()=>t.toggle(S)},v.createElement("span",{className:"vcp-setting-icon"},v.createElement(V,{name:S==="render"?"preview":S==="trusted"?"shield":"spark",size:17})),v.createElement("span",{className:"vcp-setting-copy"},v.createElement("b",null,R),v.createElement("small",null,T)),v.createElement("i",{"aria-hidden":"true"}))}return v.createElement("div",{ref:d,id:"dsh-folio-panel",className:"vcp-popup vcp-settings",role:"group","aria-label":"画页设置",onClick:S=>S.stopPropagation()},v.createElement("div",{className:"vcp-head"},v.createElement(ye,null),v.createElement("strong",null,"Folio · 画页"),v.createElement("span",null,"v","1.0.1"),v.createElement("button",{type:"button","aria-expanded":b,title:"更多操作","aria-label":"更多操作",onClick:()=>y(!b)},v.createElement(V,{name:"more",size:18}))),b&&v.createElement("div",{className:"vcp-more"},v.createElement("button",{type:"button",onClick:()=>{t.restore(),y(!1)}},"重新读取偏好"),v.createElement("button",{type:"button",onClick:()=>window.location.reload()},"重新加载 DSH 页面")),v.createElement("button",{type:"button",className:"vcp-list-cards","data-action":"directory",disabled:!e.render,onClick:()=>{r(),u.open(c)}},v.createElement(V,{name:"stack",size:18}),v.createElement("span",null,"会话卡片"),v.createElement("small",null,x),v.createElement(V,{name:"next",size:14})),f&&!m?.blocked&&v.createElement("button",{type:"button",className:"vcp-list-cards vcp-library","data-action":"collection",onClick:()=>{r(),a.openReuse({scope:c,mode:"collection"})}},v.createElement(V,{name:"folder",size:18}),v.createElement("span",null,"作品库"),v.createElement("small",null,"实例共享"),v.createElement(V,{name:"next",size:14})),f&&!m?.blocked&&v.createElement("button",{type:"button",className:"vcp-list-cards","data-action":"workspace",onClick:()=>{r(),a.openReuse({scope:c,mode:"workspace"})}},v.createElement(V,{name:"edit",size:18}),v.createElement("span",null,"画页工作室"),v.createElement("small",null,"创作与排版"),v.createElement(V,{name:"next",size:14})),w("render","渲染 HTML","预览带 vcp-root 标记的卡片，外部图片等资源可能自动联网"),w("aesthetic","美学注入","让模型主动用画页汇报结果，优先适配桌面和窄屏"),v.createElement("button",{type:"button",className:"vcp-browse",disabled:i,onClick:o},v.createElement("span",{className:"vcp-swatches"},(e.swatches.length?e.swatches:["#596de6","#1dc4b2","#ff8a76","#ffcd5a"]).slice(0,4).map((S,R)=>v.createElement("i",{key:R,style:{backgroundColor:S}}))),v.createElement("span",null,i?"正在加载…":e.styleLabel||"自由设计"),v.createElement("small",null,"风格库"),v.createElement(V,{name:"next",size:14})),w("trusted","可信模式","允许本页所有已完成的卡片在隔离框中运行脚本，包括历史卡片"),e.hostVersion&&e.hostVersion!=="1.0.1"&&v.createElement("p",{className:"vcp-alert vcp-version-notice",role:"status"},"画页服务仍为",e.hostVersion,"。请重启 dsh web 并重新打开页面，以同步全部功能。"),e.trusted&&v.createElement("p",{className:"vcp-alert"},"仅对可信内容开启。刷新页面、连接重置或切换作品库后自动关闭。"),v.createElement("p",{className:"vcp-pref-problem",role:"alert",hidden:!e.problem&&!s},s||e.problem))}function vn({session:t,selection:e,sessionId:n,composer:r,cancelReply:o}){let i=v.useRef(null),s=ee(t),{registry:a,navigation:c}=e,d=v.useSyncExternalStore(a.subscribe,()=>c.sheet),l=v.useSyncExternalStore(a.subscribe,()=>a.toolbarScope(n||c.right?.mounted?.getSnapshot(),i.current)),u=r?.useSessions?.(I=>typeof l=="string"?I.byId[l]?.projectionValues?.agentPreset:void 0),p=typeof u=="string"&&/^aurabot(?:-|$)/i.test(u),f=v.useSyncExternalStore(a.subscribe,()=>e.isBot(l));v.useLayoutEffect(()=>o,[l,o]);let m=v.useRef(l);v.useLayoutEffect(()=>{m.current!==l&&(m.current=l,e.switchSession(l))},[e,l]),v.useLayoutEffect(()=>e.setBot(l,p),[p,e,l]);let[h,x]=v.useState(!1),[b,y]=v.useState(!1),[w,S]=v.useState(),[R,T]=v.useState(""),C=v.useRef(0),P=v.useCallback(()=>{S(void 0),i.current?.focus({preventScroll:!0})},[]),N=()=>{C.current++,x(!1),y(!1)};v.useLayoutEffect(()=>(S(void 0),y(!1),T(""),()=>{C.current++}),[s.instance]);async function L(){T(""),y(!0);let I=++C.current;try{let[{Studio:z},H]=await Promise.all([en(),Y()]);if(C.current!==I)return;S({Studio:z,catalog:H}),N()}catch{if(C.current!==I)return;T("风格库未加载，请再试一次"),y(!1)}}return s.disposed?null:v.createElement(v.Fragment,null,v.createElement("button",{type:"button",className:"vcp-open",ref:i,id:"dsh-folio-toggle",title:s.trusted?"可信模式已开启，刷新页面后关闭":"Folio · 画页设置","aria-label":s.trusted?"画页设置，可信模式已开启":"画页设置","data-trusted":s.trusted,"aria-expanded":h,"data-active":s.render,onClick:I=>{I.stopPropagation(),h?N():x(!0)}},v.createElement(ye,{size:19}),v.createElement("span",null,"画页"),s.trusted&&v.createElement("b",null,"可信")),h&&v.createElement(Cr,{session:t,current:s,anchor:i,loading:b,error:R,selection:e,scope:l,open:()=>{L()},close:N}),s.render&&d===l&&v.createElement(hn,{selection:e,session:t,scope:l}),s.render&&v.createElement(_e,{selection:e,session:t,scope:l,composer:r}),w&&v.createElement(Z,{version:"studio",fallback:()=>v.createElement("button",{type:"button",onClick:P},"风格库加载失败，点此关闭")},v.createElement(w.Studio,{call:t.call,current:s,choose:I=>t.choose(I),sync:()=>t.restore(),close:P,catalog:w.catalog,templates:s.render&&!p&&!f?()=>{P(),e.openReuse({scope:l,mode:"shelf"})}:void 0})))}function bn(){let t=document.querySelectorAll("[data-composer-card]"),e=t.length===1?t[0]:void 0,n=e?.querySelector('[data-composer-input],textarea,[contenteditable="true"]'),r=Array.from(e?.querySelectorAll("button[aria-label]")||[]).find(i=>/^(发送消息|发送|send(?: message)?|submit)$/i.test(i.ariaLabel?.trim()||"")),o=!!e?.querySelector("[data-attachment-id]")||Array.from(e?.querySelectorAll('input[type="file"]')??[]).some(i=>i.files?.length);return{input:n,send:r,attached:o}}function gt(t){return t instanceof HTMLTextAreaElement||t instanceof HTMLInputElement?t.value:t.textContent?t.innerText||t.textContent:""}function Er(t,e){if(t.focus(),t.isContentEditable){let r=window.getSelection();return(!r?.anchorNode||!t.contains(r.anchorNode))&&r?.collapse(t,0),document.execCommand("insertText",!1,e)}let n=t instanceof HTMLTextAreaElement?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;return Object.getOwnPropertyDescriptor(n,"value")?.set?.call(t,e),t.dispatchEvent(new Event("input",{bubbles:!0})),gt(t)===e}function yn(t){let e=0,n=0,r=()=>{n++,clearTimeout(e),e=0};function o(i){let{input:s,send:a,attached:c}=bn();if(!t.snapshot.render||!s||!a||e||!i.trim()||i.length>2e3)return!1;if(gt(s)||!a.disabled||c)return s.focus(),!1;let d=n;if(!Er(s,i)||d!==n)return!1;let l=0;function u(){if(d!==n)return;e=0;let p=bn();!t.snapshot.render||!s?.isConnected||p.input!==s||p.attached||gt(s)!==i||(p.send&&!p.send.disabled?p.send.click():p.send&&++l<10&&(e=window.setTimeout(u,80)))}return e=window.setTimeout(u,80),!0}return{sendText:o,cancel:r}}var qe=class{current;listeners=new Set;hosts=new Map;owner;get=()=>this.current;subscribe=e=>(this.listeners.add(e),()=>{this.listeners.delete(e)});notify(){for(let e of this.listeners)e()}open(e){this.current||(this.owner=this.hosts.get(e.scope)?.values().next().value,!(!this.owner&&(!e.card||e.card.edition))&&(this.current=e,this.notify()))}close=()=>{this.current=void 0,this.owner=void 0,this.notify()};forHost(e,n,r){let o=this.current;if(o)return r?!this.owner&&o.card?.id===r?o:void 0:this.owner===e&&n===o.scope?o:void 0}detachCard(e){!this.owner&&this.current?.card?.id===e&&this.close()}register(e,n){let r=this.hosts.get(e)??new Set;return r.add(n),this.hosts.set(e,r),()=>{r.delete(n)&&(r.size||this.hosts.delete(e),this.current?.scope===e&&this.owner===n&&this.close())}}};var Mr="dsh.dsh-folio.vault",Tr="实例或会话已切换，请重新打开。",ie="服务端资料响应不完整，请刷新后重试。";var fe=class extends Error{revision;constructor(e){super("服务端资料已变化，请刷新后重试。"),this.name="VaultConflict",this.revision=e}};function Ke(t,e){e?.throwIfAborted();let{libraryId:n,scope:r,blocked:o,problem:i}=t;if(o!==!1||i||typeof n!="string"||!n.trim()||typeof r!="string"||!r.trim())throw Error(i||"无法确认实例或会话，不能访问服务端资料。");return{sessionId:r,expectedLibraryId:n}}function $e(t,e,n){let r=Ke(t,n);if(r.expectedLibraryId!==e.expectedLibraryId||r.sessionId!==e.sessionId)throw Error(Tr)}function vt(t){return Number.isSafeInteger(t)&&t>=0}function bt({namespace:t,scope:e,id:n}){return JSON.stringify([t,e,n])}function Ir(t,e){if(!vt(e?.revision)||!Array.isArray(e.entries))throw Error(ie);let n=t.op==="get"&&new Set(t.keys.map(bt)),r=new Set;for(let o of e.entries){if(!o||typeof o.id!="string"||!o.id||o.scope!==void 0&&typeof o.scope!="string")throw Error(ie);let i=bt(o);if(r.has(i)||t.op==="revision"||n&&!n.has(i)||t.op==="list"&&(o.namespace!==t.namespace||t.scope!==void 0&&o.scope!==t.scope)||(t.op==="get"||!!t.values)!=(o.value!==void 0))throw Error(ie);r.add(i)}}async function me(t,e,n,r){let o=Ke(e,r);async function i(d){let l=await t("vault-read",{...o,request:d},r);return $e(e,o,r),Ir(d,l),l}if(n.op!=="get"||n.keys.length<=1024)return i(n);let{keys:s}=n;if(new Set(s.map(bt)).size!==s.length)throw Error("资料请求包含重复记录。");let a=await i({op:"get",keys:s.slice(0,1024)}),c=a.entries.slice();for(let d=1024;d<s.length;d+=1024){$e(e,o,r);let l=await i({op:"get",keys:s.slice(d,d+1024)});if(l.revision!==a.revision)throw new fe(l.revision);c.push(...l.entries)}return{revision:a.revision,entries:c}}function xn(){try{if(typeof window<"u")return new BroadcastChannel(Mr)}catch{}}async function wn(t,e,n,r,o){let i=Ke(e,o);if(!vt(n)||!r.length)throw Error("请先读取最新资料并确认更改。");let s=await t("vault-commit",{...i,request:{revision:n,changes:r}},o);if($e(e,i,o),!vt(s?.revision))throw Error(ie);if(s.conflict===!0)throw new fe(s.revision);if(s.conflict!==!1||s.revision!==n+1)throw Error(ie);let a=xn();try{a?.postMessage(null)}catch{}finally{a?.close()}return s.revision}function kn(t,e,n,r,o,i){if(o?.aborted||typeof window>"u")return()=>{};let s=Ke(e,o),a=new AbortController,c=xn(),d=!1,l=!1,u=!1;async function p(){if(!a.signal.aborted){if(d){l=!0;return}d=!0;try{$e(e,s,a.signal);let x=await me(t,e,{op:"revision"},a.signal);if(a.signal.aborted)return;(u||x.revision!==n)&&(await r(x.revision),n=x.revision),u=!1}catch(x){!a.signal.aborted&&!u&&i?.(x),u=!0}finally{d=!1,l&&(l=!1,p())}}}function f(){document.hidden||p()}function m(){a.signal.aborted||(a.abort(),o?.removeEventListener("abort",m),window.clearInterval(h),window.removeEventListener("focus",f),document.removeEventListener("visibilitychange",f),c?.close())}let h=window.setInterval(f,5e3);return window.addEventListener("focus",f),document.addEventListener("visibilitychange",f),c&&(c.onmessage=p),o?.addEventListener("abort",m,{once:!0}),p(),m}function Sn(t,e,n){if(!e)return t;let r="第 "+e+" 期";return[t.includes(r)?"":r,n?"分支 "+n:"",t].filter(Boolean).join(" · ")}function yt(t,e){return t.id===e.id&&t.created===e.created&&t.name===e.name&&t.category===e.category&&t.source===e.source}var K="资料库或会话已切换，请重新打开。",xt="当前会话不支持卡片复用。",Rn="DSH 存储不可用，请重试或导出 HTML、PNG。",We="暂时无法连接 DSH 资料库，可预览并导出。",Lr=/^[\w-]{1,80}$/,ke=t=>typeof t=="string"&&Lr.test(t),kt=t=>typeof t=="string"&&/^[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(t),Cn=t=>t===void 0||kt(t),se=t=>typeof t=="number"&&Number.isSafeInteger(t)&&t>0;function En(t){return se(t.issue)&&t.issue<=999999999&&ke(t.series)&&typeof t.summary=="string"&&t.summary.length<=320&&typeof t.title=="string"&&t.title.length<=160&&typeof t.override=="string"&&t.override.length<=512&&(t.personal===void 0||typeof t.personal?.label=="string"&&t.personal.label.length<=512&&typeof t.personal.css=="string"&&t.personal.css.length<=1024*1024&&!/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(t.personal.css))&&(t.origin===void 0||t.origin&&typeof t.origin=="object"&&!Array.isArray(t.origin)&&t.origin.live===void 0&&Cn(t.origin.node)&&Cn(t.origin.stamp))&&(t.template===void 0||typeof t.template=="string"&&t.template.length<=48)&&(t.parent===void 0||ke(t.parent)&&t.parent!==t.id)&&(t.branch===void 0||se(t.branch))&&(t.parentIssue===void 0||se(t.parentIssue)&&t.parentIssue+1===t.issue)&&(t.rootIssue===void 0||se(t.rootIssue))}function Mn(t){return typeof t.name=="string"&&!!t.name.trim()&&t.name.length<=48&&typeof t.category=="string"&&t.category.length<=24}function Tn(t,e,n){let r=[];for(let{namespace:o,id:i,value:s}of t){let a=s;a&&ke(i)&&i===a.id&&se(a.created)&&typeof a.source=="string"&&a.source.trim()&&n(a)?r.push(a):e.add(o+"/"+i)}return r.sort((o,i)=>o.created-i.created||o.id.localeCompare(i.id))}function In(t,e){let{source:n,override:r,personal:o,title:i,created:s,...a}=e;return{id:Symbol(),scope:t,edition:a,title:i,time:s,part:a.id,frame:{source:n,override:r,personal:o,page:!1,streaming:!1}}}function wt(t,e){if(t===e)return!0;let n=t.edition,r=e.edition;return!!n&&!!r&&n.id===r.id&&n.series===r.series&&n.issue===r.issue&&n.summary===r.summary&&n.template===r.template&&n.branch===r.branch&&n.parent===r.parent&&n.parentIssue===r.parentIssue&&n.rootIssue===r.rootIssue&&n.origin?.node===r.origin?.node&&n.origin?.stamp===r.origin?.stamp&&t.time===e.time&&t.title===e.title&&t.frame.source===e.frame.source&&t.frame.override===e.frame.override&&t.frame.personal?.label===e.frame.personal?.label&&t.frame.personal?.css===e.frame.personal?.css}function Ln(t,e){if(!e)return;let n,r=!1;for(let{edition:o}of t)if(!(!o||!ut(e,o.origin))){if(e.live&&e.live===o.origin?.live||e.node&&e.node===o.origin?.node)return o;n&&n.series!==o.series&&(r=!0),n=o}return r?void 0:n}var Ue=class{constructor(e,n,r,o){this.call=e;this.notify=n;this.closeViews=r;this.stable=o}call;notify;closeViews;stable;books=new Map;latest=new Map;bots=new Map;denied=new Set;requests=0;resolved=0;libraryId;version=0;reset(){this.version++,this.libraryId=void 0;for(let{life:e,watch:n}of this.latest.values())e.abort(),n?.abort();this.latest.clear(),this.books.clear(),this.notify()}revoke(){this.reset(),this.closeViews?.()}saved(e){return this.books.get(e)?.cards??[]}status(e){return this.isBot(e)?{scope:e,blocked:!0}:typeof e!="string"?{scope:e,blocked:!1}:this.latest.get(e)?.access}isBot(e){return this.bots.has(e)}origin(e){let n=pt(e);return n.stamp&&this.stable&&!this.stable(e)?{live:n.live,node:n.node}:n}markBot(e){let n=this.bots.get(e)??0;if(this.bots.set(e,n+1),!n){let o=this.latest.get(e);o?.life.abort(),o?.watch?.abort(),this.latest.delete(e),this.books.delete(e),this.notify()}let r=!1;return()=>{if(r)return;r=!0;let o=this.bots.get(e)-1;o?this.bots.set(e,o):(this.bots.delete(e),this.notify())}}rootIssue(e){if(e.edition)return e.edition.issue;let n=e.scope&&this.saved(e.scope);if(n&&n.length)return Ln(n,this.origin(e))?.rootIssue}forget(e,n=!1){let r=this.latest.get(e);r&&(r.life.abort(),r.life=new AbortController,n||(r.watch?.abort(),r.watch=void 0)),this.books.delete(e)&&this.notify()}publish(e,n){let r=this.books.get(e);if(!(r&&r.revision>n.revision)){this.books.set(e,n);for(let o of this.books.values())o!==n&&o.revision<=n.revision&&(o.templates=n.templates);(!r||r.cards.length!==n.cards.length||n.cards.some((o,i)=>o!==r.cards[i])||r.templates.length!==n.templates.length||n.templates.some((o,i)=>!yt(o,r.templates[i]))||r.stars.size!==n.stars.size||[...n.stars].some(o=>!r.stars.has(o)))&&this.notify()}}async load(e,n){let{scope:r,libraryId:o}=e,i=this.books.get(r);if(i&&i.libraryId===o){let a=await me(this.call,e,{op:"revision"},n);if(i.revision===a.revision)return}let s=Q(String(r));for(let a=0;a<6;a++){let[c,d,l]=await Promise.all([me(this.call,e,{op:"list",namespace:"editions",scope:s,values:!0},n),me(this.call,e,{op:"list",namespace:"templates",values:!0},n),me(this.call,e,{op:"list",namespace:"stars",scope:s,values:!0},n)]);if(n.throwIfAborted(),c.revision!==d.revision||c.revision!==l.revision||[...this.books.values()].some(b=>b.revision>c.revision))continue;let u=this.books.get(r),p=new Map(u?.cards.map(b=>[b.edition.id,b])),f=new Set,m=Tn(c.entries,f,En).map(b=>{let y=p.get(b.id),w=In(r,b);return y&&wt(y,w)?y:w}),h=Tn(d.entries,f,Mn).reverse(),x=new Set;for(let{id:b,value:y}of l.entries)kt(b)&&y===!0?x.add(b):f.add("stars/"+b);this.publish(r,{libraryId:o,revision:c.revision,cards:m,templates:h,stars:x,damaged:f});return}throw Error(Rn)}watch(e,n){let{scope:r}=e,o=this.books.get(r);if(!o||n.watch)return;n.watch=new AbortController;let{signal:i}=n.watch;kn(this.call,e,o.revision,async s=>{i.aborted||this.books.get(r)?.revision===s||await this.access(r)},i,()=>{i.aborted||(n.access={scope:r,blocked:!1,problem:We},this.forget(r,!0),this.access(r))})}async access(e){let n={scope:e,blocked:!0,problem:xt};if(this.isBot(e))return n;let r=this.version,o=++this.requests;if(typeof e!="string")return{scope:e,blocked:!1,problem:"会话标识不可用，可预览并导出。"};let i=this.latest.get(e)??{ticket:0,life:new AbortController};this.latest.set(e,i);let s,a=i.life.signal;try{s=await this.call("reuse-access",{sessionId:e},a)}catch{}if(this.isBot(e))return n;if(a.aborted||r!==this.version||i!==this.latest.get(e)||o<this.resolved&&s?.libraryId&&this.libraryId!==s.libraryId||o<i.ticket&&(!s?.libraryId||s.blocked!==!1))return{scope:e,blocked:!0,problem:K};i.ticket=Math.max(o,i.ticket);let c=u=>{let p=i.access;return(p?.blocked!==u.blocked||p.libraryId!==u.libraryId||p.problem!==u.problem)&&(i.access=u,this.notify()),u};if(s?.blocked===!0&&this.denied.add(e),s?.blocked===!1&&this.denied.delete(e),s?.blocked!==!1||typeof s.libraryId!="string"||!s.libraryId){let u=this.denied.has(e),p=u&&i.watch;return this.forget(e,!u),p&&this.closeViews?.(),c(u?n:{scope:e,blocked:!1,problem:We})}this.libraryId&&this.libraryId!==s.libraryId&&(this.revoke(),i.life=new AbortController,i.watch=void 0,i.access=void 0),this.latest.set(e,i),this.resolved=Math.max(o,this.resolved),this.libraryId=s.libraryId;let d={scope:e,libraryId:s.libraryId,blocked:!1},{signal:l}=i.life;try{return await this.load(d,l),l.aborted?{scope:e,blocked:!0,problem:K}:(this.watch(d,i),c(d))}catch{return l.aborted||o<i.ticket?{scope:e,blocked:!0,problem:K}:(this.forget(e),c({...d,problem:Rn}))}}async verify(e,n){if(this.isBot(e.scope))throw Error(xt);if(!e.libraryId||e.blocked)throw Error(e.problem||We);if(n?.aborted||this.libraryId!==e.libraryId)throw Error(K);let r=this.version,o=await this.access(e.scope);if(n?.aborted||r!==this.version||o.problem===K)throw Error(K);if(o.blocked||o.libraryId&&o.libraryId!==e.libraryId)throw Error(o.problem||K);if(o.problem)throw Error(o.problem);let i=this.books.get(e.scope);if(!i||i.libraryId!==e.libraryId)throw Error(K);return i}async edit(e,n,r){let{scope:o}=e;if(this.isBot(o))throw Error(xt);if(!e.libraryId||e.blocked)throw Error(e.problem||We);let i=this.latest.get(o);if(!i)throw Error(K);let s=i.life.signal,a=n?AbortSignal.any([s,n]):s;for(let c=0;;c++){let d=await this.verify(e,n),l=this.status(o);if(a.aborted||!l||l.libraryId!==d.libraryId)throw Error(K);let u={...d,cards:[...d.cards],templates:[...d.templates],stars:new Set(d.stars)},p=[],f=r(u,p);if(!p.length)return f;if(p.some(m=>d.damaged.has(m.namespace+"/"+m.id)))throw Error("已有同一标识的记录，请重新打开。");try{u.revision=await wn(this.call,l,d.revision,p,a)}catch(m){if(a.aborted)throw Error(K);if(m instanceof fe&&c<5)continue;throw m}if(a.aborted)throw Error(K);return this.publish(o,u),f}}prepareIssue(e,n,r,o){let{id:i,base:s,source:a,title:c,issue:d,summary:l}=n;if(!ke(i)||!se(d)||!a)throw Error("请核对期号和卡片内容。");if(s&&s.scope!==e.scope)throw Error(K);let u=r.find(T=>T.edition?.id===i);if(u){if(u.frame.source===a&&u.edition?.issue===d&&u.edition.summary===l.slice(0,320)&&u.title===c.slice(0,160))return u;throw Error("此草稿已经保存，请从已存卡片继续。")}let p=s?.edition;if(p&&!r.some(T=>wt(T,s)))throw Error("上期记录已删除或更改，可先导出此草稿。");let f=p?.origin??(s&&!p?this.origin(s):void 0),m=p??Ln(r,f),h=p?.issue??m?.rootIssue;if(s&&(d<2||h&&d!==h+1))throw Error("上期期号与已存系列不一致，请核对期号。");let x=m?.series??i,b=r.map(T=>T.edition).filter(T=>T.series===x),y=p?.branch;if(b.some(T=>!p||T.parent===p.id||T.branch===p.branch&&T.issue>p.issue)){y=1;for(let T of b)y=Math.max(y,(T.branch??0)+1)}let w=n.layout||s?.frame,S={id:i,source:a,series:x,issue:d,origin:f,branch:y,created:Date.now(),template:p?.template??n.template,parent:p?.id,parentIssue:p?.issue??(s&&d>1?d-1:void 0),rootIssue:p?p.rootIssue:s&&d>1?d-1:void 0,title:c.slice(0,160),summary:l.slice(0,320),override:w?.override||"",personal:w?.personal&&{label:w.personal.label,css:w.personal.css}};o.push(S);let R=In(e.scope,S);return r.push(R),R}async save(e,n,r){return(await this.saveBatch(e,[n],r))[0]}async saveBatch(e,n,r){if(!n.length||n.length>24||new Set(n.map(o=>o.id)).size!==n.length)throw Error("每批可连续保存 1 至 24 期，各期标识不能重复。");return this.edit(e,r,({cards:o},i)=>{let s=[],a=[];for(let c of n){let d=a.at(-1);if(d&&(c.base||c.issue!==d.edition.issue+1))throw Error("批量导入的期号需连续。");let l=this.prepareIssue(e,d?{...c,base:d}:c,o,s);if(d&&l.edition.parent!==d.edition.id)throw Error("已存期次与此批次不一致。");a.push(l)}for(let c of s){let{origin:d}=c,l={...c,origin:d&&{node:d.node,stamp:d.stamp}};if(!En(l))throw Error("请核对期号和卡片内容。");i.push({op:"put",namespace:"editions",scope:Q(String(e.scope)),id:c.id,value:l})}return o.sort((c,d)=>c.time-d.time||c.edition.id.localeCompare(d.edition.id)),a})}async remove(e,n,r){return this.edit(e,r,({cards:o},i)=>{let s=o.findIndex(a=>a.id===n.id);if(!n.edition||s<0||!wt(o[s],n))throw Error("期次已删除或更新，请重新核对。");i.push({op:"delete",namespace:"editions",scope:Q(String(e.scope)),id:n.edition.id}),o.splice(s,1)})}templates(e){let n=this.books.get(e.scope);return e.blocked||!e.libraryId||n?.libraryId!==e.libraryId?[]:n.templates}async saveTemplate(e,n,r){if(!ke(n.id)||!Mn(n)||!n.source?.trim()||!se(n.created))throw Error("请核对模板名称和内容。");let{id:o,name:i,category:s,source:a,created:c}=n,d={id:o,name:i,category:s,source:a,created:c};return this.edit(e,r,({templates:l},u)=>{let p=l.find(f=>f.id===o);if(p){if(p.source===a&&p.name===i&&p.category===s)return;throw Error("此模板已保存，请重新打开。")}u.push({op:"put",namespace:"templates",id:o,value:d}),l.push(d),l.sort((f,m)=>m.created-f.created||m.id.localeCompare(f.id))})}async removeTemplate(e,n,r){let o=typeof n=="string"?this.templates(e).find(i=>i.id===n):{...n};return this.edit(e,r,({templates:i},s)=>{let a=o?i.findIndex(c=>yt(c,o)):-1;if(a<0)throw Error("模板已删除或更改，请重新选择。");s.push({op:"delete",namespace:"templates",id:i[a].id}),i.splice(a,1)})}stars(e){return this.books.get(e)?.stars??new Set}async setStar(e,n,r,o){if(!kt(n))throw Error("无法确认卡片标识。");return this.edit(e,o,({stars:i},s)=>{if(i.has(n)===r)return;let a={namespace:"stars",scope:Q(String(e.scope)),id:n};r?(i.add(n),s.push({...a,op:"put",value:!0})):(i.delete(n),s.push({...a,op:"delete"}))})}};function Hr(t,e){let n=ht(""),r=n.action("取消对比",t);r.className="vcp-quiet";let o=n.action("找可比卡",e);o.className="vcp-find";let i=s=>{s.key==="Escape"&&!s.defaultPrevented&&!document.querySelector("dialog.vcp-directory-sheet[open]")&&t()};return document.addEventListener("keydown",i),{label:n.text,find:o,remove(){document.removeEventListener("keydown",i),n.remove()}}}var Ze=class{constructor(e,n){this.call=e;this.library=new Ue(e,()=>this.registry.notify(),()=>{this.closeViews(),n?.()},r=>this.registry.unambiguous(r))}call;registry=new Be(e=>this.library.saved(e));navigation=new De(this.registry);listeners=new Set;pending;life;prompt;opening=!1;active;library;desk=new qe;available(e){return e.edition?!!e.scope&&this.library.saved(e.scope).some(n=>n.id===e.id):!!this.registry.find(e)}isBot(e){return this.library.isBot(e)}setBot(e,n){if(!n)return;let r=this.library.markBot(e);return this.desk.get()?.scope===e&&this.desk.close(),this.pending?.scope===e&&this.clear(),this.navigation.reset(e),r}openReuse(e){let{scope:n,card:r}=e;this.isBot(n)||!this.navigation.isCurrent(n)||r&&(r.scope!==n||!this.available(r))||(this.pending&&this.clear(),this.navigation.finish(),this.desk.open(r?{...e,card:{...r,frame:{...r.frame}}}:e))}closeViews(){this.desk.close(),this.clear(),this.navigation.reset()}resetAccess(){this.closeViews(),this.library.reset()}rootIssue(e){return this.library.rootIssue(e)}title(e,n=e.title){return Sn(n,this.rootIssue(e),e.edition?.branch)}previous(e){if(!e.scope||!e.edition||!this.available(e))return;let{parent:n}=e.edition;return n?this.library.saved(e.scope).find(r=>r.edition?.id===n):this.registry.source(e)}trace(e,n){if(!this.available(e))return!1;let r=e.edition?this.registry.source(e):e;return!!r&&this.navigation.read(r,n,n?this.clear:void 0)}pair(e,n){e.id===n.id||e.scope!==n.scope||!this.available(e)||!this.available(n)||(this.clear(),this.choose(e),this.choose(n))}register(e,n,r){let o=this.registry.register(e,n,r);return()=>{if(this.navigation.detach(e),!o())return;let i=e.scope;this.library.saved(i).length||(this.navigation.reset(i),this.pending?.scope===i&&this.clear())}}switchSession(e){e&&e===this.active||(this.active=e,this.desk.get()?.scope!==e&&this.desk.close(),this.library.reset(),this.pending&&this.pending.scope!==e&&this.clear(),this.navigation.reset())}subscribe=e=>(this.listeners.add(e),()=>this.listeners.delete(e));get=()=>this.pending;clear=()=>{this.opening&&this.navigation.finish(!1),this.life?.abort(),this.prompt?.remove(),this.prompt=this.life=this.pending=void 0,this.opening=!1;for(let e of this.listeners)e()};hint(e){this.prompt??=Hr(this.clear,()=>{this.pending?.scope&&this.navigation.open(this.pending.scope)}),this.prompt.find.hidden=this.opening,this.prompt.label.textContent=e}async save(e,n,r,o){let[i,s,a]=await Promise.all([pe(),te(),Y().catch(()=>{})]);if(o.aborted||!this.available(e))return;let c=document.createElement("div");c.style.cssText="position:fixed;left:-16000px;top:0;width:760px;pointer-events:none;contain:layout paint",c.inert=!0;let d=s.mount(c,{call:this.call,reply:()=>!1},()=>{},{readOnly:!0,collect:()=>{}}),l=()=>{d.destroy(),c.remove()};document.body.append(c),o.addEventListener("abort",l,{once:!0});try{return d.update({...e.frame,streaming:!1,catalog:e.frame.catalog||a}),await d.settle(),o.aborted||!this.available(e)?void 0:await i.save(c,n,this.title(e,r),o)}finally{o.removeEventListener("abort",l),o.aborted||l()}}async choose(e,n=e.title){let r=e.scope;if(!r||!this.available(e)||this.opening&&!this.navigation.paused||!this.navigation.isCurrent(r))return;if(this.navigation.finish(),n=this.title(e,n),this.pending?.id===e.id)return this.clear();if(this.pending&&this.pending.scope!==e.scope&&this.clear(),!this.pending){this.life=new AbortController,this.pending={...e,title:n};let a=n.length>24?n.slice(0,24)+"…":n;this.hint("基准 · "+(a||"已选卡片"));for(let c of this.listeners)c();return}let{signal:o}=this.life;this.navigation.hideSheet();let i=this.pending,s={...e,title:n};this.opening=!0,this.hint("正在准备卡片对比…");try{let[a,c,d]=await Promise.all([Jt(),te(),Y().catch(()=>{})]);if(o.aborted)return;let l=[...this.registry.entries(r).map(({card:u})=>({...u,title:this.title(u)})),...this.library.saved(r).map(u=>({...u,title:this.title(u)}))];this.prompt?.remove(),this.prompt=void 0,a.open({first:i,second:s,choices:l,engine:c,catalog:d,exporting:pe,signal:o,close:this.clear,trace:(u,p)=>this.trace(u,p),runtime:{call:this.call,reply:()=>!1}})}catch{if(o.aborted)return;this.opening=!1,this.hint("对比加载失败，再点一次「对比」重试")}}};var Hn=`/* Keep the palette local to Folio controls. A host theme overrides the OS,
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
`;function An(t){let e=t.get?.("slots")||t.slots;if(!e?.inject)return()=>{};let n;try{n=t.get?.("connection")||t.connection}catch{}let r=new Te(n),{sendText:o,cancel:i}=yn(r),s=()=>{i(),r.reset()},a=new Ze(r.call,s),c=t.on?.("connection/reset",()=>{a.resetAccess(),s()}),{Chat:d,Reader:l}=fn({session:r,selection:a,runtime:{call:r.call,reply:o}}),u=document.createElement("style");u.dataset.pluginCss="dsh-folio-toggle",u.textContent=Hn,document.head.append(u);function p(y,w){try{return e.inject(y.name,()=>e.register(y,w))||(()=>{})}catch{return console.warn("[Folio] 未能挂载 "+y.name),()=>{}}}let f=gn(t,e,a,r);function m(){try{return t.get?.("uiWorkspace")}catch{}}let h=p({name:"conversation.input.left",id:"dsh-folio",inject:je},({folioScope:y,sessionId:w,useChat:S,...R})=>he.createElement(he.Fragment,null,he.createElement(d,{sessionId:y||w,useChat:S}),he.createElement(vn,{session:r,selection:a,cancelReply:i,sessionId:y||w,composer:{...R,workspace:m()}}))),x;function b(){r.snapshot.render?x||(x=p({name:"dsh-better-display.block",id:"dsh-folio",select:mt,inject:je},l)):(i(),a.resetAccess(),x?.(),x=void 0)}return r.subscribe(b),b(),r.restore(),()=>{c?.(),r.dispose(),f(),h(),u.remove()}}function Pr(t){if(t.effect)t.effect(()=>An(t),"Folio");else return An(t)}

return module.exports;
}});
