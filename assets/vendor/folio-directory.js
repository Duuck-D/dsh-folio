// Folio 1.0.1 | generated from src/directory/index.tsx | npm run build
export default function loadView(require) {
"use strict"; const module={exports:{}};
"use strict";var ke=Object.create;var P=Object.defineProperty;var Me=Object.getOwnPropertyDescriptor;var Se=Object.getOwnPropertyNames;var ze=Object.getPrototypeOf,Re=Object.prototype.hasOwnProperty;var Ne=(t,n)=>{for(var i in n)P(t,i,{get:n[i],enumerable:!0})},ne=(t,n,i,a)=>{if(n&&typeof n=="object"||typeof n=="function")for(let r of Se(n))!Re.call(t,r)&&r!==i&&P(t,r,{get:()=>n[r],enumerable:!(a=Me(n,r))||a.enumerable});return t};var re=(t,n,i)=>(i=t!=null?ke(ze(t)):{},ne(n||!t||!t.__esModule?P(i,"default",{value:t,enumerable:!0}):i,t)),Ce=t=>ne(P({},"__esModule",{value:!0}),t);var Ze={};Ne(Ze,{Directory:()=>We});module.exports=Ce(Ze);var e=re(require("react"),1);function ie(t,n,i){if(!n||!i||!t.endsWith(i))return t;let a=t.slice(0,-i.length).trimEnd();if(!a.endsWith(n))return t;let r=a.slice(0,-n.length);return/[\s:：\p{Script=Han}]$/u.test(r)&&r.replace(/[\s:：]+$/,"")||t}function Z(t){let n=t.map((r,o)=>r.time??o),i=t.some(r=>r.time!==void 0),a=i&&t.some((r,o)=>!Number.isFinite(r.time)||o>0&&n[o]<=n[o-1]);return{times:n,custom:i,invalid:a}}var A=re(require("react"),1);var oe='data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">%0A  <title>Folio · 画页</title>%0A  <rect x="3" y="4" width="24" height="26" rx="5" fill="%2332429b" />%0A  <path d="M8 23H26V28H8a2.5 2.5 0 0 1 0-5Z" fill="%23e7eeff" />%0A  <path d="M6 25.5H25" stroke="%23a5b8f1" />%0A  <path d="M3 7a5 5 0 0 1 5-5h17a3 3 0 0 1 3 3v17H8a5 5 0 0 0-5 5Z" fill="%23526deb" />%0A  <circle cx="20" cy="8.5" r="3.2" fill="%23ffdb75" />%0A  <path d="m8 17 5-6 6 6 4-3 5 4v4H8Z" fill="%23a7edec" />%0A  <path d="M8 18q6-3 12 0l8-3v7H8Z" fill="%2332c0ab" />%0A  <path d="M8 2v20a5 5 0 0 0-5 5V7a5 5 0 0 1 5-5" fill="%23394eb7" />%0A  <path d="M17 21h5v10l-2.5-2-2.5 2Z" fill="%23ff876a" />%0A</svg>%0A';var Ee={sliders:"M4 7h7m5 0h4M4 17h3m5 0h8M16 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0ZM12 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z",poster:"M6 3h12v18H6zM6 11h12M9 7h6M9 15h3M9 18h6",shield:"M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5zM8.5 11.5l2.5 2.5 4.5-5",stack:"m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5",touch:"M9 12V5a2 2 0 0 1 4 0v5l5 1a3 3 0 0 1 2 3l-1 7H9l-6-8a2 2 0 0 1 3-2l3 3M5 6V5a6 6 0 0 1 2-4m9 0a6 6 0 0 1 2 4v1",star:"M12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9Z",locate:"M7 4H4v4m13-4h3v4M7 20H4v-4m13 4h3v-4M7 12h10",bars:"M5 19v-7m7 7V4m7 15V9",trend:"m3 17 6-7 4 3 8-9m-6 0h6v6",export:"M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",source:"m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",preview:"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M9 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0",compare:"M12 2v20M8 5H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h4M16 5h4a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4M5 14v-4m14 6V8",copy:"M8 10a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2zM16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2",refresh:"M20 10a8 8 0 1 0-1 7M20 4v6h-6",html:"M13 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V10l-7-7v7h7M12 12v6m-3-3 3 3 3-3",png:"M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2M3 17l5-5 4 4 4-5 5 6M8 9h.1",expand:"M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5",collapse:"M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5",down:"m6 9 6 6 6-6",next:"m9 6 6 6-6 6",close:"M6 6l12 12M6 18 18 6",play:"M6 4v16l13-8z",stop:"M5 5h14v14H5z",more:"M5 12h.5M12 12h.5M19 12h.5",check:"m4 12 5 5L20 6",plus:"M12 5v14M5 12h14",minus:"M5 12h14",search:"M3 10a7 7 0 1 0 14 0 7 7 0 0 0-14 0m12 5 6 6",edit:"m4 16 13-13 4 4-13 13-5 1zM14 6l4 4",trash:"M4 6h16M9 6V3h6v3m-9 0 1 15h10l1-15m-8 4v7m4-7v7",folder:"M3 6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",spark:"M10 4c0 6-2 8-8 8 6 0 8 2 8 8 0-6 2-8 8-8-6 0-8-2-8-8ZM19 2v6m-3-3h6m-3 11v5m-2-2h4"};function G({size:t=30}){return A.createElement("img",{src:oe,alt:"",width:t,height:t,draggable:!1})}function g({name:t,size:n=16}){return A.createElement("svg",{width:n,height:n,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true"},A.createElement("path",{d:Ee[t]}))}function _(t){let n=2166136261,i=2654435769;for(let a=0;a<t.length;a++){let r=t.charCodeAt(a);n=Math.imul(n^r,16777619),i=Math.imul(i^r,2246822519)}return(n>>>0).toString(36)+"-"+(i>>>0).toString(36)}function ae(t){return/<script(?=[\s>])|\s(on(?:click|input|change|submit|load|pointerdown|keydown))\s*=\s*(?!['"]\s*(?:window\.)?input\()/i.test(t)}function se(t){let n=new Map;for(let i of t){if(!i.label||n.has(i.label))return;n.set(i.label,i)}return n}function Fe(t,n,i){let a=Z(n.rows),r=Z(i.rows);if(a.invalid||r.invalid)return"时间坐标需完整且严格递增。";if(a.custom!==r.custom)return"只有一张卡指定了时间坐标，无法对齐时间轴。";if(a.custom){let d=new Set;for(let{a:p,b:u}of t){let m=(p??u).time;if(p&&u&&p.time!==u.time||d.has(m))return"时间坐标与标签不一致，无法对齐时间轴。";d.add(m)}return t.sort((p,u)=>(p.a??p.b).time-(u.a??u.b).time)}let o=new Map(t.map(d=>[d.label,d])),s=[],c=0,f=0;for(;c<n.rows.length||f<i.rows.length;){let d=o.get(n.rows[c]?.label),p=o.get(i.rows[f]?.label);if(d&&d===p)s.push(d),c++,f++;else if(d&&!d.b&&(!p||p.a))s.push(d),c++;else if(p&&!p.a&&(!d||d.b))s.push(p),f++;else return"时间点顺序冲突或不明确，无法对齐时间轴。"}return s}function ce(t){return t.target!==void 0&&Number.isFinite(t.target)&&t.target>0&&!t.rows.some(n=>n.value!==null&&n.value<0)}function Pe(t,n){let i=t.unit.replaceAll("％","%");if(i!==n.unit.replaceAll("％","%"))return{reason:"单位不同，无法直接计算差异。"};if(t.metric&&n.metric&&t.metric!==n.metric)return{reason:"指标不同，不能仅凭单位相同计算差异。"};if(t.kind!==n.kind)return{reason:"图表类型不同，无法对齐分类和时间点。"};let a=t.target!==void 0||n.target!==void 0;if(a&&(!ce(t)||!ce(n)))return{reason:"两张卡都需有有效目标和非负数值，才能比较完成率。"};let r=se(t.rows),o=se(n.rows);if(!r||!o)return{reason:"标签为空或重复，无法唯一定位原卡中的数据。"};let s=Array.from(new Set([...r.keys(),...o.keys()]),d=>({label:d,a:r.get(d),b:o.get(d)}));if(!s.some(d=>d.a&&d.b))return{reason:"没有同名标签，无法逐项对齐。"};let c=t.kind==="trend"?Fe(s,t,n):s;if(typeof c=="string")return{reason:c};let f=!i||!t.metric||!n.metric;return{ordered:c,unit:i,goal:a,confirm:f}}function U(t,n){return Number(t.confirm)-Number(n.confirm)||n.count-t.count||t.total-n.total}function de(t,n){let i;for(let[a,r]of t.entries())for(let[o,s]of n.entries()){let c=Pe(r,s);if("reason"in c)continue;let{ordered:f,unit:d,confirm:p}=c,u=0;for(let{a:h,b:y}of f)h?.value!=null&&y?.value!=null&&Number.isFinite(y.value-h.value)&&u++;if(!u)continue;let m={first:a,second:o,count:u,total:f.length,metric:r.metric||s.metric,unit:d,confirm:p};(!i||U(m,i)<0)&&(i=m)}return i}var le=new WeakMap;function L(t){return t.normalize("NFKC").toLowerCase().trim()}function fe(t,n){let{source:i,page:a}=t.frame,r;try{r=n(i,a)}catch{r={title:"",charts:[],diagram:!1,controls:!1}}let{title:o,charts:s,diagram:c,controls:f}=r,d=f||ae(i),p=t.edition?t.title:o||s.find(v=>v.metric)?.metric.slice(0,100),u=s.length>1?s.length+" 张图表":s[0]?.kind==="bars"?"条形图":s.length?"趋势图":c?"示意图":a?"网页":d?"交互卡片":"图文卡片",m=L([p,u,...s.flatMap(v=>[v.metric,v.unit])].join(" ")),h=t.edition?.id||t.node||t.time,y=h?_(JSON.stringify([h,t.part,_(i)])):void 0;return{name:p,charts:s,interactive:d,kind:u,keywords:m,mark:y,chart:!!s.length||c,reusable:!!s.length||!!t.edition}}function ue(t,n,i){return t.map(({card:a,serial:r},o)=>{let s=le.get(a);s||(s=fe(a,n),le.set(a,s));let c=!!s.mark&&i.has(s.mark);return{...s,card:a,serial:r,starred:c,number:o+1,title:s.name||"第 "+(o+1)+" 张卡片"}}).reverse()}function pe(t,n,i){if(!n)return t;let a=t.find(r=>r.card.id===n.id)?.charts??fe(n,i).charts;return t.filter(r=>r.card.id!==n.id).map(r=>({...r,pair:de(a,r.charts)})).sort((r,o)=>r.pair&&o.pair?U(r.pair,o.pair):+!!o.pair-+!!r.pair)}function me(t,n){let i=new Map(t.map(r=>[r.card.id,r])),a=new Set;for(let r of t){let o=r.card.edition;if(!o||(r.series=o.series,r.issue=o.issue,a.has(o.series)))continue;let s=n(r.card),c=s&&i.get(s.id);c&&(a.add(o.series),c.series=o.series,c.issue=o.rootIssue)}return t}function Y(t){let n="第 "+t.issue+" 期";return!t.issue||!t.title.endsWith(n)?t.title:t.title.slice(0,-n.length).replace(/[\s·]+$/,"")||t.title}function ge(t,n,i){let a=new Map;for(let r of t){let o=n||i?void 0:r.series,s=n?r.pair?r.pair.confirm?"需确认口径":"推荐对比":"其他卡片":"最近的卡片",c=o?"series:"+o:s,f=a.get(c)??{label:s,series:o,items:[]};f.items.push(r),o&&(f.label=r.card.edition?.template||Y(r)),a.set(c,f)}return[...a.values()]}var be=`.vcp-directory {
  container: folio-directory / inline-size;
  width: 100%;
  height: 100%;
  min-height: 0;
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  position: relative;
  isolation: isolate;
  --fd-gap: clamp(10px, 4.4cqi, 24px);
  background: var(--fo-paper);
  --fd-ink: var(--fo-accent);
  --fd-wash: var(--fo-tint);
  & [data-kind='bars'] {
    --fd-ink: var(--fo-mint);
    --fd-wash: var(--fo-sea);
  }
  & [data-kind='touch'] {
    --fd-ink: var(--fo-violet);
    --fd-wash: var(--fo-lilac);
  }
  & [data-kind='star'] {
    --fd-ink: var(--fo-warn);
    --fd-wash: var(--fo-honey);
  }
  & [data-kind='folio'] {
    --fd-ink: var(--fo-rose);
    --fd-wash: var(--fo-petal);
  }
  & * {
    box-sizing: border-box;
  }
  & svg {
    display: block;
    flex: none;
  }
  & button {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    justify-content: center;
    align-items: center;
    gap: 5px;
    min-width: 26px;
    min-height: 28px;
    flex: none;
    cursor: pointer;
    border-radius: 7px;
    line-height: 1.4;
    transition:
      background-color 0.12s,
      color 0.12s;
    white-space: nowrap;
  }
  & button:disabled {
    opacity: 0.5;
    cursor: default;
  }
  & button:focus-visible {
    outline: 2px solid var(--fo-accent);
    outline-offset: 1px;
  }
  & button:hover:not(:disabled) {
    color: var(--fo-accent);
    background: var(--fo-tint);
  }
  & .fd-title,
  & .fd-search,
  & .fd-filters,
  & .fd-base,
  & .fd-section,
  & .fd-actions,
  & .fd-line,
  & .fd-meta {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  & .fd-tools {
    padding: var(--fd-gap) var(--fd-gap) 12px;
    border-bottom: 1px solid var(--fo-line);
    background:
      linear-gradient(165deg, color-mix(in srgb, var(--fo-tint) 74%, transparent), transparent 48%),
      linear-gradient(215deg, color-mix(in srgb, var(--fo-lilac) 74%, transparent), transparent 44%);
    max-height: 64%;
    overflow: auto;
    flex: none;
  }
  & .fd-title {
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 14px;
    min-height: 26px;
    & svg {
      color: var(--fo-accent);
    }
    & span {
      font-size: 12px;
      font-weight: 550;
      background: var(--fo-tint);
      border-radius: 14px;
      padding: 1px 8px;
      color: var(--fo-accent);
    }
    & button {
      margin-inline-start: auto;
    }
    & [data-dir='collection'] {
      color: var(--fo-accent);
      gap: 5px;
      font-size: 12px;
      & b {
        font-weight: 550;
      }
      & + button {
        margin-inline-start: 0;
      }
    }
    @container folio-directory (width < 280px) {
      & [data-dir='collection'] b {
        display: none;
      }
    }
  }
  & .fd-search {
    border-radius: 10px;
    background: var(--fo-paper);
    border: 1px solid var(--fo-line);
    color: var(--fo-muted);
    padding: 3px 6px 3px 11px;
    height: 36px;
    &:focus-within {
      outline: 1.5px solid var(--fo-accent);
      background: var(--fo-paper);
    }
    & input {
      all: unset;
      flex: 1;
      min-width: 0;
      color: var(--fo-ink);
      font-size: 13px;
      &::-webkit-search-cancel-button {
        display: none;
      }
      &::placeholder {
        color: var(--fo-muted);
      }
    }
  }
  & .fd-filters {
    gap: 4px;
    margin-top: 12px;
    font-size: 13px;
    color: var(--fo-muted);
    & button {
      flex: 1 1 auto;
      padding: 5px 4px;
      & svg {
        color: var(--fd-ink);
      }
    }
    & button[aria-pressed='true'],
    & button:hover:not(:disabled) {
      background: var(--fd-wash);
      color: var(--fd-ink);
      font-weight: 600;
    }
  }
  & .fd-access {
    display: flex;
    align-items: center;
    grid-column: 1/-1;
    gap: 6px;
    margin-top: 12px;
    padding: 6px 8px 6px 10px;
    border-radius: 10px;
    background: var(--fo-honey);
    color: var(--fo-warn);
    font-size: 12px;
    line-height: 1.5;
    & button {
      margin-inline-start: auto;
      padding: 2px 6px;
      font-weight: 600;
      background: var(--fo-paper);
    }
  }
  & .fd-base {
    margin-top: 12px;
    font-size: 12px;
    background: var(--fo-tint);
    padding: 7px 6px 7px 10px;
    gap: 6px;
    border-radius: 10px;
    color: var(--fo-accent);
    & span {
      flex: none;
    }
    & strong {
      flex: 1;
      color: var(--fo-ink);
      font-size: 13px;
    }
  }
  & .fd-base strong,
  & .fd-about strong,
  & .fd-about small {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  & .fd-list {
    flex: 1;
    overflow: auto;
    overscroll-behavior: contain;
    padding: 0 var(--fd-gap) var(--fd-gap);
    scrollbar-width: thin;
  }
  & .fd-section {
    color: var(--fo-muted);
    font-size: 12px;
    font-weight: 550;
    margin: 16px 1px 9px;
  }
  & .fd-section span {
    font-weight: 400;
  }
  & .fd-item {
    padding: 13px 13px 8px;
    border: 1px solid var(--fo-line);
    border-radius: 13px;
    margin-bottom: 10px;
    background: var(--fo-paper);
    box-shadow: 0 2px 5px #233d7309;
    overflow: hidden;
    &:focus-within,
    &:hover {
      border-color: color-mix(in srgb, var(--fd-ink) 50%, var(--fo-line));
    }
    &[aria-current='true'] {
      border-color: var(--fo-accent);
    }
  }
  & .fd-line {
    align-items: flex-start;
    gap: 10px;
  }
  & .fd-icon {
    display: grid;
    place-items: center;
    background: var(--fd-wash);
    color: var(--fd-ink);
    width: 36px;
    height: 36px;
    margin-top: 2px;
    border-radius: 10px;
    flex: none;
  }
  & .fd-about {
    min-width: 0;
    flex: 1;
    & strong {
      font-weight: 600;
      font-size: 14px;
    }
    & small {
      color: var(--fo-muted);
      font-size: 12px;
      margin-top: 3px;
    }
  }
  & .fd-star {
    margin: -3px -4px 0 0;
    color: var(--fo-muted);
  }
  & [data-dir='collect'] {
    color: var(--fo-muted);
    margin: -3px -6px 0 0;
  }
  & .fd-star[aria-pressed='true'],
  & .fd-star:not(:disabled):hover {
    color: var(--fo-warn);
    background: var(--fo-honey);
  }
  & .fd-star[aria-pressed='true'] svg {
    fill: #ffbe47;
  }
  & .fd-meta {
    color: var(--fo-muted);
    font-size: 12px;
    margin-top: 10px;
    flex-wrap: wrap;
    gap: 4px 8px;
    & .fd-interactive {
      background: var(--fo-lilac);
      color: var(--fo-violet);
      border-radius: 6px;
      font-size: 11px;
      padding: 1px 6px;
    }
    & span + span:not(.fd-interactive)::before {
      content: '·';
      margin-inline-end: 8px;
    }
  }
  & .fd-readings {
    display: flex;
    align-items: center;
    gap: 8px;
    color: var(--fo-muted);
    font-size: 12px;
    padding: 7px 9px;
    margin: 9px 0 0;
    border-radius: 8px;
    background: color-mix(in srgb, var(--fd-wash) 52%, var(--fo-paper));
    & > span {
      display: flex;
      flex: 1;
      align-items: baseline;
      gap: 5px;
      min-width: 0;
    }
    & > span + span {
      padding-left: 8px;
      border-left: 1px solid var(--fo-line);
    }
    & span span,
    & b {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }
    & b {
      color: var(--fd-ink);
      font-size: 13px;
      font-weight: 600;
      flex-shrink: 0;
      max-width: 58%;
    }
    & small {
      font-size: 11px;
      white-space: nowrap;
    }
  }
  & .fd-reason {
    font-size: 12px;
    color: var(--fo-mint);
    margin-top: 9px;
  }
  & [data-recommend='confirm'] .fd-reason {
    color: var(--fo-warn);
  }
  & .fd-actions {
    margin: 10px -3px 0;
    padding-top: 7px;
    border-top: 1px solid var(--fo-line);
    font-size: 12px;
    color: var(--fo-muted);
    gap: 3px;
    & button {
      padding: 4px 7px;
    }
    & span {
      margin-inline-end: auto;
      padding-inline-start: 3px;
    }
    & [data-dir='export'] svg {
      color: var(--fo-mint);
    }
    & [data-dir='source'] svg {
      color: var(--fo-violet);
    }
    & [data-dir='compare'] {
      margin-inline-start: auto;
      color: var(--fo-accent);
      background: var(--fo-tint);
      font-weight: 600;
    }
  }
  & [data-recommend='match'] [data-dir='compare'],
  & .fd-actions [data-dir='compare']:not(:disabled):hover {
    background: var(--fo-action);
    color: white;
  }
  & .fd-empty {
    text-align: center;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    color: var(--fo-muted);
    margin: 12% auto;
    max-width: 220px;
    font-size: 13px;
    & strong {
      color: var(--fo-ink);
      font-size: 14px;
    }
    & button {
      padding: 4px 12px;
      color: var(--fo-accent);
    }
  }
  & .fd-status {
    margin: 0 var(--fd-gap) 12px;
    padding: 8px 12px;
    border-radius: 8px;
    background: var(--fo-tint);
    color: var(--fo-accent);
    font-size: 13px;
  }
}
@container folio-directory (width >= 680px) {
  .vcp-directory .fd-list,
  .vcp-directory .fd-tools {
    width: 100%;
    max-width: 1130px;
    margin-inline: auto;
  }
  .vcp-directory .fd-tools {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 310px;
    align-items: center;
    column-gap: 18px;
  }
  .vcp-directory .fd-filters {
    margin-top: 0;
  }
  .vcp-directory .fd-title,
  .vcp-directory .fd-base {
    grid-column: 1/-1;
  }
  .vcp-directory .fd-list {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(295px, 1fr));
    align-content: start;
    column-gap: 14px;
  }
  .vcp-directory .fd-section,
  .vcp-directory .fd-empty {
    grid-column: 1/-1;
  }
  .vcp-directory .fd-item {
    display: flex;
    flex-direction: column;
  }
  .vcp-directory .fd-actions {
    margin-top: auto;
  }
  .vcp-directory .fd-reason,
  .vcp-directory .fd-readings,
  .vcp-directory .fd-meta {
    margin-bottom: 9px;
  }
  .vcp-directory .fd-readings,
  .vcp-directory .fd-reason {
    margin-top: 0;
  }
}
@container folio-directory (width < 315px) {
  .vcp-directory .fd-filters svg {
    display: none;
  }
}
@container folio-directory (width < 410px) {
  .vcp-directory .fd-readings > span {
    display: grid;
    gap: 2px;
  }
  .vcp-directory .fd-readings b {
    max-width: 100%;
  }
}
@container folio-directory (width < 280px) {
  .vcp-directory .fd-actions [data-dir] svg,
  .vcp-directory .fd-icon {
    display: none;
  }
  .vcp-directory .fd-readings {
    display: none;
  }
  .vcp-directory .fd-item {
    padding: 10px 9px 6px;
  }
  .vcp-directory .fd-actions {
    flex-wrap: wrap;
  }
  .vcp-directory .fd-filters {
    flex-wrap: wrap;
    font-size: 12px;
    gap: 0;
  }
}
@container folio-directory (width < 200px) {
  .vcp-directory .fd-actions button {
    padding: 4px;
  }
  .vcp-directory .fd-title {
    font-size: 14px;
    gap: 4px;
  }
}

.vcp-directory {
  & .fd-series {
    width: 100%;
    gap: 6px;
    color: var(--fo-accent);
    justify-content: flex-start;
    padding: 3px 4px;
    margin-inline: 0;
    & strong {
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      min-width: 0;
      font-size: 13px;
    }
    & span {
      flex: none;
      margin-inline-start: auto;
      color: var(--fo-muted);
    }
  }
  & .fd-meta {
    overflow-wrap: anywhere;
    & b {
      color: var(--fo-accent);
      font-weight: 600;
    }
  }
  & .fd-summary {
    color: var(--fo-muted);
    font-size: 12px;
    line-height: 1.55;
    overflow-wrap: anywhere;
    margin: 6px 0;
  }
  & .fd-actions,
  & .fd-snapshot {
    flex-wrap: wrap;
    row-gap: 5px;
    & [data-dir='next'],
    & [data-dir='quote'] {
      margin-inline-start: 2px;
      font-weight: 600;
      color: var(--fo-accent);
      background: var(--fo-tint);
    }
    & [data-dir='next']:hover,
    & [data-dir='quote']:hover {
      color: white;
      background: var(--fo-action);
    }
    & [data-dir='delete'],
    & [data-dir='confirm-delete'] {
      margin-inline-start: auto;
      color: var(--fo-rose);
    }
    & [data-dir='view'] {
      color: var(--fo-accent);
    }
  }
  & .fd-snapshot {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 3px;
  }
}
@container folio-directory (width < 355px) {
  .vcp-directory .fd-actions:has([data-dir='next'], [data-dir='quote']) {
    & [data-dir='compare'] svg,
    & [data-dir='source'] svg,
    & [data-dir='export'] svg {
      display: none;
    }
  }
}
`;var Le=["全部","图表","交互","已收藏"],he={全部:"stack",图表:"bars",交互:"touch",已收藏:"star"};function $e(t){if(!t||!Number.isFinite(t))return"";let n=new Date(t);if(!Number.isFinite(n.valueOf()))return"";let i=new Date;return(n.toDateString()===i.toDateString()?"今天":(n.getFullYear()===i.getFullYear()?"":n.getFullYear()+"/")+(n.getMonth()+1)+"/"+n.getDate())+" "+String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0")}function je(t){let{pair:n,kind:i,charts:a}=t,{metric:r,unit:o}=a[n?.second??0]||{},s=n&&a.length>1?"图表 "+(n.second+1)+" / "+a.length:i,c=r&&r!==t.title;return[s,c?r+(o?"（"+o+"）":""):o].filter(Boolean).join(" · ")}function Ve({item:t}){let n=t.charts[t.pair?.second??0],i=n?.rows;return!i?.length||t.charts.length>1&&!t.pair?null:e.createElement("div",{className:"fd-readings","aria-label":"原卡读数"},i.slice(0,3).map(({label:a,raw:r,value:o},s)=>{let c=o===null?"缺失":r,f=o===null?a:ie(a,r,n.unit);return e.createElement("span",{key:s,title:f===a?a+" "+c:a},e.createElement("span",null,f||"未命名"),e.createElement("b",null,c))}),i.length>3&&e.createElement("small",null,"另 ",i.length-3," 项"))}function Be({item:t,access:n,selection:i,notify:a}){let{starred:r,mark:o}=t,[s,c]=e.useState(!1),f=!!o&&!!n?.libraryId&&!n.blocked&&!n.problem;async function d(){if(!(!f||s)){c(!0);try{await i.library.setStar(n,o,!r)}catch{a("未能保存收藏，请重试。")}finally{c(!1)}}}return e.createElement("button",{type:"button",className:"fd-star","aria-label":r?"取消收藏":"收藏",title:f?r?"取消收藏":"收藏到 DSH":"需可用的资料库和稳定的卡片标识",disabled:s||!f,"aria-pressed":r,onClick:()=>{d()}},e.createElement(g,{name:"star",size:16}))}function qe({item:t,access:n,selection:i,matching:a,notify:r}){let{card:o,title:s,pair:c}=t,{edition:f,scope:d}=o,[p,u]=e.useState(),[m,h]=e.useState(!1),y=e.useRef();e.useEffect(()=>()=>y.current?.abort(),[]);function v(){y.current?.abort(),h(!1),u(void 0)}async function C(){if(!n||m)return;let w=y.current=new AbortController;h(!0);try{await i.library.remove(n,o,w.signal),w.signal.aborted||r("已删除本期，其余卡片保留。")}catch(x){w.signal.aborted||r(x instanceof Error?x.message:"删除失败")}finally{w.signal.aborted||v()}}async function I(w){let x=new AbortController;y.current=x,h(!0);try{let S=await i.save(o,w,s,x.signal);x.signal.aborted||r(S?"已导出，部分资源未能嵌入":"已导出 "+w.toUpperCase())}catch{x.signal.aborted||r("导出失败，请打开原卡重试")}finally{x.signal.aborted||v()}}return e.createElement("div",{className:"fd-actions"},p==="delete"?e.createElement(e.Fragment,null,e.createElement("span",null,"仅删除第 ",f?.issue," 期？"),e.createElement("button",{type:"button","data-dir":"confirm-delete",disabled:m,onClick:()=>{C()}},"确认删除"),e.createElement("button",{type:"button",onClick:v},"取消")):p==="export"?e.createElement(e.Fragment,null,e.createElement("span",null,"静态导出"),e.createElement("button",{type:"button",disabled:m,onClick:()=>{I("html")}},"HTML"),e.createElement("button",{type:"button",disabled:m,onClick:()=>{I("png")}},"PNG"),e.createElement("button",{type:"button","aria-label":"取消导出",onClick:v},e.createElement(g,{name:"close",size:14}))):e.createElement(e.Fragment,null,f&&!a&&d&&e.createElement("div",{className:"fd-snapshot"},e.createElement("button",{type:"button","data-dir":"view",onClick:()=>i.openReuse({scope:d,card:o,mode:"view"})},e.createElement(g,{name:"preview",size:14}),"查看本期"),f.parentIssue&&e.createElement("button",{type:"button","data-dir":"previous",onClick:()=>{let w=i.previous(o);w?i.pair(w,o):r(f.parent?"上期已删除，仍可查看本期。":"原消息未加载或已变更，请先加载原文。")}},"对比上期"),e.createElement("button",{type:"button","aria-label":"删除本期",title:"删除本期","data-dir":"delete",onClick:()=>u("delete")},e.createElement(g,{name:"trash",size:14}))),!f?.template&&e.createElement("button",{type:"button","data-dir":"source",onClick:()=>{i.trace({...o,title:s})||r("原消息未加载或已变更，请先加载原文。")}},e.createElement(g,{name:"locate",size:14}),"原文"),e.createElement("button",{type:"button","data-dir":"export",onClick:()=>u("export")},e.createElement(g,{name:"export",size:14}),"导出"),e.createElement("button",{type:"button","data-dir":"compare",onClick:()=>{i.choose(o,s)},title:a?c?"与基准卡对比":"并排查看原卡":"将这张卡片设为对比基准"},e.createElement(g,{name:"compare",size:14}),a&&!c?"并排看":"对比"),d&&!a&&n&&!i.isBot(d)&&!n.blocked&&(t.reusable?e.createElement("button",{type:"button","data-dir":"next",onClick:()=>i.openReuse({scope:d,card:o,mode:"next"})},"做下一期"):e.createElement("button",{type:"button","data-dir":"quote",onClick:()=>i.openReuse({scope:d,card:o,mode:"quote"})},"引用此卡"))))}function We({selection:t,scope:n,close:i,describe:a,visible:r}){let{registry:o,navigation:s,library:c}=t,f=e.useSyncExternalStore(o.subscribe,o.get),d=t.isBot(n),p=e.useSyncExternalStore(t.subscribe,t.get),u=p?.scope===n?p:void 0,m=c.status(n),[h,y]=e.useState(!1),v=!!m?.problem&&!m.blocked,C=!m||h,[I,w]=e.useState(new Set),[x,S]=e.useState(""),[M,$]=e.useState("全部"),[O,j]=e.useState(""),{version:E}=c,V=e.useRef({scope:n,version:E});V.current={scope:n,version:E};let J=e.useCallback(l=>{V.current.scope===n&&V.current.version===E&&c.version===E&&j(l)},[n,c,E]),B=e.useRef(null),K=e.useRef(null);e.useLayoutEffect(()=>{y(!1),S(""),$("全部"),j(""),w(new Set)},[n,c.version]),e.useEffect(()=>{if(!O)return;let l=setTimeout(()=>j(""),3e3);return()=>clearTimeout(l)},[O]),e.useEffect(()=>{r===!1||d||typeof n!="string"||c.access(n)},[n,c,c.version,r,d]),e.useLayoutEffect(()=>{B.current&&(B.current.scrollTop=0)},[x,M,u]);let T=e.useMemo(()=>{let l=c.saved(n).map((z,N)=>({card:z,serial:-1-N})),H=ue([...o.entries(n),...l],a,c.stars(n));return me(H,z=>o.source(z))},[o,n,a,f,c]),ve=e.useMemo(()=>pe(T,u,a),[T,u,a]),D=L(x),Q=ve.filter(l=>D&&!l.keywords.includes(D)&&!L([l.title,l.issue&&"第 "+l.issue+" 期",l.card.edition?.summary,l.card.edition?.template].join(" ")).includes(D)?!1:M==="全部"||(M==="图表"?l.chart:M==="交互"?l.interactive:l.starred)),q=!!D||M!=="全部";function xe(){S(""),$("全部")}async function ye(){if(!h){y(!0);try{await c.access(n)}finally{y(!1)}}}return e.createElement("section",{className:"vcp-directory","data-matching":!!u&&r||void 0,"aria-label":"会话卡片"},e.createElement("style",null,be),e.createElement("div",{className:"fd-tools"},e.createElement("div",{className:"fd-title"},e.createElement(g,{name:"stack",size:19}),e.createElement("strong",null,"会话卡片"),e.createElement("span",{title:v?"仅统计已加载的原卡":"本会话已加载的完整卡片和保存在 DSH 的期次"},C?"…":T.length),!d&&typeof n=="string"&&!m?.blocked&&!u&&e.createElement("button",{type:"button","data-dir":"collection",title:"作品库","aria-label":"作品库",onClick:()=>t.openReuse({scope:n,mode:"collection"})},e.createElement(g,{name:"folder",size:16}),e.createElement("b",null,"作品库")),i&&e.createElement("button",{type:"button","aria-label":"关闭目录",onClick:i},e.createElement(g,{name:"close"}))),e.createElement("div",{className:"fd-search"},e.createElement(g,{name:"search",size:15}),e.createElement("input",{type:"search",value:x,ref:K,placeholder:"搜索标题、指标或单位","aria-label":"搜索会话卡片",onChange:l=>S(l.currentTarget.value),onKeyDown:l=>{l.key==="Escape"&&x&&(l.preventDefault(),l.stopPropagation(),S(""))}}),x&&e.createElement("button",{type:"button","aria-label":"清空搜索",onClick:()=>{S(""),K.current?.focus()}},e.createElement(g,{name:"close",size:14}))),e.createElement("div",{role:"group","aria-label":"筛选会话卡片",className:"fd-filters"},Le.map(l=>e.createElement("button",{key:l,type:"button","data-kind":he[l],"aria-pressed":M===l,onClick:()=>$(l)},e.createElement(g,{name:he[l],size:15}),l))),v&&e.createElement("div",{className:"fd-access",role:"status"},e.createElement("span",null,h?"正在读取期次和收藏…":m.libraryId?"DSH 存储不可用，无法读取期次和收藏。":"暂时无法连接 DSH 资料库，无法读取期次和收藏。"),e.createElement("button",{type:"button","data-dir":"retry",disabled:h,onClick:()=>{ye()}},"重试")),u&&e.createElement("div",{className:"fd-base"},e.createElement(g,{name:"compare",size:15}),e.createElement("span",null,"基准"),e.createElement("strong",{title:u.title},u.title||"已选卡片"),e.createElement("button",{type:"button","aria-label":"取消对比",onClick:t.clear},e.createElement(g,{name:"close",size:15})))),e.createElement("div",{className:"fd-list",ref:B},!Q.length&&e.createElement("div",{className:"fd-empty",role:"status"},M==="已收藏"||D?e.createElement(g,{name:M==="已收藏"?"star":"search",size:24}):e.createElement(G,{size:28}),e.createElement("strong",null,T.length?q?"没有符合条件的卡片":"还需要一张卡片":C?"正在读取期次和收藏…":v?"暂无已加载的原卡":"本会话暂无卡片"),q?e.createElement("button",{type:"button",onClick:xe},"清除筛选"):!C&&!v&&e.createElement("span",null,"这里显示当前会话中已加载的完整卡片和保存在 DSH 的期次。")),ge(Q,!!u,q).map(({series:l,label:H,items:z})=>{let N=!!l&&I.has(l);return e.createElement(e.Fragment,{key:l?"series:"+l:H},l?e.createElement("button",{type:"button",className:"fd-section fd-series","data-dir":"series","aria-expanded":!N,onClick:()=>{let b=new Set(I);N?b.delete(l):b.add(l),w(b)}},e.createElement(g,{name:N?"next":"down",size:14}),e.createElement("strong",null,H),e.createElement("span",null,"系列 · ",z.length," 张")):e.createElement("div",{className:"fd-section"},H,e.createElement("span",null,z.length)),!N&&z.map(b=>{let{card:F,number:we,title:X,pair:R}=b,{edition:k}=F,ee=$e(F.time),te=je(b),W=b.charts.at(R?.second??0)?.kind??(b.interactive?"touch":"folio");return e.createElement("article",{key:k?.id??b.serial,className:"fd-item","data-issue":b.issue,"data-saved":k?!0:void 0,"data-branch":k?.branch,"data-kind":W,"aria-label":X,"aria-current":s.current===F.id||void 0,"data-recommend":R?R.confirm?"confirm":"match":void 0},e.createElement("div",{className:"fd-line"},e.createElement("span",{className:"fd-icon"},W==="folio"?e.createElement(G,{size:22}):e.createElement(g,{name:W,size:19})),e.createElement("div",{className:"fd-about"},e.createElement("strong",{title:X},Y(b)),e.createElement("small",{title:te},te)),!d&&typeof n=="string"&&!m?.blocked&&!u&&e.createElement("button",{type:"button","aria-label":"存入作品库",title:"存入作品库","data-dir":"collect",onClick:()=>t.openReuse({scope:n,card:F,mode:"collect"})},e.createElement(g,{name:"folder",size:16})),e.createElement(Be,{item:b,access:m,selection:t,notify:J})),e.createElement("div",{className:"fd-meta"},b.issue?e.createElement("b",null,"第 ",b.issue," 期",k?"":" · 原卡"):e.createElement("span",null,"第 ",we," 张"),k?.branch&&e.createElement("span",null,"分支 ",k.branch),k?.parentIssue&&e.createElement("span",null,"来自第 ",k.parentIssue," 期"),k?.template&&!k.parent&&e.createElement("span",null,"来自模板「",k.template,"」"),ee&&e.createElement("span",null,ee),b.interactive&&b.kind!=="交互卡片"&&e.createElement("span",{className:"fd-interactive"},"交互")),k?.summary&&e.createElement("div",{className:"fd-summary"},k.summary),e.createElement(Ve,{item:b}),R&&e.createElement("div",{className:"fd-reason"},R.confirm?"缺少指标或单位，请核对":"同指标、同单位"," · ",R.count," /"," ",R.total," 项可比"),e.createElement(qe,{item:b,selection:t,matching:!!u,notify:J,access:m}))}))})),O&&e.createElement("div",{role:"status",className:"fd-status"},O))}

return module.exports;
}
