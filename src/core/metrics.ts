import type { Series } from './series.ts'

export function number(n: number) {
  if (Number.isSafeInteger(n)) return String(n)
  const abs = Math.abs(n)
  if (abs >= 1e12 || (abs > 0 && abs < 1e-5)) return n.toExponential(5).replace(/\.?0+e/, 'e')
  return String(Number(n.toPrecision(10)))
}
export function signed(n: number) {
  return (n > 0 ? '+' : '') + number(n)
}
export function percentage(n: number, sign = false) {
  const rounded = Math.abs(n) >= 0.01 && Math.abs(n) < 1e9 ? Number(n.toFixed(2)) : n
  return sign ? signed(rounded) : number(rounded)
}
export function amount(value: string, unit: string) {
  return value + (unit && unit !== '%' ? ' ' : '') + unit
}
export const temperature = /°[CF]|℃|℉|摄氏|华氏/i
const nonAdditive =
  /[%％‰]|均值|平均|人均|比例|占比|中位|比率|百分|完成率|增速|温度|速度|指数|单价|率$|average|mean|ratio|percent/i

export function additive(group: Series) {
  const { metric, unit, sum, target } = group
  return (
    sum &&
    target === undefined &&
    !temperature.test(unit + metric) &&
    !nonAdditive.test(unit) &&
    !nonAdditive.test(metric)
  )
}

// Sum the shortest decimal representations in integral units. This avoids
// reporting phantom movement for 0.1 + 0.2 versus 0.3 or cancelling large terms.
export function totals(rows: Iterable<readonly [number, number]>): [number, number, number] {
  let scale = 0,
    left = 0n,
    right = 0n
  function units(n: number) {
    const [digits = '', exponent] = n.toString().split('e')
    const places = (digits.split('.')[1]?.length || 0) - Number(exponent || 0)
    if (places > scale) {
      const factor = 10n ** BigInt(places - scale)
      left *= factor
      right *= factor
      scale = places
    }
    return BigInt(digits.replace('.', '')) * 10n ** BigInt(scale - places)
  }
  for (const [a, b] of rows) {
    // units() can rescale the accumulated values. Compute it before +=.
    const first = units(a)
    left += first
    const second = units(b)
    right += second
  }
  const scaled = (n: bigint) => Number(n + 'e-' + scale)
  return [scaled(left), scaled(right), scaled(right - left)]
}

export function difference(before: number, after: number) {
  if (Number.isSafeInteger(before) && Number.isSafeInteger(after)) return after - before
  return totals([[before, after]])[2]
}
