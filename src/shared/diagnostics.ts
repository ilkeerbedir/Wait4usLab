import { assignedNames, shapeProblem } from './lexer'
import type { Diagnostic } from './types'

/** What an engine reports about an error. */
export interface EngineError { id: string; message: string; stack: { file: string; line: number; column: number }[] }

// Messages of MATLAB and Octave -> Turkish. $1, $2... are captured parts. The first matching rule wins.
const RULES: [RegExp, string][] = [
  // unknown names
  [/Unrecognized function or variable '(.+?)'|Undefined function or variable '(.+?)'|Undefined function '(.+?)' for input|^'(.+?)' undefined/, '$1 tanımlı değil. Önce değer vermeyi unutmuş olabilirsin ya da yazımı farklıdır. Büyük ve küçük harf ayrı sayılır.'],
  // sizes
  [/Incorrect dimensions for matrix multiplication|Inner matrix dimensions must agree|operator \*: nonconformant arguments \(op1 is (\d+)x(\d+), op2 is (\d+)x(\d+)\)/, '* matris çarpımıdır ve bu boyutlarla yapılamaz. Elemanları tek tek çarpmak için .* kullanılır.'],
  [/operator ([+\-./\\^&|=<>!~]+): nonconformant arguments \(op1 is (\d+)x(\d+), op2 is (\d+)x(\d+)\)/, 'Boyutlar uyuşmuyor: soldaki $2x$3, sağdaki $4x$5. $1 işlemi için ikisi aynı boyutta olmalı.'],
  [/Arrays have incompatible sizes for this operation|Matrix dimensions must agree/, 'Boyutlar uyuşmuyor. Bu işlem için iki dizi aynı boyutta olmalı.'],
  [/Dimensions of arrays being concatenated are not consistent|(?:vertical|horizontal) dimensions mismatch/, 'Köşeli parantez içindeki parçaların boyutları birbirine uymuyor. Alt alta gelen satırlarda aynı sayıda eleman olmalı.'],
  [/Unable to perform assignment because|In an assignment|^=: nonconformant arguments|A\(I\) = X|number of elements in I and B must be the same/, '= işaretinin iki yanındaki eleman sayısı farklı. Kaç yere kaç değer koyduğunu say.'],
  [/Matrix must be square|argument must be a square matrix|must be a square matrix/, 'Bu işlem kare matris ister, yani satır ve sütun sayısı aynı olmalı.'],
  // indices
  [/Index in position (\d+) exceeds array bounds\.? *\(?(?:Index )?must not exceed (\d+)/, 'Dizinin sınırını aştın: $1. indeks en fazla $2 olabilir.'],
  [/Index exceeds the number of array elements(?:\. Index must not exceed (\d+)| \((\d+)\))?|Index exceeds (?:matrix dimensions|array bounds)/, 'Dizinin sınırını aştın, istediğin sırada eleman yok. numel ile kaç eleman olduğuna bak.'],
  [/(?:^|\s)(?:index )?(?:\w+)?\s?\((?:_,)?(\d+)(?:,_)?\): out of bound (\d+)/, 'Dizinin sınırını aştın: $1. eleman istendi, ama en fazla $2 var.'],
  [/out of bound/, 'Dizinin sınırını aştın, istediğin sırada eleman yok.'],
  [/Array indices must be positive integers|Subscript indices must|subscripts must be either integers 1 to|index \(.*\): out of bound; value 0/, 'İndeks 1, 2, 3 gibi bir tam sayı olmalı. MATLAB’da saymaya 0’dan değil 1’den başlanır.'],
  // calls
  [/Not enough input arguments|^Invalid call to (\w+)/, 'Fonksiyona eksik ya da fazla değer verildi. Parantezin içini kontrol et.'],
  [/Too many input arguments|called with too many inputs/, 'Fonksiyona beklediğinden çok değer verdin.'],
  [/Too many output arguments|called with too many outputs|value on the right hand side of the assignment not defined/, 'Fonksiyondan verdiğinden çok sonuç isteniyor.'],
  [/Output argument "(.+?)" .*not assigned|Output argument '(.+?)' is not assigned|'(.+?)' undefined in return|element number \d+ undefined in return list/, 'Fonksiyon sonucunu vermeden bitti. Çıktı değişkenine değer atadığından emin ol.'],
  // types
  [/binary operator '(.+?)' not implemented for '(.+?)' by '(.+?)' operations/, '$1 işlemi $2 ile $3 arasında yapılamaz.'],
  [/Operator '(.+?)' is not supported for operands of type '(.+?)'|Undefined operator '(.+?)' for input arguments of type '(.+?)'/, '$1 işlemi $2 türüyle yapılamaz.'],
  [/Unrecognized field name "(.+?)"|Reference to non-existent field '(.+?)'|invalid use of undefined value|structure has no member '(.+?)'/, 'Bu kayıtta öyle bir alan yok. Alan adını kontrol et.'],
  // things that need a keyboard
  [/reading user-input failed|Support for user input is required|input.*not available on this platform/i, 'input burada çalışmaz, çünkü kod soru sormadan çalıştırılır. Değeri doğrudan koda yaz.'],
  // syntax, the text of MATLAB
  [/At least one END is missing/, 'end eksik. Her if, for, while ve switch bir end ile kapanır.'],
  [/Illegal use of reserved keyword "(.+?)"/, '$1 burada olamaz. Fazladan bir end yazılmış ya da bir blok erken kapanmış olabilir.'],
  [/Character vector is not terminated properly|String is not terminated properly/, 'Tırnak açılmış ama aynı satırda kapanmamış.'],
  [/Incorrect use of '=' operator|invalid constant left hand side of assignment|The expression to the left of the equals sign is not a valid target/, '= değer atar ve soluna yalnızca bir değişken gelir. Karşılaştırmak için == yaz.'],
  [/Unbalanced or unexpected parenthesis or bracket|missing or unbalanced delimiters|Mismatched delimiter/, 'Bu satır çözülemedi. Parantezleri say, bir de * gibi unutulmuş bir işlem işareti ara.'],
  [/Invalid text character|invalid character/, 'MATLAB’ın tanımadığı bir karakter var. Eğik tırnak ya da adın içinde Türkçe harf olabilir.'],
  [/Invalid use of operator|Unexpected MATLAB operator/, 'Bir işlem işaretinin yanı boş kalmış ya da iki işaret art arda gelmiş.'],
  [/Unexpected MATLAB expression|Invalid expression/, 'Bu satır çözülemedi. İki değerin arasında bir işlem işareti, virgül ya da parantez eksik olabilir.'],
  [/used as function in command style expression/, 'Bu satır bir komut gibi okundu. Eşittir ya da işlem işareti eksik olabilir.'],
  [/syntax error|parse error/, 'Bu satır MATLAB kurallarına uymuyor. İşaretin gösterdiği yerin hemen soluna bak.'],
  [/out of memory|exceeds maximum array size|dimension too large/i, 'İstenen dizi belleğe sığmayacak kadar büyük.'],
  [/max_recursion_depth|Maximum recursion limit/, 'Fonksiyon kendini durmadan çağırıyor. Bir durma koşulu gerekir.']
]

export function translate(message: string): string | null {
  for (const [re, tr] of RULES) {
    const m = re.exec(message)
    if (!m) continue
    const found = m.slice(1).filter(x => x !== undefined)
    return tr.replace(/\$(\d)/g, (_, i: string) => found[+i - 1] ?? '')
  }
  return null
}

export const isSyntaxError = (e: EngineError): boolean => e.id === 'Octave:parse-error' || /^(?:Error: )?File: .*Line: \d+ Column: \d+/s.test(e.message) || /^parse error/.test(e.message)

/** Finds the line, explains the error and keeps the engine's own words. `file` is the name of the user's file. */
export function toDiagnostic(e: EngineError, code: string, file: string, given: string[] = []): Diagnostic {
  const lines = code.split('\n'), inside = (l: number, c: number): { line: number; column: number } => ({ line: Math.min(Math.max(l, 1), lines.length), column: Math.max(c, 1) })
  let message = e.message.trim(), at = { line: 0, column: 1 }
  if (isSyntaxError(e)) {
    const m = /Line: (\d+) Column: (\d+)\s*/.exec(message), o = /near line (\d+), column (\d+)/.exec(message)
    at = m ? inside(+m[1], +m[2]) : o ? inside(+o[1], +o[2]) : at
    message = message.replace(/^(?:Error: )?File: .*?Line: \d+ Column: \d+\s*/s, '').replace(/ near line \d+, column \d+ in file .*?\.m/s, '').replace(/\n+/g, '\n').trim()
    const p = shapeProblem(code)
    if (p) return { line: p.line, column: p.column, message, tr: p.tr }
    // Octave notices a mistake at the end of a line only on the next one
    if (o && +o[2] <= 1 && at.line > 1 && !/^\s*\^/m.test(message)) at = inside(at.line - 1, 1)
  } else {
    const s = e.stack.find(s => s.file === file)
    if (s) at = inside(s.line, s.column)
    message = message.replace(/ near line \d+, column \d+$/, '')
  }
  let tr = translate(message)
  const name = /^(?:Unrecognized function or variable|Undefined function or variable|Undefined function)? ?'(\w+)'/.exec(message)?.[1]
  if (name) {
    const col = lines[at.line - 1]?.search(new RegExp(`\\b${name}\\b`)) ?? -1
    if (col >= 0) at.column = col + 1
    const near = [...assignedNames(code), ...given].find(n => n !== name && n.toLowerCase() === name.toLowerCase())
    if (given.includes(name) && /(^|[;,\n])\s*clear\b/.test(code)) tr = `${name} hazır geliyordu, ama kodundaki clear satırı onu sildi. O satırı kaldır.`
    else if (near) tr = `${name} tanımlı değil, ama ${near} var. Büyük ve küçük harf ayrı sayılır.`
  }
  return { ...at, message, tr }
}
