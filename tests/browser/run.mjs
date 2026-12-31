import { freshOrigin, server } from './serve.mjs'
import { withChrome, withPage } from './chrome.mjs'
import { setTimeout as delay } from 'node:timers/promises'

const scenarios = { MIXEDSLOTS:0, NATIVESTREAM:0, CARDSCOPE:0, ASSISTANTCOMPAT:0, DESKTOPREPORT:0, A:0, B:2000, C:0, E:0, IDLE:0, OFF:0, DUP:0, LATE:0, STYLE:0, TRUST:0, MEDIA:0, RETRY:0, STREAM:0, PAGE:0, DOWNLOAD:0, UPDATE:0, SVG:0, TOOLS:0, SCRIPTEXPORT:0, THEMES:0, RESTORE:0, CATALOG:0, MEDIAEXPORT:0, TYPES:0, PREFS:0, PRIVATEWINDOW:0, THEMERETRY:0, LOCAL:0, CHART:0, TREND:0, TRENDSTREAM:0, CHARTGAPS:0, INERT:0, LIFECYCLE:0, RECYCLE:0, FAMILIES:0, FONTS:0, KEEP:0, FREE:0, WHALEPOST:0, EXAMPLES:0, COMPARE:0, COMPARETREND:0, COMPAREGUARD:0, COMPARELIFE:0, COMPAREEXPORT:0, COMPAREMOBILE:0, COMPAREHISTORY:0, COMPAREDENSE:0, COMPARERETRY:0, DIRECTORY:0, DIRECTORYLABELS:0, FOLIOICON:0, FOLIOCOLORS:0, DIRECTORYSTARS:0, DIRECTORYMATCH:0, DIRECTORYTRACE:0, DIRECTORYREMOVED:0, DIRECTORYMOBILE:0, DIRECTORYEXPORT:0, DIRECTORYNATIVE:0, DIRECTORYRETRY:0, DIRECTORYHISTORY:0, REUSE:0, REUSEIMPORT:0, REUSEGUARD:0, REUSELIFE:0, REUSEMOBILE:0, REUSEBOT:0, REUSERETRY:0, REUSEFIELDS:0, REUSELEGACY:0, REUSEACCESS:0, REUSEHOST:0, MATERIALS:0, MATERIALSTEXT:0, MATERIALSBIND:0, MATERIALSPRIVACY:0, QUOTE:0, QUOTEGUARD:0 }
Object.assign(scenarios, {
  REPLYCONFIRM:0, SESSIONPROFILE:0, VAULTCLIENTS:0,
  MATERIALSSTALE:0,
  COLLECTIONWORKSPACE:0, COLLECTIONWORKSPACEMETA:0, COLLECTIONWORKSPACEMOBILE:0, COLLECTIONVERSIONS:0, COLLECTIONFRAGMENTS:0, COLLECTIONDRAFT:0,
  COLLECTIONBACKUP:0, COLLECTIONBACKUPPARTS:0, COLLECTIONBACKUPMOBILE:0, COLLECTIONBACKUPGUARD:0, COLLECTIONBACKUPDAMAGED:0, COLLECTIONBACKUPSTALE:0, COLLECTIONCONTINUITY:0, COLLECTIONCONTINUITYMOBILE:0,
  COLLECTIONALBUM:0, COLLECTIONALBUMLIFE:0, COLLECTIONALBUMMOBILE:0,
  COLLECTION:0, COLLECTIONLIFE:0, COLLECTIONPRIVACY:0, COLLECTIONRETRY:0, COLLECTIONCHUNK:0, COLLECTIONMANY:0,
  REGIONS:0, REGIONPALETTE:0, REGIONCHART:0,
  REVISION:0, REVISIONPRIVACY:0, REVISIONSTALE:0, REVISIONCANCEL:0, REVISIONMOBILE:0, REVISIONRETRY:0, REVISIONCOPY:0, REVISIONRESUME:0, REVISIONFOLDS:0, REVISIONTHEME:0,
  COLLECTIONSTAGE:0, COLLECTIONSTAGEEXPORT:0, COLLECTIONSTAGELIFE:0, COLLECTIONSTAGEMOBILE:0, COLLECTIONSTAGEMANY:0,
  COLLECTIONTREND:0, COLLECTIONPOSTER:0, COLLECTIONSTALEEXPORT:0, COLLECTIONMOBILE:0, COLLECTIONSOURCE:0, COLLECTIONCANCEL:0,
})
const args = process.argv.slice(2)
const scaled = args[0] === '--dpi'
if (scaled) args.shift()
const desktopChecks = [
  'DESKTOPREPORT', 'FOLIOCOLORS', 'DOWNLOAD', 'TOOLS', 'FONTS', 'WHALEPOST', 'COMPAREEXPORT',
  'REUSE', 'COLLECTION', 'COLLECTIONSTAGE', 'REVISION',
]
const keys = args.length ? args : scaled ? desktopChecks : Object.keys(scenarios)
// Paused fixtures are deliberately absent from the active list, including
// targeted and DPI runs. Keep their original viewport settings below.
const paused = new Set(['READER','READERFLOW','READERGUARD','READERSIBLINGS','READERFRAME','READERMOBILE','READERLANDSCAPE','COMPAREREADER'])
for (const key of keys) {
  if (paused.has(key)) throw new Error('场景已暂停 ' + key)
  if (!Object.hasOwn(scenarios,key)) throw new Error('未知场景 ' + key)
}
// Physical desktops of 1366×768, 1920×1080 and 2880×1800 at Windows scaling.
const displays = scaled ? [[1093, 614, 1.25], [1280, 720, 1.5], [1440, 900, 2]] : [[1280, 900, 1]]
const list = displays.flatMap(([width, height, deviceScaleFactor]) => keys.flatMap(key => {
  if (key === 'READERLANDSCAPE') return [[640,360],[844,390]].map(([width,height]) =>
    ({key, viewport:{width,height,deviceScaleFactor}}))
  const viewport = key.endsWith('MOBILE') ? { width: 375, height: 760, deviceScaleFactor } : { width, height, deviceScaleFactor }
  // Windows desktop and server images have different OS animation defaults.
  if (key === 'DESKTOPREPORT') return ['no-preference', 'reduce'].map(motion => ({ key, viewport, motion }))
  return [{ key, viewport }]
}))

let failed = 0
try {
  await withChrome(async cdp => {
    console.log((await (await fetch(cdp+'/json/version')).json()).Browser)
    for (const { key, viewport, motion } of list) {
      const size = key === 'READERLANDSCAPE' ? ' ' + viewport.width + '×' + viewport.height : ''
      const label = key + size + (motion ? ' ' + motion : '') + (scaled ? ' ' + viewport.deviceScaleFactor * 100 + '%' : '')
      const origin = await freshOrigin(scenarios[key])
      try {
        await withPage(cdp, async ({send,evaluate}) => {
          if (motion) await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:motion}]})
          if (key === 'COLLECTIONSTAGE') await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]})
          if (['COLLECTIONWORKSPACEMOBILE','COLLECTIONBACKUPMOBILE','COLLECTIONALBUMMOBILE'].includes(key) || key === 'COLLECTIONSTAGEMOBILE' || key === 'REVISIONMOBILE') await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'},{name:'prefers-reduced-motion',value:'reduce'}]})
          if (key === 'FOLIOCOLORS' || key==='REUSEMOBILE' || key==='COLLECTIONMOBILE') await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:'dark'}]})
          // A full headless Edge window can include a Windows frame. Test
          // the same CSS viewport as headless-shell, independent of DPI.
          const mobile = key === 'READERMOBILE' || key === 'READERLANDSCAPE'
          if (mobile) await send('Emulation.setTouchEmulationEnabled', {enabled:true, maxTouchPoints:5})
          await send('Emulation.setDeviceMetricsOverride', { ...viewport, mobile })
          await send('Page.navigate', {url:origin+'/h/index.html?scenario='+key})
          const start = Date.now()
          while (Date.now()-start < 24000) {
            await delay(70)
            if (key === 'REPLYCONFIRM') {
              // The real confirmation handler intentionally rejects element.click().
              const point = await evaluate('window.__nextReplyClick?.()')
              if (point) {
                for (const type of ['mousePressed','mouseReleased'])
                  await send('Input.dispatchMouseEvent',{...point,type,button:'left',clickCount:1})
                await evaluate('window.__replyClickDone()')
              }
            }
            if (key === 'COLLECTIONWORKSPACEMETA') {
              // A real user gesture allows this scenario to open one same-origin tab.
              await send('Runtime.evaluate', { expression: 'window.__openWorkspacePeer?.()', userGesture: true })
            }
            const out = await evaluate('window.__RESULT && {r:window.__RESULT, logs:window.__H.logs, dpr:devicePixelRatio}')
            if (!out) continue
            const {r, logs, dpr} = out
            if (dpr !== viewport.deviceScaleFactor) throw new Error('实际 devicePixelRatio 为 ' + dpr)
            if (motion && !await evaluate(`matchMedia('(prefers-reduced-motion: ${motion})').matches`))
              throw new Error('未能设置 prefers-reduced-motion 为 ' + motion)
            const errors = logs.filter(l => /ERROR|REJECTION/.test(l))
            const pass = r.pass && r.scenario === key && !errors.length
            console.log((pass?'✓ ':'✗ ') + label, Object.keys(r.checks || {}).length + ' 项', r.error || (r.failed || []).join(' / '), errors.join(' | '))
            if (!pass || process.env.VERBOSE) console.log(JSON.stringify(r.details || {}))
            else if (key === 'WHALEPOST') console.log('PNG', r.details.dimensions, r.details.artwork)
            if (!pass) failed++
            return
          }
          throw new Error('场景超时')
        })
      } catch(err) {
        failed++
        console.error(label,err)
      }
    }
  })
} finally {
  server.close()
  server.closeAllConnections()
}
console.log((list.length-failed)+'/'+list.length+' 个浏览器场景通过')
if (failed) process.exitCode = 1
