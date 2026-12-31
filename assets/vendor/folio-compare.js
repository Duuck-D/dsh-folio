// Folio 1.0.0 | generated from src/compare/index.ts | npm run build

function Ee(e,t="操作失败，请重试"){return e instanceof Error?e.message:t}function W(e){if(Number.isSafeInteger(e))return String(e);let t=Math.abs(e);return t>=1e12||t>0&&t<1e-5?e.toExponential(5).replace(/\.?0+e/,"e"):String(Number(e.toPrecision(10)))}function oe(e){return(e>0?"+":"")+W(e)}function G(e,t=!1){let n=Math.abs(e)>=.01&&Math.abs(e)<1e9?Number(e.toFixed(2)):e;return t?oe(n):W(n)}function Y(e,t){return e+(t&&t!=="%"?" ":"")+t}var ue=/°[CF]|℃|℉|摄氏|华氏/i,Te=/[%％‰]|均值|平均|人均|比例|占比|中位|比率|百分|完成率|增速|温度|速度|指数|单价|率$|average|mean|ratio|percent/i;function me(e){let{metric:t,unit:n,sum:o,target:r}=e;return o&&r===void 0&&!ue.test(n+t)&&!Te.test(n)&&!Te.test(t)}function ge(e){let t=0,n=0n,o=0n;function r(s){let[c,l]=s.toString().split("e"),b=(c.split(".")[1]?.length||0)-Number(l||0);if(b>t){let a=10n**BigInt(b-t);n*=a,o*=a,t=b}return BigInt(c.replace(".",""))*10n**BigInt(t-b)}for(let[s,c]of e){let l=r(s);n+=l;let b=r(c);o+=b}return[n,o,o-n].map(s=>+(s+"e-"+t))}function ze(e,t){return Number.isSafeInteger(e)&&Number.isSafeInteger(t)?t-e:ge([[e,t]])[2]}function J(e,t,n){if(t===n)return .5;let o=n-t;if(Number.isFinite(o))return(e-t)/o;let r=Math.max(Math.abs(n),Math.abs(t));return(e/r-t/r)/(n/r-t/r)}function be(e){let t=e.map((r,s)=>r.time??s),n=e.some(r=>r.time!==void 0),o=n&&e.some((r,s)=>!Number.isFinite(r.time)||s>0&&t[s]<=t[s-1]);return{times:t,custom:n,invalid:o}}function ie(e,t){let n=0,o=e.length-1;for(;n<o;){let r=Math.floor((n+o)/2);e[r].x<t?n=r+1:o=r}return n>0&&t-e[n-1].x<=e[n].x-t?n-1:n}function Ne(e){let t=new Map;for(let n of e){if(!n.label||t.has(n.label))return;t.set(n.label,n)}return t}function Ye(e,t,n){let o=be(t.rows),r=be(n.rows);if(o.invalid||r.invalid)return"时间坐标需完整且严格递增。";if(o.custom!==r.custom)return"只有一张卡指定了时间坐标，无法对齐时间轴。";if(o.custom){let a=new Set;for(let{a:x,b:m}of e){let h=(x??m).time;if(x&&m&&x.time!==m.time||a.has(h))return"时间坐标与标签不一致，无法对齐时间轴。";a.add(h)}return e.sort((x,m)=>(x.a??x.b).time-(m.a??m.b).time)}let s=new Map(e.map(a=>[a.label,a])),c=[],l=0,b=0;for(;l<t.rows.length||b<n.rows.length;){let a=s.get(t.rows[l]?.label),x=s.get(n.rows[b]?.label);if(a&&a===x)c.push(a),l++,b++;else if(a&&!a.b&&(!x||x.a))c.push(a),l++;else if(x&&!x.a&&(!a||a.b))c.push(x),b++;else return"时间点顺序冲突或不明确，无法对齐时间轴。"}return c}function ae(e){return Number.isFinite(e)?e:void 0}function he(e,t){return e.a?e.b?e.a.value===null||e.b.value===null?"缺失":e.delta===void 0?"超出计算范围":e.delta?Y(oe(e.delta),t==="%"?"个百分点":t):"持平":"仅基准卡":"仅对比卡"}function He(e){return e.target!==void 0&&Number.isFinite(e.target)&&e.target>0&&!e.rows.some(t=>t.value!==null&&t.value<0)}function Le(e){return e.a?.value!=null&&e.b?.value!=null}function Pe(e){return ge(e.map(t=>[t.a.value,t.b.value]))}function Ue(e,t){let n=[];for(let o of[1,-1]){let r=e.filter(l=>l.delta!==void 0&&l.delta*o>0);if(!r.length||r.length>3)return;let s=r.map(l=>l.label).join("、");if(s.length>14)return;let c=Math.abs(Pe(r)[2]);if(!Number.isFinite(c))return;n.push(s+(r.length>1?"合计":"")+(o>0?"多 ":"少 ")+Y(W(c),t))}return n.join("，")}function se(e,t,n=!1){if(!e)return"持平";let o=n?e>0?"比基准高 ":"比基准低 ":e>0?"增加 ":"减少 ",r=t==="%"?G(Math.abs(e)):W(Math.abs(e));return o+Y(r,t==="%"?"个百分点":t)}function Xe(e,t){let{rows:n,count:o,metric:r,unit:s}=e,c=n.filter(Le),l=c.length>o,b=o===n.length?"共 "+o+" 项":(l?"可逐项计算 ":"仅比较 ")+o+" / "+n.length+" 项",a,x=0,m=0,h;for(let f of n)f.delta!==void 0&&(f.points!==void 0&&(!h||Math.abs(f.points)>Math.abs(h.points))&&(h=f),f.delta>0&&x++,f.delta<0&&m++,(!a||Math.abs(f.delta)>Math.abs(a.delta))&&(a=f));let k=[b],u="";if(t&&c.length>1){let[f,w,g]=Pe(c);u=(c.length===n.length?"合计":"可比项合计")+(Number.isFinite(g)?se(g,s):"变化超出计算范围"),Number.isFinite(f)&&Number.isFinite(w)&&k.unshift(Y(W(f),s)+" → "+Y(W(w),s)),l&&k.push("合计包含 "+c.length+" 项配对读数")}if(l)u?k.push("部分单项变化超出计算范围"):u="部分单项变化超出计算范围";else if(h&&(h.points||!a?.delta))u=h.label+"实际值"+se(h.delta,s)+"，完成率"+se(h.points,"%"),k.unshift("完成率 "+G(h.progress[0])+"% → "+G(h.progress[1])+"%");else if(a?.delta){let f=a.label+(r&&!a.label.includes(r)?(e.kind==="trend"?" ":"")+r:""),w=a.rate===-50&&s!=="%",g=n.filter(P=>P.delta!==void 0&&Math.abs(P.delta)===Math.abs(a.delta));u+=(u?"，":"")+(g.length===1?f+(w?"减半":se(a.delta,s,!0)):(g.length>3?g.length+" 项":g.map(P=>P.label).join("、"))+"变化幅度并列最大");let S=t&&x&&m&&o<=6?Ue(n,s):void 0;k.push(S||"上升 "+x+" 项，下降 "+m+" 项")}else u||(u="可比项均持平");c.length!==n.length&&k.push("未配对的读数不计入统计"),e.headline=u,e.detail=k.join(" · ")}function Ie(e,t){let n=e.unit.replaceAll("％","%");if(n!==t.unit.replaceAll("％","%"))return{reason:"单位不同，无法直接计算差异。"};if(e.metric&&t.metric&&e.metric!==t.metric)return{reason:"指标不同，不能仅凭单位相同计算差异。"};if(e.kind!==t.kind)return{reason:"图表类型不同，无法对齐分类和时间点。"};let o=e.target!==void 0||t.target!==void 0;if(o&&(!He(e)||!He(t)))return{reason:"两张卡都需有有效目标和非负数值，才能比较完成率。"};let r=Ne(e.rows),s=Ne(t.rows);if(!r||!s)return{reason:"标签为空或重复，无法唯一定位原卡中的数据。"};let c=Array.from(new Set([...r.keys(),...s.keys()]),a=>({label:a,a:r.get(a),b:s.get(a)}));if(!c.some(a=>a.a&&a.b))return{reason:"没有同名标签，无法逐项对齐。"};let l=e.kind==="trend"?Ye(c,e,t):c;if(typeof l=="string")return{reason:l};let b=!n||!e.metric||!t.metric;return{ordered:l,unit:n,goal:o,confirm:b}}function De(e,t){return Number(e.confirm)-Number(t.confirm)||t.count-e.count||e.total-t.total}function xe(e,t){let n;for(let[o,r]of e.entries())for(let[s,c]of t.entries()){let l=Ie(r,c);if("reason"in l)continue;let{ordered:b,unit:a,confirm:x}=l,m=0;for(let{a:k,b:u}of b)k?.value!=null&&u?.value!=null&&Number.isFinite(u.value-k.value)&&m++;if(!m)continue;let h={first:o,second:s,count:m,total:b.length,metric:r.metric||c.metric,unit:a,confirm:x};(!n||De(h,n)<0)&&(n=h)}return n}function ve(e,t,n=!1){let o=Ie(e,t);if("reason"in o)return o;let{unit:r,goal:s,ordered:c,confirm:l}=o;if(l&&!n)return{reason:"卡片未完整标注指标或单位，请核对两张原卡的统计口径。",confirm:!0};let b=e.metric||t.metric,a=r!=="%"&&!ue.test(r+b),x=s?[e.target,t.target]:void 0,m=(g,S)=>e.kind==="trend"?(g.a??g.b).time??S:S,h=c.length-1,k=(g,S)=>g==null?void 0:ae(g/S*100),u=0,f=c.map((g,S)=>{let P=J(m(g,S),m(c[0],0),m(c[h],h)),v={...g,x:P},R=g.a?.value,d=g.b?.value;if(x){let T=k(R,x[0]),z=k(d,x[1]);v.progress=[T,z],T!==void 0&&z!==void 0&&(v.points=ae(z-T))}return R!=null&&d!=null&&(v.delta=ae(ze(R,d)),v.delta!==void 0&&(u++,a&&R>0&&(v.rate=ae(v.delta/R*100)))),v});if(!u)return{reason:f.some(Le)?"成对读数的差值超出计算范围，请查看原卡。":"没有可计算差异的成对数值，请查看原卡。"};let w={kind:e.kind,rows:f,count:u,metric:b,unit:r,targets:x,headline:"",detail:""};return Xe(w,me(e)&&me(t)),w}function i(e,t="",n=""){let o=document.createElement(e);return t&&(o.className=t),n&&(o.textContent=n),o}function U(e,t,n){let o=i("button","",e);return o.type="button",o.dataset.compareAction=t,o.onclick=n,o}function _(e,t){let n=i("style","",e);return n.dataset.folioLayer=t,n}function we(e,t,n,o){let r=i("select");return r.setAttribute("aria-label",e),t.forEach((s,c)=>r.add(new Option(s,String(c),!1,n===c))),r.onchange=()=>o(r.selectedIndex),r}var Fe="#vcp-root [data-folio-highlight]",Je=Fe+"{outline: 2px solid #0c9384 !important; outline-offset: 3px !important;border-radius: 3px; background-color: #13ad931a !important; box-shadow: 0 0 0 4px #ffffffa6 !important}"+Fe+"[data-folio-point]{background:#00776a !important; z-index:2}";function qe(e,t,{engine:n,runtime:o,catalog:r}){let s=i("article","fc-pane"),c=i("div","fc-location"),l=i("div","fc-scroll"),b=i("div","fc-card"),a=i("div","fc-status");l.append(b,a),s.append(c,l);let x=[],m=e.title?t:"",h=n.mount(b,o,d=>{m||=d.title.slice(0,100),a.textContent=d.failure||(d.warnings.length?d.warnings.join("、")+"未加载":""),d.failure&&(x.length=0)},{readOnly:!0,collect(d,T,z){x.push({series:d,group:T,points:z})}});h.update({...e.frame,catalog:e.frame.catalog||r,streaming:!1});let k=b.shadowRoot;k.append(_(Je,"link"),_("[data-folio-linked] :is([data-folio-row],[data-folio-observations] tr,[data-folio-graph]){cursor:pointer!important}[data-folio-linked] :is([data-folio-row],[data-folio-observations] tr):hover{background-color:#13ad9317!important}","controls"));let u=m||t;l.tabIndex=0,l.setAttribute("aria-label",u);let f,w=[],g=-1,S,P;function v(d,T){f&&delete f.group.dataset.folioLinked,f=d,P=T,g=-1,w=[],S?.remove();for(let B of k.querySelectorAll("[data-folio-highlight]"))B.removeAttribute("data-folio-highlight");if(l.setAttribute("aria-label",u+(d?"，左右键切换数据行":"")),!d)return;d.group.dataset.folioLinked="";let z=d.series.kind==="bars"?"[data-folio-plot] > [data-folio-row]":"[data-folio-observations] > tr";w=[...d.group.querySelectorAll(z)]}k.addEventListener("click",d=>{if(!f||!(d.target instanceof Element)||!f.group.contains(d.target))return;let T=d.target.closest("[data-folio-graph]");if(T&&f.points&&d instanceof MouseEvent){let j=T.getBoundingClientRect();j.width&&P?.(f.series.rows[ie(f.points,(d.clientX-j.left)/j.width)]);return}let z=d.target.closest("[data-folio-row], tr"),B=z?w.indexOf(z):-1;B>=0&&P?.(f.series.rows[B])}),l.onkeydown=d=>{if(d.target!==l||!f||!["ArrowLeft","ArrowRight"].includes(d.key))return;d.preventDefault();let T=g<0?0:g+(d.key==="ArrowLeft"?-1:1);f.series.rows[T]&&P?.(f.series.rows[T])};function R(d,T){S?.remove();let z=k.querySelectorAll("[data-folio-highlight]");for(let M of z)M.removeAttribute("data-folio-highlight");if(c.textContent=T,c.hidden=!T,!f||!d){g=-1,l.scrollTop=0;return}let{series:B,group:j,points:V}=f,K=g=B.rows.indexOf(d),F=w[K];if(!F)return;for(let M=F.parentElement;M;M=M.parentElement)M instanceof HTMLDetailsElement&&(M.open=!0);F.dataset.folioHighlight="row";let y=j.querySelector('[data-folio-point="'+K+'"]'),$=V?.[K];!y&&$&&$.y!==null&&(y=S=i("i"),y.dataset.folioPoint=String(K),y.style.left=$.x*100+"%",y.style.top=$.y*100+"%",j.querySelector("[data-folio-graph]")?.append(y)),y&&(y.dataset.folioHighlight="point");for(let M=F.parentElement;M;M=M.parentElement)M.scrollHeight>M.clientHeight&&M.clientHeight&&(M.scrollTop+=F.getBoundingClientRect().top-M.getBoundingClientRect().top-(M.clientHeight-F.offsetHeight)/2);let X=F.getBoundingClientRect(),q=y?.getBoundingClientRect().top??X.top,D=X.bottom-q+24<=l.clientHeight?q:X.top;l.scrollTop+=(D+X.bottom-l.clientHeight)/2-l.getBoundingClientRect().top}return{pane:s,host:b,surface:h,name:u,card:e,charts:x,link:v,mark:R}}var ye=`:host {
  display: block;
  min-width: 0;
}
#vcp-root {
  --ink: var(--fc-ink, #1b2946);
  --muted: var(--fc-muted, #566580);
  --rule: var(--fc-line, #dfe5f2);
  --primary: var(--fc-accent, #344fc1);
  --tint: var(--fc-pill, #eef2ff);
  --a: var(--fc-bar-a, #6178df);
  --b: var(--fc-bar-b, #13a38d);
  container: report / inline-size;
  box-sizing: border-box;
  background: var(--fc-paper, #fff);
  color: var(--ink);
  font:
    14px/1.55 system-ui,
    'PingFang SC',
    'Microsoft YaHei',
    sans-serif;
  font-variant-numeric: tabular-nums;
  padding: 24px 28px 16px;
  overflow-wrap: anywhere;
}
* {
  box-sizing: border-box;
}
h2 {
  font-size: clamp(20px, 3.3cqi, 27px);
  font-weight: 660;
  letter-spacing: -0.025em;
  line-height: 1.45;
  margin: 0;
  text-wrap: balance;
}
p {
  margin: 6px 0 0;
  color: var(--muted);
}
.names {
  display: none;
}
.names span {
  max-width: 48%;
}
#vcp-root[data-export] .names {
  display: flex;
  gap: 22px;
  margin-bottom: 14px;
  color: var(--muted);
}
.goals {
  font-size: 13px;
  color: var(--primary);
}
button {
  display: block;
  width: 100%;
  background: none;
  font: inherit;
  color: inherit;
  padding: 0;
  border: 0;
  cursor: pointer;
}
button:focus-visible,
.graph:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: -2px;
}
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.38fr) minmax(0, 3fr) repeat(2, minmax(0, 1fr)) minmax(0, 1.75fr) 12px;
  align-items: center;
  gap: 14px;
  padding: 14px 10px;
  text-align: right;
}
.grid > :first-child,
.grid > :nth-child(2) {
  text-align: left;
}
.headings {
  margin-top: 20px;
  color: var(--muted);
  font-size: 12px;
  padding-block: 10px;
  border-bottom: 1px solid var(--rule);
}
.headings .base::before,
.headings .other::before,
.names span::before {
  content: '';
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 4px;
  margin-right: 6px;
  vertical-align: 1px;
  background: var(--a);
}
.headings .other::before,
.names .other::before {
  background: var(--b);
}
.line {
  font-size: 15px;
  min-height: 64px;
  font-weight: 550;
  border-bottom: 1px solid var(--rule);
}
.line:last-child {
  border: 0;
}
.line:is(button:hover, [data-current], button:focus-visible):not(#vcp-root[data-export] *) {
  background: var(--tint);
}
.line .base {
  color: var(--fc-base, #344fc1);
}
.line .other {
  color: var(--fc-other, #007669);
}
.delta {
  color: var(--ink);
  font-weight: 660;
}
.missing,
small,
.arrow {
  color: var(--muted);
  font-weight: 400;
}
.missing {
  font-size: 13px;
}
small {
  display: block;
  font-size: 12px;
  line-height: 1.5;
}
.arrow {
  font-size: 22px;
  line-height: 1;
}
.bars {
  position: relative;
  display: grid;
  gap: 5px;
  grid-template-columns: minmax(0, 1fr);
}
i.base,
i.other {
  display: block;
  background: var(--a);
  height: 8px;
  border-radius: 4px;
}
i.other {
  background: var(--b);
}
.zero {
  position: absolute;
  inset-block: -3px;
  width: 1px;
  background: #aab4b8;
}
.trend .grid {
  grid-template-columns: minmax(0, 1.4fr) 0 repeat(2, minmax(0, 1fr)) minmax(0, 1.55fr) 12px;
}
.trend .line {
  min-height: 53px;
  padding-block: 10px;
}
.timeline {
  display: grid;
  grid-template-columns: minmax(40px, auto) 1fr;
  gap: 9px 14px;
  padding: 25px 12px 0 0;
}
.ticks,
.dates {
  font-size: 12px;
  color: var(--muted);
}
.ticks {
  position: relative;
  min-width: 48px;
}
.ticks span {
  position: absolute;
  transform: translateY(-50%);
  right: 0;
  max-width: 100%;
}
.dates {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  grid-column: 2;
}
.graph {
  position: relative;
  height: clamp(120px, 22cqi, 190px);
  background: linear-gradient(var(--rule) 1px, transparent 1px) 0 0 / 100% 50%;
  border-bottom: 1px solid var(--rule);
  touch-action: pan-y;
  cursor: crosshair;
}
.graph > * {
  pointer-events: none;
}
.graph svg {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
  overflow: visible;
}
path {
  fill: none;
  stroke-width: 2.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
path.base {
  stroke: var(--a);
  stroke-dasharray: 6 4;
}
path.other {
  stroke: var(--b);
}
.graph i {
  position: absolute;
  transform: translate(-50%, -50%);
  width: 8px;
  border: 1px solid white;
  border-radius: 50%;
}
.graph i.base {
  border-radius: 1px;
}
.cursor {
  position: absolute;
  inset-block: -6px;
  width: 1px;
  background: var(--primary);
}
.readout {
  border-radius: 8px;
  padding: 9px;
  text-align: center;
  margin-top: 10px;
  background: var(--tint);
  color: var(--primary);
  font-weight: 550;
}
#vcp-root[data-export] [data-folio-inspect] {
  display: none;
}
@container report (width < 580px) {
  .grid,
  .trend .grid {
    grid-template-columns: minmax(0, 1.2fr) repeat(2, minmax(0, 0.93fr)) minmax(0, 1.4fr) 8px;
    gap: 7px;
    padding-inline: 4px;
  }
  .scale {
    display: none;
  }
  .line {
    font-size: 14px;
  }
  .bars {
    grid-row: 2;
    grid-column: 1/-1;
    margin-block: 4px;
    gap: 3px;
  }
  .bars i {
    height: 5px;
  }
  .detail {
    font-size: 13px;
  }
  .headings .base::before,
  .headings .other::before {
    width: 6px;
    height: 6px;
    margin-right: 4px;
  }
}
@media (max-width: 640px) {
  #vcp-root {
    padding: 18px 14px 12px;
  }
}

#vcp-root[data-export] {
  --ink: #1b2946;
  --muted: #566580;
  --rule: #dfe5f2;
  --primary: #344fc1;
  --a: #6178df;
  --b: #13a38d;
  --fc-base: #344fc1;
  --fc-other: #007669;
  background: white;
  color-scheme: light;
}
`;function re(e,t){return e?e.value===null?e.raw?e.raw+"（无效）":"缺失":Y(e.raw,t):"未记录"}function le(e,t){let n=e.points===void 0?"":" · 完成率 "+G(e.points,!0)+" 个百分点";return e.label+" · "+re(e.a,t)+" → "+re(e.b,t)+" · "+he(e,t)+n}var Q=e=>Number((e*100).toFixed(6))+"%",ke=["base","other"];function Ze(e){let t=e.kind==="bars"?0:1/0,n=e.kind==="bars"?Math.max(0,...e.targets||[]):-1/0;for(let{a:o,b:r}of e.rows)for(let s of[o,r])s?.value!=null&&(t=Math.min(t,s.value),n=Math.max(n,s.value));return{low:t,high:n}}function _e(e,t){let n=i("span","bars");n.setAttribute("aria-hidden","true");let{low:o,high:r}=t,s=J(0,o,r);for(let[c,l]of[e.a,e.b].entries()){let b=i("i",ke[c]);if(l?.value!=null){let a=J(l.value,o,r);b.style.marginLeft=Q(Math.min(s,a)),b.style.width=Q(Math.abs(a-s))}else b.style.visibility="hidden";n.append(b)}if(o<0){let c=i("span","zero");c.style.left=Q(s),n.append(c)}return n}function et(e,t,n,o){let{rows:r,unit:s}=t,{low:c,high:l}=n,b=i("div","timeline"),a=i("div","graph"),x=i("div","ticks");for(let v of c===l?[c]:[l,c]){let R=i("span","",W(v));R.style.top=Q(1-J(v,c,l)),x.append(R)}let m="http://www.w3.org/2000/svg",h=document.createElementNS(m,"svg");h.setAttribute("viewBox","0 0 600 150"),h.setAttribute("preserveAspectRatio","none"),h.setAttribute("aria-hidden","true"),a.append(h);for(let[v,R]of["a","b"].entries()){let d=document.createElementNS(m,"path"),T=[],z=!1;for(let[B,j]of r.entries()){let V=j[R]?.value;if(V==null){z=!1;continue}let K=1-J(V,c,l);if(T.push((z?"L":"M")+(600*j.x).toFixed(3)+" "+(150*K).toFixed(3)),r.length<=42||!z||r[B+1]?.[R]?.value==null){let F=i("i",ke[v]);F.style.left=Q(j.x),F.style.top=Q(K),a.append(F)}z=!0}d.setAttribute("class",ke[v]),d.setAttribute("vector-effect","non-scaling-stroke"),d.setAttribute("d",T.join(" ")),h.append(d)}let k=i("div","dates");k.append(i("span","",r[0].label)),r.length>1&&k.append(i("span","",r.at(-1).label));let u=i("span","cursor"),f=i("button","readout");u.dataset.folioInspect=f.dataset.folioInspect="",f.type="button",a.append(u),b.append(x,a,k),e.append(b,f),a.tabIndex=0,a.setAttribute("role","slider"),a.setAttribute("aria-label","对比时间点，方向键切换，回车定位原卡"),a.setAttribute("aria-valuemin","1"),a.setAttribute("aria-valuemax",String(r.length));let w=e.getElementsByClassName("line"),g=-1;function S(v){if(v===g||!r[v])return;let R=r[v];w[g]?.removeAttribute("data-current"),w[v]?.setAttribute("data-current",""),g=v,u.style.left=Q(R.x);let d=le(R,s);f.textContent=d+"　查看原卡 ›",a.setAttribute("aria-valuenow",String(v+1)),a.setAttribute("aria-valuetext",d)}function P(v){let R=a.getBoundingClientRect(),d=(v.clientX-R.left)/R.width;R.width&&S(ie(r,d))}return a.onpointermove=a.onpointerdown=P,a.onkeydown=v=>{switch(v.key){case"ArrowLeft":case"ArrowDown":S(g-1);break;case"ArrowRight":case"ArrowUp":S(g+1);break;case"Home":S(0);break;case"End":S(r.length-1);break;case"Enter":case" ":o(g);break;default:return}v.preventDefault()},f.onclick=()=>o(g),S}function Oe(e,t,n){let o=i("span",t+(e?.value==null?" missing":""),re(e,""));return n!==void 0&&o.append(i("small","",G(n)+"%")),o}function Be(e,t,n,o){let r=e.shadowRoot||e.attachShadow({mode:"open"}),s=i("div",t.kind);s.id="vcp-root";let{rows:c,unit:l,metric:b,targets:a}=t,x=i("div","names");x.append(i("span","base","基准 · "+n[0]),i("span","other","对比 · "+n[1])),s.append(x,i("h2","",t.headline),i("p","detail",t.detail)),a&&s.append(i("p","goals","目标 "+Y(W(a[0]),l)+" → "+Y(W(a[1]),l)+" · 第二行显示完成率和百分点变化"));let m=Ze(t),h=t.kind==="trend"?et(s,t,m,o):void 0,k=i("div","grid headings");return k.append(i("span","",(b||(h?"时间点":"项目"))+(l?"（"+l+"）":"")),i("span","scale",h?"":"共同刻度"),i("span","base","基准"),i("span","other","对比"),i("span","","变化"),i("span")),s.append(k),c.forEach((u,f)=>{let w=i("button","grid line");w.dataset.diffRow=String(f),w.type="button",w.title="在两张原卡中定位「"+u.label+"」",w.setAttribute("aria-label",le(u,l)+(u.rate===void 0||a?"":"，变化率 "+G(u.rate,!0)+"%")+"，查看原卡");let g=i("span",u.delta?"delta":"missing",he(u,l));u.points!==void 0?g.append(i("small","",G(u.points,!0)+" 个百分点")):!a&&u.rate!==void 0&&u.delta&&g.append(i("small","",G(u.rate,!0)+"%"));let S=i("span","arrow","›");S.setAttribute("aria-hidden","true"),S.dataset.folioInspect="",w.append(i("span","label",u.label),h?i("span","scale"):_e(u,m),Oe(u.a,"base",u.progress?.[0]),Oe(u.b,"other",u.progress?.[1]),g,S),w.onclick=()=>o(f),h&&(w.onpointerenter=w.onfocus=()=>h(f)),s.append(w)}),r.replaceChildren(_(ye,"report"),s),h?.(c.findIndex(u=>u.delta!==void 0)),s}async function je(e,t){let n=i("div");n.style.cssText="position:fixed;left:-100000px;top:0;width:"+Math.max(720,e.offsetWidth)+"px";let o=n.attachShadow({mode:"open"}),r=e.shadowRoot.getElementById("vcp-root").cloneNode(!0);r.dataset.export="";for(let c of r.querySelectorAll("[data-folio-inspect]"))c.remove();for(let c of r.querySelectorAll("button")){let l=i("div",c.className);l.append(...c.childNodes),c.replaceWith(l)}let s=r.querySelector(".graph");if(s)for(let c of s.getAttributeNames())c!=="class"&&s.removeAttribute(c);o.append(_(ye,"report"),r),e.after(n);try{return await t(n)}finally{n.remove()}}var Ve=`dialog.vcp-comparison {
  --fc-accent: var(--fo-accent);
  --fc-line: var(--fo-line);
  --fc-muted: var(--fo-muted);
  --fc-paper: var(--fo-paper);
  --fc-ink: var(--fo-ink);
  --fc-faint: var(--fo-tint);
  --fc-soft: var(--fo-soft);
  --fc-pill: var(--fo-tint);
  --fc-dark: var(--fo-accent);
  --fc-primary: var(--fo-action);
  --fc-base: var(--fo-accent);
  --fc-other: var(--fo-mint);
  --fc-bar-a: light-dark(#6178df, #97b1ff);
  --fc-bar-b: light-dark(#13a38d, #44d5be);
  box-sizing: border-box;
  padding: 0;
  margin: auto;
  position: fixed;
  inset: 0;
  width: min(900px, 95vw);
  max-width: none;
  max-height: 92dvh;
  background: var(--fc-paper);
  color: var(--fc-ink);
  border: 1px solid #0000000a;
  border-radius: 20px;
  box-shadow: 0 18px 100px #0a1d3033;
  font:
    14px/1.5 system-ui,
    'PingFang SC',
    'Microsoft YaHei',
    sans-serif;
  letter-spacing: normal;
  font-variant-numeric: tabular-nums;
  text-align: start;
  overflow: hidden;
  overscroll-behavior: contain;
}
dialog.vcp-comparison[open] {
  display: flex;
  flex-direction: column;
}
dialog.vcp-comparison::backdrop {
  background: #12262f66;
  backdrop-filter: blur(3px);
}
dialog.vcp-comparison[data-view='originals'] {
  width: min(1220px, 96vw);
  max-height: 92dvh;
}
.vcp-comparison {
  & * {
    box-sizing: border-box;
  }
  & [hidden] {
    display: none !important;
  }
  & button,
  & select {
    font: inherit;
    color: inherit;
    appearance: auto;
    text-transform: none;
    cursor: pointer;
    margin: 0;
  }
  & button {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
    background: var(--fc-paper);
    border: 1px solid var(--fc-line);
    border-radius: 9px;
    padding: 7px 12px;
    font-weight: 530;
  }
  & button:disabled {
    opacity: 0.45;
    cursor: default;
  }
  & button:not(:disabled):hover {
    color: var(--fc-accent);
    background: var(--fc-faint);
    border-color: var(--fc-line);
  }
  & :is(button, select):focus-visible,
  & .fc-source:focus-within {
    outline: 2px solid var(--fc-accent);
    outline-offset: 2px;
  }
  & header,
  & footer {
    display: flex;
    gap: 10px;
    align-items: center;
    flex: none;
    padding: 14px 28px;
  }
  & header {
    padding-top: 18px;
    padding-bottom: 12px;
  }
  & header strong {
    font-size: 17px;
    font-weight: 650;
  }
  & header span {
    color: var(--fo-violet);
    background: var(--fo-lilac);
    padding: 3px 9px;
    border-radius: 16px;
    font-size: 12px;
  }
  & [data-compare-action='close'] {
    margin-left: auto;
    color: var(--fc-muted);
    border: none;
    font-size: 13px;
    padding-right: 8px;
  }
  & .fc-sources {
    padding: 0 28px 18px;
    display: grid;
    grid-template-columns: minmax(0, 1fr) 40px minmax(0, 1fr);
    align-items: start;
    gap: 10px;
    border-bottom: 1px solid var(--fc-line);
  }
  & [data-compare-action='swap'] {
    font: 22px/1 system-ui;
    margin: 4px 0;
    padding: 7px;
    border-color: transparent;
    color: var(--fc-muted);
  }
  & .fc-origin {
    display: flex;
    gap: 6px;
    align-items: center;
    min-width: 0;
  }
  & .fc-origin > button {
    flex: none;
    padding: 7px;
    border-color: transparent;
    color: var(--fc-accent);
    font-size: 13px;
  }
  & .fc-pick {
    --side: var(--fc-base);
    --wash: var(--fo-tint);
  }
  & .fc-pick:last-child {
    --side: var(--fc-other);
    --wash: var(--fo-sea);
  }
  & .fc-source {
    background: var(--wash);
    flex: 1;
    position: relative;
    display: flex;
    gap: 10px;
    align-items: center;
    border: 1px solid var(--fc-line);
    border-radius: 10px;
    min-height: 46px;
    padding: 8px 13px;
    min-width: 0;
    white-space: nowrap;
  }
  & .fc-source:has(select:enabled):hover {
    border-color: var(--side);
  }
  & .fc-source select {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    opacity: 0;
  }
  & .fc-source select:disabled {
    cursor: default;
  }
  & .fc-source i {
    display: block;
    width: 9px;
    height: 9px;
    background: var(--side);
    border-radius: 50%;
    flex: none;
  }

  & .fc-source b {
    overflow: hidden;
    text-overflow: ellipsis;
    font-weight: 600;
    font-size: 15px;
  }
  & .fc-source span {
    color: var(--side);
    font-size: 13px;
  }
  & .fc-source .fc-down {
    margin-left: auto;
    font-size: 16px;
    line-height: 1;
    padding-bottom: 6px;
  }
  & .fc-group {
    width: 100%;
    max-width: 100%;
    background: transparent;
    color: var(--fc-muted);
    font-size: 13px;
    margin-top: 7px;
    border: 1px solid var(--fc-line);
    padding: 6px 9px;
    border-radius: 8px;
  }
  & .fc-notice {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 14px;
    padding: 10px 28px;
    background: var(--fc-pill);
    color: var(--fc-dark);
    flex: none;
    max-height: 18dvh;
    overflow: auto;
  }
  & .fc-message {
    overflow-wrap: anywhere;
  }
  & .fc-notice button {
    padding: 6px 11px;
    font-size: 13px;
  }
  & .fc-notice button:is([data-compare-action='previous'], [data-compare-action='next']) {
    font-size: 20px;
    line-height: 1;
  }
  & main {
    overflow: auto;
    min-width: 0;
    min-height: 0;
    overscroll-behavior: contain;
    background: var(--fc-paper);
    flex: 1 1 auto;
  }
  &[data-view='originals'] main {
    display: flex;
  }
  & .fc-originals {
    flex: 1;
    min-width: 0;
    min-height: 0;
    background: var(--fc-soft);
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    grid-template-rows: minmax(0, 1fr);
    gap: 14px;
    padding: 18px;
  }
  & .fc-pane {
    display: flex;
    flex-direction: column;
    border-radius: 12px;
    overflow: hidden;
    border: 1px solid var(--fc-line);
    color-scheme: light;
    background: white;
    color: #1d2830;
    min-height: 0;
    min-width: 0;
  }
  & .fc-location {
    padding: 9px 16px;
    font-size: 13px;
    font-weight: 550;
    border-bottom: 1px solid var(--fc-line);
    background: #eef2ff;
    color: #344fc1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: none;
  }
  & .fc-pane:last-child .fc-location {
    background: #e1f8f2;
    color: #007669;
  }
  & .fc-scroll {
    min-height: 0;
    flex: auto;
    padding: 14px;
    overflow: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
  }
  & .fc-status {
    color: #96541d;
  }
  & .fc-card {
    contain: layout paint style;
    overflow: visible;
    overflow-clip-margin: 6px;
    min-width: 0;
    max-width: 100%;
  }
  & .fc-card[data-folio-wide] {
    overflow-x: auto;
  }
  & footer {
    border-top: 1px solid var(--fc-line);
    min-height: 66px;
    font-size: 13px;
  }
  & footer span {
    font-size: 12px;
    color: var(--fc-muted);
  }
  & .fc-result {
    margin-left: auto;
    overflow-wrap: anywhere;
    color: var(--fc-accent);
  }
  & footer:has(.fc-result:not(:empty)) .fc-help {
    display: none;
  }
  & :is([data-compare-action='toggle'], [data-compare-action='confirm']) {
    border-color: var(--fc-primary);
    background: var(--fc-primary);
    color: white;
    padding-inline: 16px;
  }
  & :is([data-compare-action='toggle'], [data-compare-action='confirm']):hover {
    background: #3345ac !important;
    color: white !important;
  }
}
@media (max-width: 720px) {
  dialog.vcp-comparison,
  dialog.vcp-comparison[data-view='originals'] {
    width: 97vw;
    max-height: 96dvh;
    border-radius: 15px;
  }
  dialog.vcp-comparison[data-view='originals'] {
    height: 96dvh;
  }
  .vcp-comparison {
    & header,
    & footer {
      padding: 10px 13px;
      gap: 7px;
    }
    & .fc-sources {
      padding: 0 12px 12px;
      gap: 3px;
      grid-template-columns: minmax(0, 1fr) 31px minmax(0, 1fr);
    }
    & [data-compare-action='swap'] {
      margin-top: 8px;
    }
    & .fc-origin {
      gap: 0;
    }
    & .fc-origin > button {
      font-size: 12px;
      padding: 7px 4px;
    }
    & .fc-source {
      display: grid;
      grid-template-columns: 10px auto 1fr;
      gap: 1px 5px;
      padding: 6px 9px;
    }
    & .fc-source b {
      grid-area: 2/1/3/4;
      font-size: 13px;
    }
    & .fc-source span {
      font-size: 12px;
    }
    & .fc-source .fc-down {
      grid-area: 1/3;
    }
    & .fc-notice {
      padding: 7px 10px;
      gap: 7px;
      font-size: 13px;
    }
    & .fc-notice:has([data-compare-action='confirm']:not([hidden])) {
      flex-wrap: wrap;
      justify-content: flex-start;
    }
    & .fc-originals {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: repeat(2, minmax(0, 1fr));
      gap: 8px;
      padding: 9px;
    }
    & .fc-location {
      padding: 5px 11px;
    }
    & .fc-scroll {
      padding: 9px;
    }
    & footer {
      flex-wrap: wrap;
      min-height: 52px;
    }
    & footer button,
    & footer [data-compare-action='toggle'] {
      padding: 7px 9px;
      font-size: 12px;
    }
    & .fc-help {
      display: none;
    }
    & .fc-result:not(:empty) {
      order: 1;
      flex-basis: 100%;
      text-align: end;
    }
  }
}
@media (max-height: 500px) {
  dialog.vcp-comparison[open] {
    overflow: auto;
    display: block;
    max-height: 98dvh;
  }
  .vcp-comparison .fc-originals {
    height: 80dvh;
  }
  .vcp-comparison header {
    padding-block: 5px;
  }
  .vcp-comparison .fc-notice {
    max-height: none;
  }
}
`;function Ke(e){let[t,n]=e.map(r=>r.charts.map(s=>s.series)),o=xe(t,n);return o?[o.first,o.second]:[0,0]}function Mt(e){let{first:t,second:n,choices:o,signal:r,close:s}=e,c=new Map(o.map(p=>[p.id,p]));c.set(t.id,t),c.set(n.id,n);let l=[...c.values()],b=new Set,a=new Set;for(let p of l)p.title&&a.has(p.title)&&b.add(p.title),a.add(p.title);let x=(p,C)=>p.title?b.has(p.title)?p.title+"（第 "+(C+1)+" 张）":p.title:"第 "+(C+1)+" 张卡片",m=i("dialog","vcp-comparison");m.setAttribute("aria-label","卡片对比");let h=i("header"),k=i("span"),u=U("结束对比","close",s);h.append(i("strong","","卡片对比"),k,u);let f=i("div","fc-sources"),w=i("div","fc-notice"),g=i("div","fc-message");g.setAttribute("role","status");let S=U("确认指标和单位相同","confirm",()=>{X=!0,te(),d.shadowRoot?.querySelector("[data-diff-row]")?.focus({preventScroll:!0})}),P=U("‹","previous",()=>Z(!0,M-1)),v=U("›","next",()=>Z(!0,M+1));P.setAttribute("aria-label","上一项"),v.setAttribute("aria-label","下一项"),w.append(P,g,v,S);let R=i("main"),d=i("div","fc-report"),T=i("div","fc-originals");R.append(d,T);let z=i("footer"),B=U("查看原卡","toggle",()=>Z(!q)),j=i("span","fc-help"),V=i("span","fc-result");V.setAttribute("role","status");let K=U("下载 HTML","html",()=>{Se("html")}),F=U("下载 PNG","png",()=>{Se("png")});z.append(B,j,V,K,F),m.append(i("style","",Ve),h,f,w,R,z);let y=[],$=[],X=!1,q=!1,D,M=-1,ee,Re=0,ce=!1;function de(){ee?.abort(),ee=void 0,V.textContent="",K.disabled=F.disabled=!1}async function Se(p){if(ee)return;let C=ee=new AbortController,{signal:I}=C;V.textContent="正在导出…",K.disabled=F.disabled=!0;try{let[A]=await Promise.all([e.exporting(),...q?y.map(E=>E.surface.settle()):[]]);if(I.aborted)return;let O="卡片对比 · "+y.map(E=>E.name).join(" 与 "),H=q?await A.savePair(y.map((E,L)=>({host:E.host,title:(L?"对比 · ":"基准 · ")+E.name})),p,O,I):await je(d,E=>A.save(E,p,O,I));I.aborted||(V.textContent=H?"已下载，部分资源未嵌入":"已下载 "+p.toUpperCase())}catch(A){I.aborted||(V.textContent="导出失败 · "+Ee(A))}finally{I.aborted||(ee=void 0,K.disabled=F.disabled=!1)}}function pe(p){return y[p].charts[$[p]]}function Z(p,C=-1,I=!1){de();let A=D?.rows[C],O=M;if(!q&&p&&(Re=R.scrollTop),q=p,M=C,d.hidden=q,T.hidden=!q,m.dataset.view=q?"originals":"difference",k.textContent=q?"原卡":"差异",B.hidden=!D,B.textContent=q?"返回差异":"查看原卡",j.textContent=q?D?"点原卡数据行可联动 · 脚本与回复已停用":"只读快照 · 脚本与回复已停用":"选择一行，定位两张原卡中的对应项",w.hidden=!!D&&!A,P.hidden=v.hidden=!A,A&&D&&(g.textContent=le(A,D.unit),P.disabled=M===0,v.disabled=M===D.rows.length-1),q)R.scrollTop=0,y.forEach((H,E)=>{let L=E?A?.b:A?.a,N=(E?"对比 · ":"基准 · ")+(A&&D?A.label+"　"+re(L,D.unit):H.name);H.mark(L,N)}),!I&&!B.hidden&&(O===-1||document.activeElement?.matches(":disabled"))&&B.focus({preventScroll:!0});else if(R.scrollTop=I?0:Re,!I&&O>=0){let H=d.shadowRoot?.querySelector('[data-diff-row="'+O+'"]');H?.focus({preventScroll:!0}),H?.scrollIntoView({block:"nearest",behavior:"instant"})}}function We(){y.reverse(),$.reverse(),te(!0),f.querySelector("[data-compare-action=swap]")?.focus()}function fe(p){let C=qe(p,x(p,l.indexOf(p)),e);return p.title||(p.title=C.name),C}function $e(p,C){de(),e.trace(p.card,()=>{let A=[R,...Array.from(T.querySelectorAll(".fc-scroll"))],O=A.map(H=>H.scrollTop);return ce=!0,m.close(),()=>{r.aborted||!m.isConnected||(ce=!1,m.showModal(),A.forEach((H,E)=>H.scrollTop=O[E]),C.focus({preventScroll:!0}))}})||(V.textContent="这条消息已不在当前会话中，仍可查看快照")}function Ae(p,C){let I=i("div","fc-pick"),A=i("label","fc-source"),O=C?"对比":"基准",H=we("更换"+O+"卡",l.map(x),l.indexOf(p.card),L=>{if(l[L]===y[1-C].card)return;let N=fe(l[L]);p.surface.destroy(),y[C]=N,X=!1,$=Ke(y),te(),f.querySelectorAll(".fc-source select")[C].focus()});H.options[l.indexOf(y[1-C].card)].disabled=!0,H.disabled=l.length<3,A.title=p.name,A.append(i("i"),i("span","",O),i("b","",p.name),H),H.disabled||A.append(i("span","fc-down","⌄"));let E=i("div","fc-origin");if(E.append(A),!p.card.edition||p.card.edition.origin){let L=U("原文",C?"source-b":"source-a",()=>$e(p,L));L.title="查看"+O+"卡所在的原始消息",L.setAttribute("aria-label",L.title),E.append(L)}if(I.append(E),p.charts.length>1){let L=we(O+"图表",p.charts.map(({series:N},ne)=>ne+1+". "+(N.metric||(N.kind==="bars"?"柱形图":"趋势图"))+(N.unit?" · "+N.unit:"")),$[C],N=>{$[C]=N,X=!1,te(),f.querySelectorAll(".fc-pick")[C].querySelector("select.fc-group")?.focus()});L.className="fc-group",I.append(L)}return I}function te(p=!1){let C=p&&q&&!!D,I=D?.rows[M]?.label,A=U("⇄","swap",We);A.title="交换基准卡和对比卡",A.setAttribute("aria-label",A.title),f.replaceChildren(Ae(y[0],0),A,Ae(y[1],1)),T.replaceChildren(...y.map(N=>N.pane));let O=pe(0),H=pe(1),E=O&&H?ve(O.series,H.series,X):{reason:"缺少可对齐的结构化图表，已并排展示两张原卡。"};D="reason"in E?void 0:E;let L=new Map(D?.rows.map((N,ne)=>[N.label,ne]));y.forEach((N,ne)=>N.link(D?pe(ne):void 0,Ge=>{let Ce=L.get(Ge.label);Ce!==void 0&&Z(!0,Ce)})),S.hidden=!("confirm"in E&&E.confirm),"reason"in E?(g.textContent=E.reason,d.shadowRoot?.replaceChildren()):Be(d,E,y.map(N=>N.name),N=>Z(!0,N)),Z(!D||C,C&&I?L.get(I)??-1:-1,!0)}function Me(){de();for(let p of y)p.surface.destroy();m.open&&m.close(),m.remove()}m.oncancel=p=>{p.preventDefault(),s()},m.onclose=()=>{!r.aborted&&!ce&&!m.open&&s()},document.body.append(m);try{y.push(fe(t)),y.push(fe(n)),$=Ke(y),te(),m.showModal(),r.addEventListener("abort",Me,{once:!0})}catch(p){throw Me(),p}}export{xe as bestPair,ve as compare,Mt as open,De as rank};
