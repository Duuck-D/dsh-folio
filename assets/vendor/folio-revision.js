// Folio 1.1.0 | generated from src/revision/index.tsx | npm run build
export default function loadView(require) {
"use strict"; const module={exports:{}};
"use strict";var gn=Object.create;var Ne=Object.defineProperty;var hn=Object.getOwnPropertyDescriptor;var bn=Object.getOwnPropertyNames;var vn=Object.getPrototypeOf,yn=Object.prototype.hasOwnProperty;var xn=(e,t)=>{for(var n in t)Ne(e,n,{get:t[n],enumerable:!0})},dt=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of bn(t))!yn.call(e,i)&&i!==n&&Ne(e,i,{get:()=>t[i],enumerable:!(r=hn(t,i))||r.enumerable});return e};var de=(e,t,n)=>(n=e!=null?gn(vn(e)):{},dt(t||!e||!e.__esModule?Ne(n,"default",{value:e,enumerable:!0}):n,e)),wn=e=>dt(Ne({},"__esModule",{value:!0}),e);var Vn={};xn(Vn,{Editor:()=>jn});module.exports=wn(Vn);var s=de(require("react"),1);var N=de(require("react"),1),ut=require("folio:registry"),kn=1024*1024;function Sn(e){if(!e)return"";try{return sessionStorage.getItem(e)||""}catch{return""}}function ft(e,t,n,r,i,o,a){let l=e.blocked===!1&&e.libraryId&&typeof e.scope=="string"&&n?"dsh.dsh-folio.draft.v1."+(0,ut.fingerprint)(JSON.stringify([e.libraryId,e.scope,t,n])):"",u=N.useRef(l),d=l===u.current?l:"",[f,y]=N.useState(()=>Sn(d)),[p,S]=N.useState(""),g=N.useRef(""),h=N.useRef(!1),C=N.useRef(),P=N.useRef(0),O=N.useCallback(()=>{clearTimeout(P.current),C.current=void 0},[]),E=N.useCallback((R=!0)=>{let k=C.current;if(O(),!(!k||h.current))try{let x=JSON.stringify(k.value);if(x.length>kn)throw Error();x!==g.current&&(sessionStorage.setItem(k.key,x),g.current=x),R&&S("草稿暂存在本标签页")}catch{R&&S("最新修改未能暂存，请及时保存。")}},[O]),T=N.useCallback(()=>{if(O(),!!d)try{sessionStorage.removeItem(d),g.current="",y(""),S("")}catch{S("浏览器未能清除临时草稿。")}},[d,O]);function A(){O(),h.current=!0,f||T()}N.useLayoutEffect(()=>{if(!d||o.aborted)return;let R=()=>E(),k=()=>{document.hidden&&R()},x=()=>E(!1);return window.addEventListener("pagehide",R),document.addEventListener("visibilitychange",k),o.addEventListener("abort",x,{once:!0}),()=>{window.removeEventListener("pagehide",R),document.removeEventListener("visibilitychange",k),o.removeEventListener("abort",x),x()}},[d,o,E]),N.useLayoutEffect(()=>{if(O(),!(!d||f||o.aborted||h.current)){if(!i){g.current?T():S("");return}C.current={key:d,value:r},S("修改待暂存"),P.current=window.setTimeout(E,300)}},[d,f,r,i,o,T,O,E]);function b(){if(!(!d||o.aborted)){try{if(a(JSON.parse(f))){g.current=f,y(""),S("");return}}catch{}S("草稿与当前卡片不匹配，请忽略。")}}return{banner:d&&(f||p)?N.createElement("div",{className:"fo-autosave",role:"status",style:{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap",fontSize:12,lineHeight:1.6}},f?N.createElement(N.Fragment,null,N.createElement("span",null,p||(i?"请先恢复或忽略旧稿，当前修改尚未暂存。":"本页有未保存的草稿")),N.createElement("button",{type:"button","data-draft":"resume",onClick:b},"恢复草稿"),N.createElement("button",{type:"button","data-draft":"discard",onClick:T},"忽略")):p):null,clear:A}}var tn=require("folio:registry");function re(e){if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(e))return NaN;let t=Number(e);return t===0&&/^[^eE]*[1-9]/.test(e)?NaN:t}function Te(e){let t=e.map((i,o)=>i.time??o),n=e.some(i=>i.time!==void 0),r=n&&e.some((i,o)=>!Number.isFinite(i.time)||o>0&&t[o]<=t[o-1]);return{times:t,custom:n,invalid:r}}function ue(e){if(Number.isSafeInteger(e))return String(e);let t=Math.abs(e);return t>=1e12||t>0&&t<1e-5?e.toExponential(5).replace(/\.?0+e/,"e"):String(Number(e.toPrecision(10)))}function mt(e){return(e>0?"+":"")+ue(e)}function ve(e,t){return e+(t&&t!=="%"?" ":"")+t}var je=/°[CF]|℃|℉|摄氏|华氏/i,pt=/[%％‰]|均值|平均|人均|比例|占比|中位|比率|百分|完成率|增速|温度|速度|指数|单价|率$|average|mean|ratio|percent/i;function gt(e){let{metric:t,unit:n,sum:r,target:i}=e;return r&&i===void 0&&!je.test(n+t)&&!pt.test(n)&&!pt.test(t)}function Ae(e){let t=0,n=0n,r=0n;function i(a){let[l="",u]=a.toString().split("e"),d=(l.split(".")[1]?.length||0)-Number(u||0);if(d>t){let f=10n**BigInt(d-t);n*=f,r*=f,t=d}return BigInt(l.replace(".",""))*10n**BigInt(t-d)}for(let[a,l]of e){let u=i(a);n+=u;let d=i(l);r+=d}let o=a=>+(a+"e-"+t);return[o(n),o(r),o(r-n)]}function ht(e,t){return Number.isSafeInteger(e)&&Number.isSafeInteger(t)?t-e:Ae([[e,t]])[2]}function Ve(e){if(!(e.previous==null||e.value===null))return ht(e.previous,e.value)}function $e(e,t){return e===void 0?"暂无可比读数":Number.isFinite(e)?e?(e>0?"比上期多 ":"比上期少 ")+ve(ue(Math.abs(e)),t==="%"?"个百分点":t):"与上期持平":"变化超出计算范围"}function bt(e){let t={},n=e.unit.replaceAll("％","%");t.unit=e.unit;let r=e.rows.filter(h=>h.value!==null),i=[],o=!1,a=-1/0,l=-1/0,u=[],d=[];for(let h of r){h.value>a&&(a=h.value,u.length=0),h.value===a&&u.push(h);let C=Ve(h);if(C===void 0)continue;if(i.push([h.previous,h.value]),!Number.isFinite(C)){o=!0;continue}let P=Math.abs(C);P>l&&(l=P,d.length=0),l===P&&d.push(h)}let f=i.length<e.rows.length?"可比项":"";if(gt(e)){let h=Ae(r.map(P=>[0,P.value]))[1],C=Ae(i)[2];t.sum=r.length?Number.isFinite(h)?ue(h):"超出范围":"—",t.delta=i.length?Number.isFinite(C)?mt(C):"超出范围":"—",t.change=i.length?Number.isFinite(C)?f+$e(C,n):"超出计算范围":"暂无可比读数"}let y=h=>h.map(C=>C.label).join("、");t.max=u.length?ue(a):"—",t["max-label"]=y(u)||"—";let p=je.test(n+e.metric)||/[%‰]|温度|气温|指数|速度|单价|率$/.test(n+e.metric)||a<0,S=u.length?y(u)+(u.length>1?"并列最高":p?"最高":"最多")+"，"+ve(ue(a),n):"暂无读数";if(t["max-note"]=S+(u.length===1&&u[0]?.previous!=null?"，"+$e(Ve(u[0]),n):""),o)return t["largest-change-label"]="—",t["largest-change"]="单项变化超出计算范围",t.highlights=S+"。"+t["largest-change"],t;t["largest-change-label"]=l>0?y(d):"—",t["largest-change"]=i.length?l?(f?"可比项中，":"")+y(d)+(d.length>1?"变化幅度并列最大":"变化最大，"+$e(Ve(d[0]),n)):(f||"各项")+"均持平":"暂无可比读数";let g=u.length===d.length&&u.every((h,C)=>h===d[C]);return t.highlights=t["max-note"],i.length&&r.length>1&&(!l&&u.length===1&&u[0]?.previous!=null?t.highlights=S+"。"+t["largest-change"]:l>0&&g?t.highlights+="，"+(f?"在可比项中":"")+"变化幅度也"+(d.length>1?"并列":"")+"最大":t.highlights+="。"+t["largest-change"]),t}function Rn(e){return!!e.raw&&e.value===null}function Cn(e){let t=new Set;for(let n of e.rows){if(!n.label.trim()||t.has(n.label.trim()))return"标签为空或重复，请逐一核对。";if(Rn(n))return n.label+" 的读数无效。缺失请留空。";t.add(n.label.trim())}return e.kind==="trend"&&Te(e.rows).invalid?"时间坐标需完整且严格递增。":""}function Be(e){return e.map(t=>{if(Cn(t))return"";let n=bt(t),r=n.sum!==void 0,i=r?n.sum==="—"?"暂无读数":"合计 "+ve(n.sum,t.unit):n["max-note"];return[t.metric,i,r&&n.change!=="暂无可比读数"?n.change:""].filter(Boolean).join(" · ")}).filter(Boolean).join(" / ")}var Wt=require("folio:library");var En=require("folio:library");var _e=require("folio:registry");function vt(e){let t="第 "+e.issue+" 期";return e.issue&&e.title.endsWith(t)&&/[\s·]$/.test(e.title.slice(0,-t.length))&&e.title.slice(0,-t.length).replace(/[\s·]+$/,"")||e.title}function Je(e){return{...e,key:"local-"+e.id,...e.designFrom||e.designParent||e.designOrigin?{designFrom:void 0,designParent:void 0,designOrigin:void 0}:{},origin:void 0,parent:void 0,branch:void 0,series:void 0,sourceName:""}}var Nn=/^data-(?:value|previous|total|x|folio-(?:bars|trend|metric|aggregate|issue|bind|item|for|key|static)|vcp-(?:style|preset|title|accent|grid|metric|mode|movement|number|soul|track))$/;function K(e,t){let n=e.staticCard(t.source,t.page,!0);for(let o of[n,...n.querySelectorAll("*")])for(let a of o.getAttributeNames())a.startsWith("data-")&&!Nn.test(a)&&o.removeAttribute(a);let r=n.cloneNode(!0);for(let o of r.querySelectorAll("style"))o.remove();if(!r.textContent?.trim()&&!r.querySelector("svg,img[src],hr"))throw Error("这张卡需要脚本或外部资源，无法保存可阅读的静态副本。");let i=t.personal&&!/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(t.personal.css)?{label:t.personal.label,css:t.personal.css}:void 0;return{root:n,frame:{source:n.outerHTML,override:t.override||"",personal:i,streaming:!1,page:!1}}}function _(){throw Error("请选择支持的文字、插画或图表，并检查建议格式。")}function yt(e,t){return(!e||typeof e!="object"||Array.isArray(e)||![Object.prototype,null].includes(Object.getPrototypeOf(e))||Reflect.ownKeys(e).length!==t||!Object.hasOwn(e,"kind"))&&_(),e}function xt(e){return(typeof e!="string"||!/^#[\da-f]{6}$/i.test(e))&&_(),e.toUpperCase()}function wt(e){return(!Array.isArray(e)||!e.length||e.length>12||Object.keys(e).length!==e.length)&&_(),Array.from(e,xt)}function Tn(e){if(/<\s*[a-z!/?]|[{}]|@import\b|\b(?:url|expression)\s*\(|\b(?:javascript|vbscript)\s*:/i.test(e)||/\bdata\s*:\s*(?:,|;|[\w.+-]+\/[\w.+-]+[;,])/i.test(e))return!0;let t=e.replace(/\b(?:online|onsite)\s*=\s*\d+(?:\.\d+)?%?(?=$|[\s,，。])/gi,"");return/\b(?:style|on[a-z]+)\s*=/i.test(t)?!0:/(?:^|[;\s])(?:color|--[\w-]+)\s*:/i.test(e)||/(?:^|[;\s])(?:background|font|display|position|transform|opacity)\s*:\s*(?:[^;\n]*;|#|[\w-]+\(|(?:inherit|initial|revert|unset|none)\b)/i.test(e)||/\bopacity\s*:\s*[.\d]|\bfont\s*:\s*(?:[\w-]+\s+)*\d+(?:\.\d+)?(?:px|pt|em|rem|%)/i.test(e)||/\bposition\s*:\s*(?:absolute|fixed|static|sticky|relative)\b/i.test(e)||/\bdisplay\s*:\s*(?:block|inline|flex|grid|table|contents|flow-root|list-item)\b/i.test(e)}function kt(e,t){return(typeof e!="string"||e.length>(t?120:800)||!/[^\s\p{Default_Ignorable_Code_Point}]/u.test(e)||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\p{Cs}]/u.test(e)||t&&/[\r\n\u2028\u2029]/.test(e)||Tn(e))&&_(),e.trim()}function ye(e){let t=yt(e,2),{kind:n}=t;if((n==="title"||n==="text")&&Object.hasOwn(t,"text"))return{kind:n,text:kt(t.text,n==="title")};if(n==="illustration"&&Object.hasOwn(t,"colors")){let r=wt(t.colors);return new Set(r).size!==r.length&&_(),{kind:n,colors:r}}return n==="chart"&&Object.hasOwn(t,"chart")&&(t.chart==="bars"||t.chart==="trend")?{kind:n,chart:t.chart}:_()}function fe(e,t){let n=ye(e),r=yt(t,n.kind==="chart"?3:2);if(r.kind!==n.kind&&_(),n.kind==="chart"){let{variant:i}=r;return(!Object.hasOwn(r,"color")||!Object.hasOwn(r,"variant")||i!=="solid"&&i!=="gradient"&&i!=="soft")&&_(),{kind:"chart",color:xt(r.color),variant:i}}if(n.kind==="illustration"){Object.hasOwn(r,"colors")||_();let i=wt(r.colors);if(i.length!==n.colors.length&&_(),i.some((o,a)=>o!==n.colors[a]))return{kind:"illustration",colors:i}}else{Object.hasOwn(r,"text")||_();let i=kt(r.text,n.kind==="title"),o=a=>a.normalize().replace(/\p{Default_Ignorable_Code_Point}/gu,"");if(o(i)!==o(n.text))return{kind:n.kind,text:i}}throw Error("建议与原内容相同，请换个要求重试。")}function St(e){return/\sdata-folio-(?:bars|trend)(?=[\s=/>])/i.test(e)&&!/<style(?=[\s>])|\sstyle\s*=/i.test(e)}var An=/^[ \t]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)*(\x60{3,}|~{3,})/m,sr=new RegExp("<|"+An.source,"gm");function Me(e){let t=[],n=[];for(let d of e.children){if(d.localName!=="span")return;let f=d.getAttribute("data-value"),y=d.textContent?.trim()||"";if(f===null){if(d.childElementCount)return;n.push(y||"第 "+(t.length+1)+" 项")}let p=f?.trim()||"",S=re(p),g=d.getAttribute("data-x"),h=d.getAttribute("data-previous"),C=h===null?void 0:re(h.trim());t.push({...C===void 0?{}:{previous:Number.isFinite(C)?C:null},raw:p,value:Number.isFinite(S)?S:null,time:g===null?void 0:re(g.trim()),label:y})}if(n.length===t.length||n.length&&e.querySelector('a,button,input,textarea,select,details,[role="button"]'))return;let r=e.hasAttribute("data-folio-trend"),{folioTrend:i,folioBars:o,folioMetric:a,folioAggregate:l,total:u}=e.dataset;return{omitted:n,series:{kind:r?"trend":"bars",unit:(r?i:o)?.trim()||"",metric:a?.trim()||"",sum:l==="sum",target:r||u===void 0?void 0:re(u.trim()),rows:t}}}var we=new WeakMap,Rt="data-folio-region",pe="[data-folio-bars],[data-folio-trend]",xe='h1,h2,h3,h4,h5,h6,[role="heading"],[data-vcp-title]',Le="p,li,blockquote,dt,dd,caption,figcaption,summary",Ct="style,script,pre,code,kbd,math,template,button,textarea,select,form,[hidden],[data-folio-bind],[data-value],[data-vcp-number],.mermaid";function Et(e,t){let n,r=e.ownerDocument.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let i=r.nextNode();i;i=r.nextNode()){if(!i.textContent?.trim())continue;let o=i.parentElement;if(!(o.closest("svg,"+pe+","+Ct)||t&&o.closest("small"))){if(n)return;n=i}}return n}function Ke(e){let t=e?.trim();if(!t)return;if(/^#[\da-f]{6}$/i.test(t))return t.toUpperCase();if(/^#[\da-f]{3}$/i.test(t))return"#"+[...t.slice(1)].map(r=>r+r).join("").toUpperCase();let n=/^rgb\(\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\s*\)$/i.exec(t);if(n&&n.slice(1).every(r=>Number(r)<256))return"#"+n.slice(1).map(r=>Number(r).toString(16).padStart(2,"0")).join("").toUpperCase()}function X(e,t,n=0){let r=parseFloat(e.getAttribute(t)||"");return Number.isFinite(r)?Math.max(0,r):n}function Mn(e){return e.localName==="circle"?X(e,"r")*2:e.localName==="ellipse"?2*Math.sqrt(X(e,"rx")*X(e,"ry")):e.localName==="rect"?Math.sqrt(X(e,"width")*X(e,"height")):e.localName==="g"||e.localName==="svg"?e.childElementCount*9:Math.min(220,(e.getAttribute("d")||e.getAttribute("points")||"").length)}function Nt(e,t){let n=new Map;for(let r of[e,...e.querySelectorAll("[fill],[stroke],[stop-color],[style]")]){if(r.closest("mask,clipPath"))continue;let i=r.style;for(let o of["fill","stroke","stop-color"]){let a=i.getPropertyValue(o),l=Ke(a||r.getAttribute(o));if(!l)continue;let u=t?.get(l);if(u&&l!==u&&(a?i.setProperty(o,u,i.getPropertyPriority(o)):r.setAttribute(o,u)),t)continue;let d=X(r,"opacity",1)*X(r,o+"-opacity",1),f=(Mn(r)||6)*(o==="stroke"?.2:1);d>0&&n.set(l,(n.get(l)||0)+f*Math.min(d,1))}}return[...n].sort((r,i)=>i[1]-r[1]).slice(0,12).map(([r])=>r)}function Ln(e){let t=new Set,n=new Map;for(let r of e.querySelectorAll("svg[id],svg [id]")){let i=r.closest("svg");for(;i.parentElement?.closest("svg");)i=i.parentElement.closest("svg");let o=n.get(r.id);o&&o!==i&&(t.add(o),t.add(i)),n.set(r.id,i)}if(!n.size)return t;for(let r of[e,...e.querySelectorAll("*")]){let i=l=>{let u=n.get(l);u&&!u.contains(r)&&t.add(u)},o=r.getAttribute("href")||r.getAttribute("xlink:href");o?.startsWith("#")&&i(o.slice(1));let a=l=>{for(let u of l.matchAll(/url\(\s*['"]?#([\w.-]+)/gi))i(u[1])};for(let l of r.attributes)a(l.value);r.localName==="style"&&a(r.textContent||"")}return t}function In(e){if(e.closest(Ct)||e.parentElement?.closest(pe+",svg"))return;if(e.matches(pe)){let r=Me(e)?.series;if(!r?.rows.some(o=>o.value!==null)||r.kind==="trend"&&(r.rows.length<2||Te(r.rows).invalid))return;let i=r.kind==="bars"?"条形图":"趋势图";return{label:[r.metric,i].filter(Boolean).join(" · "),region:{kind:"chart",chart:r.kind}}}if(e.localName==="svg"){let r=e.getAttribute("aria-label")||e.querySelector("title")?.textContent;if(!r&&(e.parentElement?.closest(xe+",summary")||X(e,"width",100)<=36&&X(e,"height",100)<=36))return;let i=Nt(e);return i.length?{label:r?.trim()||"插画",region:{kind:"illustration",colors:i}}:void 0}let t=e.matches(xe);if(!t&&(!e.matches(Le)&&e.childElementCount||e.parentElement?.closest(xe+","+Le)||e.querySelector("[data-folio-bind],"+pe+","+xe+","+Le)))return;let n=Et(e,t)?.data.trim();if(n)return{label:n,region:{kind:t?"title":"text",text:n}}}function Z(e){let t={root:e,html:e.outerHTML},n=[],r=[pe,xe,Le,"svg,div,span"].join(","),i=new Map,o=Ln(e);for(let[a,l]of[e,...e.querySelectorAll("*")].entries()){if(!l.matches(r)||o.has(l)||l===e&&l.matches(pe))continue;let u=In(l);if(!u)continue;let d;try{d=ye(u.region)}catch{continue}let f=u.label.replace(/\s+/g," ").trim(),y=f.length>36?Array.from(f).slice(0,35).join("")+"…":f,p=(i.get(y)||0)+1;i.set(y,p);let S=p===1?y:y+" · "+p;d.kind==="illustration"&&Object.freeze(d.colors);let g=Object.freeze({id:"r"+(n.length+1),label:S,region:Object.freeze(d)});we.set(g,{source:t,index:a,element:l}),n.push(g)}return n}function Tt(e,t){return e.find(n=>we.get(n)?.element===t)}function Ge(e){let t=e.outerHTML,n=e.cloneNode(!0),r=[n,...n.querySelectorAll("*")];for(let o of r)o.removeAttribute(Rt);function i(o){let a=we.get(o);if(!a||a.source.root!==e||a.source.html!==t)throw Error("卡片已更新，请重新选择区域。");return r[a.index]}return{copy:n,resolve:i}}function At(e,t){let n=we.get(t);if(!n||n.source.root!==e)return[];let{element:r}=n;return Array.from(e.querySelectorAll("details")).flatMap((o,a)=>o.contains(r)&&!o.querySelector(":scope > summary")?.contains(r)?[a]:[])}function Mt(e,t){let{copy:n,resolve:r}=Ge(e);for(let i of t)r(i).setAttribute(Rt,i.id);return n.outerHTML}function Lt(e,t,n){let r=t.style;return Array.from(t.classList).find(i=>/^folio-paint-\d+$/.test(i)&&r.getPropertyValue("--"+i+"-ink")&&n.textContent?.includes("#vcp-root ."+i+" ")&&e.querySelectorAll("."+i).length===1)}function It(e,t,n){let r="--"+t,i="#vcp-root ."+t;if(e.textContent?.includes(i+(n?" [data-folio-graph]":" [data-folio-fill]")))return!1;let o=n?`
${i} [data-folio-graph] > svg > path{stroke:var(${r}-ink)!important}
${i} [data-folio-point]{background:var(${r}-fill)!important}
${i} [data-folio-graph]{background-image:var(${r}-wash,none)!important}`:`
${i} [data-folio-fill]{background:var(${r}-fill)!important}
${i} [data-folio-fill][data-negative]{background:repeating-linear-gradient(-45deg,var(${r}-ink) 0 4px,transparent 4px 6px)!important}`;return e.append(o),!0}function Pt(e,t){let n=e.querySelector("style");if(!n)return;let r=Lt(e,t,n);r&&It(n,r,t.hasAttribute("data-folio-trend"))}function Pn(e,t,{color:n,variant:r}){!e.dataset.vcpStyle?.trim()&&St(e.outerHTML)&&(e.dataset.vcpStyle="auto");let i=t.style,o=e.querySelector("style")||e.ownerDocument.createElement("style"),a=Lt(e,t,o);if(!a){let S=new Set(e.outerHTML.match(/folio-paint-\d+/g)),g=1;for(;S.has("folio-paint-"+g);)g++;a="folio-paint-"+g,t.classList.add(a)}let l=`color-mix(in srgb,${n} 68%,white)`,u=r==="soft"?l:n,d=r==="gradient"?`linear-gradient(90deg,${n},${l})`:u,f=r==="gradient"?`linear-gradient(transparent,color-mix(in srgb,${n} 12%,transparent))`:"none",y="--"+a;if(!It(o,a,t.hasAttribute("data-folio-trend"))&&i.getPropertyValue(y+"-ink")===u&&i.getPropertyValue(y+"-fill")===d)throw Error("建议与图表原配色相同，请换个要求重试。");i.setProperty(y+"-ink",u),i.setProperty(y+"-fill",d),i.setProperty(y+"-wash",f),o.parentElement||e.prepend(o)}function Ot(e,t,n){let{copy:r,resolve:i}=Ge(e),o=i(t),a=fe(t.region,n);if(a.kind==="illustration"&&t.region.kind==="illustration")Nt(o,new Map(t.region.colors.map((l,u)=>[l,a.colors[u]])));else if(a.kind==="chart")Pn(r,o,a);else if("text"in a){let l=Et(o,a.kind==="title");l.data=l.data.replace(/\S[\s\S]*\S|\S/u,()=>a.text)}return r.outerHTML}function Ft(e,t){let n=we.get(t);if(!n||n.source.root!==e)throw Error("卡片已更新，请重新选择区域。");return n.element}function ie(e,t){let{copy:n,resolve:r}=Ge(e);return{copy:n,element:r(t)}}function Ht(e){let t=e.cloneNode(!0);if(t.localName!=="svg"||t.namespaceURI!=="http://www.w3.org/2000/svg"||t.querySelector("style,foreignObject,[data-folio-bind]")||t.matches("[data-folio-bind]"))throw Error("含联动文字或独立样式表的插画，请保留完整卡片。");let n=new Map,r=[t,...t.querySelectorAll("*")],i="art-"+(0,Wt.newId)()+"-";for(let a of r){if(a.id){if(n.has(a.id))throw Error("插画存在重复标识，无法单独保存。");n.set(a.id,i+n.size),a.id=n.get(a.id)}a.removeAttribute("class"),a.removeAttribute("aria-labelledby"),a.removeAttribute("aria-describedby")}function o(a){let l=n.get(a);if(!l)throw Error("插画引用了外部图形，请保留完整卡片。");return"#"+l}for(let a of r)for(let l of a.attributes)l.localName==="href"&&l.value.startsWith("#")?l.value=o(l.value.slice(1)):/url\s*\(/i.test(l.value)&&(l.value=l.value.replace(/url\(\s*["']?#([^"'\s)]+)["']?\s*\)/gi,(u,d)=>"url("+o(d)+")"));return t.hasAttribute("viewBox")&&(t.removeAttribute("height"),t.style.width="100%",t.style.height="auto",t.style.display="block"),t}function qt(e,t){let n=e.ownerDocument.createElement("div");if(n.id="vcp-root",n.style.padding="16px",t.region.kind==="illustration")n.append(Ht(ie(e,t).element));else if("text"in t.region){let r=n.ownerDocument.createElement(t.region.kind==="title"?"h2":"p");r.textContent=t.region.text,n.append(r)}else throw Error("图表请通过模板复用。");return{source:n.outerHTML,page:!1,streaming:!1,override:""}}function zt(e,t){let n=K(e,t).root,r=n.firstElementChild;if(r&&n.childElementCount===1){if(r.localName==="svg")return Ht(r);if(r.matches("h2,p")&&!r.childElementCount&&r.textContent?.trim()){let i=n.ownerDocument.createElement(r.localName);return i.textContent=r.textContent,i}}throw Error("请选择只含一个标题、一段正文或一幅插画的素材。")}var m=de(require("react"),1),Ue=require("folio:icon");var On=[["奶油纸","#fffdf7","#183c4b","#177b80"],["雾蓝","#eef4ff","#1d3765","#4462b9"],["暮色","#212944","#f9f4ec","#a9dfe2"],["松绿","#163d38","#fff5de","#8cdac2"],["樱桃","#fff2ed","#6c3042","#ac4261"]];function jt(e){if(!e||typeof e!="object")return!1;let t=e;return(t.kind==="trend"||t.kind==="bars")&&typeof t.metric=="string"&&t.metric.length<=48&&typeof t.unit=="string"&&t.unit.length<=15&&typeof t.table=="string"&&t.table.length<=5e3}function Dt(e,t){return t.some(n=>e===n+"px")?e:""}function Fn({target:e,apply:t}){let n=m.useRef(null);return m.useLayoutEffect(()=>{let r=n.current,o=r.closest(".rv-editor")?.querySelector(".rv-paper .fl-preview")?.shadowRoot?.querySelector('[data-folio-region="'+e.id+'"]');r.value=o&&Ke(getComputedStyle(o).color)||"#000000"},[e]),m.useLayoutEffect(()=>{let r=n.current,i=()=>t(r.value);return r.addEventListener("change",i),()=>r.removeEventListener("change",i)},[t]),m.createElement("input",{ref:n,type:"color","aria-label":"文字颜色","data-workspace":"ink"})}function Wn({initial:e,create:t,draft:n,update:r}){let i=e&&Me(e)?.series,o={kind:i?.kind??"bars",metric:i?.metric??"阅读时长",unit:i?.unit??"分钟",table:i?.rows.map(g=>g.label+" "+g.raw).join(`
`)??`周一 25
周二 36
周三 42`},a=n??o,{kind:l,metric:u,unit:d,table:f}=a;function y(g){let h={...a,...g};r(h.kind===o.kind&&h.metric===o.metric&&h.unit===o.unit&&h.table===o.table?void 0:h)}let p=f.trim().split(/\r?\n/).map(g=>{let[,h,C]=/^(.*?)\s+([^\s]+)$/.exec(g.trim())||[];return[h?.trim(),C]}),S=!u.trim()||p.length<(l==="trend"?2:1)||p.length>60||new Set(p.map(([g])=>g)).size!==p.length||p.some(([g,h])=>!g||g.length>60||!Number.isFinite(re(h)));return m.createElement("div",{className:"fw-chart-input"},m.createElement("div",{className:"rv-switch"},["bars","trend"].map((g,h)=>m.createElement("button",{type:"button",key:g,onClick:()=>y({kind:g}),"aria-pressed":g===l,"data-workspace":g},m.createElement(Ue.Icon,{name:g}),["条形图","趋势图"][h]))),m.createElement("div",{className:"rv-row"},m.createElement("label",{className:"rv-label"},"指标",m.createElement("input",{value:u,maxLength:48,onChange:g=>y({metric:g.currentTarget.value})})),m.createElement("label",{className:"rv-label"},"单位",m.createElement("input",{value:d,maxLength:15,onChange:g=>y({unit:g.currentTarget.value})}))),m.createElement("label",{className:"rv-label"},"每行一个项目，用空格分隔读数",m.createElement("textarea",{rows:4,"data-workspace":"rows",value:f,maxLength:5e3,onChange:g=>y({table:g.currentTarget.value})})),S&&m.createElement("p",{className:"rv-note"},"请填写指标和互不重复的项目，最多 60 行。趋势图至少需要两个读数。"),m.createElement("button",{type:"button",disabled:S,className:"rv-try","data-workspace":"apply-chart",onClick:()=>t(l,u.trim(),d.trim(),p)},e?"更新图表":"插入图表"),n&&m.createElement("div",{className:"rv-row rv-caption"},m.createElement("span",null,"请先",e?"更新":"插入","图表。"),m.createElement("button",{type:"button",className:"fl-link","data-workspace":"reset-chart",onClick:()=>r(void 0)},"放弃图表修改")))}function Vt({root:e,target:t,change:n,error:r,insert:i,landscape:o,standalone:a,draft:l,update:u,locked:d}){let f=Ft(e,t),y="text"in t.region,p=f.parentElement===e&&!f.querySelector("[data-folio-bind]")&&!f.matches("[data-folio-bind]"),S=f.previousElementSibling,g=f.nextElementSibling,h=a&&!e.querySelector("[data-folio-bind]"),C=h&&t.region.kind==="chart"&&f.classList.contains("folio-native-plot")&&f instanceof HTMLElement?f:void 0;function P(b,v,R=t.id){n(b.outerHTML,v,R)}function O(b,v,R){let{copy:k,element:x}=ie(e,t);(b==="card"?k:x).style.setProperty(v,R,"important"),P(k,"调整版式")}function E(b){let{copy:v}=ie(e,t),R;if(b==="art"){let k=new DOMParser().parseFromString(o,"image/svg+xml");R=v.ownerDocument.importNode(k.documentElement,!0)}else R=v.ownerDocument.createElement(b==="title"?"h3":"p"),R.textContent=b==="title"?"小标题":"补充一段文字。";v.append(R),P(v,"插入素材",Z(v).at(-1)?.id)}function T(b,v,R,k){let{copy:x,element:oe}=ie(e,t),G=C?oe:x.ownerDocument.createElement("div");G.classList.add("folio-native-plot"),G.removeAttribute("data-folio-"+(b==="bars"?"trend":"bars")),G.setAttribute("data-folio-"+b,R),G.dataset.folioMetric=v,G.replaceChildren(...k.map(([F,q])=>{let ge=x.ownerDocument.createElement("span");return ge.dataset.value=q,ge.textContent=F,ge})),C?Pt(x,G):x.append(G),P(x,"图表",C?t.id:Z(x).at(-1)?.id)}function A(b){let{copy:v,element:R}=ie(e,t);b===0&&R.remove(),b<0&&R.previousElementSibling.before(R),b>0&&R.nextElementSibling.after(R);let k=Z(v);if(!k.length)return r("请至少保留一个可编辑区域。");let x=Tt(k,R);P(v,"调整顺序",x?.id||k[0].id)}return i?m.createElement(m.Fragment,null,m.createElement("div",{className:"fw-mats"},["title","text","art"].map((b,v)=>m.createElement("button",{type:"button",key:b,disabled:d||!!l,"data-workspace":"add-"+b,onClick:()=>E(b)},m.createElement(Ue.Icon,{name:["edit","plus","png"][v]}),["标题","正文","海湾插画"][v]))),h?m.createElement("fieldset",{style:{border:0,padding:0,margin:0,minWidth:0},disabled:d},m.createElement(Wn,{initial:C,create:T,draft:l,update:u})):m.createElement("p",{className:"rv-note"},"保留已关联图表和文案的数据关系。更新读数可从作品详情做下一期。")):m.createElement(m.Fragment,null,m.createElement("div",{className:"rv-label"},"纸张与文字",m.createElement("div",{className:"fw-palettes"},On.map(([b,v,R,k])=>m.createElement("button",{type:"button","data-workspace":"palette",key:b,title:b,style:{background:v,color:R,borderColor:k},onClick:()=>{let{copy:x}=ie(e,t);x.style.setProperty("background",v,"important"),x.style.setProperty("color",R,"important"),x.style.setProperty("--vcp-accent",k),P(x,"纸张与文字")}},b)))),m.createElement("div",{className:"fw-fields"},[["边距","padding",[12,20,28,40,56]],["圆角","border-radius",[0,8,16,24,36]]].map(([b,v,R])=>m.createElement("label",{key:b,className:"rv-label"},b,m.createElement("select",{"data-workspace":v,value:Dt(e.style.getPropertyValue(v),R),onChange:k=>O("card",v,k.currentTarget.value)},m.createElement("option",{value:"",disabled:!0},"自定义"),R.map(k=>m.createElement("option",{value:k+"px",key:k},k," px")))))),m.createElement("div",{className:"rv-label"},"当前选区 · ",t.label),y&&m.createElement(m.Fragment,null,m.createElement("div",{className:"rv-switch"},["left","center","right"].map((b,v)=>m.createElement("button",{key:b,type:"button","aria-pressed":f.style.textAlign===b,"data-workspace":b,onClick:()=>O("target","text-align",b)},["左对齐","居中","右对齐"][v]))),m.createElement("div",{className:"fw-fields"},m.createElement("label",{className:"rv-label"},"字号",m.createElement("select",{value:Dt(f.style.fontSize,[13,14,16,18,20,24,28,32,36,42,48]),"data-workspace":"font",onChange:b=>O("target","font-size",b.currentTarget.value)},m.createElement("option",{value:"",disabled:!0},"自定义"),[13,14,16,18,20,24,28,32,36,42,48].map(b=>m.createElement("option",{key:b,value:b+"px"},b," px")))),m.createElement("label",{className:"rv-label"},"文字颜色",m.createElement(Fn,{target:t,apply:b=>O("target","color",b)})))),p&&m.createElement("div",{className:"rv-row"},m.createElement("button",{type:"button","data-workspace":"up",disabled:!S||S.matches("style"),onClick:()=>A(-1)},"上移"),m.createElement("button",{type:"button","data-workspace":"down",disabled:!g||g.matches("style"),onClick:()=>A(1)},"下移"),m.createElement("button",{type:"button",className:"fl-danger","data-workspace":"remove",disabled:!a||!h,onClick:()=>A(0)},"移除")),m.createElement("p",{className:"rv-note"},"单独指定过颜色的文字仍保留原色。复杂卡片只允许移动独立的顶层区域。"))}var $=require("folio:icon"),Ye=require("folio:library");function me(e,t="操作失败，请重试"){return e instanceof Error?e.message:t}function $t(e,t,n,r){let i=n.trim();if(!i||i.length>80)throw Error("请填写不超过 80 个字符的作品名称。");return{...Je({...e,id:t}),title:i,created:r,updated:r,revision:1,tags:[...e.tags],metrics:[...e.metrics]}}async function Bt(e){let{signal:t,call:n,authorize:r,libraryId:i,sessionId:o,requestId:a}=e;if(!i?.trim()||!o?.trim())throw Error("无法确认当前实例或会话，请重新打开。");let l=e.idea.trim(),u=ye(e.region);if(!l||l.length>800)throw Error("请填写不超过 800 个字符的修改要求。");t.throwIfAborted(),await r(),t.throwIfAborted();let d={libraryId:i,sessionId:o,requestId:a},f=()=>{n("cancel-revision",d).catch(()=>{})};t.addEventListener("abort",f,{once:!0});try{let y=await n("suggest-revision",{...d,region:u,idea:l},t);return t.throwIfAborted(),await r(),t.throwIfAborted(),fe(u,y)}finally{t.removeEventListener("abort",f)}}var Q=de(require("react"),1);var V=de(require("react"),1);function _t(e,t,n,r){return e.mount(t,{call:n,reply:()=>!1},i=>r(i.failure||""),{readOnly:!0,collect:()=>{}})}var Hn=require("folio:registry"),Ie=require("folio:vault");async function Jt(e,t){let n=e.shadowRoot,r=n?.getElementById("vcp-root");if(!n||!r)return;let i=document.createElement("style");i.dataset.folioLayer="still",i.textContent="@layer folio-still { *,*::before,*::after,*::marker { animation:none!important;transition:none!important;scroll-behavior:auto!important } }",n.prepend(i);for(let o of[r,...r.querySelectorAll("[style]")])for(let a of Array.from(o.style||[]))/^(?:-webkit-)?(?:animation|transition)(?:-|$)/.test(a)&&o.style.removeProperty(a);for(let o of r.querySelectorAll("marquee")){let a=document.createElement("div");for(let l of o.attributes)/^(class|id|style|title|dir|lang|role|aria-[\w-]+)$/.test(l.name)&&a.setAttribute(l.name,l.value);a.append(...o.childNodes),o.replaceWith(a)}for(let o of r.querySelectorAll("img[src]"))if(/^data:image\/(?:gif|png|webp);base64,/i.test(o.src)){if(!/image\/gif;/i.test(o.src))try{let a=atob(o.src.slice(o.src.indexOf(",")+1));if(!a.includes("acTL")&&!a.includes("ANIM")&&!a.startsWith("GIF8"))continue}catch{}t.throwIfAborted(),o.loading="eager";try{await o.decode(),t.throwIfAborted();let{naturalWidth:a,naturalHeight:l}=o;if(!a||!l||a*l>16e6||Math.max(a,l)>16384)throw Error("图片过大。");let u=document.createElement("canvas");u.width=a,u.height=l;let d=u.getContext("2d");if(!d)throw Error("无法固定图片。");d.drawImage(o,0,0),o.src=u.toDataURL(),u.width=u.height=0,await o.decode()}catch{t.throwIfAborted(),o.alt||="此图片无法静态显示",o.removeAttribute("src")}}}var qn=require("folio:icon");function Kt({frame:e,engine:t,catalog:n,call:r,handle:i,small:o}){let a=V.useRef(null),[l,u]=V.useState("");return V.useLayoutEffect(()=>{let d=a.current,f=_t(t,d,r,u),y=new AbortController;f.update({...e,catalog:n,streaming:!0});let p=Promise.all([f.settle(),Jt(d,y.signal)]).then(()=>{});return p.catch(()=>{y.signal.aborted||u("静态预览暂时不可用。")}),i&&(i.current={host:d,surface:f,stable:p}),()=>{y.abort(),i&&(i.current=void 0),f.destroy()}},[e,t,n,r,i]),V.createElement(V.Fragment,null,V.createElement("div",{className:o?"fl-mini":"fl-preview",ref:a}),l&&V.createElement("p",{className:"fl-error",role:"alert"},l))}function Gt(e,t){if("text"in t.region){let n=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let r=n.nextNode();r;r=n.nextNode()){if(r.parentElement?.closest("svg,[data-folio-bind]")||r.textContent?.trim()!==t.region.text)continue;let i=document.createRange();i.selectNodeContents(r);let o=i.getBoundingClientRect();if(o.width&&o.height)return o}}return e.getBoundingClientRect()}function Ut({frame:e,width:t,target:n,select:r,editable:i,folds:o,...a}){let l=Q.useRef(),u=Q.useRef(r);return u.current=r,Q.useLayoutEffect(()=>{let d=l.current?.host,f=d?.shadowRoot;if(!d||!f)return;if(o.length){let E=f.querySelectorAll("details:not([data-folio-readings])");for(let b of o)E[b]&&(E[b].open=!0);let T=d.closest(".rv-paper"),A=E[o[o.length-1]];T&&A&&(T.scrollTop+=A.getBoundingClientRect().top-T.getBoundingClientRect().top-12)}if(!i)return;let y=f.querySelector('[data-folio-region="'+n.id+'"]');if(!y)return;let p=document.createElement("style");p.textContent="#vcp-root{pointer-events:none!important}#vcp-root [data-folio-region],#vcp-root summary,#vcp-root[data-folio-region]{cursor:crosshair!important;pointer-events:auto!important}#vcp-root svg[data-folio-region]{pointer-events:bounding-box!important}[data-folio-region]:hover:not([data-revision-focus]){outline:2px dashed #86acff!important;outline-offset:-2px!important}";let S=document.createElement("div");S.setAttribute("aria-hidden","true"),S.setAttribute("data-revision-ring",""),S.style.cssText="position:absolute;pointer-events:none;z-index:2147483647;border-radius:5px;outline:2px solid #5982ff;box-shadow:0 0 0 3px #fffd,inset 0 0 0 1px #fff9";let g=document.createElement("div");g.style.cssText="position:absolute;inset:0;pointer-events:none;overflow:clip;contain:strict;z-index:2147483647",g.append(S),f.append(p,g),y.setAttribute("data-revision-focus","");let h=()=>{let E=Gt(y,n),T=d.getBoundingClientRect(),A=E.left-T.left+d.scrollLeft,b=E.top-T.top+d.scrollTop,v="text"in n.region?4:0,R=Math.max(3,A-v),k=Math.max(3,b-v),x=Math.min(d.clientWidth-3,A+E.width+v)-R,oe=Math.min(d.clientHeight-3,b+E.height+v)-k;S.hidden=x<=0||oe<=0||!E.width||!E.height,Object.assign(S.style,{left:R+"px",top:k+"px",width:x+"px",height:oe+"px"})},C=new ResizeObserver(h);C.observe(d),C.observe(y),f.addEventListener("toggle",h,!0),h();let P=d.closest(".rv-paper");if(P){let E=Gt(y,n),T=P.getBoundingClientRect();(E.top<T.top||E.bottom>T.bottom)&&(P.scrollTop+=E.top-T.top-Math.max(12,(T.height-E.height)/2))}let O=E=>{if(!(E.target instanceof Element))return;let T=E.target.closest("[data-folio-region]"),A=T?.getAttribute("data-folio-region");A&&(T?.matches("summary")||E.preventDefault(),E.stopPropagation(),u.current(A))};return f.addEventListener("click",O,!0),()=>{C.disconnect(),f.removeEventListener("toggle",h,!0),f.removeEventListener("click",O,!0),y.removeAttribute("data-revision-focus"),p.remove(),g.remove()}},[e,n,i,o]),Q.createElement("div",{className:"rv-paper fl-paper"},Q.createElement("div",{className:"fw-page",style:t?{width:t+"px"}:void 0},Q.createElement(Kt,{...a,handle:l,frame:e})))}var L=de(require("react"),1),Xe={title:"标题",text:"正文",illustration:"插画",chart:"图表"},Zt={title:"例如，改成一句温暖、简短的问候",text:"例如，语气更亲切，保留事实和数字",illustration:"例如，把海蓝色换成日落的暖色，保留明暗对比",chart:"例如，用深青色渐变突出数据"},Qt={solid:"纯色",gradient:"渐变",soft:"柔和"};function Ze(e){return e.kind==="chart"?{kind:"chart",color:"#176F71",variant:"gradient"}:e}function Qe({value:e}){return"text"in e?L.createElement("p",{className:"rv-words"},e.text):"chart"in e?L.createElement("p",null,e.chart==="bars"?"条形图":"趋势图"):"colors"in e?L.createElement("div",{className:"rv-swatches"},e.colors.map((t,n)=>L.createElement("span",{key:n,style:{background:t},title:t,"aria-label":t,role:"img"}))):L.createElement("p",{className:"rv-chart-ink"},L.createElement("i",{style:{background:e.color}}),e.color," · ",Qt[e.variant])}function Xt({value:e,label:t,change:n}){return L.createElement("label",{className:"rv-color",title:t+" · "+e},L.createElement("span",{style:{backgroundColor:e}}),L.createElement("input",{type:"color","data-revision":"color","aria-label":t,value:e,onChange:r=>n(r.currentTarget.value)}))}function Yt({value:e,change:t}){if("text"in e){let n={value:e.text,"data-revision":"text",onChange:r=>t({...e,text:r.currentTarget.value})};return L.createElement("label",{className:"rv-label"},e.kind==="title"?"修改标题":"修改正文",e.kind==="title"?L.createElement("input",{...n,maxLength:120}):L.createElement("textarea",{...n,rows:4,maxLength:800}))}return e.kind==="illustration"?L.createElement("div",null,L.createElement("div",{className:"rv-label"},"点选要替换的颜色"),L.createElement("div",{className:"rv-palette"},e.colors.map((n,r)=>L.createElement(Xt,{key:r,label:"第 "+(r+1)+" 种颜色",value:n,change:i=>t({...e,colors:e.colors.map((o,a)=>r===a?i:o)})})))):L.createElement("div",{className:"rv-chart"},L.createElement("label",{className:"rv-label"},"图表样式",L.createElement("select",{"data-revision":"variant",value:e.variant,onChange:n=>t({...e,variant:n.currentTarget.value})},Object.entries(Qt).map(([n,r])=>L.createElement("option",{key:n,value:n},r)))),L.createElement("div",{className:"rv-label"},"主色",L.createElement(Xt,{label:"主色",value:e.color,change:n=>t({...e,color:n})})))}var en=`.vcp-collection .rv-editor {
  display: grid;
  height: 100%;
  grid-template-columns: minmax(0, 1fr) clamp(328px, 32vw, 372px);
  grid-template-rows: minmax(0, 1fr);
  & :is(.rv-board, .rv-side, .rv-main, .rv-paper, .rv-label) {
    min-width: 0;
    min-height: 0;
  }
  & .rv-main[hidden],
  & footer[hidden] {
    display: none;
  }
  & .rv-board {
    display: flex;
    flex-direction: column;
  }
  & .rv-bar,
  & .rv-row,
  & .rv-switch,
  & .rv-history,
  & .rv-chart-ink,
  & .rv-bar > span {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  & .rv-bar {
    justify-content: space-between;
    padding: 12px clamp(12px, 2.4vw, 28px);
    flex: none;
    color: var(--fl-muted);
    font-size: 13px;
    border-bottom: 1px solid var(--fl-line);
    & button {
      min-height: 31px;
      padding: 5px 10px;
    }
    & .rv-history button {
      color: var(--fl-ink);
    }
  }
  & .rv-paper {
    flex: 1;
    padding-top: 22px;
  }
  & .rv-side {
    display: flex;
    flex-direction: column;
    overflow: auto;
    overscroll-behavior: contain;
    background: var(--fl-panel);
    border-left: 1px solid var(--fl-line);
    overflow-wrap: anywhere;
  }
  & .rv-main,
  & footer {
    display: grid;
    gap: 16px;
    padding: 22px;
    align-content: start;
    flex: none;
  }
  & .rv-switch {
    gap: 2px;
    background: var(--fl-soft);
    border-radius: 11px;
    padding: 3px;
    & button {
      flex: 1;
      color: var(--fl-muted);
      background: transparent;
      border-color: transparent;
      min-height: 30px;
      padding: 4px 10px;
    }
    & [aria-pressed='true'] {
      background: var(--fl-panel);
      color: var(--fl-accent);
      box-shadow: 0 1px 4px #0f1e481f;
      font-weight: 620;
    }
  }
  & .rv-method button {
    min-height: 34px;
  }
  & .rv-label {
    font-size: 13px;
    font-weight: 620;
    display: flex;
    flex-direction: column;
    gap: 6px;
    & :is(input, textarea, select) {
      box-sizing: border-box;
      background: var(--fl-panel);
      color: var(--fl-ink);
      width: 100%;
      min-width: 0;
      font:
        400 14px/1.55 system-ui,
        sans-serif;
      border: 1px solid var(--fl-line);
      border-radius: 9px;
      padding: 9px 10px;
      margin: 0;
    }
    & select {
      text-overflow: ellipsis;
    }
    & textarea {
      resize: vertical;
      min-height: 80px;
      max-height: 240px;
    }
    & textarea:focus-visible {
      outline: 2px solid var(--fl-accent);
      outline-offset: 2px;
    }
    & ::placeholder {
      color: var(--fl-muted);
      opacity: 0.95;
    }
  }
  & .rv-excerpt {
    padding: 12px 14px;
    background: var(--fl-soft);
    border-radius: 11px;
    display: grid;
    gap: 5px;
    min-width: 0;
    & > span {
      font-size: 12px;
      font-weight: 550;
      color: var(--fl-muted);
    }
    & .rv-words {
      max-height: 175px;
      overflow: auto;
      white-space: pre-wrap;
      line-height: 1.65;
    }
  }
  & .rv-result {
    background: var(--fl-tint);
    & > span {
      color: var(--fl-accent);
    }
  }
  & .rv-note,
  & .rv-caption,
  & footer p {
    font-size: 12px;
    color: var(--fl-muted);
    line-height: 1.65;
  }
  & .rv-caption svg {
    vertical-align: -2px;
    margin-right: 4px;
  }
  & .rv-try {
    color: var(--fl-accent);
    background: var(--fl-tint);
    border-color: transparent;
    font-weight: 620;
    min-height: 39px;
  }
  & .rv-try:enabled:hover {
    border-color: var(--fl-accent);
  }
  & .rv-row button {
    flex: 1;
    padding-inline: 5px;
    font-size: 13px;
  }
  & .rv-swatches {
    display: flex;
    overflow: hidden;
    border-radius: 6px;
    border: 1px solid var(--fl-line);
  }
  & .rv-swatches span {
    flex: 1;
    height: 26px;
  }
  & .rv-chart-ink i {
    width: 18px;
    height: 18px;
    border: 1px solid var(--fl-line);
    border-radius: 5px;
  }
  & .rv-palette {
    margin-top: 8px;
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    gap: 7px;
  }
  & .rv-chart {
    display: grid;
    grid-template-columns: auto 62px;
    gap: 12px;
  }
  & .rv-color {
    position: relative;
    display: block;
    min-height: 38px;
    height: 100%;
    padding: 3px;
    border-radius: 8px;
    border: 1px solid var(--fl-line);
  }
  & .rv-color span {
    display: block;
    height: 100%;
    border-radius: 5px;
  }
  & .rv-color:focus-within {
    outline: 2px solid var(--fl-accent);
  }
  & .rv-color input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
    width: 100%;
    height: 100%;
    padding: 0;
  }
  & footer {
    margin-top: auto;
    border-top: 1px solid var(--fl-line);
    gap: 11px;
    padding-top: 16px;
  }
  & footer .fl-main {
    min-height: 42px;
  }
}
@media (max-width: 790px) {
  .vcp-collection .rv-editor {
    display: flex;
    flex-direction: column;
    min-height: 100%;
    height: auto;
    & .rv-board {
      flex: none;
      height: clamp(268px, 46dvh, 520px);
    }
    & .rv-paper {
      padding: 12px 14px;
      overflow: auto;
      overscroll-behavior: auto;
    }
    & .rv-side {
      flex: auto;
      border: 0;
      border-top: 1px solid var(--fl-line);
      overflow: visible;
    }
    & .rv-bar {
      padding: 8px 14px;
      gap: 4px;
    }
    & .rv-bar button {
      font-size: 12px;
      padding: 4px 7px;
    }
    & .rv-bar > span {
      font-size: 12px;
    }
    & .rv-main,
    & footer {
      gap: 12px;
      padding: 16px;
      grid-template-columns: minmax(0, 1fr);
    }
    & .rv-label :is(input, textarea, select) {
      font-size: 16px;
    }
    & footer {
      padding-bottom: max(16px, env(safe-area-inset-bottom));
    }
  }
}
.vcp-collection .rv-editor {
  & .fw-link {
    display: flex;
    gap: 8px;
    align-items: center;
    font-size: 13px;
    cursor: pointer;
  }
  & .fw-page {
    margin: auto;
  }
  & .fw-page[style*='width'] .fl-preview {
    width: 100%;
    max-width: none;
  }
  & .fw-size {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    padding: 10px 0 4px;
    font-size: 12px;
    color: var(--fl-muted);
    & .rv-switch {
      background: var(--fl-line);
    }
    & button {
      font-size: 12px;
      min-width: 60px;
    }
  }
  & .fw-palettes {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
    & button {
      font-weight: 600;
      padding: 5px;
    }
  }
  & .fw-fields {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  & .fw-fields input[type='color'] {
    height: 41px;
    padding: 3px;
  }
  & .fw-mats {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    & button {
      padding: 5px 7px;
      font-size: 13px;
      flex: auto;
    }
  }
  & .fw-chart-input {
    display: grid;
    gap: 12px;
  }
  & .fw-chart-input label:last-child {
    max-width: 34%;
  }
  &[data-studio] .rv-label select {
    font-size: 13px;
  }
  &[data-studio] .rv-main {
    gap: 12px;
    padding: 18px;
  }
  &[data-studio] .rv-paper {
    padding: 18px;
  }
  &[data-studio] .rv-bar {
    padding: 10px 16px;
    flex-wrap: wrap;
  }
}
@media (max-width: 790px) {
  .vcp-collection .rv-editor[data-studio] .rv-paper {
    overflow: auto;
  }
  .vcp-collection .rv-editor[data-studio] .rv-label select {
    font-size: 16px;
  }
  .vcp-collection .rv-editor[data-studio] .fw-size {
    padding: 6px;
  }
}
`;function Dn(e){let t=e.replace(/\s*· 新版(?: \d+)?$/,""),n=e.match(/· 新版(?: (\d+))?$/),r=n?" · 新版 "+(Number(n[1]||1)+1):" · 新版";return t.slice(0,80-r.length).replace(/[\uD800-\uDBFF]$/,"").trimEnd()+r}function jn(e){let{original:t,frame:n,engine:r,catalog:i,call:o,signal:a,authorize:l,save:u,libraryId:d,sessionId:f,back:y}=e,{workspace:p,stored:S}=e,[g,h]=s.useState("region"),[C,P]=s.useState(""),[O,E]=s.useState(!!p||!!S),[T]=s.useState(Ye.newId),[A,b]=s.useState([{frame:n,label:"原卡"}]),[v,R]=s.useState(0),k=A[v].frame,x=s.useMemo(()=>{let{root:c}=K(r,k),w=Z(c);return{root:c,items:w,marked:{...k,source:Mt(c,w)}}},[k,r]),[oe,G]=s.useState(""),F=x.items.find(c=>c.id===oe)||x.items.find(c=>c.region.kind==="title")||x.items[0],q=F?.region,ge=s.useMemo(()=>F?At(x.root,F):[],[x,F]),[ke,Pe]=s.useState(p?"manual":"agent"),[Oe,et]=s.useState(""),[se,Se]=s.useState(),[ae,ce]=s.useState(),[I,Re]=s.useState(),[z,Y]=s.useState(!1),[Ce,tt]=s.useState(""),[Ee,W]=s.useState(""),[M,ee]=s.useState(),H=s.useRef(),Fe=s.useRef(null),nt=s.useRef(null);s.useLayoutEffect(()=>{matchMedia("(pointer:coarse)").matches||nt.current?.focus({preventScroll:!0});let c=()=>{H.current?.abort(),H.current=void 0};return a.addEventListener("abort",c),()=>{a.removeEventListener("abort",c),c()}},[a]),s.useLayoutEffect(()=>{e.paused&&(H.current?.abort(),H.current=void 0,ee(void 0))},[e.paused]);let le=I?.frame||k,he=!!I||v>0,rt=s.useMemo(()=>p?.fresh?K(r,le).root.querySelector("h1,h2,h3")?.textContent?.trim().slice(0,80).replace(/[\uD800-\uDBFF]$/,"")||t.title:Dn(vt(t)),[p?.fresh,le,r,t]),nn=Ce.trim()||rt,te=!!ae&&!I||!!se,U=!!M||!!I||te,it=!!p&&(!!p.fresh||!t.designOrigin&&!t.origin&&!t.issue),rn=s.useMemo(()=>({source:le.source,name:Ce,linked:O,...te?{...se?{chart:se}:{input:ae},target:F?.id}:{}}),[le,Ce,O,te,ae,se,F]),ot=ft({libraryId:d,scope:f,blocked:e.paused},p?"workspace":"revision",JSON.stringify([p?.fresh||(S||p?t.id:t.key),(0,tn.fingerprint)(n.source)]),rn,(he||te)&&!e.paused,a,c=>{if(!c||typeof c!="object"||!("source"in c)||typeof c.source!="string"||!("name"in c)||typeof c.name!="string"||c.name.length>80||M)return!1;let w=K(r,{...n,source:c.source}),D=Z(w.root);if(!D.length)return!1;let j="target"in c?D.find(B=>B.id===c.target):void 0,ne,De;if("chart"in c){if(!it||!j||"input"in c||!jt(c.chart)||w.root.querySelector("[data-folio-bind]"))return!1;let{kind:B,metric:J,unit:pn,table:mn}=c.chart;De={kind:B,metric:J,unit:pn,table:mn}}if("input"in c){if(!j)return!1;let B=j.region,J=c.input;if(!J||J.kind!==B.kind)return!1;"text"in B&&"text"in J&&typeof J.text=="string"&&J.text.length<=(B.kind==="title"?120:800)?ne={kind:B.kind,text:J.text}:JSON.stringify(J)===JSON.stringify(B)&&B.kind==="illustration"?ne=B:ne=fe(B,J)}be(j?.id),"linked"in c&&typeof c.linked=="boolean"&&E(c.linked),h(De?"insert":"region"),Se(De),ne&&(ce(ne),Pe("manual"));let ct={frame:n,label:"原卡"},lt=w.frame.source===n.source;return b(lt?[ct]:[ct,{frame:w.frame,label:"恢复草稿"}]),tt(c.name),R(lt?0:1),!0});function be(c=""){W(""),Re(void 0),Y(!1),ce(void 0),et(""),Se(void 0),G(c)}function We(c){U||c===F?.id||!x.items.some(w=>w.id===c)||(be(c),Fe.current&&(Fe.current.scrollTop=0))}function He(c,w,D){if(!(z||M||I||ae||se&&w!=="图表"))try{let j=K(r,{...k,source:c});if(!Z(j.root).length)throw Error("请保留至少一个可编辑区域。");if(j.frame.source===k.source){We(D),se&&(Se(void 0),W(""));return}let ne=[...A.slice(1,v+1),{frame:j.frame,label:w}].slice(-16);b([A[0],...ne]),R(ne.length),be(D),g==="insert"&&h("region")}catch(j){W(me(j,"未能应用版式。"))}}s.useLayoutEffect(()=>{if(p)return p.insert.current=c=>{if(U||z)throw Error("请先完成当前选区的修改。");let w=x.root.cloneNode(!0);w.append(zt(r,c));let D=Z(w);if(D.length<=x.items.length)throw Error("此素材无法插入当前版式。");He(w.outerHTML,"插入素材",D[D.length-1].id),h("region")},()=>{p.insert.current=void 0}});async function on(){if(!p||!F||H.current||U||z||a.aborted)return;let c=H.current=new AbortController;ee("material"),W("");try{let w=K(r,qt(x.root,F)).frame;await l(),c.signal.throwIfAborted(),await p.retain(w,F.label,c.signal)}catch(w){c.signal.aborted||W(me(w,"无法保存素材。"))}finally{H.current===c&&(H.current=void 0,ee(void 0))}}function qe(c){U||!A[c]||(be(),R(c))}function st(c){let w=Ot(x.root,F,c),D=K(r,{...k,source:w}).frame;if(D.source===k.source)throw Error("没有可见修改，请换个要求。");Re({frame:D,label:Xe[q.kind],change:c}),Y(!1),W("")}async function sn(){if(!F||z||a.aborted||H.current||I)return;let c=H.current=new AbortController;ee("request"),W("");try{let w=await Bt({call:o,sessionId:f,libraryId:d,requestId:(0,Ye.newId)(),authorize:l,region:q,idea:Oe,signal:c.signal});H.current===c&&!c.signal.aborted&&st(w)}catch(w){c.signal.aborted||W(me(w,"未能获取修改建议。请重试或手动调整。"))}finally{H.current===c&&(H.current=void 0,ee(void 0))}}function an(){H.current?.abort(),H.current=void 0,ee(void 0)}function at(){I&&ce(I.change),Pe("manual"),W(""),Re(void 0),Y(!1)}function cn(){if(!(!q||M||I))try{st(ae||Ze(q))}catch(c){W(me(c,"请检查修改内容。"))}}function ln(){if(!I||M||z)return;let c=[...A.slice(1,v+1),{frame:I.frame,label:I.label}].slice(-16);b([A[0],...c]),R(c.length),be(F.id)}async function dn(){if(!he||z||te||H.current||a.aborted)return;let c=H.current=new AbortController;ee("save"),W("");try{let w=$t(t,T,nn,Date.now());if(!p?.fresh&&O&&(w.designFrom=t.designFrom||t.key,w.designParent=S||p?t.id:void 0,w.designOrigin=t.designOrigin||(S||p?void 0:t.origin)),p){let D=r.chartSources(K(r,le).root).map(j=>j.series);w.metrics=Array.from(new Set(D.map(j=>[j.metric,j.unit].filter(Boolean).join(" · ").trim().slice(0,120)).filter(Boolean))).slice(0,32),w.summary=Be(D).trim().slice(0,320)}await u(w,c.signal,le),ot.clear()}catch(w){c.signal.aborted||W(me(w,"未能保存新版，草稿已保留。"))}finally{H.current===c&&(H.current=void 0,ee(void 0))}}if(e.paused)return null;if(!F)return s.createElement("div",{className:"fl-empty",role:"status"},s.createElement($.Icon,{name:"locate",size:30}),s.createElement("strong",null,"这张卡没有可单独修改的区域"),s.createElement("p",null,"支持独立标题、正文、带颜色的内联 SVG 和原生图表。绑定字段请用「做下一期」更新。"),p&&s.createElement("button",{type:"button","data-workspace":"first-text",onClick:()=>{let c=x.root.cloneNode(!0),w=c.ownerDocument.createElement("p");w.textContent="补充一段文字。",c.append(w),He(c.outerHTML,"插入正文","r1")}},"添加一段正文"),v<A.length-1&&s.createElement("button",{type:"button",onClick:()=>qe(v+1)},"重做"),Ee&&s.createElement("p",{role:"alert"},Ee),s.createElement("button",{type:"button",onClick:y},"返回"));let un=!I&&!z,ze=z&&!I,fn=z?I?k:n:I?.frame||x.marked;return s.createElement("section",{className:"rv-editor","data-studio":!!p||void 0},s.createElement("style",null,en),s.createElement("div",{className:"rv-board"},s.createElement("div",{className:"rv-bar"},he?s.createElement("div",{className:"rv-switch",role:"group","aria-label":"查看修改"},s.createElement("button",{type:"button","data-revision":"before","aria-pressed":z,onClick:()=>Y(!0),disabled:!!M},I&&v?"修改前":"原卡"),s.createElement("button",{type:"button","data-revision":"after","aria-pressed":!z,onClick:()=>Y(!1),disabled:!!M},I?"修改预览":"当前稿")):s.createElement("span",null,s.createElement($.Icon,{name:"locate"}),"点选卡片中的区域"),s.createElement("div",{className:"rv-history"},s.createElement("button",{type:"button",disabled:!v||U,"data-revision":"undo",onClick:()=>qe(v-1),title:"撤销上一次保留的修改"},"撤销"),s.createElement("button",{type:"button",disabled:v===A.length-1||U,"data-revision":"redo",onClick:()=>qe(v+1)},"重做"))),p&&s.createElement("div",{className:"fw-size"},s.createElement("span",null,"画布预览"),s.createElement("div",{className:"rv-switch"},["","375","768"].map((c,w)=>s.createElement("button",{type:"button",key:c,"data-workspace":"width-"+c,"aria-pressed":C===c,onClick:()=>P(c)},["自适应","手机 375","平板 768"][w])))),s.createElement(Ut,{width:C,engine:r,catalog:i,call:o,target:F,select:We,folds:ge,frame:fn,editable:un&&!M})),s.createElement("div",{className:"rv-side",ref:Fe},ze&&s.createElement("div",{className:"rv-main"},s.createElement("div",{className:"rv-excerpt",role:"status"},s.createElement("span",null,"正在查看原卡"),s.createElement("p",null,"刚才的修改保留在当前稿中。切回当前稿后可继续编辑或保存新版。")),s.createElement("button",{type:"button","data-revision":"resume",className:"rv-try",onClick:()=>Y(!1)},"返回当前稿")),s.createElement("div",{className:"rv-main",hidden:ze},ot.banner,p&&s.createElement("div",{className:"rv-switch"},["region","layout","insert"].map((c,w)=>s.createElement("button",{type:"button",key:c,"data-workspace":c,"aria-pressed":g===c,disabled:U,onClick:()=>{h(c),W("")}},["选区","版式","素材"][w]))),s.createElement("label",{className:"rv-label"},"选中区域",s.createElement("select",{ref:nt,"data-revision":"region",disabled:U,value:F.id,onChange:c=>We(c.currentTarget.value)},x.items.map(c=>s.createElement("option",{key:c.id,value:c.id,"data-kind":c.region.kind},Xe[c.region.kind]," · ",c.label)))),p&&g==="insert"&&q.kind!=="chart"&&s.createElement("button",{type:"button","data-workspace":"retain",disabled:U||z,onClick:()=>{on()}},s.createElement($.Icon,{name:"folder"}),M==="material"?"保存中…":"把选区存为素材"),p&&g!=="region"?s.createElement(Vt,{root:x.root,target:F,landscape:p.landscape,change:He,error:W,insert:g==="insert",standalone:it,draft:se,locked:!!M,update:c=>{Se(c),W("")}}):s.createElement(s.Fragment,null,s.createElement("div",{className:"rv-excerpt","data-revision":"original"},s.createElement("span",null,I?"修改前":q.kind==="chart"?"图表类型":q.kind==="illustration"?"原色板":"原文"),s.createElement(Qe,{value:q})),I?s.createElement(s.Fragment,null,s.createElement("div",{className:"rv-excerpt rv-result","data-revision":"proposal",role:"status"},s.createElement("span",null,ke==="agent"?"Agent 建议":"手动调整"),s.createElement(Qe,{value:I.change})),s.createElement("div",{className:"rv-row"},s.createElement("button",{type:"button","data-revision":"adjust",onClick:at,disabled:!!M},s.createElement($.Icon,{name:"edit"}),"继续调整"),s.createElement("button",{type:"button","data-revision":"discard",onClick:()=>{Re(void 0),ce(void 0),Y(!1),W("")},disabled:!!M},"放弃这次修改")),s.createElement("button",{type:"button","data-revision":"keep",className:"rv-try",onClick:ln,disabled:!!M||z},s.createElement($.Icon,{name:"plus"}),"保留修改，继续选区")):s.createElement(s.Fragment,null,s.createElement("div",{className:"rv-switch rv-method",role:"group","aria-label":"修改方式"},s.createElement("button",{type:"button","data-revision":"agent","aria-pressed":ke==="agent",onClick:()=>{Pe("agent"),W("")},disabled:!!M||te},s.createElement($.Icon,{name:"spark"}),"Agent 建议"),s.createElement("button",{type:"button","data-revision":"manual","aria-pressed":ke==="manual",onClick:at,disabled:!!M},s.createElement($.Icon,{name:"edit"}),"手动调整")),ke==="agent"?s.createElement(s.Fragment,null,s.createElement("label",{className:"rv-label"},"修改要求",s.createElement("textarea",{"data-revision":"idea",placeholder:Zt[q.kind],rows:3,maxLength:800,value:Oe,disabled:!!M,onChange:c=>et(c.currentTarget.value)})),s.createElement("p",{className:"rv-caption"},s.createElement($.Icon,{name:"shield",size:14}),"只将上方",q.kind==="chart"?"图表类型":q.kind==="illustration"?"色板":"选中文字","和修改要求发送给当前会话的模型。",q.kind==="chart"?"不发送读数。":"不附加聊天记录。"),M==="request"?s.createElement("button",{type:"button","data-revision":"stop",className:"rv-try",onClick:an},s.createElement($.Icon,{name:"stop"}),"正在生成建议 · 停止"):s.createElement("button",{type:"button","data-revision":"ask",className:"rv-try",onClick:()=>{sn()},disabled:z||!Oe.trim()||!!M},s.createElement($.Icon,{name:"spark"}),"获取建议")):s.createElement(s.Fragment,null,s.createElement(Yt,{value:ae||Ze(q),change:c=>{ce(c),Y(!1),W("")}}),s.createElement("button",{type:"button","data-revision":"try",className:"rv-try",onClick:cn,disabled:!!M},s.createElement($.Icon,{name:"preview"}),"预览调整"),te&&s.createElement("div",{className:"rv-row rv-caption"},s.createElement("span",null,"请先预览这次调整。"),s.createElement("button",{type:"button",className:"fl-link","data-revision":"reset",onClick:()=>{ce(void 0),W("")}},"放弃调整")))),q.kind==="chart"&&s.createElement("p",{className:"rv-note"},p&&!t.issue?"点「素材」可编辑工作室插入的图表。":"这里仅改图表外观。更新读数请用「做下一期」。")),Ee&&s.createElement("p",{role:"alert",className:"fl-error"},Ee)),s.createElement("footer",{hidden:ze},he&&s.createElement("label",{className:"rv-label"},"新版名称",s.createElement("input",{"data-revision":"name",maxLength:80,placeholder:rt,value:Ce,disabled:!!M,onChange:c=>tt(c.currentTarget.value)})),p?.fresh?s.createElement("p",null,"保存到作品库，之后可继续修改和回看版本。"):s.createElement("label",{className:"fw-link"},s.createElement("input",{type:"checkbox","data-revision":"link",checked:O,disabled:!!M,onChange:c=>E(c.currentTarget.checked)}),S||p?"加入设计历史，保留版本关联":"保留设计来源，方便沿用到下一期"),!p?.fresh&&s.createElement("p",null,"另存独立作品，原卡和系列读数保持不变。"),s.createElement("button",{type:"button",className:"fl-main","data-revision":"save",disabled:!he||!!M||z||te,onClick:()=>{dn()}},s.createElement($.Icon,{name:"check"}),M==="save"?"正在保存…":p?.fresh?"保存作品":"确认并保存新版"))))}

return module.exports;
}
