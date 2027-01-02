// Folio 1.1.0 | generated from src/directory/index.tsx | npm run build
export default function loadView(require) {
"use strict"; const module={exports:{}};
"use strict";var he=Object.create;var A=Object.defineProperty;var ve=Object.getOwnPropertyDescriptor;var ye=Object.getOwnPropertyNames;var we=Object.getPrototypeOf,ke=Object.prototype.hasOwnProperty;var Se=(t,n)=>{for(var i in n)A(t,i,{get:n[i],enumerable:!0})},ee=(t,n,i,a)=>{if(n&&typeof n=="object"||typeof n=="function")for(let r of ye(n))!ke.call(t,r)&&r!==i&&A(t,r,{get:()=>n[r],enumerable:!(a=ve(n,r))||a.enumerable});return t};var Re=(t,n,i)=>(i=t!=null?he(we(t)):{},ee(n||!t||!t.__esModule?A(i,"default",{value:t,enumerable:!0}):i,t)),Ie=t=>ee(A({},"__esModule",{value:!0}),t);var Be={};Se(Be,{Directory:()=>qe});module.exports=Ie(Be);var e=Re(require("react"),1);function te(t,n,i){if(!n||!i||!t.endsWith(i))return t;let a=t.slice(0,-i.length).trimEnd();if(!a.endsWith(n))return t;let r=a.slice(0,-n.length);return/[\s:：\p{Script=Han}]$/u.test(r)&&r.replace(/[\s:：]+$/,"")||t}function Y(t){let n=t.map((r,o)=>r.time??o),i=t.some(r=>r.time!==void 0),a=i&&t.some((r,o)=>!Number.isFinite(r.time)||o>0&&n[o]<=n[o-1]);return{times:n,custom:i,invalid:a}}var m=require("folio:icon");var K=require("folio:registry");var ze=/^[ \t]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)*(\x60{3,}|~{3,})/m,Ye=new RegExp("<|"+ze.source,"gm");function ne(t){return/<script(?=[\s>])|\s(on(?:click|input|change|submit|load|pointerdown|keydown))\s*=\s*(?!['"]\s*(?:window\.)?input\()/i.test(t)}function re(t){let n=new Map;for(let i of t){if(!i.label||n.has(i.label))return;n.set(i.label,i)}return n}function Ee(t,n,i){let a=Y(n.rows),r=Y(i.rows);if(a.invalid||r.invalid)return"时间坐标需完整且严格递增。";if(a.custom!==r.custom)return"只有一张卡指定了时间坐标，无法对齐时间轴。";if(a.custom){let d=new Set;for(let{a:p,b:u}of t){let g=(p??u).time;if(p&&u&&p.time!==u.time||d.has(g))return"时间坐标与标签不一致，无法对齐时间轴。";d.add(g)}return t.sort((p,u)=>(p.a??p.b).time-(u.a??u.b).time)}let o=new Map(t.map(d=>[d.label,d])),s=[],c=0,f=0;for(;c<n.rows.length||f<i.rows.length;){let d=o.get(n.rows[c]?.label),p=o.get(i.rows[f]?.label);if(d&&d===p)s.push(d),c++,f++;else if(d&&!d.b&&(!p||p.a))s.push(d),c++;else if(p&&!p.a&&(!d||d.b))s.push(p),f++;else return"时间点顺序冲突或不明确，无法对齐时间轴。"}return s}function ie(t){return t.target!==void 0&&Number.isFinite(t.target)&&t.target>0&&!t.rows.some(n=>n.value!==null&&n.value<0)}function Fe(t,n){let i=t.unit.replaceAll("％","%");if(i!==n.unit.replaceAll("％","%"))return{reason:"单位不同，无法直接计算差异。"};if(t.metric&&n.metric&&t.metric!==n.metric)return{reason:"指标不同，不能仅凭单位相同计算差异。"};if(t.kind!==n.kind)return{reason:"图表类型不同，无法对齐分类和时间点。"};let a=t.target!==void 0||n.target!==void 0;if(a&&(!ie(t)||!ie(n)))return{reason:"两张卡都需有有效目标和非负数值，才能比较完成率。"};let r=re(t.rows),o=re(n.rows);if(!r||!o)return{reason:"标签为空或重复，无法唯一定位原卡中的数据。"};let s=Array.from(new Set([...r.keys(),...o.keys()]),d=>({label:d,a:r.get(d),b:o.get(d)}));if(!s.some(d=>d.a&&d.b))return{reason:"没有同名标签，无法逐项对齐。"};let c=t.kind==="trend"?Ee(s,t,n):s;if(typeof c=="string")return{reason:c};let f=!i||!t.metric||!n.metric;return{ordered:c,unit:i,goal:a,confirm:f}}function G(t,n){return Number(t.confirm)-Number(n.confirm)||n.count-t.count||t.total-n.total}function oe(t,n){let i;for(let[a,r]of t.entries())for(let[o,s]of n.entries()){let c=Fe(r,s);if("reason"in c)continue;let{ordered:f,unit:d,confirm:p}=c,u=0;for(let{a:x,b:y}of f)x?.value!=null&&y?.value!=null&&Number.isFinite(y.value-x.value)&&u++;if(!u)continue;let g={first:a,second:o,count:u,total:f.length,metric:r.metric||s.metric,unit:d,confirm:p};(!i||G(g,i)<0)&&(i=g)}return i}var ae=new WeakMap;function j(t){return t.normalize("NFKC").toLowerCase().trim()}function se(t,n){let{source:i,page:a}=t.frame,r;try{r=n(i,a)}catch{r={title:"",charts:[],diagram:!1,controls:!1}}let{title:o,charts:s,diagram:c,controls:f}=r,d=f||ne(i),p=t.edition?t.title:o||s.find(h=>h.metric)?.metric.slice(0,100),u=s.length>1?s.length+" 张图表":s[0]?.kind==="bars"?"条形图":s.length?"趋势图":c?"示意图":a?"网页":d?"交互卡片":"图文卡片",g=j([p,u,...s.flatMap(h=>[h.metric,h.unit])].join(" ")),x=t.edition?.id||t.node||t.time,y=x?(0,K.fingerprint)(JSON.stringify([x,t.part,(0,K.fingerprint)(i)])):void 0;return{name:p,charts:s,interactive:d,kind:u,keywords:g,mark:y,chart:!!s.length||c,reusable:!!s.length||!!t.edition}}function ce(t,n,i){return t.map(({card:a,serial:r},o)=>{let s=ae.get(a);s||(s=se(a,n),ae.set(a,s));let c=!!s.mark&&i.has(s.mark);return{...s,card:a,serial:r,starred:c,number:o+1,title:s.name||"第 "+(o+1)+" 张卡片"}}).reverse()}function de(t,n,i){if(!n)return t;let a=t.find(r=>r.card.id===n.id)?.charts??se(n,i).charts;return t.filter(r=>r.card.id!==n.id).map(r=>({...r,pair:oe(a,r.charts)})).sort((r,o)=>r.pair&&o.pair?G(r.pair,o.pair):+!!o.pair-+!!r.pair)}function le(t,n){let i=new Map(t.map(r=>[r.card.id,r])),a=new Set;for(let r of t){let o=r.card.edition;if(!o||(r.series=o.series,r.issue=o.issue,a.has(o.series)))continue;let s=n(r.card),c=s&&i.get(s.id);c&&(a.add(o.series),c.series=o.series,c.issue=o.rootIssue)}return t}function J(t){let n="第 "+t.issue+" 期";return!t.issue||!t.title.endsWith(n)?t.title:t.title.slice(0,-n.length).replace(/[\s·]+$/,"")||t.title}function fe(t,n,i){let a=new Map;for(let r of t){let o=n||i?void 0:r.series,s=n?r.pair?r.pair.confirm?"需确认口径":"推荐对比":"其他卡片":"最近的卡片",c=o?"series:"+o:s,f=a.get(c)??{label:s,series:o,items:[]};f.items.push(r),o&&(f.label=r.card.edition?.template||J(r)),a.set(c,f)}return[...a.values()]}var ue=`.vcp-directory {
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
`;var $e=["全部","图表","交互","已收藏"],pe={全部:"stack",图表:"bars",交互:"touch",已收藏:"star"};function Pe(t){if(!t||!Number.isFinite(t))return"";let n=new Date(t);if(!Number.isFinite(n.valueOf()))return"";let i=new Date;return(n.toDateString()===i.toDateString()?"今天":(n.getFullYear()===i.getFullYear()?"":n.getFullYear()+"/")+(n.getMonth()+1)+"/"+n.getDate())+" "+String(n.getHours()).padStart(2,"0")+":"+String(n.getMinutes()).padStart(2,"0")}function Ae(t){let{pair:n,kind:i,charts:a}=t,{metric:r,unit:o}=a[n?.second??0]||{},s=n&&a.length>1?"图表 "+(n.second+1)+" / "+a.length:i,c=r&&r!==t.title;return[s,c?r+(o?"（"+o+"）":""):o].filter(Boolean).join(" · ")}function je({item:t}){let n=t.charts[t.pair?.second??0],i=n?.rows;return!i?.length||t.charts.length>1&&!t.pair?null:e.createElement("div",{className:"fd-readings","aria-label":"原卡读数"},i.slice(0,3).map(({label:a,raw:r,value:o},s)=>{let c=o===null?"缺失":r,f=o===null?a:te(a,r,n.unit);return e.createElement("span",{key:s,title:f===a?a+" "+c:a},e.createElement("span",null,f||"未命名"),e.createElement("b",null,c))}),i.length>3&&e.createElement("small",null,"另 ",i.length-3," 项"))}function Oe({item:t,access:n,selection:i,notify:a}){let{starred:r,mark:o}=t,[s,c]=e.useState(!1),f=!!o&&!!n?.libraryId&&!n.blocked&&!n.problem;async function d(){if(!(!f||s)){c(!0);try{await i.library.setStar(n,o,!r)}catch{a("未能保存收藏，请重试。")}finally{c(!1)}}}return e.createElement("button",{type:"button",className:"fd-star","aria-label":r?"取消收藏":"收藏",title:f?r?"取消收藏":"收藏到 DSH":"需可用的资料库和稳定的卡片标识",disabled:s||!f,"aria-pressed":r,onClick:()=>{d()}},e.createElement(m.Icon,{name:"star",size:16}))}function Le({item:t,access:n,selection:i,matching:a,notify:r}){let{card:o,title:s,pair:c}=t,{edition:f,scope:d}=o,[p,u]=e.useState(),[g,x]=e.useState(!1),y=e.useRef();e.useEffect(()=>()=>y.current?.abort(),[]);function h(){y.current?.abort(),x(!1),u(void 0)}async function C(){if(!n||g)return;let w=y.current=new AbortController;x(!0);try{await i.library.remove(n,o,w.signal),w.signal.aborted||r("已删除本期，其余卡片保留。")}catch(v){w.signal.aborted||r(v instanceof Error?v.message:"删除失败")}finally{w.signal.aborted||h()}}async function D(w){let v=new AbortController;y.current=v,x(!0);try{let R=await i.save(o,w,s,v.signal);v.signal.aborted||r(R?"已导出，部分资源未能嵌入":"已导出 "+w.toUpperCase())}catch{v.signal.aborted||r("导出失败，请打开原卡重试")}finally{v.signal.aborted||h()}}return e.createElement("div",{className:"fd-actions"},p==="delete"?e.createElement(e.Fragment,null,e.createElement("span",null,"仅删除第 ",f?.issue," 期？"),e.createElement("button",{type:"button","data-dir":"confirm-delete",disabled:g,onClick:()=>{C()}},"确认删除"),e.createElement("button",{type:"button",onClick:h},"取消")):p==="export"?e.createElement(e.Fragment,null,e.createElement("span",null,"静态导出"),e.createElement("button",{type:"button",disabled:g,onClick:()=>{D("html")}},"HTML"),e.createElement("button",{type:"button",disabled:g,onClick:()=>{D("png")}},"PNG"),e.createElement("button",{type:"button","aria-label":"取消导出",onClick:h},e.createElement(m.Icon,{name:"close",size:14}))):e.createElement(e.Fragment,null,f&&!a&&d&&e.createElement("div",{className:"fd-snapshot"},e.createElement("button",{type:"button","data-dir":"view",onClick:()=>i.openReuse({scope:d,card:o,mode:"view"})},e.createElement(m.Icon,{name:"preview",size:14}),"查看本期"),f.parentIssue&&e.createElement("button",{type:"button","data-dir":"previous",onClick:()=>{let w=i.previous(o);w?i.pair(w,o):r(f.parent?"上期已删除，仍可查看本期。":"原消息未加载或已变更，请先加载原文。")}},"对比上期"),e.createElement("button",{type:"button","aria-label":"删除本期",title:"删除本期","data-dir":"delete",onClick:()=>u("delete")},e.createElement(m.Icon,{name:"trash",size:14}))),!f?.template&&e.createElement("button",{type:"button","data-dir":"source",onClick:()=>{i.trace({...o,title:s})||r("原消息未加载或已变更，请先加载原文。")}},e.createElement(m.Icon,{name:"locate",size:14}),"原文"),e.createElement("button",{type:"button","data-dir":"export",onClick:()=>u("export")},e.createElement(m.Icon,{name:"export",size:14}),"导出"),e.createElement("button",{type:"button","data-dir":"compare",onClick:()=>{i.choose(o,s)},title:a?c?"与基准卡对比":"并排查看原卡":"将这张卡片设为对比基准"},e.createElement(m.Icon,{name:"compare",size:14}),a&&!c?"并排看":"对比"),d&&!a&&n&&!i.isBot(d)&&!n.blocked&&(t.reusable?e.createElement("button",{type:"button","data-dir":"next",onClick:()=>i.openReuse({scope:d,card:o,mode:"next"})},"做下一期"):e.createElement("button",{type:"button","data-dir":"quote",onClick:()=>i.openReuse({scope:d,card:o,mode:"quote"})},"引用此卡"))))}function qe({selection:t,scope:n,close:i,describe:a,visible:r}){let{registry:o,navigation:s,library:c}=t,f=e.useSyncExternalStore(o.subscribe,o.get),d=t.isBot(n),p=e.useSyncExternalStore(t.subscribe,t.get),u=p?.scope===n?p:void 0,g=c.status(n),[x,y]=e.useState(!1),h=!!g?.problem&&!g.blocked,C=!g||x,[D,w]=e.useState(new Set),[v,R]=e.useState(""),[S,O]=e.useState("全部"),[T,L]=e.useState(""),{version:M}=c,q=e.useRef({scope:n,version:M});q.current={scope:n,version:M};let U=e.useCallback(l=>{q.current.scope===n&&q.current.version===M&&c.version===M&&L(l)},[n,c,M]),B=e.useRef(null),V=e.useRef(null);e.useLayoutEffect(()=>{y(!1),R(""),O("全部"),L(""),w(new Set)},[n,c.version]),e.useEffect(()=>{if(!T)return;let l=setTimeout(()=>L(""),3e3);return()=>clearTimeout(l)},[T]),e.useEffect(()=>{r===!1||d||typeof n!="string"||c.access(n)},[n,c,c.version,r,d]),e.useLayoutEffect(()=>{B.current&&(B.current.scrollTop=0)},[v,S,u]);let $=e.useMemo(()=>{let l=c.saved(n).map((I,N)=>({card:I,serial:-1-N})),F=ce([...o.entries(n),...l],a,c.stars(n));return le(F,I=>o.source(I))},[o,n,a,f,c]),me=e.useMemo(()=>de($,u,a),[$,u,a]),E=j(v),Q=me.filter(l=>E&&!l.keywords.includes(E)&&!j([l.title,l.issue&&"第 "+l.issue+" 期",l.card.edition?.summary,l.card.edition?.template].join(" ")).includes(E)?!1:S==="全部"||(S==="图表"?l.chart:S==="交互"?l.interactive:l.starred)),H=!!E||S!=="全部";function ge(){R(""),O("全部")}async function be(){if(!x){y(!0);try{await c.access(n)}finally{y(!1)}}}return e.createElement("section",{className:"vcp-directory","data-matching":!!u&&r||void 0,"aria-label":"会话卡片"},e.createElement("style",null,ue),e.createElement("div",{className:"fd-tools"},e.createElement("div",{className:"fd-title"},e.createElement(m.Icon,{name:"stack",size:19}),e.createElement("strong",null,"会话卡片"),e.createElement("span",{title:h?"仅统计已加载的原卡":"本会话已加载的完整卡片和保存在 DSH 的期次"},C?"…":$.length),!d&&typeof n=="string"&&!g?.blocked&&!u&&e.createElement("button",{type:"button","data-dir":"collection",title:"作品库","aria-label":"作品库",onClick:()=>t.openReuse({scope:n,mode:"collection"})},e.createElement(m.Icon,{name:"folder",size:16}),e.createElement("b",null,"作品库")),i&&e.createElement("button",{type:"button","aria-label":"关闭目录",onClick:i},e.createElement(m.Icon,{name:"close"}))),e.createElement("div",{className:"fd-search"},e.createElement(m.Icon,{name:"search",size:15}),e.createElement("input",{type:"search",value:v,ref:V,placeholder:"搜索标题、指标或单位","aria-label":"搜索会话卡片",onChange:l=>R(l.currentTarget.value),onKeyDown:l=>{l.key==="Escape"&&v&&(l.preventDefault(),l.stopPropagation(),R(""))}}),v&&e.createElement("button",{type:"button","aria-label":"清空搜索",onClick:()=>{R(""),V.current?.focus()}},e.createElement(m.Icon,{name:"close",size:14}))),e.createElement("div",{role:"group","aria-label":"筛选会话卡片",className:"fd-filters"},$e.map(l=>e.createElement("button",{key:l,type:"button","data-kind":pe[l],"aria-pressed":S===l,onClick:()=>O(l)},e.createElement(m.Icon,{name:pe[l],size:15}),l))),h&&e.createElement("div",{className:"fd-access",role:"status"},e.createElement("span",null,x?"正在读取期次和收藏…":g.libraryId?"DSH 存储不可用，无法读取期次和收藏。":"暂时无法连接 DSH 资料库，无法读取期次和收藏。"),e.createElement("button",{type:"button","data-dir":"retry",disabled:x,onClick:()=>{be()}},"重试")),u&&e.createElement("div",{className:"fd-base"},e.createElement(m.Icon,{name:"compare",size:15}),e.createElement("span",null,"基准"),e.createElement("strong",{title:u.title},u.title||"已选卡片"),e.createElement("button",{type:"button","aria-label":"取消对比",onClick:t.clear},e.createElement(m.Icon,{name:"close",size:15})))),e.createElement("div",{className:"fd-list",ref:B},!Q.length&&e.createElement("div",{className:"fd-empty",role:"status"},S==="已收藏"||E?e.createElement(m.Icon,{name:S==="已收藏"?"star":"search",size:24}):e.createElement(m.Cover,{size:28}),e.createElement("strong",null,$.length?H?"没有符合条件的卡片":"还需要一张卡片":C?"正在读取期次和收藏…":h?"暂无已加载的原卡":"本会话暂无卡片"),H?e.createElement("button",{type:"button",onClick:ge},"清除筛选"):!C&&!h&&e.createElement("span",null,"这里显示当前会话中已加载的完整卡片和保存在 DSH 的期次。")),fe(Q,!!u,H).map(({series:l,label:F,items:I})=>{let N=!!l&&D.has(l);return e.createElement(e.Fragment,{key:l?"series:"+l:F},l?e.createElement("button",{type:"button",className:"fd-section fd-series","data-dir":"series","aria-expanded":!N,onClick:()=>{let b=new Set(D);N?b.delete(l):b.add(l),w(b)}},e.createElement(m.Icon,{name:N?"next":"down",size:14}),e.createElement("strong",null,F),e.createElement("span",null,"系列 · ",I.length," 张")):e.createElement("div",{className:"fd-section"},F,e.createElement("span",null,I.length)),!N&&I.map(b=>{let{card:P,number:xe,title:X,pair:z}=b,{edition:k}=P,Z=Pe(P.time),_=Ae(b),W=b.charts.at(z?.second??0)?.kind??(b.interactive?"touch":"folio");return e.createElement("article",{key:k?.id??b.serial,className:"fd-item","data-issue":b.issue,"data-saved":k?!0:void 0,"data-branch":k?.branch,"data-kind":W,"aria-label":X,"aria-current":s.current===P.id||void 0,"data-recommend":z?z.confirm?"confirm":"match":void 0},e.createElement("div",{className:"fd-line"},e.createElement("span",{className:"fd-icon"},W==="folio"?e.createElement(m.Cover,{size:22}):e.createElement(m.Icon,{name:W,size:19})),e.createElement("div",{className:"fd-about"},e.createElement("strong",{title:X},J(b)),e.createElement("small",{title:_},_)),!d&&typeof n=="string"&&!g?.blocked&&!u&&e.createElement("button",{type:"button","aria-label":"存入作品库",title:"存入作品库","data-dir":"collect",onClick:()=>t.openReuse({scope:n,card:P,mode:"collect"})},e.createElement(m.Icon,{name:"folder",size:16})),e.createElement(Oe,{item:b,access:g,selection:t,notify:U})),e.createElement("div",{className:"fd-meta"},b.issue?e.createElement("b",null,"第 ",b.issue," 期",k?"":" · 原卡"):e.createElement("span",null,"第 ",xe," 张"),k?.branch&&e.createElement("span",null,"分支 ",k.branch),k?.parentIssue&&e.createElement("span",null,"来自第 ",k.parentIssue," 期"),k?.template&&!k.parent&&e.createElement("span",null,"来自模板「",k.template,"」"),Z&&e.createElement("span",null,Z),b.interactive&&b.kind!=="交互卡片"&&e.createElement("span",{className:"fd-interactive"},"交互")),k?.summary&&e.createElement("div",{className:"fd-summary"},k.summary),e.createElement(je,{item:b}),z&&e.createElement("div",{className:"fd-reason"},z.confirm?"缺少指标或单位，请核对":"同指标、同单位"," · ",z.count," /"," ",z.total," 项可比"),e.createElement(Le,{item:b,selection:t,matching:!!u,notify:U,access:g}))}))})),T&&e.createElement("div",{role:"status",className:"fd-status"},T))}

return module.exports;
}
