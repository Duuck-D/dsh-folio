// Folio 1.0.1 | generated from src/revision/index.tsx | npm run build
export default function loadView(require) {
"use strict"; const module={exports:{}};
"use strict";var ir=Object.create;var Ee=Object.defineProperty;var or=Object.getOwnPropertyDescriptor;var sr=Object.getOwnPropertyNames;var ar=Object.getPrototypeOf,lr=Object.prototype.hasOwnProperty;var cr=(e,t)=>{for(var r in t)Ee(e,r,{get:t[r],enumerable:!0})},at=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of sr(t))!lr.call(e,i)&&i!==r&&Ee(e,i,{get:()=>t[i],enumerable:!(n=or(t,i))||n.enumerable});return e};var ie=(e,t,r)=>(r=e!=null?ir(ar(e)):{},at(t||!e||!e.__esModule?Ee(r,"default",{value:e,enumerable:!0}):r,e)),dr=e=>at(Ee({},"__esModule",{value:!0}),e);var Or={};cr(Or,{Editor:()=>Lr});module.exports=dr(Or);var o=ie(require("react"),1);var F=ie(require("react"),1);function oe(e){let t=2166136261,r=2654435769;for(let n=0;n<e.length;n++){let i=e.charCodeAt(n);t=Math.imul(t^i,16777619),r=Math.imul(r^i,2246822519)}return(t>>>0).toString(36)+"-"+(r>>>0).toString(36)}var ur=1024*1024;function fr(e){if(!e)return"";try{return sessionStorage.getItem(e)||""}catch{return""}}function lt(e,t,r,n,i,s,a){let c=e.blocked===!1&&e.libraryId&&typeof e.scope=="string"&&r?"dsh.dsh-folio.draft.v1."+oe(JSON.stringify([e.libraryId,e.scope,t,r])):"",u=F.useRef(c),d=c===u.current?c:"",[p,h]=F.useState(()=>fr(d)),[f,w]=F.useState(""),m=F.useRef(""),b=F.useCallback(()=>{if(d)try{sessionStorage.removeItem(d),m.current="",h(""),w("")}catch{w("浏览器未能清除临时草稿。")}},[d]),x=F.useRef(!1);function I(){x.current=!0,p||b()}F.useLayoutEffect(()=>{if(!(!d||p||s.aborted||x.current)){if(!i){m.current&&b();return}try{let R=JSON.stringify(n);if(R===m.current)return;if(R.length>ur)throw Error();sessionStorage.setItem(d,R),m.current=R,w("草稿暂存在本标签页")}catch{w("最新修改未能暂存，请及时保存。")}}},[d,p,n,i,s,b]);function V(){if(!(!d||s.aborted)){try{if(a(JSON.parse(p))){h(""),w("");return}}catch{}w("草稿与当前卡片不匹配，请忽略。")}}return{banner:d&&(p||f)?F.createElement("div",{className:"fo-autosave",role:"status",style:{display:"flex",gap:6,alignItems:"center",flexWrap:"wrap",fontSize:12,lineHeight:1.6}},p?F.createElement(F.Fragment,null,F.createElement("span",null,f||(i?"请先恢复或忽略旧稿，当前修改尚未暂存。":"本页有未保存的草稿")),F.createElement("button",{type:"button","data-draft":"resume",onClick:V},"恢复草稿"),F.createElement("button",{type:"button","data-draft":"discard",onClick:b},"忽略")):f):null,clear:I}}function se(e){if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(e))return NaN;let t=Number(e);return t===0&&/[1-9]/.test(e.split(/e/i,1)[0])?NaN:t}function Re(e){let t=e.map((i,s)=>i.time??s),r=e.some(i=>i.time!==void 0),n=r&&e.some((i,s)=>!Number.isFinite(i.time)||s>0&&t[s]<=t[s-1]);return{times:t,custom:r,invalid:n}}function Me(e){let t=[],r=[];for(let d of e.children){if(d.localName!=="span")return;let p=d.getAttribute("data-value"),h=d.textContent?.trim()||"";if(p===null){if(d.childElementCount)return;r.push(h||"第 "+(t.length+1)+" 项")}let f=p?.trim()||"",w=se(f),m=d.getAttribute("data-x"),b=d.getAttribute("data-previous"),x=b===null?void 0:se(b.trim());t.push({...x===void 0?{}:{previous:Number.isFinite(x)?x:null},raw:f,value:Number.isFinite(w)?w:null,time:m===null?void 0:se(m.trim()),label:h})}if(r.length===t.length||r.length&&e.querySelector('a,button,input,textarea,select,details,[role="button"]'))return;let n=e.hasAttribute("data-folio-trend"),{folioTrend:i,folioBars:s,folioMetric:a,folioAggregate:c,total:u}=e.dataset;return{omitted:r,series:{kind:n?"trend":"bars",unit:(n?i:s)?.trim()||"",metric:a?.trim()||"",sum:c==="sum",target:n||u===void 0?void 0:se(u.trim()),rows:t}}}function de(e){if(Number.isSafeInteger(e))return String(e);let t=Math.abs(e);return t>=1e12||t>0&&t<1e-5?e.toExponential(5).replace(/\.?0+e/,"e"):String(Number(e.toPrecision(10)))}function dt(e){return(e>0?"+":"")+de(e)}function be(e,t){return e+(t&&t!=="%"?" ":"")+t}var qe=/°[CF]|℃|℉|摄氏|华氏/i,ct=/[%％‰]|均值|平均|人均|比例|占比|中位|比率|百分|完成率|增速|温度|速度|指数|单价|率$|average|mean|ratio|percent/i;function ut(e){let{metric:t,unit:r,sum:n,target:i}=e;return n&&i===void 0&&!qe.test(r+t)&&!ct.test(r)&&!ct.test(t)}function Ae(e){let t=0,r=0n,n=0n;function i(s){let[a,c]=s.toString().split("e"),u=(a.split(".")[1]?.length||0)-Number(c||0);if(u>t){let d=10n**BigInt(u-t);r*=d,n*=d,t=u}return BigInt(a.replace(".",""))*10n**BigInt(t-u)}for(let[s,a]of e){let c=i(s);r+=c;let u=i(a);n+=u}return[r,n,n-r].map(s=>+(s+"e-"+t))}function ft(e,t){return Number.isSafeInteger(e)&&Number.isSafeInteger(t)?t-e:Ae([[e,t]])[2]}function $e(e){if(!(e.previous==null||e.value===null))return ft(e.previous,e.value)}function je(e,t){return e===void 0?"暂无可比读数":Number.isFinite(e)?e?(e>0?"比上期多 ":"比上期少 ")+be(de(Math.abs(e)),t==="%"?"个百分点":t):"与上期持平":"变化超出计算范围"}function pt(e){let t={},r=e.unit.replaceAll("％","%");t.unit=e.unit;let n=e.rows.filter(b=>b.value!==null),i=[],s=!1,a=-1/0,c=-1/0,u=[],d=[];for(let b of n){b.value>a&&(a=b.value,u.length=0),b.value===a&&u.push(b);let x=$e(b);if(x===void 0)continue;if(i.push([b.previous,b.value]),!Number.isFinite(x)){s=!0;continue}let I=Math.abs(x);I>c&&(c=I,d.length=0),c===I&&d.push(b)}let p=i.length<e.rows.length?"可比项":"";if(ut(e)){let b=Ae(n.map(I=>[0,I.value]))[1],x=Ae(i)[2];t.sum=n.length?Number.isFinite(b)?de(b):"超出范围":"—",t.delta=i.length?Number.isFinite(x)?dt(x):"超出范围":"—",t.change=i.length?Number.isFinite(x)?p+je(x,r):"超出计算范围":"暂无可比读数"}let h=b=>b.map(x=>x.label).join("、");t.max=u.length?de(a):"—",t["max-label"]=h(u)||"—";let f=qe.test(r+e.metric)||/[%‰]|温度|气温|指数|速度|单价|率$/.test(r+e.metric)||a<0,w=u.length?h(u)+(u.length>1?"并列最高":f?"最高":"最多")+"，"+be(de(a),r):"暂无读数";if(t["max-note"]=w+(u.length===1&&u[0].previous!=null?"，"+je($e(u[0]),r):""),s)return t["largest-change-label"]="—",t["largest-change"]="单项变化超出计算范围",t.highlights=w+"。"+t["largest-change"],t;t["largest-change-label"]=c>0?h(d):"—",t["largest-change"]=i.length?c?(p?"可比项中，":"")+h(d)+(d.length>1?"变化幅度并列最大":"变化最大，"+je($e(d[0]),r)):(p||"各项")+"均持平":"暂无可比读数";let m=u.length===d.length&&u.every((b,x)=>b===d[x]);return t.highlights=t["max-note"],i.length&&n.length>1&&(!c&&u.length===1&&u[0].previous!=null?t.highlights=w+"。"+t["largest-change"]:c>0&&m?t.highlights+="，"+(p?"在可比项中":"")+"变化幅度也"+(d.length>1?"并列":"")+"最大":t.highlights+="。"+t["largest-change"]),t}function pr(e){return!!e.raw&&e.value===null}function mr(e){let t=new Set;for(let r of e.rows){if(!r.label.trim()||t.has(r.label.trim()))return"标签为空或重复，请逐一核对。";if(pr(r))return r.label+" 的读数无效。缺失请留空。";t.add(r.label.trim())}return e.kind==="trend"&&Re(e.rows).invalid?"时间坐标需完整且严格递增。":""}function Be(e){return e.map(t=>{if(mr(t))return"";let r=pt(t),n=r.sum!==void 0,i=n?r.sum==="—"?"暂无读数":"合计 "+be(r.sum,t.unit):r["max-note"];return[t.metric,i,n&&r.change!=="暂无可比读数"?r.change:""].filter(Boolean).join(" · ")}).filter(Boolean).join(" / ")}function ue(){return Array.from(crypto.getRandomValues(new Uint8Array(16)),e=>e.toString(16).padStart(2,"0")).join("")}function mt(e){let t="第 "+e.issue+" 期";return e.issue&&e.title.endsWith(t)&&/[\s·]$/.test(e.title.slice(0,-t.length))&&e.title.slice(0,-t.length).replace(/[\s·]+$/,"")||e.title}function _e(e){return{...e,key:"local-"+e.id,...e.designFrom||e.designParent||e.designOrigin?{designFrom:void 0,designParent:void 0,designOrigin:void 0}:{},origin:void 0,parent:void 0,branch:void 0,series:void 0,sourceName:""}}var wr=/^data-(?:value|previous|total|x|folio-(?:bars|trend|metric|aggregate|issue|bind|item|for|key|static)|vcp-(?:style|preset|title|accent|grid|metric|mode|movement|number|soul|track))$/;function G(e,t){let r=e.staticCard(t.source,t.page,!0);for(let s of[r,...r.querySelectorAll("*")])for(let a of s.getAttributeNames())a.startsWith("data-")&&!wr.test(a)&&s.removeAttribute(a);let n=r.cloneNode(!0);for(let s of n.querySelectorAll("style"))s.remove();if(!n.textContent?.trim()&&!n.querySelector("svg,img[src],hr"))throw Error("这张卡需要脚本或外部资源，无法保存可阅读的静态副本。");let i=t.personal&&!/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(t.personal.css)?{label:t.personal.label,css:t.personal.css}:void 0;return{root:r,frame:{source:r.outerHTML,override:t.override||"",personal:i,streaming:!1,page:!1}}}function J(){throw Error("请选择支持的文字、插画或图表，并检查建议格式。")}function gt(e,t){return(!e||typeof e!="object"||Array.isArray(e)||![Object.prototype,null].includes(Object.getPrototypeOf(e))||Reflect.ownKeys(e).length!==t||!Object.hasOwn(e,"kind"))&&J(),e}function ht(e){return(typeof e!="string"||!/^#[\da-f]{6}$/i.test(e))&&J(),e.toUpperCase()}function bt(e){return(!Array.isArray(e)||!e.length||e.length>12||Object.keys(e).length!==e.length)&&J(),Array.from(e,ht)}function vt(e,t){return(typeof e!="string"||e.length>(t?120:800)||!/[^\s\p{Default_Ignorable_Code_Point}]/u.test(e)||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\p{Cs}]/u.test(e)||t&&/[\r\n\u2028\u2029]/.test(e)||/<\s*[a-z!/?]|[{}]|@import\b|\b(?:url|expression)\s*\(|\b(?:javascript|vbscript|data)\s*:/i.test(e)||/\b(?:on[a-z]+|style)\s*=|(?:^|[;\s])(?:color|background|font|display|position|transform|opacity|--[\w-]+)\s*:/i.test(e))&&J(),e.trim()}function ve(e){let t=gt(e,2),{kind:r}=t;if((r==="title"||r==="text")&&Object.hasOwn(t,"text"))return{kind:r,text:vt(t.text,r==="title")};if(r==="illustration"&&Object.hasOwn(t,"colors")){let n=bt(t.colors);return new Set(n).size!==n.length&&J(),{kind:r,colors:n}}return r==="chart"&&Object.hasOwn(t,"chart")&&(t.chart==="bars"||t.chart==="trend")?{kind:r,chart:t.chart}:J()}function fe(e,t){let r=ve(e),n=gt(t,r.kind==="chart"?3:2);if(n.kind!==r.kind&&J(),r.kind==="chart"){let{variant:i}=n;return(!Object.hasOwn(n,"color")||!Object.hasOwn(n,"variant")||i!=="solid"&&i!=="gradient"&&i!=="soft")&&J(),{kind:"chart",color:ht(n.color),variant:i}}if(r.kind==="illustration"){Object.hasOwn(n,"colors")||J();let i=bt(n.colors);if(i.length!==r.colors.length&&J(),i.some((s,a)=>s!==r.colors[a]))return{kind:"illustration",colors:i}}else{Object.hasOwn(n,"text")||J();let i=vt(n.text,r.kind==="title"),s=a=>a.normalize().replace(/\p{Default_Ignorable_Code_Point}/gu,"");if(s(i)!==s(r.text))return{kind:r.kind,text:i}}throw Error("建议与原内容相同，请换个要求重试。")}function yt(e){return/\sdata-folio-(?:bars|trend)(?=[\s=/>])/i.test(e)&&!/<style(?=[\s>])|\sstyle\s*=/i.test(e)}var Ne=new WeakMap,xt="data-folio-region",pe="[data-folio-bars],[data-folio-trend]",ye='h1,h2,h3,h4,h5,h6,[role="heading"],[data-vcp-title]',Ie="p,li,blockquote,dt,dd,caption,figcaption,summary",wt="style,script,pre,code,kbd,math,template,button,textarea,select,form,[hidden],[data-folio-bind],[data-value],[data-vcp-number],.mermaid";function kt(e,t){let r,n=e.ownerDocument.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let i=n.nextNode();i;i=n.nextNode()){if(!i.textContent?.trim())continue;let s=i.parentElement;if(!(s.closest("svg,"+pe+","+wt)||t&&s.closest("small"))){if(r)return;r=i}}return r}function kr(e){let t=e?.trim();if(!t)return;if(/^#[\da-f]{6}$/i.test(t))return t.toUpperCase();if(/^#[\da-f]{3}$/i.test(t))return"#"+[...t.slice(1)].map(n=>n+n).join("").toUpperCase();let r=/^rgb\(\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\s*\)$/i.exec(t);if(r&&r.slice(1).every(n=>Number(n)<256))return"#"+r.slice(1).map(n=>Number(n).toString(16).padStart(2,"0")).join("").toUpperCase()}function Z(e,t,r=0){let n=parseFloat(e.getAttribute(t)||"");return Number.isFinite(n)?Math.max(0,n):r}function Sr(e){return e.localName==="circle"?Z(e,"r")*2:e.localName==="ellipse"?2*Math.sqrt(Z(e,"rx")*Z(e,"ry")):e.localName==="rect"?Math.sqrt(Z(e,"width")*Z(e,"height")):e.localName==="g"||e.localName==="svg"?e.childElementCount*9:Math.min(220,(e.getAttribute("d")||e.getAttribute("points")||"").length)}function St(e,t){let r=new Map;for(let n of[e,...e.querySelectorAll("[fill],[stroke],[stop-color],[style]")]){if(n.closest("mask,clipPath"))continue;let i=n.style;for(let s of["fill","stroke","stop-color"]){let a=i.getPropertyValue(s),c=kr(a||n.getAttribute(s));if(!c)continue;let u=t?.get(c);if(u&&c!==u&&(a?i.setProperty(s,u,i.getPropertyPriority(s)):n.setAttribute(s,u)),t)continue;let d=Z(n,"opacity",1)*Z(n,s+"-opacity",1),p=(Sr(n)||6)*(s==="stroke"?.2:1);d>0&&r.set(c,(r.get(c)||0)+p*Math.min(d,1))}}return[...r].sort((n,i)=>i[1]-n[1]).slice(0,12).map(([n])=>n)}function Cr(e){let t=new Set,r=new Map;for(let n of e.querySelectorAll("svg[id],svg [id]")){let i=n.closest("svg");for(;i.parentElement?.closest("svg");)i=i.parentElement.closest("svg");let s=r.get(n.id);s&&s!==i&&(t.add(s),t.add(i)),r.set(n.id,i)}if(!r.size)return t;for(let n of[e,...e.querySelectorAll("*")]){let i=c=>{let u=r.get(c);u&&!u.contains(n)&&t.add(u)},s=n.getAttribute("href")||n.getAttribute("xlink:href");s?.startsWith("#")&&i(s.slice(1));let a=c=>{for(let u of c.matchAll(/url\(\s*['"]?#([\w.-]+)/gi))i(u[1])};for(let c of n.attributes)a(c.value);n.localName==="style"&&a(n.textContent||"")}return t}function Er(e){if(e.closest(wt)||e.parentElement?.closest(pe+",svg"))return;if(e.matches(pe)){let n=Me(e)?.series;if(!n?.rows.some(s=>s.value!==null)||n.kind==="trend"&&(n.rows.length<2||Re(n.rows).invalid))return;let i=n.kind==="bars"?"条形图":"趋势图";return{label:[n.metric,i].filter(Boolean).join(" · "),region:{kind:"chart",chart:n.kind}}}if(e.localName==="svg"){let n=e.getAttribute("aria-label")||e.querySelector("title")?.textContent;if(!n&&(e.parentElement?.closest(ye+",summary")||Z(e,"width",100)<=36&&Z(e,"height",100)<=36))return;let i=St(e);return i.length?{label:n?.trim()||"插画",region:{kind:"illustration",colors:i}}:void 0}let t=e.matches(ye);if(!t&&(!e.matches(Ie)&&e.childElementCount||e.parentElement?.closest(ye+","+Ie)||e.querySelector("[data-folio-bind],"+pe+","+ye+","+Ie)))return;let r=kt(e,t)?.data.trim();if(r)return{label:r,region:{kind:t?"title":"text",text:r}}}function X(e){let t={root:e,html:e.outerHTML},r=[],n=[pe,ye,Ie,"svg,div,span"].join(","),i=new Map,s=Cr(e);for(let[a,c]of[e,...e.querySelectorAll("*")].entries()){if(!c.matches(n)||s.has(c)||c===e&&c.matches(pe))continue;let u=Er(c);if(!u)continue;let d;try{d=ve(u.region)}catch{continue}let p=u.label.replace(/\s+/g," ").trim(),h=p.length>36?Array.from(p).slice(0,35).join("")+"…":p,f=(i.get(h)||0)+1;i.set(h,f);let w=f===1?h:h+" · "+f;d.kind==="illustration"&&Object.freeze(d.colors);let m=Object.freeze({id:"r"+(r.length+1),label:w,region:Object.freeze(d)});Ne.set(m,{source:t,index:a,element:c}),r.push(m)}return r}function Ct(e,t){return e.find(r=>Ne.get(r)?.element===t)}function Je(e){let t=e.outerHTML,r=e.cloneNode(!0),n=[r,...r.querySelectorAll("*")];for(let s of n)s.removeAttribute(xt);function i(s){let a=Ne.get(s);if(!a||a.source.root!==e||a.source.html!==t)throw Error("卡片已更新，请重新选择区域。");return n[a.index]}return{copy:r,resolve:i}}function Et(e,t){let r=Ne.get(t);if(!r||r.source.root!==e)return[];let{element:n}=r;return Array.from(e.querySelectorAll("details")).flatMap((s,a)=>s.contains(n)&&!s.querySelector(":scope > summary")?.contains(n)?[a]:[])}function Rt(e,t){let{copy:r,resolve:n}=Je(e);for(let i of t)n(i).setAttribute(xt,i.id);return r.outerHTML}function Rr(e,t,{color:r,variant:n}){!e.dataset.vcpStyle?.trim()&&yt(e.outerHTML)&&(e.dataset.vcpStyle="auto");let i=t.style,s=e.querySelector("style")||e.ownerDocument.createElement("style"),a=Array.from(t.classList).find(x=>/^folio-paint-\d+$/.test(x)&&i.getPropertyValue("--"+x+"-ink")&&s.textContent?.includes("#vcp-root ."+x+" ")&&e.querySelectorAll("."+x).length===1),c=!a;if(!a){let x=new Set(e.outerHTML.match(/folio-paint-\d+/g)),I=1;for(;x.has("folio-paint-"+I);)I++;a="folio-paint-"+I,t.classList.add(a)}let u=`color-mix(in srgb,${r} 68%,white)`,d=n==="soft"?u:r,p=n==="gradient"?`linear-gradient(90deg,${r},${u})`:d,h=n==="gradient"?`linear-gradient(transparent,color-mix(in srgb,${r} 12%,transparent))`:"none",f="--"+a;if(i.getPropertyValue(f+"-ink")===d&&i.getPropertyValue(f+"-fill")===p)throw Error("建议与图表原配色相同，请换个要求重试。");i.setProperty(f+"-ink",d),i.setProperty(f+"-fill",p);let w=t.hasAttribute("data-folio-trend");if(w&&i.setProperty(f+"-wash",h),!c)return;let m="#vcp-root ."+a,b=w?`
${m} [data-folio-graph] > svg > path{stroke:var(${f}-ink)!important}
${m} [data-folio-point]{background:var(${f}-fill)!important}
${m} [data-folio-graph]{background-image:var(${f}-wash)!important}`:`
${m} [data-folio-fill]{background:var(${f}-fill)!important}
${m} [data-folio-fill][data-negative]{background:repeating-linear-gradient(-45deg,var(${f}-ink) 0 4px,transparent 4px 6px)!important}`;s.append(b),s.parentElement||e.prepend(s)}function Mt(e,t,r){let{copy:n,resolve:i}=Je(e),s=i(t),a=fe(t.region,r);if(a.kind==="illustration"&&t.region.kind==="illustration")St(s,new Map(t.region.colors.map((c,u)=>[c,a.colors[u]])));else if(a.kind==="chart")Rr(n,s,a);else if("text"in a){let c=kt(s,a.kind==="title");c.data=c.data.replace(/\S[\s\S]*\S|\S/u,()=>a.text)}return n.outerHTML}function Te(e,t){let{copy:r,resolve:n}=Je(e);return{copy:r,element:n(t)}}function At(e){let t=e.cloneNode(!0);if(t.localName!=="svg"||t.namespaceURI!=="http://www.w3.org/2000/svg"||t.querySelector("style,foreignObject,[data-folio-bind]")||t.matches("[data-folio-bind]"))throw Error("含联动文字或独立样式表的插画，请保留完整卡片。");let r=new Map,n=[t,...t.querySelectorAll("*")],i="art-"+ue()+"-";for(let a of n){if(a.id){if(r.has(a.id))throw Error("插画存在重复标识，无法单独保存。");r.set(a.id,i+r.size),a.id=r.get(a.id)}a.removeAttribute("class"),a.removeAttribute("aria-labelledby"),a.removeAttribute("aria-describedby")}function s(a){let c=r.get(a);if(!c)throw Error("插画引用了外部图形，请保留完整卡片。");return"#"+c}for(let a of n)for(let c of a.attributes)c.localName==="href"&&c.value.startsWith("#")?c.value=s(c.value.slice(1)):/url\s*\(/i.test(c.value)&&(c.value=c.value.replace(/url\(\s*["']?#([^"'\s)]+)["']?\s*\)/gi,(u,d)=>"url("+s(d)+")"));return t.hasAttribute("viewBox")&&(t.removeAttribute("height"),t.style.width="100%",t.style.height="auto",t.style.display="block"),t}function It(e,t){let r=e.ownerDocument.createElement("div");if(r.id="vcp-root",r.style.padding="16px",t.region.kind==="illustration")r.append(At(Te(e,t).element));else if("text"in t.region){let n=r.ownerDocument.createElement(t.region.kind==="title"?"h2":"p");n.textContent=t.region.text,r.append(n)}else throw Error("图表请通过模板复用。");return{source:r.outerHTML,page:!1,streaming:!1,override:""}}function Nt(e,t){let r=G(e,t).root,n=r.firstElementChild;if(n&&r.childElementCount===1){if(n.localName==="svg")return At(n);if(n.matches("h2,p")&&!n.childElementCount&&n.textContent?.trim()){let i=r.ownerDocument.createElement(n.localName);return i.textContent=n.textContent,i}}throw Error("请选择只含一个标题、一段正文或一幅插画的素材。")}var v=ie(require("react"),1);var Ke=ie(require("react"),1);var Mr={sliders:"M4 7h7m5 0h4M4 17h3m5 0h8M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",poster:"M6 3h12v18H6zM6 11h12M9 7h6M9 15h3M9 18h6",shield:"M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5zM8.5 11.5l2.5 2.5 4.5-5",stack:"m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5",touch:"M9 12V5a2 2 0 0 1 4 0v5l5 1a3 3 0 0 1 2 3l-1 7H9l-6-8a2 2 0 0 1 3-2l3 3M5 6V5a6 6 0 0 1 2-4m9 0a6 6 0 0 1 2 4v1",star:"M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z",locate:"M7 4H4v4m13-4h3v4M7 20H4v-4m13 4h3v-4M7 12h10",bars:"M5 19v-7m7 7V4m7 15V9",trend:"m3 17 6-7 4 3 8-9m-6 0h6v6",export:"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",source:"m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",preview:"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0",compare:"M12 2v20M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4M16 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4M5 14v-4m14 6V8",copy:"M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2",refresh:"M20 10a8 8 0 1 0-1 7M20 4v6h-6",html:"M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10l-7-7v7h7M12 12v6m-3-3 3 3 3-3",png:"M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M3 17l5-5 4 4 4-5 5 6M8 9h.1",expand:"M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5",collapse:"M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5",down:"m6 9 6 6 6-6",next:"m9 6 6 6-6 6",close:"M6 6l12 12M6 18 18 6",play:"M6 4v16l13-8z",stop:"M5 5h14v14H5z",more:"M5 12h.5M12 12h.5M19 12h.5",check:"m4 12 5 5L20 6",plus:"M12 5v14M5 12h14",minus:"M5 12h14",search:"M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0m12 5 6 6",edit:"m4 16 13-13 4 4-13 13-5 1zM14 6l4 4",trash:"M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7",folder:"M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",spark:"M10 4c0 6-2 8-8 8 6 0 8 2 8 8 0-6 2-8 8-8-6 0-8-2-8-8ZM19 2v6m-3-3h6m-3 11v5m-2-2h4"};function z({name:e,size:t=16}){return Ke.createElement("svg",{width:t,height:t,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},Ke.createElement("path",{d:Mr[e]}))}var Ar=[["奶油纸","#fffdf7","#183c4b","#177b80"],["雾蓝","#eef4ff","#1d3765","#4462b9"],["暮色","#212944","#f9f4ec","#a9dfe2"],["松绿","#163d38","#fff5de","#8cdac2"],["樱桃","#fff2ed","#6c3042","#ac4261"]];function Lt(e){if(!e||typeof e!="object")return!1;let t=e;return(t.kind==="trend"||t.kind==="bars")&&typeof t.metric=="string"&&t.metric.length<=48&&typeof t.unit=="string"&&t.unit.length<=15&&typeof t.table=="string"&&t.table.length<=5e3}function Tt(e,t){return t.some(r=>e===r+"px")?e:""}function Ir({initial:e,create:t,draft:r,update:n}){let i=e&&Me(e)?.series,s={kind:i?.kind??"bars",metric:i?.metric??"阅读时长",unit:i?.unit??"分钟",table:i?.rows.map(m=>m.label+" "+m.raw).join(`
`)??`周一 25
周二 36
周三 42`},a=r??s,{kind:c,metric:u,unit:d,table:p}=a;function h(m){let b={...a,...m};n(b.kind===s.kind&&b.metric===s.metric&&b.unit===s.unit&&b.table===s.table?void 0:b)}let f=p.trim().split(/\r?\n/).map(m=>{let[,b,x]=/^(.*?)\s+([^\s]+)$/.exec(m.trim())||[];return[b?.trim(),x]}),w=!u.trim()||f.length<(c==="trend"?2:1)||f.length>60||new Set(f.map(([m])=>m)).size!==f.length||f.some(([m,b])=>!m||m.length>60||!Number.isFinite(se(b)));return v.createElement("div",{className:"fw-chart-input"},v.createElement("div",{className:"rv-switch"},["bars","trend"].map((m,b)=>v.createElement("button",{type:"button",key:m,onClick:()=>h({kind:m}),"aria-pressed":m===c,"data-workspace":m},v.createElement(z,{name:m}),["条形图","趋势图"][b]))),v.createElement("div",{className:"rv-row"},v.createElement("label",{className:"rv-label"},"指标",v.createElement("input",{value:u,maxLength:48,onChange:m=>h({metric:m.currentTarget.value})})),v.createElement("label",{className:"rv-label"},"单位",v.createElement("input",{value:d,maxLength:15,onChange:m=>h({unit:m.currentTarget.value})}))),v.createElement("label",{className:"rv-label"},"每行一个项目，用空格分隔读数",v.createElement("textarea",{rows:4,"data-workspace":"rows",value:p,maxLength:5e3,onChange:m=>h({table:m.currentTarget.value})})),w&&v.createElement("p",{className:"rv-note"},"请填写指标和互不重复的项目，最多 60 行。趋势图至少需要两个读数。"),v.createElement("button",{type:"button",disabled:w,className:"rv-try","data-workspace":"apply-chart",onClick:()=>t(c,u.trim(),d.trim(),f)},e?"更新图表":"插入图表"),r&&v.createElement("div",{className:"rv-row rv-caption"},v.createElement("span",null,"请先",e?"更新":"插入","图表。"),v.createElement("button",{type:"button",className:"fl-link","data-workspace":"reset-chart",onClick:()=>n(void 0)},"放弃图表修改")))}function Ot({root:e,target:t,change:r,error:n,insert:i,landscape:s,standalone:a,draft:c,update:u,locked:d}){let{copy:p,element:h}=Te(e,t),f="text"in t.region,w=h.parentElement===p&&!h.querySelector("[data-folio-bind]")&&!h.matches("[data-folio-bind]"),m=h.previousElementSibling,b=h.nextElementSibling,x=a&&!p.querySelector("[data-folio-bind]"),I=x&&t.region.kind==="chart"&&h.classList.contains("folio-native-plot")&&h instanceof HTMLElement?h:void 0;function V(g,k=t.id){r(p.outerHTML,g,k)}function S(g,k,E){(g==="card"?p:h).style.setProperty(k,E,"important"),V("调整版式")}function R(g){let k;if(g==="art"){let E=new DOMParser().parseFromString(s,"image/svg+xml");k=p.ownerDocument.importNode(E.documentElement,!0)}else k=p.ownerDocument.createElement(g==="title"?"h3":"p"),k.textContent=g==="title"?"小标题":"补充一段文字。";p.append(k),V("插入素材",X(p).at(-1)?.id)}function T(g,k,E,C){let _=I||p.ownerDocument.createElement("div");_.classList.add("folio-native-plot"),_.removeAttribute("data-folio-"+(g==="bars"?"trend":"bars")),_.setAttribute("data-folio-"+g,E),_.dataset.folioMetric=k,_.replaceChildren(...C.map(([Le,L])=>{let W=p.ownerDocument.createElement("span");return W.dataset.value=L,W.textContent=Le,W})),I||p.append(_),V("图表",I?t.id:X(p).at(-1)?.id)}function $(g){g===0&&h.remove(),g<0&&m.before(h),g>0&&b.after(h);let k=X(p);if(!k.length)return n("请至少保留一个可编辑区域。");let E=Ct(k,h);V("调整顺序",E?.id||k[0].id)}return i?v.createElement(v.Fragment,null,v.createElement("div",{className:"fw-mats"},["title","text","art"].map((g,k)=>v.createElement("button",{type:"button",key:g,disabled:d||!!c,"data-workspace":"add-"+g,onClick:()=>R(g)},v.createElement(z,{name:["edit","plus","png"][k]}),["标题","正文","海湾插画"][k]))),x?v.createElement("fieldset",{style:{border:0,padding:0,margin:0,minWidth:0},disabled:d},v.createElement(Ir,{initial:I,create:T,draft:c,update:u})):v.createElement("p",{className:"rv-note"},"保留已关联图表和文案的数据关系。更新读数可从作品详情做下一期。")):v.createElement(v.Fragment,null,v.createElement("div",{className:"rv-label"},"纸张与文字",v.createElement("div",{className:"fw-palettes"},Ar.map(([g,k,E,C])=>v.createElement("button",{type:"button","data-workspace":"palette",key:g,title:g,style:{background:k,color:E,borderColor:C},onClick:()=>{p.style.setProperty("background",k,"important"),p.style.setProperty("color",E,"important"),p.style.setProperty("--vcp-accent",C),V("纸张与文字")}},g)))),v.createElement("div",{className:"fw-fields"},[["边距","padding",[12,20,28,40,56]],["圆角","border-radius",[0,8,16,24,36]]].map(([g,k,E])=>v.createElement("label",{key:g,className:"rv-label"},g,v.createElement("select",{"data-workspace":k,value:Tt(p.style.getPropertyValue(k),E),onChange:C=>S("card",k,C.currentTarget.value)},v.createElement("option",{value:"",disabled:!0},"自定义"),E.map(C=>v.createElement("option",{value:C+"px",key:C},C," px")))))),v.createElement("div",{className:"rv-label"},"当前选区 · ",t.label),f&&v.createElement(v.Fragment,null,v.createElement("div",{className:"rv-switch"},["left","center","right"].map((g,k)=>v.createElement("button",{key:g,type:"button","aria-pressed":h.style.textAlign===g,"data-workspace":g,onClick:()=>S("target","text-align",g)},["左对齐","居中","右对齐"][k]))),v.createElement("div",{className:"fw-fields"},v.createElement("label",{className:"rv-label"},"字号",v.createElement("select",{value:Tt(h.style.fontSize,[13,14,16,18,20,24,28,32,36,42,48]),"data-workspace":"font",onChange:g=>S("target","font-size",g.currentTarget.value)},v.createElement("option",{value:"",disabled:!0},"自定义"),[13,14,16,18,20,24,28,32,36,42,48].map(g=>v.createElement("option",{key:g,value:g+"px"},g," px")))),v.createElement("label",{className:"rv-label"},"文字颜色",v.createElement("input",{type:"color","aria-label":"文字颜色","data-workspace":"ink",onChange:g=>S("target","color",g.currentTarget.value)})))),w&&v.createElement("div",{className:"rv-row"},v.createElement("button",{type:"button","data-workspace":"up",disabled:!m||m.matches("style"),onClick:()=>$(-1)},"上移"),v.createElement("button",{type:"button","data-workspace":"down",disabled:!b||b.matches("style"),onClick:()=>$(1)},"下移"),v.createElement("button",{type:"button",className:"fl-danger","data-workspace":"remove",disabled:!a||!x,onClick:()=>$(0)},"移除")),v.createElement("p",{className:"rv-note"},"单独指定过颜色的文字仍保留原色。复杂卡片只允许移动独立的顶层区域。"))}function me(e,t="操作失败，请重试"){return e instanceof Error?e.message:t}function Pt(e,t,r,n){let i=r.trim();if(!i||i.length>80)throw Error("请填写不超过 80 个字符的作品名称。");return{..._e({...e,id:t}),title:i,created:n,updated:n,revision:1,tags:[...e.tags],metrics:[...e.metrics]}}async function Ft(e){let{signal:t,call:r,authorize:n,libraryId:i,sessionId:s,requestId:a}=e;if(!i?.trim()||!s?.trim())throw Error("无法确认当前实例或会话，请重新打开。");let c=e.idea.trim(),u=ve(e.region);if(!c||c.length>800)throw Error("请填写不超过 800 个字符的修改要求。");t.throwIfAborted(),await n(),t.throwIfAborted();let d={libraryId:i,sessionId:s,requestId:a},p=()=>{r("cancel-revision",d).catch(()=>{})};t.addEventListener("abort",p,{once:!0});try{let h=await r("suggest-revision",{...d,region:u,idea:c},t);return t.throwIfAborted(),await n(),t.throwIfAborted(),fe(u,h)}finally{t.removeEventListener("abort",p)}}var Q=ie(require("react"),1);var j=ie(require("react"),1);async function Wt(e,t){let r=e.shadowRoot,n=r?.getElementById("vcp-root");if(!r||!n)return;let i=document.createElement("style");i.dataset.folioLayer="still",i.textContent="@layer folio-still { *,*::before,*::after,*::marker { animation:none!important;transition:none!important;scroll-behavior:auto!important } }",r.prepend(i);for(let s of[n,...n.querySelectorAll("[style]")])for(let a of Array.from(s.style||[]))/^(?:-webkit-)?(?:animation|transition)(?:-|$)/.test(a)&&s.style.removeProperty(a);for(let s of n.querySelectorAll("marquee")){let a=document.createElement("div");for(let c of s.attributes)/^(class|id|style|title|dir|lang|role|aria-[\w-]+)$/.test(c.name)&&a.setAttribute(c.name,c.value);a.append(...s.childNodes),s.replaceWith(a)}for(let s of n.querySelectorAll("img[src]"))if(/^data:image\/(?:gif|png|webp);base64,/i.test(s.src)){if(!/image\/gif;/i.test(s.src))try{let a=atob(s.src.slice(s.src.indexOf(",")+1));if(!a.includes("acTL")&&!a.includes("ANIM")&&!a.startsWith("GIF8"))continue}catch{}t.throwIfAborted(),s.loading="eager";try{await s.decode(),t.throwIfAborted();let{naturalWidth:a,naturalHeight:c}=s;if(!a||!c||a*c>16e6||Math.max(a,c)>16384)throw Error("图片过大。");let u=document.createElement("canvas");u.width=a,u.height=c;let d=u.getContext("2d");if(!d)throw Error("无法固定图片。");d.drawImage(s,0,0),s.src=u.toDataURL(),u.width=u.height=0,await s.decode()}catch{t.throwIfAborted(),s.alt||="此图片无法静态显示",s.removeAttribute("src")}}}function zt({frame:e,engine:t,catalog:r,call:n,handle:i,small:s}){let a=j.useRef(null),[c,u]=j.useState("");return j.useLayoutEffect(()=>{let d=a.current,p=t.mount(d,{call:n,reply:()=>!1},w=>u(w.failure||""),{readOnly:!0,collect:()=>{}}),h=new AbortController;p.update({...e,catalog:r,streaming:!0});let f=Promise.all([p.settle(),Wt(d,h.signal)]).then(()=>{});return f.catch(()=>{h.signal.aborted||u("静态预览暂时不可用。")}),i&&(i.current={host:d,surface:p,stable:f}),()=>{h.abort(),i&&(i.current=void 0),p.destroy()}},[e,t,r,n,i]),j.createElement(j.Fragment,null,j.createElement("div",{className:s?"fl-mini":"fl-preview",ref:a}),c&&j.createElement("p",{className:"fl-error",role:"alert"},c))}function Vt(e,t){if("text"in t.region){let r=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let n=r.nextNode();n;n=r.nextNode()){if(n.parentElement?.closest("svg,[data-folio-bind]")||n.textContent?.trim()!==t.region.text)continue;let i=document.createRange();i.selectNodeContents(n);let s=i.getBoundingClientRect();if(s.width&&s.height)return s}}return e.getBoundingClientRect()}function Ht({frame:e,width:t,target:r,select:n,editable:i,folds:s,...a}){let c=Q.useRef(),u=Q.useRef(n);return u.current=n,Q.useLayoutEffect(()=>{let d=c.current?.host,p=d?.shadowRoot;if(!d||!p)return;if(s.length){let S=p.querySelectorAll("details:not([data-folio-readings])");for(let $ of s)S[$]&&(S[$].open=!0);let R=d.closest(".rv-paper"),T=S[s[s.length-1]];R&&T&&(R.scrollTop+=T.getBoundingClientRect().top-R.getBoundingClientRect().top-12)}if(!i)return;let h=p.querySelector('[data-folio-region="'+r.id+'"]');if(!h)return;let f=document.createElement("style");f.textContent="#vcp-root{pointer-events:none!important}#vcp-root [data-folio-region],#vcp-root summary,#vcp-root[data-folio-region]{cursor:crosshair!important;pointer-events:auto!important}#vcp-root svg[data-folio-region]{pointer-events:bounding-box!important}[data-folio-region]:hover:not([data-revision-focus]){outline:2px dashed #86acff!important;outline-offset:-2px!important}";let w=document.createElement("div");w.setAttribute("aria-hidden","true"),w.setAttribute("data-revision-ring",""),w.style.cssText="position:absolute;pointer-events:none;z-index:2147483647;border-radius:5px;outline:2px solid #5982ff;box-shadow:0 0 0 3px #fffd,inset 0 0 0 1px #fff9";let m=document.createElement("div");m.style.cssText="position:absolute;inset:0;pointer-events:none;overflow:clip;contain:strict;z-index:2147483647",m.append(w),p.append(f,m),h.setAttribute("data-revision-focus","");let b=()=>{let S=Vt(h,r),R=d.getBoundingClientRect(),T=S.left-R.left+d.scrollLeft,$=S.top-R.top+d.scrollTop,g="text"in r.region?4:0,k=Math.max(3,T-g),E=Math.max(3,$-g),C=Math.min(d.clientWidth-3,T+S.width+g)-k,_=Math.min(d.clientHeight-3,$+S.height+g)-E;w.hidden=C<=0||_<=0||!S.width||!S.height,Object.assign(w.style,{left:k+"px",top:E+"px",width:C+"px",height:_+"px"})},x=new ResizeObserver(b);x.observe(d),x.observe(h),p.addEventListener("toggle",b,!0),b();let I=d.closest(".rv-paper");if(I){let S=Vt(h,r),R=I.getBoundingClientRect();(S.top<R.top||S.bottom>R.bottom)&&(I.scrollTop+=S.top-R.top-Math.max(12,(R.height-S.height)/2))}let V=S=>{if(!(S.target instanceof Element))return;let R=S.target.closest("[data-folio-region]"),T=R?.getAttribute("data-folio-region");T&&(R?.matches("summary")||S.preventDefault(),S.stopPropagation(),u.current(T))};return p.addEventListener("click",V,!0),()=>{x.disconnect(),p.removeEventListener("toggle",b,!0),p.removeEventListener("click",V,!0),h.removeAttribute("data-revision-focus"),f.remove(),m.remove()}},[e,r,i,s]),Q.createElement("div",{className:"rv-paper fl-paper"},Q.createElement("div",{className:"fw-page",style:t?{width:t+"px"}:void 0},Q.createElement(zt,{...a,handle:c,frame:e})))}var A=ie(require("react"),1),Ge={title:"标题",text:"正文",illustration:"插画",chart:"图表"},qt={title:"例如，改成一句温暖、简短的问候",text:"例如，语气更亲切，保留事实和数字",illustration:"例如，把海蓝色换成日落的暖色，保留明暗对比",chart:"例如，用深青色渐变突出数据"},$t={solid:"纯色",gradient:"渐变",soft:"柔和"};function Ue(e){return e.kind==="chart"?{kind:"chart",color:"#176F71",variant:"gradient"}:e}function Ze({value:e}){return"text"in e?A.createElement("p",{className:"rv-words"},e.text):"chart"in e?A.createElement("p",null,e.chart==="bars"?"条形图":"趋势图"):"colors"in e?A.createElement("div",{className:"rv-swatches"},e.colors.map((t,r)=>A.createElement("span",{key:r,style:{background:t},title:t,"aria-label":t,role:"img"}))):A.createElement("p",{className:"rv-chart-ink"},A.createElement("i",{style:{background:e.color}}),e.color," · ",$t[e.variant])}function Dt({value:e,label:t,change:r}){return A.createElement("label",{className:"rv-color",title:t+" · "+e},A.createElement("span",{style:{backgroundColor:e}}),A.createElement("input",{type:"color","data-revision":"color","aria-label":t,value:e,onChange:n=>r(n.currentTarget.value)}))}function jt({value:e,change:t}){if("text"in e){let r={value:e.text,"data-revision":"text",onChange:n=>t({...e,text:n.currentTarget.value})};return A.createElement("label",{className:"rv-label"},e.kind==="title"?"修改标题":"修改正文",e.kind==="title"?A.createElement("input",{...r,maxLength:120}):A.createElement("textarea",{...r,rows:4,maxLength:800}))}return e.kind==="illustration"?A.createElement("div",null,A.createElement("div",{className:"rv-label"},"点选要替换的颜色"),A.createElement("div",{className:"rv-palette"},e.colors.map((r,n)=>A.createElement(Dt,{key:n,label:"第 "+(n+1)+" 种颜色",value:r,change:i=>t({...e,colors:e.colors.map((s,a)=>n===a?i:s)})})))):A.createElement("div",{className:"rv-chart"},A.createElement("label",{className:"rv-label"},"图表样式",A.createElement("select",{"data-revision":"variant",value:e.variant,onChange:r=>t({...e,variant:r.currentTarget.value})},Object.entries($t).map(([r,n])=>A.createElement("option",{key:r,value:r},n)))),A.createElement("div",{className:"rv-label"},"主色",A.createElement(Dt,{label:"主色",value:e.color,change:r=>t({...e,color:r})})))}var Bt=`.vcp-collection .rv-editor {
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
`;function Tr(e){let t=e.replace(/\s*· 新版(?: \d+)?$/,""),r=e.match(/· 新版(?: (\d+))?$/),n=r?" · 新版 "+(Number(r[1]||1)+1):" · 新版";return t.slice(0,80-n.length).replace(/[\uD800-\uDBFF]$/,"").trimEnd()+n}function Lr(e){let{original:t,frame:r,engine:n,catalog:i,call:s,signal:a,authorize:c,save:u,libraryId:d,sessionId:p,back:h}=e,{workspace:f,stored:w}=e,[m,b]=o.useState("region"),[x,I]=o.useState(""),[V,S]=o.useState(!!f||!!w),[R]=o.useState(ue),[T,$]=o.useState([{frame:r,label:"原卡"}]),[g,k]=o.useState(0),E=T[g].frame,C=o.useMemo(()=>{let{root:l}=G(n,E),y=X(l);return{root:l,items:y,marked:{...E,source:Rt(l,y)}}},[E,n]),[_,Le]=o.useState(""),L=C.items.find(l=>l.id===_)||C.items.find(l=>l.region.kind==="title")||C.items[0],W=L?.region,_t=o.useMemo(()=>L?Et(C.root,L):[],[C,L]),[xe,Oe]=o.useState(f?"manual":"agent"),[Pe,Xe]=o.useState(""),[ne,we]=o.useState(),[ae,le]=o.useState(),[N,ke]=o.useState(),[H,Y]=o.useState(!1),[Se,Qe]=o.useState(""),[Ce,O]=o.useState(""),[M,ee]=o.useState(),P=o.useRef(),Fe=o.useRef(null),Ye=o.useRef(null);o.useLayoutEffect(()=>{matchMedia("(pointer:coarse)").matches||Ye.current?.focus({preventScroll:!0});let l=()=>{P.current?.abort(),P.current=void 0};return a.addEventListener("abort",l),()=>{a.removeEventListener("abort",l),l()}},[a]),o.useLayoutEffect(()=>{e.paused&&(P.current?.abort(),P.current=void 0,ee(void 0))},[e.paused]);let ce=N?.frame||E,ge=!!N||g>0,et=o.useMemo(()=>f?.fresh?G(n,ce).root.querySelector("h1,h2,h3")?.textContent?.trim().slice(0,80).replace(/[\uD800-\uDBFF]$/,"")||t.title:Tr(mt(t)),[f?.fresh,ce,n,t]),Jt=Se.trim()||et,te=!!ae&&!N||!!ne,U=!!M||!!N||te,tt=!!f&&(!!f.fresh||!t.designOrigin&&!t.origin&&!t.issue),Kt=o.useMemo(()=>({source:ce.source,name:Se,linked:V,...te?{...ne?{chart:ne}:{input:ae},target:L?.id}:{}}),[ce,Se,V,te,ae,ne,L]),rt=lt({libraryId:d,scope:p,blocked:e.paused},f?"workspace":"revision",JSON.stringify([f?.fresh||(w||f?t.id:t.key),oe(r.source)]),Kt,(ge||te)&&!e.paused,a,l=>{if(!l||typeof l!="object"||!("source"in l)||typeof l.source!="string"||!("name"in l)||typeof l.name!="string"||l.name.length>80||M)return!1;let y=G(n,{...r,source:l.source}),D=X(y.root);if(!D.length)return!1;let q="target"in l?D.find(B=>B.id===l.target):void 0,re,De;if("chart"in l){if(!tt||!q||"input"in l||!Lt(l.chart)||y.root.querySelector("[data-folio-bind]"))return!1;let{kind:B,metric:K,unit:rr,table:nr}=l.chart;De={kind:B,metric:K,unit:rr,table:nr}}if("input"in l){if(!q)return!1;let B=q.region,K=l.input;if(!K||K.kind!==B.kind)return!1;"text"in B&&"text"in K&&typeof K.text=="string"&&K.text.length<=(B.kind==="title"?120:800)?re={kind:B.kind,text:K.text}:JSON.stringify(K)===JSON.stringify(B)&&B.kind==="illustration"?re=B:re=fe(B,K)}he(q?.id),"linked"in l&&typeof l.linked=="boolean"&&S(l.linked),b(De?"insert":"region"),we(De),re&&(le(re),Oe("manual"));let ot={frame:r,label:"原卡"},st=y.frame.source===r.source;return $(st?[ot]:[ot,{frame:y.frame,label:"恢复草稿"}]),Qe(l.name),k(st?0:1),!0});function he(l=""){O(""),ke(void 0),Y(!1),le(void 0),Xe(""),we(void 0),Le(l)}function We(l){U||l===L?.id||!C.items.some(y=>y.id===l)||(he(l),Fe.current&&(Fe.current.scrollTop=0))}function ze(l,y,D){if(!(H||M||N||ae||ne&&y!=="图表"))try{let q=G(n,{...E,source:l});if(!X(q.root).length)throw Error("请保留至少一个可编辑区域。");if(q.frame.source===E.source){We(D),ne&&(we(void 0),O(""));return}let re=[...T.slice(1,g+1),{frame:q.frame,label:y}].slice(-16);$([T[0],...re]),k(re.length),he(D),m==="insert"&&b("region")}catch(q){O(me(q,"未能应用版式。"))}}o.useLayoutEffect(()=>{if(f)return f.insert.current=l=>{if(U||H)throw Error("请先完成当前选区的修改。");let y=C.root.cloneNode(!0);y.append(Nt(n,l));let D=X(y);if(D.length<=C.items.length)throw Error("此素材无法插入当前版式。");ze(y.outerHTML,"插入素材",D[D.length-1].id),b("region")},()=>{f.insert.current=void 0}});async function Gt(){if(!f||!L||P.current||U||H||a.aborted)return;let l=P.current=new AbortController;ee("material"),O("");try{let y=G(n,It(C.root,L)).frame;await c(),l.signal.throwIfAborted(),await f.retain(y,L.label,l.signal)}catch(y){l.signal.aborted||O(me(y,"无法保存素材。"))}finally{P.current===l&&(P.current=void 0,ee(void 0))}}function Ve(l){U||!T[l]||(he(),k(l))}function nt(l){let y=Mt(C.root,L,l),D=G(n,{...E,source:y}).frame;if(D.source===E.source)throw Error("没有可见修改，请换个要求。");ke({frame:D,label:Ge[W.kind],change:l}),Y(!1),O("")}async function Ut(){if(!L||H||a.aborted||P.current||N)return;let l=P.current=new AbortController;ee("request"),O("");try{let y=await Ft({call:s,sessionId:p,libraryId:d,requestId:ue(),authorize:c,region:W,idea:Pe,signal:l.signal});P.current===l&&!l.signal.aborted&&nt(y)}catch(y){l.signal.aborted||O(me(y,"未能获取修改建议。请重试或手动调整。"))}finally{P.current===l&&(P.current=void 0,ee(void 0))}}function Zt(){P.current?.abort(),P.current=void 0,ee(void 0)}function it(){N&&le(N.change),Oe("manual"),O(""),ke(void 0),Y(!1)}function Xt(){if(!(!W||M||N))try{nt(ae||Ue(W))}catch(l){O(me(l,"请检查修改内容。"))}}function Qt(){if(!N||M||H)return;let l=[...T.slice(1,g+1),{frame:N.frame,label:N.label}].slice(-16);$([T[0],...l]),k(l.length),he(L.id)}async function Yt(){if(!ge||H||te||P.current||a.aborted)return;let l=P.current=new AbortController;ee("save"),O("");try{let y=Pt(t,R,Jt,Date.now());if(!f?.fresh&&V&&(y.designFrom=t.designFrom||t.key,y.designParent=w||f?t.id:void 0,y.designOrigin=t.designOrigin||(w||f?void 0:t.origin)),f){let D=n.chartSources(G(n,ce).root).map(q=>q.series);y.metrics=Array.from(new Set(D.map(q=>[q.metric,q.unit].filter(Boolean).join(" · ").trim().slice(0,120)).filter(Boolean))).slice(0,32),y.summary=Be(D).trim().slice(0,320)}await u(y,l.signal,ce),rt.clear()}catch(y){l.signal.aborted||O(me(y,"未能保存新版，草稿已保留。"))}finally{P.current===l&&(P.current=void 0,ee(void 0))}}if(e.paused)return null;if(!L)return o.createElement("div",{className:"fl-empty",role:"status"},o.createElement(z,{name:"locate",size:30}),o.createElement("strong",null,"这张卡没有可单独修改的区域"),o.createElement("p",null,"支持独立标题、正文、带颜色的内联 SVG 和原生图表。绑定字段请用「做下一期」更新。"),f&&o.createElement("button",{type:"button","data-workspace":"first-text",onClick:()=>{let l=C.root.cloneNode(!0),y=l.ownerDocument.createElement("p");y.textContent="补充一段文字。",l.append(y),ze(l.outerHTML,"插入正文","r1")}},"添加一段正文"),g<T.length-1&&o.createElement("button",{type:"button",onClick:()=>Ve(g+1)},"重做"),Ce&&o.createElement("p",{role:"alert"},Ce),o.createElement("button",{type:"button",onClick:h},"返回"));let er=!N&&!H,He=H&&!N,tr=H?N?E:r:N?.frame||C.marked;return o.createElement("section",{className:"rv-editor","data-studio":!!f||void 0},o.createElement("style",null,Bt),o.createElement("div",{className:"rv-board"},o.createElement("div",{className:"rv-bar"},ge?o.createElement("div",{className:"rv-switch",role:"group","aria-label":"查看修改"},o.createElement("button",{type:"button","data-revision":"before","aria-pressed":H,onClick:()=>Y(!0),disabled:!!M},N&&g?"修改前":"原卡"),o.createElement("button",{type:"button","data-revision":"after","aria-pressed":!H,onClick:()=>Y(!1),disabled:!!M},N?"修改预览":"当前稿")):o.createElement("span",null,o.createElement(z,{name:"locate"}),"点选卡片中的区域"),o.createElement("div",{className:"rv-history"},o.createElement("button",{type:"button",disabled:!g||U,"data-revision":"undo",onClick:()=>Ve(g-1),title:"撤销上一次保留的修改"},"撤销"),o.createElement("button",{type:"button",disabled:g===T.length-1||U,"data-revision":"redo",onClick:()=>Ve(g+1)},"重做"))),f&&o.createElement("div",{className:"fw-size"},o.createElement("span",null,"画布预览"),o.createElement("div",{className:"rv-switch"},["","375","768"].map((l,y)=>o.createElement("button",{type:"button",key:l,"data-workspace":"width-"+l,"aria-pressed":x===l,onClick:()=>I(l)},["自适应","手机 375","平板 768"][y])))),o.createElement(Ht,{width:x,engine:n,catalog:i,call:s,target:L,select:We,folds:_t,frame:tr,editable:er&&!M})),o.createElement("div",{className:"rv-side",ref:Fe},He&&o.createElement("div",{className:"rv-main"},o.createElement("div",{className:"rv-excerpt",role:"status"},o.createElement("span",null,"正在查看原卡"),o.createElement("p",null,"刚才的修改保留在当前稿中。切回当前稿后可继续编辑或保存新版。")),o.createElement("button",{type:"button","data-revision":"resume",className:"rv-try",onClick:()=>Y(!1)},"返回当前稿")),o.createElement("div",{className:"rv-main",hidden:He},rt.banner,f&&o.createElement("div",{className:"rv-switch"},["region","layout","insert"].map((l,y)=>o.createElement("button",{type:"button",key:l,"data-workspace":l,"aria-pressed":m===l,disabled:U,onClick:()=>{b(l),O("")}},["选区","版式","素材"][y]))),o.createElement("label",{className:"rv-label"},"选中区域",o.createElement("select",{ref:Ye,"data-revision":"region",disabled:U,value:L.id,onChange:l=>We(l.currentTarget.value)},C.items.map(l=>o.createElement("option",{key:l.id,value:l.id,"data-kind":l.region.kind},Ge[l.region.kind]," · ",l.label)))),f&&m==="insert"&&W.kind!=="chart"&&o.createElement("button",{type:"button","data-workspace":"retain",disabled:U||H,onClick:()=>{Gt()}},o.createElement(z,{name:"folder"}),M==="material"?"保存中…":"把选区存为素材"),f&&m!=="region"?o.createElement(Ot,{root:C.root,target:L,landscape:f.landscape,change:ze,error:O,insert:m==="insert",standalone:tt,draft:ne,locked:!!M,update:l=>{we(l),O("")}}):o.createElement(o.Fragment,null,o.createElement("div",{className:"rv-excerpt","data-revision":"original"},o.createElement("span",null,N?"修改前":W.kind==="chart"?"图表类型":W.kind==="illustration"?"原色板":"原文"),o.createElement(Ze,{value:W})),N?o.createElement(o.Fragment,null,o.createElement("div",{className:"rv-excerpt rv-result","data-revision":"proposal",role:"status"},o.createElement("span",null,xe==="agent"?"Agent 建议":"手动调整"),o.createElement(Ze,{value:N.change})),o.createElement("div",{className:"rv-row"},o.createElement("button",{type:"button","data-revision":"adjust",onClick:it,disabled:!!M},o.createElement(z,{name:"edit"}),"继续调整"),o.createElement("button",{type:"button","data-revision":"discard",onClick:()=>{ke(void 0),le(void 0),Y(!1),O("")},disabled:!!M},"放弃这次修改")),o.createElement("button",{type:"button","data-revision":"keep",className:"rv-try",onClick:Qt,disabled:!!M||H},o.createElement(z,{name:"plus"}),"保留修改，继续选区")):o.createElement(o.Fragment,null,o.createElement("div",{className:"rv-switch rv-method",role:"group","aria-label":"修改方式"},o.createElement("button",{type:"button","data-revision":"agent","aria-pressed":xe==="agent",onClick:()=>{Oe("agent"),O("")},disabled:!!M||te},o.createElement(z,{name:"spark"}),"Agent 建议"),o.createElement("button",{type:"button","data-revision":"manual","aria-pressed":xe==="manual",onClick:it,disabled:!!M},o.createElement(z,{name:"edit"}),"手动调整")),xe==="agent"?o.createElement(o.Fragment,null,o.createElement("label",{className:"rv-label"},"修改要求",o.createElement("textarea",{"data-revision":"idea",placeholder:qt[W.kind],rows:3,maxLength:800,value:Pe,disabled:!!M,onChange:l=>Xe(l.currentTarget.value)})),o.createElement("p",{className:"rv-caption"},o.createElement(z,{name:"shield",size:14}),"只将上方",W.kind==="chart"?"图表类型":W.kind==="illustration"?"色板":"选中文字","和修改要求发送给当前会话的模型。",W.kind==="chart"?"不发送读数。":"不附加聊天记录。"),M==="request"?o.createElement("button",{type:"button","data-revision":"stop",className:"rv-try",onClick:Zt},o.createElement(z,{name:"stop"}),"正在生成建议 · 停止"):o.createElement("button",{type:"button","data-revision":"ask",className:"rv-try",onClick:()=>{Ut()},disabled:H||!Pe.trim()||!!M},o.createElement(z,{name:"spark"}),"获取建议")):o.createElement(o.Fragment,null,o.createElement(jt,{value:ae||Ue(W),change:l=>{le(l),Y(!1),O("")}}),o.createElement("button",{type:"button","data-revision":"try",className:"rv-try",onClick:Xt,disabled:!!M},o.createElement(z,{name:"preview"}),"预览调整"),te&&o.createElement("div",{className:"rv-row rv-caption"},o.createElement("span",null,"请先预览这次调整。"),o.createElement("button",{type:"button",className:"fl-link","data-revision":"reset",onClick:()=>{le(void 0),O("")}},"放弃调整")))),W.kind==="chart"&&o.createElement("p",{className:"rv-note"},f&&!t.issue?"点「素材」可编辑工作室插入的图表。":"这里仅改图表外观。更新读数请用「做下一期」。")),Ce&&o.createElement("p",{role:"alert",className:"fl-error"},Ce)),o.createElement("footer",{hidden:He},ge&&o.createElement("label",{className:"rv-label"},"新版名称",o.createElement("input",{"data-revision":"name",maxLength:80,placeholder:et,value:Se,disabled:!!M,onChange:l=>Qe(l.currentTarget.value)})),f?.fresh?o.createElement("p",null,"保存到作品库，之后可继续修改和回看版本。"):o.createElement("label",{className:"fw-link"},o.createElement("input",{type:"checkbox","data-revision":"link",checked:V,disabled:!!M,onChange:l=>S(l.currentTarget.checked)}),w||f?"加入设计历史，保留版本关联":"保留设计来源，方便沿用到下一期"),!f?.fresh&&o.createElement("p",null,"另存独立作品，原卡和系列读数保持不变。"),o.createElement("button",{type:"button",className:"fl-main","data-revision":"save",disabled:!ge||!!M||H||te,onClick:()=>{Yt()}},o.createElement(z,{name:"check"}),M==="save"?"正在保存…":f?.fresh?"保存作品":"确认并保存新版"))))}

return module.exports;
}
