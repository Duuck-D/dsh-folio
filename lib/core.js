// Folio 1.1.0 | generated from src/core/index.ts | npm run build


// src/core/segments.ts
function tagAt(source, start) {
  const begin = /<(\/?)([a-z][a-z0-9.:-]*|!doctype)(?=[\s/>])/iy;
  begin.lastIndex = start;
  const match = begin.exec(source);
  if (!match) return null;
  let quote = "";
  for (let i = begin.lastIndex; i < source.length; i++) {
    const c = source[i];
    if (quote) {
      if (c === quote) quote = "";
    } else if (c === '"' || c === "'") quote = c;
    else if (c === "<") return null;
    else if (c === ">")
      return {
        name: match[2].toLowerCase(),
        closing: !!match[1],
        attrs: source.slice(begin.lastIndex, i),
        end: i + 1
      };
  }
  return void 0;
}
function attr(tag, key3) {
  const fields2 = /([^\s=/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  for (const m of tag.attrs.matchAll(fields2)) {
    if (m[1].toLowerCase() === key3) return m[2] ?? m[3] ?? m[4] ?? "";
  }
  return "";
}
function requestedTheme(source) {
  const first = source.search(/\S/);
  if (first < 0) return "";
  const tag = tagAt(source, first);
  return tag?.name === "div" ? attr(tag, "data-vcp-style").trim().toLowerCase() : "";
}
function bareChart(source) {
  return /\sdata-folio-(?:bars|trend)(?=[\s=/>])/i.test(source) && !/<style(?=[\s>])|\sstyle\s*=/i.test(source);
}
function advance(source, state) {
  while (state.pos < source.length) {
    if (state.raw) {
      const term = state.raw === "comment" ? /-->/g : new RegExp("</" + state.raw + "\\s*>", "ig");
      term.lastIndex = state.pos;
      const match = term.exec(source);
      if (!match) {
        const partial = state.raw === "comment" ? source.length - 2 : source.lastIndexOf("<");
        state.pos = Math.max(state.pos, partial);
        return -1;
      }
      state.pos = term.lastIndex;
      state.raw = void 0;
      continue;
    }
    let left;
    if (state.preDepth === 0) {
      cardToken.lastIndex = state.pos;
      const next = cardToken.exec(source);
      if (!next) {
        state.pos = Math.max(state.pos, source.lastIndexOf("\n") + 1);
        break;
      }
      if (next[1]) {
        state.fence = next.index;
        return -1;
      }
      left = next.index;
    } else left = source.indexOf("<", state.pos);
    if (left < 0) {
      state.pos = source.length;
      break;
    }
    state.pos = left;
    if (source.startsWith("<!--", left)) {
      state.raw = "comment";
      state.pos += 4;
      continue;
    }
    const tag = tagAt(source, left);
    if (!tag) {
      if (tag === void 0 || source.indexOf("<", left + 1) < 0 && source.indexOf(">", left + 1) < 0) break;
      state.pos = left + 1;
      continue;
    }
    state.pos = tag.end;
    if (tag.name === "pre" && state.preDepth !== void 0)
      state.preDepth = Math.max(0, state.preDepth + (tag.closing ? -1 : 1));
    if (tag.name === state.root) {
      if (tag.closing && --state.depth === 0) return tag.end;
      if (!tag.closing && state.root !== "html") state.depth++;
    } else if (!tag.closing && literalTag.test(tag.name)) {
      state.raw = tag.name;
    }
  }
  return -1;
}
function scanPageEnd(source, start) {
  return advance(source, { root: "html", depth: 1, pos: start });
}
function marked(tag) {
  const field = /[ \t\r\n\f]+([^\s"'=<>/\x60]+)(?:[ \t\r\n\f]*=[ \t\r\n\f]*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>\x60]+)))?/y;
  const attrs = tag.attrs.trimEnd();
  if (/[^ \t\r\n\f]/.test(tag.attrs.slice(attrs.length))) return false;
  let found = false;
  while (field.lastIndex < attrs.length) {
    const m = field.exec(attrs);
    if (!m) return false;
    if (m[1].toLowerCase() !== "id") continue;
    if (found || (m[2] ?? m[3] ?? m[4]) !== "vcp-root") return false;
    found = true;
  }
  return found;
}
var emptyTag = /^(?:area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/;
var literalTag = /^(?:script|style|textarea|title|xmp|iframe|noembed|noframes)$/;
function skipExample(text2, tag) {
  if (tag.name === "html" || tag.name === "!doctype") return scanPageEnd(text2, tag.end);
  if (emptyTag.test(tag.name)) return tag.end;
  if (literalTag.test(tag.name)) {
    const close = new RegExp("</" + tag.name + "\\s*>", "ig");
    close.lastIndex = tag.end;
    return close.test(text2) ? close.lastIndex : -1;
  }
  return advance(text2, { root: tag.name, depth: 1, pos: tag.end });
}
var fenceLine = /^[ \t]*(?:(?:[-*+]|\d{1,9}[.)])[ \t]+)*(\x60{3,}|~{3,})/m;
var cardToken = new RegExp("<|" + fenceLine.source, "gm");
var htmlStart = /^ {0,3}(<[a-z][a-z0-9.:-]*(?=[\s>])|<!doctype\s+html\b)|<!--/im;
var displayMath = /^ {0,3}(?:(?:>|[-*+]|\d{1,9}[.)])[ \t]*)*(\$\$(?!\$)|\\\[)/m;
function insideList(text2, line, indent, cursor) {
  if (indent < 2) return false;
  for (let end = line - 1; end > cursor; ) {
    const start = text2.lastIndexOf("\n", end - 1) + 1;
    const previous = text2.slice(start, end);
    const first = previous.search(/\S/);
    if (first >= 0 && first < indent) {
      const marker2 = /^ *(?:[-+*]|\d{1,9}[.)])(?=\s|$)/.exec(previous);
      return !!marker2 && marker2[0].length < indent;
    }
    end = start - 1;
  }
  return false;
}
function scan(text2, stream, { save, resume, literal } = {}) {
  if (!text2) return [];
  if (!resume && !text2.includes("vcp-root")) return [{ type: "md", text: text2 }];
  const chunks = resume?.parts.slice() ?? [];
  let cursor = resume?.cursor ?? 0;
  const markers = new RegExp([fenceLine.source, htmlStart.source, displayMath.source].join("|"), "gim");
  function finish(start, state) {
    const end = advance(text2, state);
    if (state.fence !== void 0) {
      markers.lastIndex = state.fence;
      return true;
    }
    if (end < 0) {
      if (!stream) return false;
      save?.({ parts: chunks.slice(), cursor, pending: { start, state: { ...state } } });
    }
    if (start > cursor) chunks.push({ type: "md", text: text2.slice(cursor, start) });
    if (end < 0) {
      chunks.push({ type: "pending", text: text2.slice(start) });
      return false;
    }
    chunks.push({ type: "vcp", html: text2.slice(start, end) });
    markers.lastIndex = cursor = end;
    return true;
  }
  markers.lastIndex = cursor;
  if (resume?.pending && !finish(resume.pending.start, { ...resume.pending.state })) return chunks;
  for (; ; ) {
    const adjacent = cursor > 0 && markers.lastIndex === cursor && text2[cursor] === "<" && (!literal || literal(cursor)) ? tagAt(text2, cursor) : null;
    const match = adjacent && !adjacent.closing ? null : markers.exec(text2);
    const start = match ? markers.lastIndex - (match[1] ?? match[2] ?? match[3] ?? match[0]).length : cursor;
    if (match && literal && !literal(start)) continue;
    if (match?.[1]) {
      const fence = match[1];
      const prefix = match[0].slice(0, -fence.length);
      const indent = /^ {0,3}$/.test(prefix) ? " {0,3}" : "[ \\t]*";
      const lineEnd = text2.indexOf("\n", markers.lastIndex);
      const closing = new RegExp("^" + indent + fence[0] + "{" + fence.length + ",}[ \\t]*\\r?$", "gm");
      closing.lastIndex = lineEnd + 1;
      if (lineEnd < 0 || !closing.exec(text2)) break;
      markers.lastIndex = closing.lastIndex;
      continue;
    }
    if (match?.[3]) {
      const closing = match[3] === "$$" ? /(?<![\\$])\$\$[ \t]*\r?$/gm : /(?<!\\)\\\][ \t]*\r?$/gm;
      closing.lastIndex = markers.lastIndex;
      if (!closing.exec(text2)) break;
      markers.lastIndex = closing.lastIndex;
      continue;
    }
    if (match && !match[2]) {
      if (text2[start - 1] === "`" && text2[markers.lastIndex] === "`") continue;
      const end = text2.indexOf("-->", markers.lastIndex);
      if (end < 0) break;
      markers.lastIndex = end + 3;
      continue;
    }
    const tag = match ? tagAt(text2, start) : adjacent;
    if (!tag || tag.closing) {
      if (!match) break;
      continue;
    }
    if (tag.name !== "div" || !marked(tag) || match && insideList(text2, match.index, start - match.index, cursor)) {
      const end = skipExample(text2, tag);
      if (end < 0) break;
      markers.lastIndex = end;
      continue;
    }
    if (!finish(start, { root: "div", pos: tag.end, depth: 1, preDepth: 0 })) {
      if (stream) return chunks;
      break;
    }
  }
  if (cursor && save) save({ parts: chunks.slice(), cursor });
  if (cursor < text2.length) chunks.push({ type: "md", text: text2.slice(cursor) });
  return chunks;
}
var splitVcpText = (text2, stream = false, literal) => scan(text2, stream, { literal });
var MessageCursor = class {
  previous = "";
  resume;
  read(text2, stream) {
    const resume = stream && this.previous && text2.startsWith(this.previous) ? this.resume : void 0;
    this.resume = void 0;
    this.previous = stream ? text2 : "";
    return stream ? scan(text2, true, {
      resume,
      save: (value) => {
        this.resume = value;
      }
    }) : scan(text2, false);
  }
};
function needsScript(source) {
  return /<script(?=[\s>])|\s(on(?:click|input|change|submit|load|pointerdown|keydown))\s*=\s*(?!['"]\s*(?:window\.)?input\()/i.test(
    source
  );
}

// src/core/filenames.ts
function isDeviceName(name) {
  return /^(?:con|prn|aux|nul|conin\$|conout\$|(?:com|lpt)[1-9¹²³]) *(?:\.|$)/i.test(name);
}
function stem(value) {
  return value.replace(/[\\/:*?"<>|\u0000-\u001f\u007f]+/g, " ").replace(/ {2,}/g, " ").trimStart().slice(0, 80).replace(/[\ud800-\udbff]$/, "").replace(/[\s.]+$/, "");
}
function nameFor(title, fallback = "画页") {
  const name = stem(title) || stem(fallback) || "画页";
  return isDeviceName(name) ? "_" + name : name;
}

// src/core/metrics.ts
function number(n) {
  if (Number.isSafeInteger(n)) return String(n);
  const abs = Math.abs(n);
  if (abs >= 1e12 || abs > 0 && abs < 1e-5) return n.toExponential(5).replace(/\.?0+e/, "e");
  return String(Number(n.toPrecision(10)));
}
function signed(n) {
  return (n > 0 ? "+" : "") + number(n);
}
function amount(value, unit) {
  return value + (unit && unit !== "%" ? " " : "") + unit;
}
var temperature = /°[CF]|℃|℉|摄氏|华氏/i;
var nonAdditive = /[%％‰]|均值|平均|人均|比例|占比|中位|比率|百分|完成率|增速|温度|速度|指数|单价|率$|average|mean|ratio|percent/i;
function additive(group) {
  const { metric, unit, sum, target } = group;
  return sum && target === void 0 && !temperature.test(unit + metric) && !nonAdditive.test(unit) && !nonAdditive.test(metric);
}
function totals(rows) {
  let scale = 0, left = 0n, right = 0n;
  function units(n) {
    const [digits = "", exponent] = n.toString().split("e");
    const places = (digits.split(".")[1]?.length || 0) - Number(exponent || 0);
    if (places > scale) {
      const factor = 10n ** BigInt(places - scale);
      left *= factor;
      right *= factor;
      scale = places;
    }
    return BigInt(digits.replace(".", "")) * 10n ** BigInt(scale - places);
  }
  for (const [a, b] of rows) {
    const first = units(a);
    left += first;
    const second = units(b);
    right += second;
  }
  const scaled = (n) => Number(n + "e-" + scale);
  return [scaled(left), scaled(right), scaled(right - left)];
}
function difference(before, after) {
  if (Number.isSafeInteger(before) && Number.isSafeInteger(after)) return after - before;
  return totals([[before, after]])[2];
}

// src/core/readings.ts
function delta(row) {
  if (row.previous == null || row.value === null) return;
  return difference(row.previous, row.value);
}
function movement(n, unit) {
  if (n === void 0) return "暂无可比读数";
  if (!Number.isFinite(n)) return "变化超出计算范围";
  if (!n) return "与上期持平";
  return (n > 0 ? "比上期多 " : "比上期少 ") + amount(number(Math.abs(n)), unit === "%" ? "个百分点" : unit);
}
function rowReading(field, row, unit) {
  if (field === "value") return row.value === null ? "—" : row.raw;
  if (field === "item-change") return movement(delta(row), unit.replaceAll("％", "%"));
}
function readings(series) {
  const result = {};
  const unit = series.unit.replaceAll("％", "%");
  result.unit = series.unit;
  const valid = series.rows.filter((row) => row.value !== null);
  const pairs = [];
  let overflow = false;
  let peak = -Infinity, largest = -Infinity;
  const leaders = [], movers = [];
  for (const row of valid) {
    if (row.value > peak) {
      peak = row.value;
      leaders.length = 0;
    }
    if (row.value === peak) leaders.push(row);
    const diff = delta(row);
    if (diff === void 0) continue;
    pairs.push([row.previous, row.value]);
    if (!Number.isFinite(diff)) {
      overflow = true;
      continue;
    }
    const magnitude = Math.abs(diff);
    if (magnitude > largest) {
      largest = magnitude;
      movers.length = 0;
    }
    if (largest === magnitude) movers.push(row);
  }
  const partial = pairs.length < series.rows.length ? "可比项" : "";
  if (additive(series)) {
    const sum = totals(valid.map((row) => [0, row.value]))[1];
    const diff = totals(pairs)[2];
    result.sum = !valid.length ? "—" : Number.isFinite(sum) ? number(sum) : "超出范围";
    result.delta = !pairs.length ? "—" : Number.isFinite(diff) ? signed(diff) : "超出范围";
    result.change = !pairs.length ? "暂无可比读数" : Number.isFinite(diff) ? partial + movement(diff, unit) : "超出计算范围";
  }
  const names2 = (rows) => rows.map((row) => row.label).join("、");
  result.max = leaders.length ? number(peak) : "—";
  result["max-label"] = names2(leaders) || "—";
  const highest = temperature.test(unit + series.metric) || /[%‰]|温度|气温|指数|速度|单价|率$/.test(unit + series.metric) || peak < 0;
  const lead = !leaders.length ? "暂无读数" : names2(leaders) + (leaders.length > 1 ? "并列最高" : highest ? "最高" : "最多") + "，" + amount(number(peak), unit);
  result["max-note"] = lead + (leaders.length === 1 && leaders[0]?.previous != null ? "，" + movement(delta(leaders[0]), unit) : "");
  if (overflow) {
    result["largest-change-label"] = "—";
    result["largest-change"] = "单项变化超出计算范围";
    result.highlights = lead + "。" + result["largest-change"];
    return result;
  }
  result["largest-change-label"] = largest > 0 ? names2(movers) : "—";
  result["largest-change"] = !pairs.length ? "暂无可比读数" : !largest ? (partial || "各项") + "均持平" : (partial ? "可比项中，" : "") + names2(movers) + (movers.length > 1 ? "变化幅度并列最大" : "变化最大，" + movement(delta(movers[0]), unit));
  const same = leaders.length === movers.length && leaders.every((row, i) => row === movers[i]);
  result.highlights = result["max-note"];
  if (pairs.length && valid.length > 1) {
    if (!largest && leaders.length === 1 && leaders[0]?.previous != null) {
      result.highlights = lead + "。" + result["largest-change"];
    } else if (largest > 0 && same) {
      result.highlights += "，" + (partial ? "在可比项中" : "") + "变化幅度也" + (movers.length > 1 ? "并列" : "") + "最大";
    } else {
      result.highlights += "。" + result["largest-change"];
    }
  }
  return result;
}

// src/core/messages.ts
var tableText = {
  size: "表格超过 1 MB，请分批导入。",
  empty: "请粘贴有项目和本期数值的表格。",
  limit: "最多导入 5,000 行、32 列。",
  quote: "双引号只能包围整个字段。",
  trailing: "引号后有多余字符，请检查分隔符。",
  unclosed: "CSV 中的双引号没有闭合。",
  batch: "含期号的表格请使用「批量做下一期」。",
  duplicate: "列名重复，请保留唯一的项目、读数、单位、指标和坐标列。",
  noRows: "表头下没有数据。",
  noHeader: "无表头时依次提供项目、本期、单位、指标和时间坐标，至少前两列。",
  width: (line) => "第 " + line + " 行列数不一致。缺值请留空单元格。",
  emptyLabel: "标签为空",
  duplicateLabel: "标签重复，无法唯一定位",
  metric: (value) => "指标不同（" + value + "）",
  unit: (value) => "单位不同（" + value + "）",
  invalidValue: "数值无效",
  invalidAxis: "原图时间坐标无效",
  invalidTime: "时间坐标无效或口径不同",
  timeMismatch: "同名时间点的坐标不同",
  uniqueTime: "新增时间点需有唯一坐标"
};
var periodText = {
  hint: "多图请使用「期号、图号、项目、本期」或 issue,chart,label,value。可增加单位、指标和时间坐标列核对。",
  first: "请先确认上期期号和图表。",
  issueHeader: "请使用含「期号」、issue 或 period 的表头。",
  duplicate: "列名为空或重复，请检查表头。",
  invalidHeader: "请检查表头。支持期号、图号、项目、本期、单位、指标和时间坐标。",
  charts: "多图时请提供期号、图号、项目和本期四列。",
  missingLabel: "请在期号后填写图表项目名。",
  width: (line) => "第 " + line + " 行列数与表头不一致。",
  issue: (line) => "第 " + line + " 行期号无效。",
  repeatedIssue: (issue) => "第 " + issue + " 期重复。",
  limit: "每批最多 24 期。",
  chart: (line) => "第 " + line + " 行请填写有效图号，从 1 开始。",
  noRows: "请在表头下填写数据。",
  gap: (first, missing) => "请从第 " + first + " 期开始，连续填写期号。缺少第 " + missing + " 期。",
  place: (issue, chart2) => "第 " + issue + " 期 · 图 " + chart2 + " · ",
  added: (label) => "无法匹配项目「" + label + "」。如需新增，请先单期编辑。",
  missing: (label) => "缺少项目「" + label + "」。缺测请保留项目并留空读数。"
};

// src/core/series.ts
function numeric(raw) {
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)) return NaN;
  const value = Number(raw);
  return value === 0 && /^[^eE]*[1-9]/.test(raw) ? NaN : value;
}
function fraction(value, low, high) {
  if (low === high) return 0.5;
  const span = high - low;
  if (Number.isFinite(span)) return (value - low) / span;
  const scale = Math.max(Math.abs(high), Math.abs(low));
  return (value / scale - low / scale) / (high / scale - low / scale);
}
function timeAxis(rows) {
  const times = rows.map((r, i) => r.time ?? i);
  const custom = rows.some((r) => r.time !== void 0);
  const invalid4 = custom && rows.some((r, i) => !Number.isFinite(r.time) || i > 0 && times[i] <= times[i - 1]);
  return { times, custom, invalid: invalid4 };
}

// src/core/tabular.ts
var order = ["label", "raw", "unit", "metric", "time"];
var names = {
  label: ["项目", "标签", "名称", "分类", "时间点", "日期", "label", "name", "item"],
  raw: ["本期", "数值", "读数", "本期数值", "值", "value", "current"],
  unit: ["单位", "unit"],
  metric: ["指标", "指标名", "metric"],
  time: ["时间坐标", "坐标", "data-x", "x", "time"],
  issue: ["期号", "issue", "period"],
  chart: ["图号", "chart"]
};
var aliases = /* @__PURE__ */ new Map();
for (const key3 of Object.keys(names)) {
  for (const name of names[key3]) aliases.set(name, key3);
}
function tableColumn(header) {
  return aliases.get(header.toLowerCase());
}
var maxSize = 1024 * 1024;
function delimiter(data) {
  let quote = false, seen = false;
  for (let i = 0; i < data.length; i++) {
    const c = data[i];
    if (c === '"') {
      if (quote && data[i + 1] === '"') i++;
      else quote = !quote;
    } else if (!quote) {
      if (c === "	") return c;
      if (c === "\n" && seen) break;
      if (c.trim()) seen = true;
    }
  }
  return ",";
}
function parseRecords(text2) {
  if (text2.length > maxSize || new TextEncoder().encode(text2).length > maxSize) throw Error(tableText.size);
  const data = text2.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  if (!data.trim()) throw Error(tableText.empty);
  const sep = delimiter(data);
  let row = [], value = "", quoted = false, ended = false;
  const rows = [];
  for (let i = 0; i <= data.length; i++) {
    const c = i === data.length ? "\n" : data[i];
    if (quoted) {
      if (c !== '"') value += c;
      else if (data[i + 1] === '"') {
        value += '"';
        i++;
      } else {
        quoted = false;
        ended = true;
      }
    } else if (c === sep || c === "\n") {
      row.push(value.trim());
      if (row.length > 32) throw Error(tableText.limit);
      value = "";
      ended = false;
      if (c === "\n") {
        if (row.length > 1 || row[0]) rows.push(row);
        if (rows.length > 5001) throw Error(tableText.limit);
        row = [];
      }
    } else if (c === '"') {
      if (ended || value.trim()) throw Error(tableText.quote);
      value = "";
      quoted = true;
    } else if (ended) {
      if (c.trim()) throw Error(tableText.trailing);
    } else value += c;
  }
  if (quoted) throw Error(tableText.unclosed);
  if (!rows.length) throw Error(tableText.empty);
  return rows;
}
function parseTable(text2) {
  const rows = parseRecords(text2);
  const header = rows[0];
  const fields2 = header.map(tableColumn);
  const named = fields2.includes("label") && fields2.includes("raw");
  if (named) {
    if (fields2.includes("issue")) throw Error(tableText.batch);
    if (order.some((key3) => fields2.filter((value) => value === key3).length > 1)) throw Error(tableText.duplicate);
    rows.shift();
  }
  if (!rows.length) throw Error(tableText.noRows);
  if (rows.length > 5e3) throw Error(tableText.limit);
  if (header.length < 2 || !named && header.length > order.length) throw Error(tableText.noHeader);
  return rows.map((values, index2) => {
    if (values.length !== header.length) throw Error(tableText.width(index2 + (named ? 2 : 1)));
    const item = { label: "", raw: "" };
    values.forEach((cell, i) => {
      const key3 = named ? fields2[i] : order[i];
      if (key3 && key3 !== "chart" && key3 !== "issue") item[key3] = cell;
    });
    return item;
  });
}
function counts(labels2) {
  const map = /* @__PURE__ */ new Map();
  for (const label of labels2) map.set(label, (map.get(label) || 0) + 1);
  return map;
}
function reconcileImport(series, data) {
  const matches = [];
  const additions = [];
  const conflicts = [];
  const labels2 = series.rows.map((row) => row.label.trim());
  const rows = data.map(({ label, raw, unit, metric, time }) => ({
    label: label.trim(),
    raw: raw.trim(),
    unit: unit?.trim(),
    metric: metric?.trim(),
    time: time?.trim()
  }));
  const incoming = counts(rows.map((row) => row.label));
  const existing = counts(labels2);
  const axis = timeAxis(series.rows);
  const trend = series.kind === "trend";
  const positions2 = new Map(labels2.map((label, i) => [label, i]));
  const times = new Set(series.rows.map((r) => r.time));
  const norm = (s) => s.replaceAll("％", "%");
  const expectedUnit = norm(series.unit.trim());
  const expectedMetric = series.metric.trim();
  const addedTimes = /* @__PURE__ */ new Map();
  if (trend && axis.custom)
    for (const r of rows) {
      if (!r.time || positions2.has(r.label)) continue;
      const t = numeric(r.time);
      addedTimes.set(t, (addedTimes.get(t) || 0) + 1);
    }
  for (const { label, raw, unit, metric, time } of rows) {
    const index2 = positions2.get(label);
    const conflict2 = (reason) => conflicts.push({ label, raw, reason });
    const x = time ? numeric(time) : void 0;
    if (!label) conflict2(tableText.emptyLabel);
    else if (incoming.get(label) > 1 || existing.get(label) > 1) conflict2(tableText.duplicateLabel);
    else if (metric && metric !== expectedMetric) conflict2(tableText.metric(metric));
    else if (unit && norm(unit) !== expectedUnit) conflict2(tableText.unit(unit));
    else if (raw && !Number.isFinite(numeric(raw))) conflict2(tableText.invalidValue);
    else if (trend && axis.invalid) conflict2(tableText.invalidAxis);
    else if (x !== void 0 && (!trend || !axis.custom || !Number.isFinite(x))) conflict2(tableText.invalidTime);
    else if (index2 !== void 0) {
      if (x !== void 0 && series.rows[index2].time !== x) conflict2(tableText.timeMismatch);
      else matches.push({ label, raw, index: index2 });
    } else if (trend && axis.custom && (x === void 0 || times.has(x) || addedTimes.get(x) > 1)) {
      conflict2(tableText.uniqueTime);
    } else additions.push({ label, raw, time: x });
  }
  const missing = labels2.flatMap((label, index2) => incoming.has(label) ? [] : [{ label, index: index2 }]);
  return { matches, missing, additions, conflicts };
}

// src/client/vault.ts
var channelName = "dsh.dsh-folio.vault";
var changed = "实例或会话已切换，请重新打开。";
var invalid = "服务端资料响应不完整，请刷新后重试。";
var keysPerRead = 1024;
var VaultConflict = class extends Error {
  revision;
  constructor(revision) {
    super("服务端资料已变化，请刷新后重试。");
    this.name = "VaultConflict";
    this.revision = revision;
  }
};
function identity(access, signal) {
  signal?.throwIfAborted();
  const { libraryId, scope, blocked: blocked2, problem } = access;
  if (blocked2 !== false || problem || typeof libraryId !== "string" || !libraryId.trim() || typeof scope !== "string" || !scope.trim()) {
    throw Error(problem || "无法确认实例或会话，不能访问服务端资料。");
  }
  return { sessionId: scope, expectedLibraryId: libraryId };
}
function checkIdentity(access, expected2, signal) {
  const active = identity(access, signal);
  if (active.expectedLibraryId !== expected2.expectedLibraryId || active.sessionId !== expected2.sessionId)
    throw Error(changed);
}
function validRevision(revision) {
  return Number.isSafeInteger(revision) && revision >= 0;
}
function key({ namespace, scope, id }) {
  return JSON.stringify([namespace, scope, id]);
}
function checkRead(request, result) {
  if (!validRevision(result?.revision) || !Array.isArray(result.entries)) throw Error(invalid);
  const keys = request.op === "get" && new Set(request.keys.map(key));
  const seen = /* @__PURE__ */ new Set();
  for (const entry2 of result.entries) {
    if (!entry2 || typeof entry2.id !== "string" || !entry2.id || entry2.scope !== void 0 && typeof entry2.scope !== "string")
      throw Error(invalid);
    const id = key(entry2);
    if (seen.has(id) || request.op === "revision" || keys && !keys.has(id)) throw Error(invalid);
    if (request.op === "list" && (entry2.namespace !== request.namespace || request.scope !== void 0 && entry2.scope !== request.scope))
      throw Error(invalid);
    if ((request.op === "get" || !!request.values) !== (entry2.value !== void 0)) throw Error(invalid);
    seen.add(id);
  }
}
async function vaultRead(call, access, request, signal) {
  const expected2 = identity(access, signal);
  async function read2(part) {
    const result = await call("vault-read", { ...expected2, request: part }, signal);
    checkIdentity(access, expected2, signal);
    checkRead(part, result);
    if (part.op === "revision" && result.domains) {
      const { works, templates, editions, stars } = result.domains;
      if (![works, templates, editions, stars].every((n) => validRevision(n) && n <= result.revision))
        return { revision: result.revision, entries: result.entries };
    }
    return result;
  }
  if (request.op !== "get" || request.keys.length <= keysPerRead) return read2(request);
  const { keys } = request;
  if (new Set(keys.map(key)).size !== keys.length) throw Error("资料请求包含重复记录。");
  const first = await read2({ op: "get", keys: keys.slice(0, keysPerRead) });
  const entries = first.entries.slice();
  for (let i = keysPerRead; i < keys.length; i += keysPerRead) {
    checkIdentity(access, expected2, signal);
    const next = await read2({ op: "get", keys: keys.slice(i, i + keysPerRead) });
    if (next.revision !== first.revision) throw new VaultConflict(next.revision);
    entries.push(...next.entries);
  }
  return { revision: first.revision, entries };
}
function channel() {
  try {
    if (typeof window !== "undefined") return new BroadcastChannel(channelName);
  } catch {
  }
}
var ports = /* @__PURE__ */ new WeakMap();
async function vaultCommit(call, access, revision, changes, signal, owner) {
  const expected2 = identity(access, signal);
  if (!validRevision(revision) || !changes.length) throw Error("请先读取最新资料并确认更改。");
  const result = await call("vault-commit", { ...expected2, request: { revision, changes } }, signal);
  checkIdentity(access, expected2, signal);
  if (!validRevision(result?.revision)) throw Error(invalid);
  if (result.conflict === true) throw new VaultConflict(result.revision);
  if (result.conflict !== false || result.revision !== revision + 1) throw Error(invalid);
  const sender = owner && ports.get(owner);
  const notice = sender ?? channel();
  try {
    notice?.postMessage(null);
  } catch {
  } finally {
    if (!sender) notice?.close();
  }
  return result.revision;
}
function watchVault(call, access, revision, onChange, signal, onError, latest, watchVisibility = true) {
  if (signal?.aborted || typeof window === "undefined") return () => {
  };
  const expected2 = identity(access, signal);
  const life = new AbortController();
  const channelPort = channel();
  let busy = false;
  let pending = false;
  let failed = false;
  async function probe() {
    if (life.signal.aborted) return;
    if (busy) {
      pending = true;
      return;
    }
    busy = true;
    try {
      checkIdentity(access, expected2, life.signal);
      const before = latest ? latest() : revision;
      const result = await vaultRead(call, access, { op: "revision" }, life.signal);
      if (life.signal.aborted) return;
      const seen = latest ? latest() : revision;
      if (seen !== void 0 && result.revision < seen && before !== seen) {
        pending = true;
        return;
      }
      if (failed || result.revision !== seen) {
        await onChange(result.revision, failed ? void 0 : result.domains);
        revision = result.revision;
      }
      failed = false;
    } catch (error) {
      if (!life.signal.aborted && !failed) onError?.(error);
      failed = true;
    } finally {
      busy = false;
      if (pending) {
        pending = false;
        void probe();
      }
    }
  }
  function visible() {
    if (!document.hidden) void probe();
  }
  function stop() {
    if (life.signal.aborted) return;
    life.abort();
    signal?.removeEventListener("abort", stop);
    window.clearInterval(timer);
    window.removeEventListener("focus", visible);
    if (watchVisibility) document.removeEventListener("visibilitychange", visible);
    if (signal && ports.get(signal) === channelPort) ports.delete(signal);
    channelPort?.close();
  }
  const timer = window.setInterval(visible, 5e3);
  window.addEventListener("focus", visible);
  if (watchVisibility) document.addEventListener("visibilitychange", visible);
  if (channelPort) {
    channelPort.onmessage = probe;
    if (signal) ports.set(signal, channelPort);
  }
  signal?.addEventListener("abort", stop, { once: true });
  void probe();
  return stop;
}

// src/core/reuse.ts
function editionTitle(name, issue, branch) {
  if (!issue) return name;
  const number3 = "第 " + issue + " 期";
  return [name.includes(number3) ? "" : number3, branch ? "分支 " + branch : "", name].filter(Boolean).join(" · ");
}
function sameTemplate(a, b) {
  return a.id === b.id && a.created === b.created && a.name === b.name && a.category === b.category && a.source === b.source;
}

// src/core/fingerprint.ts
function fingerprint(value) {
  let a = 2166136261, b = 2654435769;
  for (let i = 0; i < value.length; i++) {
    const n = value.charCodeAt(i);
    a = Math.imul(a ^ n, 16777619);
    b = Math.imul(b ^ n, 2246822519);
  }
  return (a >>> 0).toString(36) + "-" + (b >>> 0).toString(36);
}

// src/client/registry.ts
var origins = /* @__PURE__ */ new WeakMap();
function originOf(card) {
  if (!card.node && !card.time) return { live: card.id };
  const cached = origins.get(card);
  if (cached) return cached;
  const source = fingerprint(card.frame.source);
  const identify = (id) => fingerprint(JSON.stringify([id, card.part, source]));
  const origin = {
    live: card.id,
    node: card.node ? identify(card.node) : void 0,
    stamp: card.time ? identify(card.time) : void 0
  };
  origins.set(card, origin);
  return origin;
}
function sameOrigin(a, b) {
  if (!a || !b) return false;
  if (a.live && a.live === b.live) return true;
  return a.node && b.node ? a.node === b.node : !!a.stamp && a.stamp === b.stamp;
}
function portOf(node) {
  return node.closest("[data-conversation-scroll]");
}
var CardRegistry = class {
  saved;
  roots = /* @__PURE__ */ new WeakMap();
  conversations = /* @__PURE__ */ new Map();
  listeners = /* @__PURE__ */ new Set();
  queued = false;
  revision = 0;
  next = 0;
  constructor(saved) {
    this.saved = saved;
  }
  subscribe = (fn) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  get = () => this.revision;
  // Batch only row registration churn. Authority, navigation and library
  // changes use notify() and remain synchronous, even during a pending batch.
  rowsChanged() {
    if (this.queued) return;
    this.queued = true;
    queueMicrotask(() => {
      if (this.queued) this.notify();
    });
  }
  notify() {
    this.queued = false;
    this.revision++;
    for (const fn of this.listeners) fn();
  }
  scope(sessionId, el) {
    if (sessionId) return sessionId;
    const root = el && portOf(el) || document.body;
    if (!this.roots.has(root)) this.roots.set(root, /* @__PURE__ */ Symbol());
    return this.roots.get(root);
  }
  toolbarScope(sessionId, el) {
    if (!sessionId && !(el && portOf(el)) && this.conversations.size === 1) {
      const [only] = this.conversations.keys();
      if (typeof only === "symbol") return only;
    }
    return this.scope(sessionId, el);
  }
  register(card, sessionId, anchor) {
    const scope = this.scope(sessionId, anchor);
    const index2 = this.conversations.get(scope) ?? /* @__PURE__ */ new Map();
    card.scope = scope;
    index2.set(card.id, { card, anchor, serial: ++this.next });
    this.conversations.set(scope, index2);
    this.rowsChanged();
    return () => {
      index2.delete(card.id);
      if (!index2.size) this.conversations.delete(scope);
      this.rowsChanged();
      return !index2.size;
    };
  }
  find(card) {
    return card.scope ? this.conversations.get(card.scope)?.get(card.id) : void 0;
  }
  // A block-only Reader reports the same start time for every block in a
  // message. Do not persist a fallback that could identify a different card.
  // The editor holds a frame snapshot, so use its registered ID, not identity.
  unambiguous(card) {
    const current2 = this.find(card)?.card;
    if (!current2 || !card.scope) return false;
    if (!current2.time) return !!current2.node;
    for (const { card: other } of this.conversations.get(card.scope).values()) {
      if (other.id === current2.id || other.time !== current2.time || other.part !== current2.part) continue;
      if (other.frame.source === current2.frame.source) return false;
    }
    return true;
  }
  source(card) {
    if (!card.edition) return this.find(card)?.card;
    const { origin, series } = card.edition;
    if (!origin || !card.scope) return;
    const entries = this.conversations.get(card.scope);
    const live = origin.live && entries?.get(origin.live);
    if (live) return live.card;
    let match;
    for (const entry2 of entries?.values() ?? []) {
      const candidate2 = originOf(entry2.card);
      if (!sameOrigin(origin, candidate2)) continue;
      if (origin.node && candidate2.node === origin.node) return entry2.card;
      match = entry2.card;
    }
    if (!match || !this.unambiguous(match)) return;
    const shared = this.saved?.(card.scope).some(
      ({ edition }) => edition && edition.series !== series && edition.origin?.stamp === origin.stamp
    );
    return shared ? void 0 : match;
  }
  size(scope) {
    return this.conversations.get(scope)?.size ?? 0;
  }
  entries(scope) {
    const items = Array.from(this.conversations.get(scope)?.values() ?? []);
    return items.sort(({ anchor: a }, { anchor: b }) => {
      const order2 = a.compareDocumentPosition(b);
      return order2 & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : order2 & Node.DOCUMENT_POSITION_PRECEDING ? 1 : 0;
    });
  }
};

// src/client/library.ts
var changed2 = "资料库或会话已切换，请重新打开。";
var blocked = "当前会话不支持卡片复用。";
var unavailable = "DSH 存储不可用，请重试或导出 HTML、PNG。";
var noLibrary = "暂时无法连接 DSH 资料库，可预览并导出。";
var idPattern = /^[\w-]{1,80}$/;
var validId = (id) => typeof id === "string" && idPattern.test(id);
var digest = (v) => typeof v === "string" && /^[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(v);
var optionalDigest = (v) => v === void 0 || digest(v);
var integer = (v) => typeof v === "number" && Number.isSafeInteger(v) && v > 0;
function snapshot(row) {
  return integer(row.issue) && row.issue <= 999999999 && validId(row.series) && typeof row.summary === "string" && row.summary.length <= 320 && typeof row.title === "string" && row.title.length <= 160 && typeof row.override === "string" && row.override.length <= 512 && (row.personal === void 0 || typeof row.personal?.label === "string" && row.personal.label.length <= 512 && typeof row.personal.css === "string" && row.personal.css.length <= 1024 * 1024 && !/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(row.personal.css)) && (row.origin === void 0 || row.origin && typeof row.origin === "object" && !Array.isArray(row.origin) && row.origin.live === void 0 && optionalDigest(row.origin.node) && optionalDigest(row.origin.stamp)) && (row.template === void 0 || typeof row.template === "string" && row.template.length <= 48) && (row.parent === void 0 || validId(row.parent) && row.parent !== row.id) && (row.branch === void 0 || integer(row.branch)) && (row.parentIssue === void 0 || integer(row.parentIssue) && row.parentIssue + 1 === row.issue) && (row.rootIssue === void 0 || integer(row.rootIssue));
}
function template(row) {
  return typeof row.name === "string" && !!row.name.trim() && row.name.length <= 48 && typeof row.category === "string" && row.category.length <= 24;
}
function read(entries, damaged2, accept) {
  const rows = [];
  for (const { namespace, id, value } of entries) {
    const row = value;
    if (row && validId(id) && id === row.id && integer(row.created) && typeof row.source === "string" && row.source.trim() && accept(row))
      rows.push(row);
    else damaged2.add(namespace + "/" + id);
  }
  return rows.sort((a, b) => a.created - b.created || a.id.localeCompare(b.id));
}
function candidate(scope, row) {
  const { source, override, personal, title, created, ...edition } = row;
  return {
    id: /* @__PURE__ */ Symbol(),
    scope,
    edition,
    title,
    time: created,
    part: edition.id,
    frame: { source, override, personal, page: false, streaming: false }
  };
}
function sameEdition(a, b) {
  if (a === b) return true;
  const x = a.edition, y = b.edition;
  return !!x && !!y && x.id === y.id && x.series === y.series && x.issue === y.issue && x.summary === y.summary && x.template === y.template && x.branch === y.branch && x.parent === y.parent && x.parentIssue === y.parentIssue && x.rootIssue === y.rootIssue && x.origin?.node === y.origin?.node && x.origin?.stamp === y.origin?.stamp && a.time === b.time && a.title === b.title && a.frame.source === b.frame.source && a.frame.override === b.frame.override && a.frame.personal?.label === b.frame.personal?.label && a.frame.personal?.css === b.frame.personal?.css;
}
function sibling(cards, origin) {
  if (!origin) return;
  let found;
  let ambiguous = false;
  for (const { edition } of cards) {
    if (!edition || !sameOrigin(origin, edition.origin)) continue;
    if (origin.live && origin.live === edition.origin?.live || origin.node && origin.node === edition.origin?.node)
      return edition;
    if (found && found.series !== edition.series) ambiguous = true;
    found = edition;
  }
  return ambiguous ? void 0 : found;
}
var Library = class {
  constructor(call, notify, closeViews, stable) {
    this.call = call;
    this.notify = notify;
    this.closeViews = closeViews;
    this.stable = stable;
  }
  call;
  notify;
  closeViews;
  stable;
  books = /* @__PURE__ */ new Map();
  opening = /* @__PURE__ */ new WeakMap();
  latest = /* @__PURE__ */ new Map();
  bots = /* @__PURE__ */ new Map();
  denied = /* @__PURE__ */ new Set();
  probes = /* @__PURE__ */ new Map();
  requests = 0;
  resolved = 0;
  libraryId;
  version = 0;
  reset() {
    this.version++;
    this.probes.clear();
    this.libraryId = void 0;
    for (const { life, watch } of this.latest.values()) {
      life.abort();
      watch?.abort();
    }
    this.latest.clear();
    this.books.clear();
    this.notify();
  }
  revoke() {
    this.reset();
    this.closeViews?.();
  }
  saved(scope) {
    return this.books.get(scope)?.cards ?? [];
  }
  // A settings menu, directory and editor can all refresh the same book.
  // Display the outcome of the accepted read, never a stale caller's result.
  status(scope) {
    if (this.isBot(scope) || this.denied.has(scope)) return { scope, blocked: true };
    if (typeof scope !== "string") return { scope, blocked: false };
    return this.latest.get(scope)?.access;
  }
  isBot(scope) {
    return this.bots.has(scope);
  }
  scriptVersion(scope) {
    if (typeof scope === "string" && !this.isBot(scope) && !this.denied.has(scope)) return this.version;
  }
  // Only simultaneous cards in the same conversation share a check. No
  // permission is cached for later cards, and no saved content is requested.
  checkScripts(scope, signal) {
    if (signal.aborted || this.scriptVersion(scope) === void 0) return Promise.resolve(false);
    const pending = this.probes.get(scope);
    if (pending && [...pending.users].some((user) => !user.aborted)) {
      pending.users.add(signal);
      return pending.check;
    }
    const users = /* @__PURE__ */ new Set([signal]);
    const check = this.call("reuse-access", { sessionId: scope }).then((result) => {
      if (this.probes.get(scope)?.check !== check || this.scriptVersion(scope) === void 0 || [...users].every((user) => user.aborted))
        return false;
      if (result.blocked === true) {
        this.denied.add(scope);
        this.forget(scope);
        this.notify();
        return false;
      }
      if (result.blocked !== false || !result.libraryId || typeof result.libraryId !== "string") return false;
      if (this.libraryId && this.libraryId !== result.libraryId) {
        this.revoke();
        return false;
      }
      this.libraryId = result.libraryId;
      return true;
    }).catch(() => false).finally(() => {
      if (this.probes.get(scope)?.check === check) this.probes.delete(scope);
    });
    this.probes.set(scope, { check, users });
    return check;
  }
  origin(card) {
    const origin = originOf(card);
    return origin.stamp && this.stable && !this.stable(card) ? { live: origin.live, node: origin.node } : origin;
  }
  // More than one toolbar can be mounted for the same session. Each owns
  // just its own restriction, which survives library and connection resets.
  markBot(scope) {
    const count2 = this.bots.get(scope) ?? 0;
    this.bots.set(scope, count2 + 1);
    if (!count2) {
      this.probes.delete(scope);
      const batch = this.latest.get(scope);
      batch?.life.abort();
      batch?.watch?.abort();
      this.latest.delete(scope);
      this.books.delete(scope);
      this.notify();
    }
    let released = false;
    return () => {
      if (released) return;
      released = true;
      const remain = this.bots.get(scope) - 1;
      if (remain) this.bots.set(scope, remain);
      else {
        this.bots.delete(scope);
        this.notify();
      }
    };
  }
  rootIssue(card) {
    if (card.edition) return card.edition.issue;
    const cards = card.scope && this.saved(card.scope);
    if (cards && cards.length) return sibling(cards, this.origin(card))?.rootIssue;
  }
  forget(scope, keepWatch = false) {
    const batch = this.latest.get(scope);
    if (batch) {
      batch.life.abort();
      batch.life = new AbortController();
      if (!keepWatch) {
        batch.watch?.abort();
        batch.watch = void 0;
      }
    }
    if (this.books.delete(scope)) this.notify();
  }
  publish(scope, book) {
    const prior = this.books.get(scope);
    if (prior && prior.revision > book.revision) return;
    this.books.set(scope, book);
    for (const other of this.books.values())
      if (other !== book && other.revision <= book.revision) other.templates = book.templates;
    if (!prior || prior.cards.length !== book.cards.length || book.cards.some((card, i) => card !== prior.cards[i]) || prior.templates.length !== book.templates.length || book.templates.some((item, i) => !sameTemplate(item, prior.templates[i])) || prior.stars.size !== book.stars.size || [...book.stars].some((id) => !prior.stars.has(id)))
      this.notify();
  }
  async load(access, signal) {
    const { scope, libraryId } = access;
    const cached = this.books.get(scope);
    const baseline = [...this.books.values()].reduce((latest, book) => Math.max(latest, book.revision), 0);
    const checkRevision2 = (revision) => {
      signal.throwIfAborted();
      if (revision < baseline) {
        this.revoke();
        throw Error(changed2);
      }
    };
    let probe;
    if (cached && cached.libraryId === libraryId) {
      probe = await vaultRead(this.call, access, { op: "revision" }, signal);
      checkRevision2(probe.revision);
      if (cached.revision === probe.revision) return;
    }
    const session = fingerprint(String(scope));
    for (let attempt = 0; attempt < 6; attempt++) {
      const domains = !attempt && cached && probe && probe.revision > cached.revision ? probe.domains : void 0;
      const list = (namespace) => {
        if (domains && domains[namespace] <= cached.revision) return;
        return vaultRead(
          this.call,
          access,
          {
            op: "list",
            namespace,
            ...namespace === "templates" ? {} : { scope: session },
            values: true
          },
          signal
        );
      };
      const [issues, designs, marks] = await Promise.all([list("editions"), list("templates"), list("stars")]);
      const revision = domains ? probe.revision : issues.revision;
      checkRevision2(revision);
      if ([issues, designs, marks].some((result) => result && result.revision !== revision)) continue;
      if ([...this.books.values()].some((book) => book.revision > revision)) continue;
      if (!issues && !designs && !marks) {
        if (this.books.get(scope) === cached) cached.revision = revision;
        return;
      }
      const damaged2 = /* @__PURE__ */ new Set();
      if (domains) {
        for (const key3 of cached.damaged)
          if (!issues && key3.startsWith("editions/") || !designs && key3.startsWith("templates/") || !marks && key3.startsWith("stars/"))
            damaged2.add(key3);
      }
      let cards = cached?.cards ?? [];
      if (issues) {
        const old = new Map(this.books.get(scope)?.cards.map((c) => [c.edition.id, c]));
        cards = read(issues.entries, damaged2, snapshot).map((row) => {
          const known = old.get(row.id);
          const current2 = candidate(scope, row);
          return known && sameEdition(known, current2) ? known : current2;
        });
      }
      const templates = designs ? read(designs.entries, damaged2, template).reverse() : cached.templates;
      const stars = marks ? /* @__PURE__ */ new Set() : cached.stars;
      for (const { id, value } of marks?.entries ?? []) {
        if (digest(id) && value === true) stars.add(id);
        else damaged2.add("stars/" + id);
      }
      this.publish(scope, { libraryId, revision, cards, templates, stars, damaged: damaged2 });
      return;
    }
    throw Error(unavailable);
  }
  watch(access, batch) {
    const { scope } = access;
    const book = this.books.get(scope);
    if (!book || batch.watch) return;
    batch.watch = new AbortController();
    const { signal } = batch.watch;
    watchVault(
      this.call,
      access,
      book.revision,
      async (revision) => {
        if (signal.aborted || this.books.get(scope)?.revision === revision) return;
        await this.access(scope);
      },
      signal,
      () => {
        if (signal.aborted) return;
        batch.access = { scope, blocked: false, problem: noLibrary };
        this.forget(scope, true);
        void this.access(scope);
      },
      () => this.books.get(scope)?.revision
    );
  }
  async access(scope) {
    const denied = { scope, blocked: true, problem: blocked };
    if (this.isBot(scope)) return denied;
    const version = this.version;
    const ticket = ++this.requests;
    if (typeof scope !== "string") return { scope, blocked: false, problem: "会话标识不可用，可预览并导出。" };
    const batch = this.latest.get(scope) ?? { ticket: 0, life: new AbortController() };
    this.latest.set(scope, batch);
    let response;
    const started = batch.life.signal;
    try {
      response = await this.call("reuse-access", { sessionId: scope }, started);
    } catch {
    }
    if (this.isBot(scope)) return denied;
    if (started.aborted || version !== this.version || batch !== this.latest.get(scope) || ticket < this.resolved && response?.libraryId && this.libraryId !== response.libraryId || // A concurrent cold read can have verified the same library while
    // still awaiting its lists. A denial always aborts the prior signal.
    ticket < batch.ticket && (!response?.libraryId || response.blocked !== false))
      return { scope, blocked: true, problem: changed2 };
    batch.ticket = Math.max(ticket, batch.ticket);
    const finish = (value) => {
      const prior = batch.access;
      if (prior?.blocked !== value.blocked || prior.libraryId !== value.libraryId || prior.problem !== value.problem) {
        batch.access = value;
        this.notify();
      }
      return value;
    };
    if (response?.blocked === true) {
      this.probes.delete(scope);
      this.denied.add(scope);
    }
    if (response?.blocked === false && this.denied.delete(scope)) this.notify();
    if (response?.blocked !== false || typeof response.libraryId !== "string" || !response.libraryId) {
      const restricted = this.denied.has(scope);
      const close = restricted && batch.watch;
      this.forget(scope, !restricted);
      if (close) this.closeViews?.();
      return finish(restricted ? denied : { scope, blocked: false, problem: noLibrary });
    }
    if (this.libraryId && this.libraryId !== response.libraryId) {
      this.revoke();
      batch.life = new AbortController();
      batch.watch = void 0;
      batch.access = void 0;
    }
    this.latest.set(scope, batch);
    this.resolved = Math.max(ticket, this.resolved);
    this.libraryId = response.libraryId;
    const access = { scope, libraryId: response.libraryId, blocked: false };
    const { signal } = batch.life;
    try {
      if (this.books.has(scope)) await this.load(access, signal);
      else {
        let opening = this.opening.get(signal);
        if (!opening) {
          opening = this.load(access, signal).finally(() => this.opening.delete(signal));
          this.opening.set(signal, opening);
        }
        await opening;
      }
      if (signal.aborted) return { scope, blocked: true, problem: changed2 };
      this.watch(access, batch);
      return finish(access);
    } catch {
      if (signal.aborted || ticket < batch.ticket) return { scope, blocked: true, problem: changed2 };
      this.forget(scope);
      return finish({ ...access, problem: unavailable });
    }
  }
  async verify(access, signal) {
    if (this.isBot(access.scope)) throw Error(blocked);
    if (!access.libraryId || access.blocked) throw Error(access.problem || noLibrary);
    if (signal?.aborted || this.libraryId !== access.libraryId) throw Error(changed2);
    const version = this.version;
    const active = await this.access(access.scope);
    if (signal?.aborted || version !== this.version || active.problem === changed2) throw Error(changed2);
    if (active.blocked || active.libraryId && active.libraryId !== access.libraryId)
      throw Error(active.problem || changed2);
    if (active.problem) throw Error(active.problem);
    const book = this.books.get(access.scope);
    if (!book || book.libraryId !== access.libraryId) throw Error(changed2);
    return book;
  }
  async edit(access, signal, operation) {
    const { scope } = access;
    if (this.isBot(scope)) throw Error(blocked);
    if (!access.libraryId || access.blocked) throw Error(access.problem || noLibrary);
    const batch = this.latest.get(scope);
    if (!batch) throw Error(changed2);
    const life = batch.life.signal;
    const active = signal ? AbortSignal.any([life, signal]) : life;
    for (let attempt = 0; ; attempt++) {
      const book = await this.verify(access, signal);
      const current2 = this.status(scope);
      if (active.aborted || !current2 || current2.libraryId !== book.libraryId) throw Error(changed2);
      const next = {
        ...book,
        cards: [...book.cards],
        templates: [...book.templates],
        stars: new Set(book.stars)
      };
      const changes = [];
      const result = operation(next, changes);
      if (!changes.length) return result;
      if (changes.some((c) => book.damaged.has(c.namespace + "/" + c.id)))
        throw Error("已有同一标识的记录，请重新打开。");
      try {
        next.revision = await vaultCommit(
          this.call,
          current2,
          book.revision,
          changes,
          active,
          batch.watch?.signal
        );
      } catch (error) {
        if (active.aborted) throw Error(changed2);
        if (error instanceof VaultConflict && attempt < 5) continue;
        throw error;
      }
      if (active.aborted) throw Error(changed2);
      this.publish(scope, next);
      return result;
    }
  }
  prepareIssue(access, draft, cards, plans) {
    const { id, base, source, title, issue, summary: summary2 } = draft;
    if (!validId(id) || !integer(issue) || !source) throw Error("请核对期号和卡片内容。");
    if (base && base.scope !== access.scope) throw Error(changed2);
    const existing = cards.find((c) => c.edition?.id === id);
    if (existing) {
      if (existing.frame.source === source && existing.edition?.issue === issue && existing.edition.summary === summary2.slice(0, 320) && existing.title === title.slice(0, 160))
        return existing;
      throw Error("此草稿已经保存，请从已存卡片继续。");
    }
    const parent = base?.edition;
    if (parent && !cards.some((c) => sameEdition(c, base))) throw Error("上期记录已删除或更改，可先导出此草稿。");
    const origin = parent?.origin ?? (base && !parent ? this.origin(base) : void 0);
    const known = parent ?? sibling(cards, origin);
    const previous = parent?.issue ?? known?.rootIssue;
    if (base && (issue < 2 || previous && issue !== previous + 1))
      throw Error("上期期号与已存系列不一致，请核对期号。");
    const series = known?.series ?? id;
    const family = cards.map((c) => c.edition).filter((e) => e.series === series);
    let branch = parent?.branch;
    if (family.some(
      (e) => !parent || e.parent === parent.id || e.branch === parent.branch && e.issue > parent.issue
    )) {
      branch = 1;
      for (const e of family) branch = Math.max(branch, (e.branch ?? 0) + 1);
    }
    const layout = draft.layout || base?.frame;
    const row = {
      id,
      source,
      series,
      issue,
      origin,
      branch,
      created: Date.now(),
      template: parent?.template ?? draft.template,
      parent: parent?.id,
      parentIssue: parent?.issue ?? (base && issue > 1 ? issue - 1 : void 0),
      rootIssue: parent ? parent.rootIssue : base && issue > 1 ? issue - 1 : void 0,
      title: title.slice(0, 160),
      summary: summary2.slice(0, 320),
      override: layout?.override || "",
      personal: layout?.personal && { label: layout.personal.label, css: layout.personal.css }
    };
    plans.push(row);
    const saved = candidate(access.scope, row);
    cards.push(saved);
    return saved;
  }
  async save(access, draft, signal) {
    return (await this.saveBatch(access, [draft], signal))[0];
  }
  // One compare-and-swap commits the complete chain or none of it.
  async saveBatch(access, drafts, signal) {
    if (!drafts.length || drafts.length > 24 || new Set(drafts.map((d) => d.id)).size !== drafts.length)
      throw Error("每批可连续保存 1 至 24 期，各期标识不能重复。");
    return this.edit(access, signal, ({ cards }, changes) => {
      const plans = [];
      const saved = [];
      for (const draft of drafts) {
        const parent = saved.at(-1);
        if (parent && (draft.base || draft.issue !== parent.edition.issue + 1))
          throw Error("批量导入的期号需连续。");
        const item = this.prepareIssue(access, parent ? { ...draft, base: parent } : draft, cards, plans);
        if (parent && item.edition.parent !== parent.edition.id) throw Error("已存期次与此批次不一致。");
        saved.push(item);
      }
      for (const plan of plans) {
        const { origin } = plan;
        const value = { ...plan, origin: origin && { node: origin.node, stamp: origin.stamp } };
        if (!snapshot(value)) throw Error("请核对期号和卡片内容。");
        changes.push({
          op: "put",
          namespace: "editions",
          scope: fingerprint(String(access.scope)),
          id: plan.id,
          value
        });
      }
      cards.sort((a, b) => a.time - b.time || a.edition.id.localeCompare(b.edition.id));
      return saved;
    });
  }
  async remove(access, card, signal) {
    return this.edit(access, signal, ({ cards }, changes) => {
      const index2 = cards.findIndex((c) => c.id === card.id);
      if (!card.edition || index2 < 0 || !sameEdition(cards[index2], card))
        throw Error("期次已删除或更新，请重新核对。");
      changes.push({
        op: "delete",
        namespace: "editions",
        scope: fingerprint(String(access.scope)),
        id: card.edition.id
      });
      cards.splice(index2, 1);
    });
  }
  templates(access) {
    const book = this.books.get(access.scope);
    if (access.blocked || !access.libraryId || book?.libraryId !== access.libraryId) return [];
    return book.templates;
  }
  async saveTemplate(access, row, signal) {
    if (!validId(row.id) || !template(row) || !row.source?.trim() || !integer(row.created))
      throw Error("请核对模板名称和内容。");
    const { id, name, category, source, created } = row;
    const value = { id, name, category, source, created };
    return this.edit(access, signal, ({ templates }, changes) => {
      const known = templates.find((t) => t.id === id);
      if (known) {
        if (known.source === source && known.name === name && known.category === category) return;
        throw Error("此模板已保存，请重新打开。");
      }
      changes.push({ op: "put", namespace: "templates", id, value });
      templates.push(value);
      templates.sort((a, b) => b.created - a.created || b.id.localeCompare(a.id));
    });
  }
  async removeTemplate(access, template2, signal) {
    const expected2 = typeof template2 === "string" ? this.templates(access).find((item) => item.id === template2) : { ...template2 };
    return this.edit(access, signal, ({ templates }, changes) => {
      const index2 = expected2 ? templates.findIndex((item) => sameTemplate(item, expected2)) : -1;
      if (index2 < 0) throw Error("模板已删除或更改，请重新选择。");
      changes.push({ op: "delete", namespace: "templates", id: templates[index2].id });
      templates.splice(index2, 1);
    });
  }
  stars(scope) {
    return this.books.get(scope)?.stars ?? /* @__PURE__ */ new Set();
  }
  async setStar(access, id, desired, signal) {
    if (!digest(id)) throw Error("无法确认卡片标识。");
    return this.edit(access, signal, ({ stars }, changes) => {
      if (stars.has(id) === desired) return;
      const key3 = { namespace: "stars", scope: fingerprint(String(access.scope)), id };
      if (desired) {
        stars.add(id);
        changes.push({ ...key3, op: "put", value: true });
      } else {
        stars.delete(id);
        changes.push({ ...key3, op: "delete" });
      }
    });
  }
};

// src/collection/model.ts
function normalizeTerm(value) {
  return value.normalize("NFKC").trim().toLowerCase();
}
function workTags(text2) {
  const distinct = /* @__PURE__ */ new Map();
  for (const value of text2.split(/[,，、;\n；]+/)) {
    const tag = value.trim();
    const key3 = normalizeTerm(tag);
    if (key3 && !distinct.has(key3)) distinct.set(key3, tag);
  }
  return Array.from(distinct.values());
}
function workLabel(work) {
  return [work.issue && "第 " + work.issue + " 期", work.branch && "分支 " + work.branch].filter(Boolean).join(" · ");
}
function workName(work) {
  const tail = "第 " + work.issue + " 期";
  return work.issue && work.title.endsWith(tail) && /[\s·]$/.test(work.title.slice(0, -tail.length)) ? work.title.slice(0, -tail.length).replace(/[\s·]+$/, "") || work.title : work.title;
}
function workSearchKey(work) {
  return normalizeTerm(
    [
      work.title,
      work.category,
      ...work.tags.map((tag) => "#" + tag),
      work.summary,
      ...work.metrics,
      work.sourceName,
      workLabel(work),
      work.issue && "第" + work.issue + "期"
    ].join(" ")
  );
}
var initialFilter = { text: "", category: "", source: "", tag: "", order: "newest" };
var byTitle;
function prepareSearch(items, order2) {
  const keys = /* @__PURE__ */ new WeakMap();
  const ordered = [...items].sort((a, b) => {
    if (order2 === "title")
      return (byTitle ??= new Intl.Collator("zh-CN", { numeric: true })).compare(a.title, b.title) || b.created - a.created;
    if (order2 === "oldest") return a.created - b.created;
    if (order2 === "updated") return b.updated - a.updated;
    return b.created - a.created;
  });
  return (filter) => {
    const words3 = normalizeTerm(filter.text).split(/\s+/).filter(Boolean);
    return ordered.filter((work) => {
      if (filter.category && filter.category !== "c:" + normalizeTerm(work.category)) return false;
      if (filter.tag && !work.tags.some((t) => normalizeTerm(t) === filter.tag)) return false;
      if (filter.source && (work.origin?.scope || "detached") !== filter.source) return false;
      if (!words3.length) return true;
      let key3 = keys.get(work);
      if (!key3) {
        key3 = workSearchKey(work);
        keys.set(work, key3);
      }
      return words3.every((w) => key3.includes(w));
    });
  };
}
function filterWorks(items, filter) {
  return prepareSearch(items, filter.order)(filter);
}
var keyOf = (session, kind, value) => fingerprint(JSON.stringify([session, kind, value]));
function workReference(scope, card, unambiguous, related, id, explicit) {
  const session = fingerprint(scope);
  const keyFor = (kind, value) => keyOf(session, kind, value);
  const edition = card.edition;
  let origin = edition ? edition.origin : originOf(card);
  if (!edition && !unambiguous && origin?.node) origin = { node: origin.node };
  const siblings = !edition && (origin?.node || unambiguous) ? related.filter((c) => c.scope === scope).map((c) => c.edition).filter((e) => e && sameOrigin(e.origin, origin)) : [];
  const agreed = new Set(siblings.map((e) => e.series)).size === 1 ? siblings[0] : void 0;
  if (!edition && !origin?.node) {
    if (!unambiguous || siblings.length && !agreed) origin = void 0;
    else if (agreed?.origin?.node) origin = agreed.origin;
  }
  const root = origin?.node ? keyFor("node", origin.node) : origin?.stamp ? keyFor("stamp", origin.stamp) : void 0;
  const key3 = edition ? keyFor("edition", edition.id) : root || "copy-" + id;
  const issue = edition?.issue || agreed?.rootIssue || explicit;
  const series = issue ? root || edition && keyFor("series", edition.series) : void 0;
  const parent = edition?.parent ? keyFor("edition", edition.parent) : edition?.parentIssue ? root : void 0;
  return {
    key: key3,
    series,
    issue,
    parent,
    branch: edition?.branch,
    origin: { scope: session, node: origin?.node, stamp: origin?.stamp, edition: edition?.id }
  };
}
function reconcile(items, preserveExisting = true) {
  const links = /* @__PURE__ */ new Map();
  for (const { origin } of items)
    if (origin?.stamp && origin.node) {
      const from = keyOf(origin.scope, "stamp", origin.stamp);
      const to = keyOf(origin.scope, "node", origin.node);
      if (!links.has(from)) links.set(from, to);
      else if (links.get(from) !== to) links.set(from, null);
    }
  if (!links.size) return items;
  if (preserveExisting) {
    const keys = new Set(items.map((w) => w.key));
    for (const [from, to] of links) if (to && keys.has(from) && keys.has(to)) links.delete(from);
  }
  return items.map((work) => {
    const origin = work.origin;
    if (!origin?.stamp || origin.node) return work;
    const from = keyOf(origin.scope, "stamp", origin.stamp);
    const to = links.get(from);
    if (!to) return work;
    return {
      ...work,
      key: work.key === from ? to : work.key,
      series: work.series === from ? to : work.series,
      parent: work.parent === from ? to : work.parent
    };
  });
}
function existingWork(items, draft) {
  const direct = items.find((w) => w.key === draft.key);
  if (direct || !draft.origin?.stamp || draft.origin.edition) return direct;
  const linked = reconcile([...items, draft], false);
  const key3 = linked[items.length].key;
  const match = linked.findIndex((w) => w.key === key3);
  return items[match];
}
function workIndex(items) {
  const keys = /* @__PURE__ */ new Set();
  const bare = /* @__PURE__ */ new Set();
  const links = /* @__PURE__ */ new Map();
  const aliases2 = /* @__PURE__ */ new Map();
  function count2(key3, delta2) {
    aliases2.set(key3, (aliases2.get(key3) ?? 0) + delta2);
  }
  function add({ key: key3, origin }) {
    keys.add(key3);
    if (!origin?.stamp) return;
    const from = keyOf(origin.scope, "stamp", origin.stamp);
    const prior = links.get(from);
    if (origin.node) {
      const to = keyOf(origin.scope, "node", origin.node);
      if (prior === void 0) {
        links.set(from, to);
        if (bare.has(from)) count2(to, 1);
      } else if (prior && prior !== to) {
        links.set(from, null);
        if (bare.has(from)) count2(prior, -1);
      }
    } else if (key3 === from && !bare.has(from)) {
      bare.add(from);
      if (prior) count2(prior, 1);
    }
  }
  function has({ key: key3, origin }) {
    if (keys.has(key3)) return true;
    if (!origin?.stamp || origin.edition) return false;
    const from = keyOf(origin.scope, "stamp", origin.stamp);
    const prior = links.get(from);
    const node = origin.node && keyOf(origin.scope, "node", origin.node);
    const target = !node && key3 === from && prior ? prior : key3;
    if (keys.has(target) && !(bare.has(target) && links.get(target))) return true;
    let matches = aliases2.get(target) ?? 0;
    if (node && bare.has(from)) {
      if (prior === void 0 && node === target) return true;
      if (prior === target && node !== prior) matches--;
    }
    return matches > 0;
  }
  items.forEach(add);
  return { add, has };
}
function workSeries(works) {
  const items = reconcile(works);
  const children = /* @__PURE__ */ new Map();
  for (const work of items)
    if (work.parent && work.series && work.issue) {
      const list = children.get(work.parent) || [];
      list.push(work);
      children.set(work.parent, list);
    }
  return items.map((work) => {
    if (work.series || !work.origin || work.origin.edition) return work;
    const list = children.get(work.key);
    if (!list?.length || list[0].issue < 2 || !list.every(
      (child) => child.series === work.key && child.issue === list[0].issue && child.origin?.scope === work.origin?.scope
    ))
      return work;
    return { ...work, issue: list[0].issue - 1, series: work.key };
  });
}
function detachWork(work) {
  return {
    ...work,
    key: "local-" + work.id,
    ...work.designFrom || work.designParent || work.designOrigin ? { designFrom: void 0, designParent: void 0, designOrigin: void 0 } : {},
    origin: void 0,
    parent: void 0,
    branch: void 0,
    series: void 0,
    sourceName: ""
  };
}
function locateWork(work, scope, originals, saved, collected = []) {
  const origin = work.origin;
  if (!origin || origin.scope !== fingerprint(scope)) return;
  if (origin.edition) return saved.find((c) => c.scope === scope && c.edition?.id === origin.edition);
  const candidates = originals.filter((c) => c.scope === scope && sameOrigin(origin, originOf(c)));
  const exact = origin.node ? candidates.filter((c) => originOf(c).node === origin.node) : [];
  if (exact.length === 1) return exact[0];
  if (candidates.length !== 1) return;
  const linked = saved.filter(
    (c) => c.scope === scope && c.edition?.origin?.stamp && c.edition.origin.stamp === origin.stamp
  );
  if (new Set(linked.map((c) => c.edition.series)).size > 1) return;
  const ids = /* @__PURE__ */ new Set([origin.node, originOf(candidates[0]).node]);
  for (const item of linked) ids.add(item.edition.origin?.node);
  for (const item of collected)
    if (item.origin?.scope === origin.scope && item.origin.stamp === origin.stamp) ids.add(item.origin.node);
  ids.delete(void 0);
  if (ids.size > 1) return;
  return candidates[0];
}

// src/collection/store.ts
var copyBatchSize = 24;
var duplicate = "已在作品库中，可直接编辑。";
var changed3 = "实例或会话已切换，请重新打开作品库。";
var conflict = "作品已被修改或删除，请刷新作品库后重试。";
var damaged = "作品副本缺失或损坏，可从原卡重新保存。";
var invalid2 = "请核对作品名称、标签和来源。";
var Notice = class extends Error {
};
function isDamaged(error) {
  return error instanceof Notice && error.message === damaged;
}
var integer2 = (value) => Number.isSafeInteger(value) && value > 0;
var token = (value) => typeof value === "string" && /^[a-zA-Z0-9_-]{1,120}$/.test(value);
var optional = (value) => value === void 0 || token(value);
var text = (value, max, empty = false) => typeof value === "string" && value.length <= max && (!!value.trim() || empty && !value);
var labels = (values, count2, limit2) => Array.isArray(values) && values.length <= count2 && [...values].every((value) => text(value, limit2));
function originFields(value) {
  if (value === void 0) return;
  if (!value || !token(value.scope) || !optional(value.node) || !optional(value.stamp) || !optional(value.edition))
    throw new Notice(invalid2);
  const { scope, node, stamp, edition } = value;
  return { scope, node, stamp, edition };
}
function metadata(value) {
  if (!value) throw new Notice(invalid2);
  const {
    id,
    key: key3,
    revision,
    created,
    updated,
    title,
    category,
    tags,
    summary: summary2,
    metrics,
    sourceName,
    origin,
    series,
    issue,
    branch,
    parent,
    designFrom,
    designParent,
    designOrigin
  } = value;
  if (typeof id !== "string" || !/^[0-9a-f]{32}$/.test(id) || !token(key3) || !integer2(revision) || !integer2(created) || !integer2(updated) || updated < created || updated > 864e13 || !text(title, 80) || !text(category, 24, true) || !labels(tags, 12, 24) || !text(summary2, 320, true) || !labels(metrics, 32, 120) || !text(sourceName, 60, true) || !optional(designFrom) || !optional(designParent) || issue !== void 0 && !integer2(issue) || series !== void 0 && (!origin || !issue || !token(series)) || branch !== void 0 && (!series || !integer2(branch)) || parent !== void 0 && (!series || !token(parent)))
    throw new Notice(invalid2);
  return {
    id,
    key: key3,
    revision,
    created,
    updated,
    title,
    category,
    tags: [...tags],
    summary: summary2,
    metrics: [...metrics],
    sourceName,
    origin: originFields(origin),
    series,
    issue,
    branch,
    parent,
    designFrom,
    designParent,
    designOrigin: originFields(designOrigin)
  };
}
function snapshot2(value) {
  if (!value || value.page !== false || value.streaming !== false || typeof value.source !== "string" || !value.source.trim() || typeof value.override !== "string" || value.override.length > 512)
    throw new Notice(damaged);
  const { source, override, personal } = value;
  if (personal !== void 0 && (typeof personal?.label !== "string" || personal.label.length > 512 || typeof personal.css !== "string" || personal.css.length > 1024 * 1024 || /@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(personal.css)))
    throw new Notice(damaged);
  return {
    source,
    override,
    personal: personal && { label: personal.label, css: personal.css },
    page: false,
    streaming: false
  };
}
function entry(work, digest3) {
  return { work, digest: digest3, check: fingerprint(JSON.stringify([work, digest3])) };
}
var observed = /* @__PURE__ */ Symbol("work check");
function fromEntry(row) {
  return { ...row.work, [observed]: row.check };
}
function expected(value) {
  return { ...metadata(value), [observed]: value[observed] };
}
function workVersion(work) {
  return work && (work[observed] ?? [work.id, work.created, work.updated, work.revision].join("."));
}
function decode(item) {
  const row = item.metadata;
  if (item.scope !== void 0 || !token(row?.digest) || row.work?.id !== item.id) throw new Notice(damaged);
  let value;
  try {
    value = entry(metadata(row.work), row.digest);
  } catch {
    throw new Notice(damaged);
  }
  if (value.check !== row.check || item.value !== void 0 && item.value !== value.work.key)
    throw new Notice(damaged);
  return value;
}
function current(item, work) {
  if (!item) throw new Notice(conflict);
  const row = decode(item);
  if (row.work.revision !== work.revision || row.work.created !== work.created || row.work.updated !== work.updated || work[observed] !== void 0 && work[observed] !== row.check)
    throw new Notice(conflict);
  return row;
}
function readFrame(item, row) {
  const frame = snapshot2(item?.value);
  if (fingerprint(JSON.stringify(frame)) !== row.digest) throw new Notice(damaged);
  return frame;
}
function put(row) {
  return { op: "put", namespace: "works", id: row.work.id, metadata: row, value: row.work.key };
}
function indexOf(entries) {
  const works = [];
  const byId = /* @__PURE__ */ new Map();
  const byKey = /* @__PURE__ */ new Map();
  for (const item of entries) {
    byId.set(item.id, item);
    const key3 = item.metadata?.work?.key;
    if (typeof key3 === "string") byKey.set(key3, item);
    try {
      works.push(fromEntry(decode(item)));
    } catch {
    }
  }
  works.sort((a, b) => b.updated - a.updated || a.id.localeCompare(b.id));
  return { works, damaged: entries.length - works.length, byId, byKey };
}
function checkEdition(saved, body, { work, frame }) {
  if (JSON.stringify(saved.origin) !== JSON.stringify(work.origin) || saved.series !== work.series || saved.issue !== work.issue || saved.branch !== work.branch || saved.parent !== work.parent || saved.designFrom || saved.designParent || saved.designOrigin || JSON.stringify(body) !== JSON.stringify(frame))
    throw new Notice("第 " + work.issue + " 期与库内副本的来源或内容不一致，请核对后重试。");
}
function sameRevision(revision, actual) {
  if (revision !== actual) throw new VaultConflict(actual);
}
async function recheck(operation) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await operation();
    } catch (error) {
      if (!(error instanceof VaultConflict) || attempt >= 2) throw error;
    }
  }
}
var CollectionStore = class {
  constructor(call, access, authorize, signal, watchVisibility = true) {
    this.call = call;
    this.access = access;
    this.authorize = authorize;
    this.signal = signal;
    this.watchVisibility = watchVisibility;
    this.access = { ...access };
    if (signal.aborted || !access.libraryId?.trim()) this.close();
    else signal.addEventListener("abort", this.close, { once: true });
  }
  call;
  access;
  authorize;
  signal;
  watchVisibility;
  life = new AbortController();
  queue = Promise.resolve();
  listeners = /* @__PURE__ */ new Set();
  unwatch;
  listed;
  previews = [];
  subscribe(callback) {
    this.check();
    this.listeners.add(callback);
    this.watch();
    return () => {
      this.listeners.delete(callback);
      if (!this.listeners.size) {
        this.unwatch?.();
        this.unwatch = void 0;
      }
    };
  }
  close = () => {
    this.signal.removeEventListener("abort", this.close);
    this.life.abort();
    this.listeners.clear();
    this.unwatch = void 0;
  };
  check(intent) {
    if (this.life.signal.aborted) throw new Notice(changed3);
    if (intent?.aborted) throw new Notice("已取消此次操作。");
  }
  lifetime(intent) {
    this.check(intent);
    return intent ? AbortSignal.any([this.life.signal, intent]) : this.life.signal;
  }
  async vaultRead(request, intent) {
    try {
      return await vaultRead(this.call, this.access, request, this.lifetime(intent));
    } finally {
      this.check(intent);
    }
  }
  async commit(revision, changes, intent) {
    this.check(intent);
    await this.authorize();
    this.check(intent);
    if (!changes.length) return;
    try {
      const next = await vaultCommit(
        this.call,
        this.access,
        revision,
        changes,
        this.lifetime(intent),
        this.life.signal
      );
      if (this.listed === revision) this.listed = next;
    } finally {
      this.check(intent);
    }
  }
  // A burst from one window is serialized locally. Other windows and devices
  // are coordinated by the host's compare-and-set, never by a browser lock.
  write(operation, restore2) {
    const task = this.queue.then(() => restore2 ? operation() : recheck(operation));
    this.queue = task.then(
      () => {
      },
      () => {
      }
    );
    return task;
  }
  async list() {
    return (await this.listWithStatus()).works;
  }
  watch() {
    if (this.listed === void 0 || !this.listeners.size || this.unwatch) return;
    const invalidate = () => {
      for (const callback of this.listeners) callback();
    };
    this.unwatch = watchVault(
      this.call,
      this.access,
      this.listed,
      (revision, domains) => {
        if (domains && this.listed !== void 0 && domains.works <= this.listed && revision > this.listed)
          this.listed = revision;
        else {
          if (this.listed !== void 0 && revision < this.listed) this.listed = void 0;
          invalidate();
        }
      },
      this.life.signal,
      () => {
        this.listed = void 0;
        invalidate();
      },
      () => this.listed,
      this.watchVisibility
    );
  }
  async listWithStatus(display = true) {
    const before = this.listed;
    const { revision, entries } = await this.vaultRead({ op: "list", namespace: "works" });
    if (display && (before === this.listed || this.listed === void 0 || revision >= this.listed)) {
      this.listed = revision;
      this.watch();
    }
    const { works, damaged: damaged2 } = indexOf(entries);
    return { works, damaged: damaged2, revision };
  }
  // Preserve orphaned body IDs even when the index is damaged. Neither list
  // request transfers HTML, including for large libraries and backup previews.
  async index(intent) {
    const [rows, frames] = await Promise.all([
      this.vaultRead({ op: "list", namespace: "works" }, intent),
      this.vaultRead({ op: "list", namespace: "frames" }, intent)
    ]);
    sameRevision(rows.revision, frames.revision);
    const ids = new Set(frames.entries.map((item) => item.id));
    const { byKey, byId, works, damaged: damaged2 } = indexOf(rows.entries);
    const occupied = (work) => ids.has(work.id) || byId.has(work.id) || byKey.has(work.key);
    return { revision: rows.revision, byId, byKey, works, damaged: damaged2, occupied };
  }
  async restoreIndex(intent) {
    const { revision, works, damaged: damaged2, occupied } = await recheck(() => this.index(intent));
    return { revision, works, damaged: damaged2, occupied };
  }
  // Pair records by ID, since the host omits missing keys. A caller may
  // request the same work twice or arrange the output in a custom order.
  async fetchCopies(works, intent, baseline, inferred = false) {
    const ids = new Set(works.map((work) => work.id));
    const keys = [...ids].flatMap((id) => [
      { namespace: "works", id },
      { namespace: "frames", id }
    ]);
    const { entries, revision } = await this.vaultRead(
      keys.length ? { op: "get", keys } : { op: "revision" },
      intent
    );
    if (baseline !== void 0) sameRevision(baseline, revision);
    const rows = /* @__PURE__ */ new Map();
    const bodies = /* @__PURE__ */ new Map();
    for (const item of entries) {
      const group = item.namespace === "works" ? rows : bodies;
      group.set(item.id, item);
    }
    const frameFor = (work) => {
      const row = current(rows.get(work.id), work);
      if (!inferred && row.work.key !== work.key) throw new Notice(conflict);
      return readFrame(bodies.get(work.id), row);
    };
    return { revision, frameFor };
  }
  async copies(works, intent, baseline, inferred = false) {
    const { revision, frameFor } = await this.fetchCopies(works, intent, baseline, inferred);
    this.check(intent);
    return { revision, frames: works.map(frameFor) };
  }
  // IntersectionObserver can deliver several callbacks in one browser task.
  // Gather them before the next task, bounded like export reads. Validate
  // each requested version separately so a damaged neighbor stays isolated.
  async readPreview(value) {
    this.check();
    const work = expected(value);
    return new Promise((resolve, reject) => {
      if (!this.previews.length) setTimeout(() => this.flushPreviews(), 0);
      this.previews.push({ work, resolve, reject });
    });
  }
  async flushPreviews() {
    const jobs = this.previews;
    this.previews = [];
    for (let start = 0; start < jobs.length; start += copyBatchSize) {
      const group = jobs.slice(start, start + copyBatchSize);
      try {
        const { frameFor } = await this.fetchCopies(group.map((job) => job.work));
        this.check();
        for (const job of group) {
          try {
            job.resolve(frameFor(job.work));
          } catch (error) {
            job.reject(error);
          }
        }
      } catch (error) {
        for (const job of group) job.reject(error);
      }
    }
  }
  async readBatch(values, intent) {
    this.check(intent);
    return this.copies(values.map(expected), intent);
  }
  async read(value, intent) {
    const { frames } = await this.readBatch([value], intent);
    return frames[0];
  }
  // Recheck bounded groups of exported copies against one revision. A view
  // may have reconciled an original's source key with its children's links.
  async verifyCopies(values, intent) {
    this.check(intent);
    const works = values.map(expected);
    let baseline;
    for (let start = 0; start < works.length; start += copyBatchSize) {
      const batch = works.slice(start, start + copyBatchSize);
      const result = await this.copies(batch, intent, baseline, true);
      baseline ??= result.revision;
    }
  }
  async add(value, input, intent, base) {
    const work = metadata(value);
    const parent = base && expected(base);
    if (work.revision !== 1) throw new Notice(invalid2);
    const frame = snapshot2(input);
    const [saved] = await this.insert([{ work, frame }], intent, parent);
    return saved;
  }
  async addMany(values, intent, restore2) {
    const rows = values.map(({ work, frame }) => ({ work: metadata(work), frame: snapshot2(frame) }));
    if (!restore2 && rows.some(({ work }) => work.revision !== 1)) throw new Notice(invalid2);
    if (restore2?.changes.some(
      (item) => item.op !== "put" || item.namespace === "works" || item.namespace === "frames"
    ))
      throw new Notice(invalid2);
    await this.insert(rows, intent, void 0, true, restore2 && structuredClone(restore2));
  }
  insert(rows, intent, base, batch = false, restore2) {
    return this.write(async () => {
      const { revision, works, byId, byKey, occupied } = await this.index(intent);
      if (restore2) sameRevision(restore2.revision, revision);
      if (base && current(byId.get(base.id), base).work.key !== base.key) throw new Notice(conflict);
      const changes = [];
      const added = [];
      const pending = /* @__PURE__ */ new Map();
      const sources = rows.some(({ work }) => work.origin?.stamp && !work.origin.edition) ? workIndex(works) : void 0;
      const duplicates = [];
      for (const copy of rows) {
        const { work, frame } = copy;
        const existing = byKey.get(work.key);
        const earlier = pending.get(work.key);
        if (batch && !restore2 && work.issue && work.origin?.edition) {
          if (earlier) {
            checkEdition(earlier.work, earlier.frame, copy);
            continue;
          }
          if (existing) {
            duplicates.push({ saved: fromEntry(decode(existing)), copy });
            continue;
          }
        }
        if (occupied(work) || earlier || sources?.has(work)) throw new Notice(duplicate);
        const row = entry(work, fingerprint(JSON.stringify(frame)));
        const change = put(row);
        changes.push(change, { op: "put", namespace: "frames", id: work.id, value: frame });
        byId.set(work.id, change);
        sources?.add(work);
        pending.set(work.key, copy);
        added.push(fromEntry(row));
      }
      for (let start = 0; start < duplicates.length; start += copyBatchSize) {
        const group = duplicates.slice(start, start + copyBatchSize);
        const { frames } = await this.copies(
          group.map((item) => item.saved),
          intent,
          revision
        );
        group.forEach(({ saved, copy }, index2) => checkEdition(saved, frames[index2], copy));
      }
      if (restore2) changes.push(...restore2.changes);
      await this.commit(revision, changes, intent);
      return added;
    }, restore2);
  }
  async lookup(work, intent) {
    const { entries, revision } = await this.vaultRead(
      { op: "get", keys: [{ namespace: "works", id: work.id }] },
      intent
    );
    return { revision, row: current(entries[0], work) };
  }
  async update(value, intent) {
    const work = expected(value);
    return this.write(async () => {
      const {
        revision,
        row: { work: saved, digest: digest3 }
      } = await this.lookup(work, intent);
      const { title, category, tags, sourceName } = work;
      const edit = { ...saved, title, category, tags, sourceName };
      const unlink = (saved.origin || saved.designFrom || saved.designParent || saved.designOrigin) && !work.origin && !work.designFrom && !work.designParent && !work.designOrigin;
      const next = unlink ? detachWork(edit) : edit;
      if (JSON.stringify(next) !== JSON.stringify(work)) throw new Notice(invalid2);
      next.revision++;
      next.updated = Math.max(Date.now(), saved.updated + 1);
      const row = entry(metadata(next), digest3);
      await this.commit(revision, [put(row)], intent);
      return fromEntry(row);
    });
  }
  async remove(value, intent) {
    const work = expected(value);
    return this.write(async () => {
      const { revision, row } = await this.lookup(work, intent);
      if (row.work.key !== work.key) throw new Notice(conflict);
      await this.commit(
        revision,
        [
          { op: "delete", namespace: "works", id: work.id },
          { op: "delete", namespace: "frames", id: work.id }
        ],
        intent
      );
    });
  }
};

// src/compare/data.ts
function index(rows) {
  const items = /* @__PURE__ */ new Map();
  for (const row of rows) {
    if (!row.label || items.has(row.label)) return;
    items.set(row.label, row);
  }
  return items;
}
function merge(entries, a, b) {
  const first = timeAxis(a.rows);
  const second = timeAxis(b.rows);
  if (first.invalid || second.invalid) return "时间坐标需完整且严格递增。";
  if (first.custom !== second.custom) return "只有一张卡指定了时间坐标，无法对齐时间轴。";
  if (first.custom) {
    const seen = /* @__PURE__ */ new Set();
    for (const { a: a2, b: b2 } of entries) {
      const time = (a2 ?? b2).time;
      if (a2 && b2 && a2.time !== b2.time || seen.has(time)) return "时间坐标与标签不一致，无法对齐时间轴。";
      seen.add(time);
    }
    return entries.sort((x, y) => (x.a ?? x.b).time - (y.a ?? y.b).time);
  }
  const lookup = new Map(entries.map((row) => [row.label, row]));
  const ordered = [];
  let i = 0, j = 0;
  while (i < a.rows.length || j < b.rows.length) {
    const left = lookup.get(a.rows[i]?.label);
    const right = lookup.get(b.rows[j]?.label);
    if (left && left === right) {
      ordered.push(left);
      i++;
      j++;
    } else if (left && !left.b && (!right || right.a)) {
      ordered.push(left);
      i++;
    } else if (right && !right.a && (!left || left.b)) {
      ordered.push(right);
      j++;
    } else return "时间点顺序冲突或不明确，无法对齐时间轴。";
  }
  return ordered;
}
function validGoal(s) {
  return s.target !== void 0 && Number.isFinite(s.target) && s.target > 0 && !s.rows.some((r) => r.value !== null && r.value < 0);
}
function align(a, b) {
  const unit = a.unit.replaceAll("％", "%");
  if (unit !== b.unit.replaceAll("％", "%")) return { reason: "单位不同，无法直接计算差异。" };
  if (a.metric && b.metric && a.metric !== b.metric) return { reason: "指标不同，不能仅凭单位相同计算差异。" };
  if (a.kind !== b.kind) return { reason: "图表类型不同，无法对齐分类和时间点。" };
  const goal = a.target !== void 0 || b.target !== void 0;
  if (goal && (!validGoal(a) || !validGoal(b)))
    return { reason: "两张卡都需有有效目标和非负数值，才能比较完成率。" };
  const left = index(a.rows);
  const right = index(b.rows);
  if (!left || !right) return { reason: "标签为空或重复，无法唯一定位原卡中的数据。" };
  const entries = Array.from(/* @__PURE__ */ new Set([...left.keys(), ...right.keys()]), (label) => ({
    label,
    a: left.get(label),
    b: right.get(label)
  }));
  if (!entries.some((e) => e.a && e.b)) return { reason: "没有同名标签，无法逐项对齐。" };
  const ordered = a.kind === "trend" ? merge(entries, a, b) : entries;
  if (typeof ordered === "string") return { reason: ordered };
  const confirm = !unit || !a.metric || !b.metric;
  return { ordered, unit, goal, confirm };
}

// src/collection/trend.ts
function trendPaths(items, focus) {
  const works = items.filter((w) => focus.series && w.series === focus.series && Number.isSafeInteger(w.issue) && w.issue > 0).sort((a, b) => a.issue - b.issue || a.created - b.created || a.id.localeCompare(b.id));
  const byKey = new Map(works.map((w) => [w.key, w]));
  const original = works.find((w) => w.origin && !w.origin.edition && w.key === w.series);
  const collisions = /* @__PURE__ */ new Set();
  const latest = /* @__PURE__ */ new Map();
  for (const work of works) {
    const branch = work.branch ?? 0;
    const prior = latest.get(branch);
    if (prior && (prior.issue === work.issue || work.parent && byKey.has(work.parent) && work.parent !== prior.key))
      collisions.add(branch);
    latest.set(branch, work);
  }
  latest.clear();
  const previous = /* @__PURE__ */ new Map();
  const continued = /* @__PURE__ */ new Set();
  for (const work of works) {
    const branch = work.branch ?? 0;
    const prior = collisions.has(branch) ? original : latest.get(branch) ?? original;
    let parent = work.parent ? byKey.get(work.parent) : void 0;
    if (!parent && prior && prior.issue + 1 < work.issue) parent = prior;
    if (parent && parent.issue < work.issue) {
      previous.set(work, parent);
      if (parent.branch === work.branch || !previous.has(parent)) continued.add(parent);
    }
    latest.set(branch, work);
  }
  const tips = works.filter((w) => !continued.has(w)).sort((a, b) => (a.branch ?? 0) - (b.branch ?? 0));
  function path(tip) {
    const result = [];
    for (let w = tip; w; w = previous.get(w)) result.push(w);
    return result.reverse();
  }
  const includesFocus = (tip) => path(tip).some((w) => w.key === focus.key);
  let selected = tips.findIndex((tip) => tip.branch === focus.branch && includesFocus(tip));
  if (selected < 0) selected = tips.findIndex(includesFocus);
  let ordinal = 0;
  const names2 = tips.map((tip, i) => {
    ordinal = i && tips[i - 1].branch === tip.branch ? ordinal + 1 : 1;
    const label = tip.branch ? "分支 " + tip.branch : "主线";
    const repeated = ordinal > 1 || tips[i + 1] && tips[i + 1].branch === tip.branch;
    return label + (repeated ? "（" + ordinal + "）" : "") + " · 至第 " + tip.issue + " 期";
  });
  return { tips, names: names2, path, selected: Math.max(0, selected), collision: !!collisions.size };
}
function chartId(chart2) {
  return JSON.stringify([chart2.metric, chart2.unit, chart2.kind, chart2.key, chart2.target !== void 0]);
}
function normalize(chart2) {
  const metric = chart2.metric.trim();
  const key3 = chart2.key?.trim();
  return {
    ...chart2,
    metric,
    unit: chart2.unit.trim().replaceAll("％", "%"),
    key: key3 && key3 !== metric ? key3 : void 0,
    rows: chart2.rows.map((row) => ({ ...row, label: row.label.trim() }))
  };
}
function matchGroup(groups, chart2, issue, notes) {
  if (chart2.target !== void 0) {
    const check = align(chart2, chart2);
    if ("reason" in check) {
      notes.add("第 " + issue + " 期 · " + check.reason);
      return;
    }
  }
  let reason = "";
  const last = groups.find((group2) => group2.samples.has(issue - 1));
  const candidates = last && last !== groups[0] ? [last, ...groups.filter((g) => g !== last)] : groups;
  for (const group2 of candidates) {
    if (group2.axis.target !== chart2.target) {
      reason ||= "同名指标的目标值不同。";
      continue;
    }
    if (chart2.kind === "trend" || chart2.target !== void 0) {
      const result = align(group2.axis, chart2);
      if ("reason" in result) {
        reason = result.reason;
        continue;
      }
      group2.axis = { ...chart2, rows: result.ordered.map((entry2) => entry2.a ?? entry2.b) };
    }
    return group2;
  }
  if (reason) notes.add(reason + "已分开显示。");
  const group = { axis: chart2, start: issue, samples: /* @__PURE__ */ new Map(), counts: /* @__PURE__ */ new Map(), sum: true };
  groups.push(group);
  return group;
}
function trendMetrics(periods) {
  const notes = /* @__PURE__ */ new Set();
  const groups = /* @__PURE__ */ new Map();
  const units = /* @__PURE__ */ new Map();
  const kinds = /* @__PURE__ */ new Map();
  const ordered = [...periods].sort((a, b) => a.issue - b.issue);
  const issues = [];
  for (const [index2, period] of ordered.entries()) {
    if (issues.at(-1) === period.issue) continue;
    issues.push(period.issue);
    if (ordered[index2 + 1]?.issue === period.issue) {
      notes.add("第 " + period.issue + " 期有多个版本，已略过。请选择对应的分支。");
      continue;
    }
    const local = /* @__PURE__ */ new Map();
    for (const source of period.charts) {
      const chart2 = normalize(source);
      const { metric, unit, kind } = chart2;
      if (!metric || !unit) {
        notes.add("已略过未标明指标或单位的图表。");
        continue;
      }
      if (units.has(metric) && units.get(metric) !== unit) notes.add("同名指标的单位不同，已分开显示。");
      if (kinds.has(metric) && kinds.get(metric) !== kind) notes.add("条形图与趋势图已分开显示。");
      units.set(metric, unit);
      kinds.set(metric, kind);
      const key3 = chartId(chart2);
      if (local.has(key3)) {
        notes.add("同一期有多张同名图，无法区分。请为各图设置不同且跨期一致的图表键。");
        local.set(key3, void 0);
      } else local.set(key3, chart2);
    }
    for (const [key3, chart2] of local) {
      if (!chart2) continue;
      const labels2 = new Set(chart2.rows.map((r) => r.label));
      if (!labels2.size || labels2.has("") || labels2.size !== chart2.rows.length) {
        notes.add("已略过项目标签为空或重复的图表。");
        continue;
      }
      if (chart2.kind === "trend" && (labels2.size < 2 || timeAxis(chart2.rows).invalid)) {
        notes.add("趋势图需至少两个时间点，时间坐标应完整且严格递增。");
        continue;
      }
      const variants = groups.get(key3) ?? [];
      const group = matchGroup(variants, chart2, period.issue, notes);
      if (!group) continue;
      groups.set(key3, variants);
      group.samples.set(period.issue, new Map(chart2.rows.map((row) => [row.label, row])));
      for (const { label, value } of chart2.rows) {
        group.counts.set(label, (group.counts.get(label) ?? 0) + Number(value !== null));
      }
      group.sum &&= additive(chart2);
    }
  }
  const metrics = [];
  for (const variants of groups.values()) {
    for (const { axis, start, samples, counts: counts2, sum } of variants) {
      const { metric, unit, kind, key: key3, target } = axis;
      const labels2 = [...counts2.keys()];
      const changed5 = sum && [...samples.values()].some((rows) => rows.size !== labels2.length);
      if (changed5) notes.add(metric + "的项目有增减，请逐项查看。");
      const initial = labels2.reduce((best, label) => counts2.get(label) > counts2.get(best) ? label : best);
      const comparable = counts2.get(initial) >= 2;
      const name = [
        metric + "（" + unit + "）",
        kind === "bars" ? "条形图" : "趋势图",
        key3,
        target === void 0 ? "" : "目标 " + amount(String(target), unit),
        variants.length > 1 ? "第 " + start + " 期起" : ""
      ].filter(Boolean).join(" · ");
      metrics.push({
        name,
        unit,
        issues,
        samples,
        labels: labels2,
        initial,
        sum: sum && !changed5 && comparable,
        comparable
      });
    }
  }
  metrics.sort((a, b) => Number(b.comparable) - Number(a.comparable));
  return { metrics, notes: [...notes] };
}
function trendSeries(metric, label = "") {
  const { samples, issues, unit } = metric;
  const item = label || (metric.sum ? "" : metric.initial);
  let low = Infinity, high = -Infinity, count2 = 0;
  const points = [];
  let partial = false;
  let previousCount = 0;
  for (const issue of issues) {
    const rows = samples.get(issue);
    const last = samples.get(issue - 1);
    const values = [];
    const pairs = [];
    const row = item ? rows?.get(item) : void 0;
    for (const current2 of item ? row ? [row] : [] : rows?.values() ?? []) {
      if (current2.value === null) continue;
      values.push([0, current2.value]);
      const previous = last?.get(current2.label)?.value;
      if (previous != null) pairs.push([previous, current2.value]);
    }
    const value = !values.length ? null : row ? row.value : totals(values)[1];
    const valid = value !== null && Number.isFinite(value);
    let reading = !rows ? "无匹配图表" : item && !row ? "未记录" : row?.raw ? "读数无效" : "缺失";
    if (value !== null && !valid) reading = "超出计算范围";
    if (valid) {
      high = Math.max(high, value);
      low = Math.min(low, value);
      count2++;
      reading = amount(row ? row.raw : number(value), unit);
      if (!item && values.length < metric.labels.length) {
        reading += "（" + values.length + "/" + metric.labels.length + " 项）";
        partial = true;
      }
    }
    let change = "—";
    let join = false;
    if (pairs.length && valid && points.at(-1)?.value != null) {
      const delta2 = totals(pairs)[2];
      change = !Number.isFinite(delta2) ? "变化超出范围" : !delta2 ? "持平" : amount(signed(delta2), unit === "%" ? "个百分点" : unit);
      if (!item && pairs.length < metric.labels.length) change = "可比 " + pairs.length + " 项 · " + change;
      join = pairs.length === values.length && pairs.length === previousCount;
    }
    previousCount = values.length;
    const x = fraction(issue, issues[0], issues.at(-1));
    points.push({ issue, x, join, reading, change, value: valid ? value : null });
  }
  for (const p of points) if (p.value !== null) p.y = 1 - fraction(p.value, low, high);
  return { points, scale: count2 ? { low, high } : void 0, count: count2, partial };
}

// src/collection/layout.ts
var posterLimit = 12;
var posterMaxGap = 64;
function movePosterCard(items, from, direction) {
  const to = from + direction;
  if (!Number.isInteger(from) || from < 0 || from >= items.length || to < 0 || to >= items.length) return items;
  const next = items.slice();
  next[from] = items[to];
  next[to] = items[from];
  return next;
}
function posterLayout(cards, gap) {
  if (cards.length < 2 || cards.length > posterLimit) throw Error("请选择 2 至 " + posterLimit + " 张卡片");
  if (!Number.isInteger(gap) || gap < 0 || gap > posterMaxGap) throw Error("请调整卡片间距");
  let width = 0;
  let height = gap * (cards.length - 1);
  for (const card of cards) {
    if (![card.width, card.height].every((n) => Number.isSafeInteger(n) && n > 0))
      throw Error("有卡片无法获取尺寸，请重新选择");
    width = Math.max(width, card.width);
    height += card.height;
  }
  const scale = Math.min(2, 8192 / width, 8192 / height, Math.sqrt(16e6 / (width * height)));
  if (scale < 0.5) throw Error("长图尺寸过大，请减少卡片或缩小间距");
  const pixels = (n) => Math.floor(n * scale);
  let top = 0;
  const slots = cards.map((card) => {
    const y = pixels(top);
    const w = pixels(card.width);
    const h = pixels(top + card.height) - y;
    if (!w || !h) throw Error("有卡片缩小后无法显示，请减少卡片");
    top += card.height + gap;
    return { x: Math.floor((pixels(width) - w) / 2), y, width: w, height: h };
  });
  return { width: pixels(width), height: pixels(height), scale, slots };
}

// src/collection/stage.ts
function stagePage(key3, page, length, onControl = false, shift = false) {
  if (!Number.isInteger(page) || !Number.isInteger(length) || page < 0 || page >= length) return;
  if (key3 === " " && !onControl) return shift ? Math.max(0, page - 1) : Math.min(length - 1, page + 1);
  if (shift) return;
  if (key3 === "Home") return 0;
  if (key3 === "End") return length - 1;
  if (["ArrowLeft", "ArrowUp", "PageUp"].includes(key3)) return Math.max(0, page - 1);
  if (["ArrowRight", "ArrowDown", "PageDown"].includes(key3)) return Math.min(length - 1, page + 1);
}
function stageSwipe(dx, dy, width) {
  if (![dx, dy, width].every(Number.isFinite) || width <= 0) return 0;
  if (Math.abs(dx) < Math.max(44, Math.min(width / 7, 104)) || Math.abs(dx) < Math.abs(dy) * 1.6) return 0;
  return dx < 0 ? 1 : -1;
}
function stageScale(width, height, paper, content, fit) {
  if (![width, height, paper, content].every((n) => Number.isFinite(n) && n > 0)) return 1;
  const w = Math.min(2, width / paper);
  return fit ? Math.min(w, height / content) : w;
}

// src/core/revision.ts
function invalid3() {
  throw Error("请选择支持的文字、插画或图表，并检查建议格式。");
}
function fields(value, count2) {
  if (!value || typeof value !== "object" || Array.isArray(value) || ![Object.prototype, null].includes(Object.getPrototypeOf(value)) || Reflect.ownKeys(value).length !== count2 || !Object.hasOwn(value, "kind"))
    invalid3();
  return value;
}
function color(value) {
  if (typeof value !== "string" || !/^#[\da-f]{6}$/i.test(value)) invalid3();
  return value.toUpperCase();
}
function palette(value) {
  if (!Array.isArray(value) || !value.length || value.length > 12 || Object.keys(value).length !== value.length)
    invalid3();
  return Array.from(value, color);
}
function codeLike(value) {
  if (/<\s*[a-z!/?]|[{}]|@import\b|\b(?:url|expression)\s*\(|\b(?:javascript|vbscript)\s*:/i.test(value))
    return true;
  if (/\bdata\s*:\s*(?:,|;|[\w.+-]+\/[\w.+-]+[;,])/i.test(value)) return true;
  const attributes = value.replace(/\b(?:online|onsite)\s*=\s*\d+(?:\.\d+)?%?(?=$|[\s,，。])/gi, "");
  if (/\b(?:style|on[a-z]+)\s*=/i.test(attributes)) return true;
  return /(?:^|[;\s])(?:color|--[\w-]+)\s*:/i.test(value) || /(?:^|[;\s])(?:background|font|display|position|transform|opacity)\s*:\s*(?:[^;\n]*;|#|[\w-]+\(|(?:inherit|initial|revert|unset|none)\b)/i.test(
    value
  ) || /\bopacity\s*:\s*[.\d]|\bfont\s*:\s*(?:[\w-]+\s+)*\d+(?:\.\d+)?(?:px|pt|em|rem|%)/i.test(value) || /\bposition\s*:\s*(?:absolute|fixed|static|sticky|relative)\b/i.test(value) || /\bdisplay\s*:\s*(?:block|inline|flex|grid|table|contents|flow-root|list-item)\b/i.test(value);
}
function words(value, title) {
  if (typeof value !== "string" || value.length > (title ? 120 : 800) || !/[^\s\p{Default_Ignorable_Code_Point}]/u.test(value) || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069\p{Cs}]/u.test(value) || title && /[\r\n\u2028\u2029]/.test(value) || codeLike(value))
    invalid3();
  return value.trim();
}
function validateRegion(value) {
  const row = fields(value, 2);
  const { kind } = row;
  if ((kind === "title" || kind === "text") && Object.hasOwn(row, "text"))
    return { kind, text: words(row.text, kind === "title") };
  if (kind === "illustration" && Object.hasOwn(row, "colors")) {
    const colors = palette(row.colors);
    if (new Set(colors).size !== colors.length) invalid3();
    return { kind, colors };
  }
  if (kind === "chart" && Object.hasOwn(row, "chart") && (row.chart === "bars" || row.chart === "trend"))
    return { kind, chart: row.chart };
  return invalid3();
}
function validateSuggestion(region, value) {
  const source = validateRegion(region);
  const row = fields(value, source.kind === "chart" ? 3 : 2);
  if (row.kind !== source.kind) invalid3();
  if (source.kind === "chart") {
    const { variant } = row;
    if (!Object.hasOwn(row, "color") || !Object.hasOwn(row, "variant") || variant !== "solid" && variant !== "gradient" && variant !== "soft")
      invalid3();
    return { kind: "chart", color: color(row.color), variant };
  }
  if (source.kind === "illustration") {
    if (!Object.hasOwn(row, "colors")) invalid3();
    const colors = palette(row.colors);
    if (colors.length !== source.colors.length) invalid3();
    if (colors.some((c, i) => c !== source.colors[i])) return { kind: "illustration", colors };
  } else {
    if (!Object.hasOwn(row, "text")) invalid3();
    const text2 = words(row.text, source.kind === "title");
    const visible = (s) => s.normalize().replace(/\p{Default_Ignorable_Code_Point}/gu, "");
    if (visible(text2) !== visible(source.text)) return { kind: source.kind, text: text2 };
  }
  throw Error("建议与原内容相同，请换个要求重试。");
}

// src/revision/changes.ts
function revisionWork(source, id, title, created) {
  const label = title.trim();
  if (!label || label.length > 80) throw Error("请填写不超过 80 个字符的作品名称。");
  return {
    ...detachWork({ ...source, id }),
    title: label,
    created,
    updated: created,
    revision: 1,
    tags: [...source.tags],
    metrics: [...source.metrics]
  };
}
async function requestRevision(options) {
  const { signal, call, authorize, libraryId, sessionId, requestId } = options;
  if (!libraryId?.trim() || !sessionId?.trim()) throw Error("无法确认当前实例或会话，请重新打开。");
  const idea = options.idea.trim();
  const region = validateRegion(options.region);
  if (!idea || idea.length > 800) throw Error("请填写不超过 800 个字符的修改要求。");
  signal.throwIfAborted();
  await authorize();
  signal.throwIfAborted();
  const id = { libraryId, sessionId, requestId };
  const cancel = () => {
    void call("cancel-revision", id).catch(() => {
    });
  };
  signal.addEventListener("abort", cancel, { once: true });
  try {
    const response = await call("suggest-revision", { ...id, region, idea }, signal);
    signal.throwIfAborted();
    await authorize();
    signal.throwIfAborted();
    return validateSuggestion(region, response);
  } finally {
    signal.removeEventListener("abort", cancel);
  }
}

// src/renderer/read-series.ts
function readSeries(group) {
  const rows = [];
  const omitted = [];
  for (const item of group.children) {
    if (item.localName !== "span") return;
    const attribute = item.getAttribute("data-value");
    const label = item.textContent?.trim() || "";
    if (attribute === null) {
      if (item.childElementCount) return;
      omitted.push(label || "第 " + (rows.length + 1) + " 项");
    }
    const raw = attribute?.trim() || "";
    const n = numeric(raw);
    const x = item.getAttribute("data-x");
    const previous = item.getAttribute("data-previous");
    const before = previous === null ? void 0 : numeric(previous.trim());
    rows.push({
      ...before === void 0 ? {} : { previous: Number.isFinite(before) ? before : null },
      raw,
      value: Number.isFinite(n) ? n : null,
      time: x === null ? void 0 : numeric(x.trim()),
      label
    });
  }
  if (omitted.length === rows.length) return;
  if (omitted.length && group.querySelector('a,button,input,textarea,select,details,[role="button"]')) return;
  const trend = group.hasAttribute("data-folio-trend");
  const { folioTrend, folioBars, folioMetric, folioAggregate, total } = group.dataset;
  return {
    omitted,
    series: {
      kind: trend ? "trend" : "bars",
      unit: (trend ? folioTrend : folioBars)?.trim() || "",
      metric: folioMetric?.trim() || "",
      sum: folioAggregate === "sum",
      target: trend || total === void 0 ? void 0 : numeric(total.trim()),
      rows
    }
  };
}

// src/revision/regions.ts
var positions = /* @__PURE__ */ new WeakMap();
var marker = "data-folio-region";
var chart = "[data-folio-bars],[data-folio-trend]";
var heading = 'h1,h2,h3,h4,h5,h6,[role="heading"],[data-vcp-title]';
var paragraph = "p,li,blockquote,dt,dd,caption,figcaption,summary";
var excluded = "style,script,pre,code,kbd,math,template,button,textarea,select,form,[hidden],[data-folio-bind],[data-value],[data-vcp-number],.mermaid";
function words2(element, title) {
  let leaf;
  const walker = element.ownerDocument.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent?.trim()) continue;
    const parent = node.parentElement;
    if (parent.closest("svg," + chart + "," + excluded) || title && parent.closest("small")) continue;
    if (leaf) return;
    leaf = node;
  }
  return leaf;
}
function hexColor(value) {
  const raw = value?.trim();
  if (!raw) return;
  if (/^#[\da-f]{6}$/i.test(raw)) return raw.toUpperCase();
  if (/^#[\da-f]{3}$/i.test(raw))
    return "#" + [...raw.slice(1)].map((c) => c + c).join("").toUpperCase();
  const rgb = /^rgb\(\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3})\s*\)$/i.exec(raw);
  if (rgb && rgb.slice(1).every((n) => Number(n) < 256))
    return "#" + rgb.slice(1).map((n) => Number(n).toString(16).padStart(2, "0")).join("").toUpperCase();
}
function number2(node, field, fallback = 0) {
  const value = parseFloat(node.getAttribute(field) || "");
  return Number.isFinite(value) ? Math.max(0, value) : fallback;
}
function weight(node) {
  if (node.localName === "circle") return number2(node, "r") * 2;
  if (node.localName === "ellipse") return 2 * Math.sqrt(number2(node, "rx") * number2(node, "ry"));
  if (node.localName === "rect") return Math.sqrt(number2(node, "width") * number2(node, "height"));
  if (node.localName === "g" || node.localName === "svg") return node.childElementCount * 9;
  return Math.min(220, (node.getAttribute("d") || node.getAttribute("points") || "").length);
}
function palette2(svg, replacements) {
  const scores = /* @__PURE__ */ new Map();
  for (const node of [svg, ...svg.querySelectorAll("[fill],[stroke],[stop-color],[style]")]) {
    if (node.closest("mask,clipPath")) continue;
    const style = node.style;
    for (const property of ["fill", "stroke", "stop-color"]) {
      const inline = style.getPropertyValue(property);
      const value = hexColor(inline || node.getAttribute(property));
      if (!value) continue;
      const color2 = replacements?.get(value);
      if (color2 && value !== color2) {
        if (inline) style.setProperty(property, color2, style.getPropertyPriority(property));
        else node.setAttribute(property, color2);
      }
      if (replacements) continue;
      const opacity = number2(node, "opacity", 1) * number2(node, property + "-opacity", 1);
      const size = (weight(node) || 6) * (property === "stroke" ? 0.2 : 1);
      if (opacity > 0) scores.set(value, (scores.get(value) || 0) + size * Math.min(opacity, 1));
    }
  }
  return [...scores].sort((a, b) => b[1] - a[1]).slice(0, 12).map(([color2]) => color2);
}
function sharedArt(root) {
  const shared = /* @__PURE__ */ new Set();
  const byId = /* @__PURE__ */ new Map();
  for (const node of root.querySelectorAll("svg[id],svg [id]")) {
    let art = node.closest("svg");
    while (art.parentElement?.closest("svg")) art = art.parentElement.closest("svg");
    const previous = byId.get(node.id);
    if (previous && previous !== art) {
      shared.add(previous);
      shared.add(art);
    }
    byId.set(node.id, art);
  }
  if (!byId.size) return shared;
  for (const node of [root, ...root.querySelectorAll("*")]) {
    const check = (id) => {
      const art = byId.get(id);
      if (art && !art.contains(node)) shared.add(art);
    };
    const href = node.getAttribute("href") || node.getAttribute("xlink:href");
    if (href?.startsWith("#")) check(href.slice(1));
    const refs = (value) => {
      for (const match of value.matchAll(/url\(\s*['"]?#([\w.-]+)/gi)) check(match[1]);
    };
    for (const attr2 of node.attributes) refs(attr2.value);
    if (node.localName === "style") refs(node.textContent || "");
  }
  return shared;
}
function describe(element) {
  if (element.closest(excluded) || element.parentElement?.closest(chart + ",svg")) return;
  if (element.matches(chart)) {
    const series = readSeries(element)?.series;
    if (!series?.rows.some((row) => row.value !== null)) return;
    if (series.kind === "trend" && (series.rows.length < 2 || timeAxis(series.rows).invalid)) return;
    const kind = series.kind === "bars" ? "条形图" : "趋势图";
    return {
      label: [series.metric, kind].filter(Boolean).join(" · "),
      region: { kind: "chart", chart: series.kind }
    };
  }
  if (element.localName === "svg") {
    const name = element.getAttribute("aria-label") || element.querySelector("title")?.textContent;
    if (!name && (element.parentElement?.closest(heading + ",summary") || number2(element, "width", 100) <= 36 && number2(element, "height", 100) <= 36))
      return;
    const colors = palette2(element);
    if (!colors.length) return;
    return { label: name?.trim() || "插画", region: { kind: "illustration", colors } };
  }
  const title = element.matches(heading);
  if (!title && (!element.matches(paragraph) && element.childElementCount || element.parentElement?.closest(heading + "," + paragraph) || element.querySelector("[data-folio-bind]," + chart + "," + heading + "," + paragraph)))
    return;
  const text2 = words2(element, title)?.data.trim();
  if (!text2) return;
  return { label: text2, region: { kind: title ? "title" : "text", text: text2 } };
}
function targets(root) {
  const source = { root, html: root.outerHTML };
  const result = [];
  const selector = [chart, heading, paragraph, "svg,div,span"].join(",");
  const count2 = /* @__PURE__ */ new Map();
  const shared = sharedArt(root);
  for (const [index2, element] of [root, ...root.querySelectorAll("*")].entries()) {
    if (!element.matches(selector) || shared.has(element) || element === root && element.matches(chart))
      continue;
    const part = describe(element);
    if (!part) continue;
    let region;
    try {
      region = validateRegion(part.region);
    } catch {
      continue;
    }
    const name = part.label.replace(/\s+/g, " ").trim();
    const short = name.length > 36 ? Array.from(name).slice(0, 35).join("") + "…" : name;
    const n = (count2.get(short) || 0) + 1;
    count2.set(short, n);
    const label = n === 1 ? short : short + " · " + n;
    if (region.kind === "illustration") Object.freeze(region.colors);
    const target = Object.freeze({ id: "r" + (result.length + 1), label, region: Object.freeze(region) });
    positions.set(target, { source, index: index2, element });
    result.push(target);
  }
  return result;
}
function clone(root) {
  const html = root.outerHTML;
  const copy = root.cloneNode(true);
  const nodes = [copy, ...copy.querySelectorAll("*")];
  for (const node of nodes) node.removeAttribute(marker);
  function resolve(item) {
    const entry2 = positions.get(item);
    if (!entry2 || entry2.source.root !== root || entry2.source.html !== html)
      throw Error("卡片已更新，请重新选择区域。");
    return nodes[entry2.index];
  }
  return { copy, resolve };
}
function markRegions(root, items) {
  const { copy, resolve } = clone(root);
  for (const item of items) resolve(item).setAttribute(marker, item.id);
  return copy.outerHTML;
}
function paintClass(root, element, sheet) {
  const style = element.style;
  return Array.from(element.classList).find(
    (cls) => /^folio-paint-\d+$/.test(cls) && style.getPropertyValue("--" + cls + "-ink") && sheet.textContent?.includes("#vcp-root ." + cls + " ") && root.querySelectorAll("." + cls).length === 1
  );
}
function addChartRules(sheet, name, trend) {
  const key3 = "--" + name;
  const scope = "#vcp-root ." + name;
  if (sheet.textContent?.includes(scope + (trend ? " [data-folio-graph]" : " [data-folio-fill]"))) return false;
  const css = trend ? `
${scope} [data-folio-graph] > svg > path{stroke:var(${key3}-ink)!important}
${scope} [data-folio-point]{background:var(${key3}-fill)!important}
${scope} [data-folio-graph]{background-image:var(${key3}-wash,none)!important}` : `
${scope} [data-folio-fill]{background:var(${key3}-fill)!important}
${scope} [data-folio-fill][data-negative]{background:repeating-linear-gradient(-45deg,var(${key3}-ink) 0 4px,transparent 4px 6px)!important}`;
  sheet.append(css);
  return true;
}
function colorChart(root, element, { color: color2, variant }) {
  if (!root.dataset.vcpStyle?.trim() && bareChart(root.outerHTML)) root.dataset.vcpStyle = "auto";
  const style = element.style;
  const sheet = root.querySelector("style") || root.ownerDocument.createElement("style");
  let name = paintClass(root, element, sheet);
  if (!name) {
    const used = new Set(root.outerHTML.match(/folio-paint-\d+/g));
    let n = 1;
    while (used.has("folio-paint-" + n)) n++;
    name = "folio-paint-" + n;
    element.classList.add(name);
  }
  const light = `color-mix(in srgb,${color2} 68%,white)`;
  const ink = variant === "soft" ? light : color2;
  const fill = variant === "gradient" ? `linear-gradient(90deg,${color2},${light})` : ink;
  const wash = variant === "gradient" ? `linear-gradient(transparent,color-mix(in srgb,${color2} 12%,transparent))` : "none";
  const key3 = "--" + name;
  const added = addChartRules(sheet, name, element.hasAttribute("data-folio-trend"));
  if (!added && style.getPropertyValue(key3 + "-ink") === ink && style.getPropertyValue(key3 + "-fill") === fill)
    throw Error("建议与图表原配色相同，请换个要求重试。");
  style.setProperty(key3 + "-ink", ink);
  style.setProperty(key3 + "-fill", fill);
  style.setProperty(key3 + "-wash", wash);
  if (!sheet.parentElement) root.prepend(sheet);
}
function renderRegion(root, target, suggestion) {
  const { copy, resolve } = clone(root);
  const element = resolve(target);
  const change = validateSuggestion(target.region, suggestion);
  if (change.kind === "illustration" && target.region.kind === "illustration") {
    palette2(element, new Map(target.region.colors.map((original, i) => [original, change.colors[i]])));
  } else if (change.kind === "chart") {
    colorChart(copy, element, change);
  } else if ("text" in change) {
    const node = words2(element, change.kind === "title");
    node.data = node.data.replace(/\S[\s\S]*\S|\S/u, () => change.text);
  }
  return copy.outerHTML;
}

// src/reuse/periods.ts
function periodColumns(groups, header) {
  if (header.some((key3) => !key3) || new Set(header).size !== header.length) throw Error(periodText.duplicate);
  const fields2 = header.map(tableColumn);
  const issueIndex = fields2.indexOf("issue");
  if (issueIndex === -1) throw Error(periodText.issueHeader);
  if (groups.length === 1 && header.length === groups[0].rows.length + 1) {
    const labels2 = new Set(groups[0].rows.map((row) => row.label.trim()));
    const extra = header.filter((cell) => !labels2.has(cell));
    if (extra.length === 1 && tableColumn(extra[0]) === "issue")
      return { issueIndex: header.indexOf(extra[0]), long: false, fields: fields2 };
  }
  if (fields2.lastIndexOf("issue") !== issueIndex) throw Error(periodText.duplicate);
  const long = fields2.includes("label") && fields2.includes("raw");
  if (long && fields2.includes(void 0)) throw Error(periodText.invalidHeader);
  if (long && new Set(fields2).size !== fields2.length) throw Error(periodText.duplicate);
  if (!long && groups.length !== 1) throw Error(periodText.charts);
  if (!long && header.length < 2) throw Error(periodText.missingLabel);
  return { issueIndex, long, fields: fields2 };
}
function parsePeriods(groups, text2, first) {
  if (!groups.length || !Number.isSafeInteger(first) || first <= 0 || first > 999999999)
    throw Error(periodText.first);
  const [header, ...rows] = parseRecords(text2);
  const { issueIndex, long, fields: fields2 } = periodColumns(groups, header);
  const periods = /* @__PURE__ */ new Map();
  for (const [i, row] of rows.entries()) {
    if (row.length !== header.length) throw Error(periodText.width(i + 2));
    if (!/^[1-9]\d{0,8}$/.test(row[issueIndex])) throw Error(periodText.issue(i + 2));
    const issue = Number(row[issueIndex]);
    if (!long && periods.has(issue)) throw Error(periodText.repeatedIssue(issue));
    const charts = periods.get(issue) || groups.map(() => []);
    periods.set(issue, charts);
    if (periods.size > 24) throw Error(periodText.limit);
    if (long) {
      const cell = (key3) => row[fields2.indexOf(key3)];
      const chart2 = cell("chart") ?? (groups.length === 1 ? "1" : "");
      const target = charts[Number(chart2) - 1];
      if (!/^[1-9]\d*$/.test(chart2) || !target) throw Error(periodText.chart(i + 2));
      target.push({
        label: cell("label"),
        raw: cell("raw"),
        unit: cell("unit"),
        metric: cell("metric"),
        time: cell("time")
      });
    } else {
      header.forEach((label, j) => {
        if (j !== issueIndex) charts[0].push({ label, raw: row[j] });
      });
    }
  }
  if (!periods.size) throw Error(periodText.noRows);
  return [...periods].sort(([a], [b]) => a - b).map(([issue, charts], index2) => {
    if (issue !== first + index2) throw Error(periodText.gap(first, first + index2));
    return {
      issue,
      groups: groups.map((group, i) => {
        const plan = reconcileImport(group, charts[i]);
        const place = periodText.place(issue, i + 1);
        const conflict2 = plan.conflicts[0];
        if (conflict2) throw Error(place + conflict2.label + " " + conflict2.reason);
        if (plan.additions.length) throw Error(place + periodText.added(plan.additions[0].label));
        if (plan.missing.length) throw Error(place + periodText.missing(plan.missing[0].label));
        const rows2 = group.rows.slice();
        for (const { index: index3, raw } of plan.matches)
          rows2[index3] = { ...rows2[index3], raw, value: raw ? numeric(raw) : null };
        return { ...group, rows: rows2 };
      })
    };
  });
}

// src/collection/snapshot.ts
var layoutData = /^data-(?:value|previous|total|x|folio-(?:bars|trend|metric|aggregate|issue|bind|item|for|key|static)|vcp-(?:style|preset|title|accent|grid|metric|mode|movement|number|soul|track))$/;
function plainFrame(engine, frame) {
  const root = engine.staticCard(frame.source, frame.page, true);
  for (const node of [root, ...root.querySelectorAll("*")])
    for (const name of node.getAttributeNames())
      if (name.startsWith("data-") && !layoutData.test(name)) node.removeAttribute(name);
  const visible = root.cloneNode(true);
  for (const node of visible.querySelectorAll("style")) node.remove();
  if (!visible.textContent?.trim() && !visible.querySelector("svg,img[src],hr"))
    throw Error("这张卡需要脚本或外部资源，无法保存可阅读的静态副本。");
  const personal = frame.personal && !/@import|(?:url|image|image-set|src)\s*\(|\\|\/\*/i.test(frame.personal.css) ? { label: frame.personal.label, css: frame.personal.css } : void 0;
  return {
    root,
    frame: { source: root.outerHTML, override: frame.override || "", personal, streaming: false, page: false }
  };
}

// src/collection/backup-data.ts
var archiveFormat = "dsh-folio-backup";
var changed4 = "DSH 中的记录已变化，请重新核对后再试。";
var limit = 64 * 1024 * 1024;
var tooLarge = "单份备份最多 64 MiB、5000 条记录，请缩小备份范围。";
var bad = "文件有误或内容损坏，请重新选择画页备份。";
var validDate = (n) => Number.isSafeInteger(n) && n > 0 && n <= 864e13;
var digest2 = (s) => typeof s === "string" && /^[a-z0-9]{1,7}-[a-z0-9]{1,7}$/.test(s);
function validate(record) {
  if (!record || typeof record.id !== "string" || !/^[\w-]{1,80}$/.test(record.id) || !validDate(record.created) || typeof record.source !== "string" || !record.source.trim())
    throw Error(bad);
}
function cleanTemplate(record, engine) {
  validate(record);
  if (!template(record)) throw Error(bad);
  const { id, name, category, created, source } = record;
  return {
    id,
    name,
    category,
    created,
    source: engine ? engine.staticCard(source, false, true).outerHTML : source
  };
}
function cleanEdition(record, engine) {
  validate(record);
  if (!snapshot(record)) throw Error(bad);
  const {
    id,
    series,
    issue,
    created,
    origin,
    branch,
    template: template2,
    parent,
    parentIssue,
    rootIssue,
    title,
    summary: summary2,
    override,
    personal,
    source
  } = record;
  return {
    id,
    series,
    issue,
    created,
    origin: origin && { node: origin.node, stamp: origin.stamp },
    branch,
    template: template2,
    parent,
    parentIssue,
    rootIssue,
    title,
    summary: summary2,
    override,
    personal: personal && { label: personal.label, css: personal.css },
    source: engine ? engine.staticCard(source, false).outerHTML : source
  };
}
function star(scope, id) {
  if (!scope || !digest2(scope) || !digest2(id)) throw Error(bad);
  return { scope, id };
}
function key2({ namespace, scope, id }) {
  return JSON.stringify([namespace, scope, id]);
}
async function recordsAtRevision(store, signal, selected) {
  const namespaces = ["templates", "editions", "stars"].filter(
    (name) => !selected || selected[name] !== void 0
  );
  if (!namespaces.length) return store.vaultRead({ op: "revision" }, signal);
  const groups = await Promise.all(
    namespaces.map((namespace) => store.vaultRead({ op: "list", namespace, values: true }, signal))
  );
  signal.throwIfAborted();
  const revision = groups[0].revision;
  if (groups.some((group) => group.revision !== revision)) throw Error(changed4);
  return { revision, entries: groups.flatMap((group) => group.entries) };
}
async function inventory(store, signal, selected) {
  const { revision, entries } = await recordsAtRevision(store, signal, selected);
  const records = { templates: [], editions: [], stars: [] };
  let damaged2 = 0;
  for (const { namespace, scope, id, value } of entries) {
    try {
      if (namespace === "stars") {
        if (value !== true) throw Error(bad);
        records.stars.push(star(scope, id));
      } else if (namespace === "templates") {
        const row = cleanTemplate(value);
        if (scope !== void 0 || id !== row.id) throw Error(bad);
        records.templates.push(row);
      } else {
        const record = cleanEdition(value);
        if (!scope || !digest2(scope) || id !== record.id) throw Error(bad);
        records.editions.push({ scope, record });
      }
    } catch {
      damaged2++;
    }
  }
  return { revision, records, damaged: damaged2 };
}
async function checkRevision(store, revision, signal) {
  const current2 = await store.vaultRead({ op: "revision" }, signal);
  if (current2.revision !== revision) throw Error(changed4);
}
function count(data) {
  return data.works.length + data.editions.length + data.templates.length + data.stars.length;
}
async function scanCopies(store, works, signal, visit, previewRevision) {
  let revision = previewRevision;
  async function read2(start, end) {
    signal.throwIfAborted();
    let result;
    try {
      result = await store.readBatch(works.slice(start, end), signal);
    } catch (error) {
      if (previewRevision === void 0 || !isDamaged(error)) throw error;
      if (end - start > 1) {
        const split = Math.floor((start + end) / 2);
        await read2(start, split);
        await read2(split, end);
      }
      return;
    }
    revision ??= result.revision;
    if (revision !== result.revision) throw Error(changed4);
    for (let i = 0; i < result.frames.length; i++) {
      signal.throwIfAborted();
      await visit(start + i, result.frames[i]);
    }
  }
  for (let i = 0; i < works.length; i += copyBatchSize) await read2(i, Math.min(works.length, i + copyBatchSize));
}
async function payloadSize(store, items, records, signal) {
  const bytes = (record) => new Blob([JSON.stringify(record)]).size;
  let total = 0;
  for (const row of records.editions) total += bytes(row.record);
  for (const row of records.stars) total += bytes(row);
  for (const row of records.templates) total += bytes(row);
  await scanCopies(store, items, signal, (index2, frame) => {
    total += bytes(items[index2]) + bytes(frame);
  });
  return total;
}
async function createBackup(store, items, records, linked, signal) {
  const created = Date.now();
  const empty = () => ({
    format: archiveFormat,
    version: 2,
    created,
    works: [],
    templates: [],
    editions: [],
    stars: []
  });
  const parts = [];
  let archive = empty();
  const overhead = new Blob([JSON.stringify(archive)]).size;
  let bytes = overhead;
  function flush() {
    if (!count(archive)) return;
    const blob = new Blob([JSON.stringify(archive)], { type: "application/json;charset=utf-8" });
    if (blob.size > limit) throw Error(tooLarge);
    parts.push({ blob, count: count(archive) });
    archive = empty();
    bytes = overhead;
  }
  function append(group, record) {
    signal.throwIfAborted();
    const size = new Blob([JSON.stringify(record)]).size;
    if (size + overhead > limit) throw Error("单条记录超过 64 MiB，无法完整备份。");
    if (count(archive) >= 5e3 || bytes + size + (archive[group].length ? 1 : 0) > limit) flush();
    bytes += size + (archive[group].length ? 1 : 0);
    const rows = archive[group];
    rows.push(record);
  }
  await scanCopies(store, items, signal, (index2, frame) => {
    const work = items[index2];
    append("works", { work: linked ? work : detachWork(work), frame });
  });
  for (const record of records.templates) append("templates", record);
  for (const record of records.editions) append("editions", record);
  for (const record of records.stars) append("stars", record);
  flush();
  if (!parts.length) throw Error("请先选择要备份的内容。");
  return { created, parts };
}
function parse(raw) {
  let file;
  try {
    file = JSON.parse(raw);
  } catch {
    throw Error(bad);
  }
  if (file?.format !== archiveFormat || file.version !== 2)
    throw Error("不支持这种文件，请使用画页导出的 JSON 备份。");
  const fields2 = ["format", "version", "created", "works", "templates", "editions", "stars"];
  if (Object.keys(file).some((field) => !fields2.includes(field))) throw Error(bad);
  if (!Array.isArray(file.stars) || !validDate(file.created) || !Array.isArray(file.works) || !Array.isArray(file.editions) || !Array.isArray(file.templates) || !count(file))
    throw Error(bad);
  if (count(file) > 5e3) throw Error(tooLarge);
  return file;
}
var equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
function sameRecords(before, after) {
  if (before.length !== after.length) return false;
  const records = new Set(before.map((item) => JSON.stringify(item)));
  return after.every((item) => records.delete(JSON.stringify(item)));
}
async function checkSelection(store, works, damaged2, selected, recordsRevision, signal) {
  const current2 = await store.listWithStatus(false);
  const byId = new Map(current2.works.map((work) => [work.id, work]));
  if (damaged2 !== void 0 && (current2.damaged !== damaged2 || current2.works.length !== works.length) || works.some((work) => workVersion(work) !== workVersion(byId.get(work.id))))
    throw Error("作品库已变化，请核对作品后重新导出。");
  if (current2.revision !== recordsRevision && (selected.templates || selected.editions || selected.stars)) {
    const { revision, records } = await inventory(store, signal, selected);
    if (revision !== current2.revision || selected.templates && !sameRecords(selected.templates, records.templates) || selected.editions && !sameRecords(selected.editions, records.editions) || selected.stars && !sameRecords(selected.stars, records.stars))
      throw Error(changed4);
  }
  await checkRevision(store, current2.revision, signal);
}
async function planRestore(store, file, engine, signal) {
  if (file.size > limit) throw Error(tooLarge);
  const input = parse(await file.text());
  signal.throwIfAborted();
  const { works: saved, occupied, revision } = await store.restoreIndex(signal);
  const existing = await recordsAtRevision(store, signal, {
    templates: input.templates.length ? input.templates : void 0,
    editions: input.editions.length ? input.editions : void 0,
    stars: input.stars.length ? input.stars : void 0
  });
  if (revision !== existing.revision) throw Error(changed4);
  const savedEntries = new Map(existing.entries.map((entry2) => [key2(entry2), entry2]));
  let last = performance.now();
  async function checkpoint() {
    if (performance.now() - last > 40) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      last = performance.now();
    }
    signal.throwIfAborted();
  }
  const ids = /* @__PURE__ */ new Set();
  const result = { created: input.created, rows: [], works: [], writes: [], revision };
  function claim(key3) {
    if (ids.has(key3)) throw Error("文件中有重复标识，请重新导出。");
    ids.add(key3);
  }
  function stage(label, destination, row, clean) {
    const target = key2(destination);
    claim(target);
    const prior = savedEntries.get(target);
    if (!prior) {
      result.writes.push({ ...destination, op: "put", value: row });
      result.rows.push({ label, state: "新增" });
      return;
    }
    let same = false;
    try {
      same = equal(row, clean(prior.value, engine));
    } catch {
    }
    result.rows.push({ label, state: same ? "相同" : "冲突" });
  }
  function cleanFrame(value) {
    return plainFrame(engine, snapshot2(value)).frame;
  }
  const compare = [];
  const byId = new Map(saved.map((work) => [work.id, work]));
  const sources = workIndex(saved);
  for (const item of input.works) {
    await checkpoint();
    if (!item) throw Error(bad);
    const work = metadata(item.work);
    claim(work.id);
    const frame = cleanFrame(item.frame);
    const label = "作品 · " + work.title;
    const conflict2 = byId.get(work.id);
    if (conflict2 || occupied(work) || sources.has(work)) {
      const row = { label, state: "冲突" };
      result.rows.push(row);
      if (conflict2 && equal(conflict2, work)) compare.push({ work: conflict2, frame, row });
    } else {
      sources.add(work);
      result.works.push({ work, frame });
      result.rows.push({ label, state: "新增" });
    }
  }
  await scanCopies(
    store,
    compare.map((item) => item.work),
    signal,
    async (i, body) => {
      await checkpoint();
      try {
        if (equal(cleanFrame(body), compare[i].frame)) compare[i].row.state = "相同";
      } catch {
      }
    },
    revision
  );
  for (const value of input.templates) {
    await checkpoint();
    const t = cleanTemplate(value, engine);
    stage("模板 · " + t.name, { namespace: "templates", id: t.id }, t, cleanTemplate);
  }
  for (const value of input.editions) {
    await checkpoint();
    if (!value || !digest2(value.scope)) throw Error(bad);
    const row = cleanEdition(value.record, engine);
    const title = "期次 · " + editionTitle(row.title, row.issue, row.branch);
    stage(title, { namespace: "editions", scope: value.scope, id: row.id }, row, cleanEdition);
  }
  for (const item of input.stars) {
    await checkpoint();
    if (!item) throw Error(bad);
    const value = star(item.scope, item.id);
    stage("星标 · " + value.id, { namespace: "stars", ...value }, true, (flag) => flag);
  }
  await checkRevision(store, revision, signal);
  return result;
}
async function restore(store, plan, signal) {
  signal.throwIfAborted();
  if (!plan.works.length && !plan.writes.length) return;
  await checkRevision(store, plan.revision, signal);
  await store.addMany(plan.works, signal, { revision: plan.revision, changes: plan.writes });
}
export {
  CardRegistry,
  CollectionStore,
  Library,
  MessageCursor,
  VaultConflict,
  bareChart,
  checkSelection,
  createBackup,
  detachWork,
  existingWork,
  filterWorks,
  initialFilter,
  inventory,
  locateWork,
  markRegions,
  movePosterCard,
  nameFor,
  needsScript,
  normalizeTerm,
  originOf,
  parsePeriods,
  parseTable,
  payloadSize,
  planRestore,
  posterLayout,
  posterLimit,
  posterMaxGap,
  prepareSearch,
  readings,
  reconcileImport,
  renderRegion,
  requestRevision,
  requestedTheme,
  restore,
  revisionWork,
  rowReading,
  sameOrigin,
  scanPageEnd,
  splitVcpText,
  stagePage,
  stageScale,
  stageSwipe,
  targets,
  trendMetrics,
  trendPaths,
  trendSeries,
  validateRegion,
  validateSuggestion,
  vaultCommit,
  vaultRead,
  watchVault,
  workIndex,
  workLabel,
  workName,
  workReference,
  workSearchKey,
  workSeries,
  workTags
};
