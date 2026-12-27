import test from 'node:test'
import assert from 'node:assert/strict'
import { createCalculator, evaluateFormula, translateFormula } from '../src/modules/spreadsheet/engine/index.js'
import { toggleLock } from '../src/modules/spreadsheet/engine/parser/references.js'
import { registry } from '../src/modules/spreadsheet/engine/functions/registry.js'
import { createBook, reduceBook } from '../src/modules/spreadsheet/workbook/model.js'

const timestamp = Date.UTC(2024,0,1,12)
const workbook = createBook()
workbook.sheets[0].rows = { 0: ['1','10','Red'], 1: ['2','20','Blue'], 2: ['2','30','Red'] }
const calc = formula => evaluateFormula({ formula: '=' + formula, workbook, sheetId:1, address:'D1', timestamp })

// Each function has a typical input and a boundary, alternate mode or error.
const cases = [
  ['SUM(A1:A3)',5,'SUM(A4:A5)',0],
  ['PRODUCT(A1:B1)',10,'PRODUCT(C1:C3)',0],
  ['ABS(-9)',9,'ABS("x")','#VALUE!'],
  ['MOD(5,2)',1,'MOD(1,0)','#DIV/0!'],
  ['POWER(2,3)',8,'POWER(-1,0.5)','#NUM!'],
  ['SQRT(81)',9,'SQRT(-1)','#NUM!'],
  ['INT(3.8)',3,'INT(-3.1)',-4],
  ['ROUND(2.675,2)',2.68,'ROUND(-25,-1)',-30],
  ['ROUNDUP(1.21,1)',1.3,'ROUNDUP(-1.1,0)',-2],
  ['ROUNDDOWN(1.29,1)',1.2,'ROUNDDOWN(-1.9,0)',-1],
  ['CEILING(13,5)',15,'CEILING(-13,5)',-10],
  ['FLOOR(13,5)',10,'FLOOR(13,0)','#DIV/0!'],
  ['TRUNC(2.88,1)',2.8,'TRUNC(-2.88)',-2],
  ['AVERAGE(B1:B3)',20,'AVERAGE(C1:C3)','#DIV/0!'],
  ['MIN(A1:B3)',1,'MIN(C1:C3)',0],
  ['MAX(A1:B3)',30,'MAX(-2,-3)',-2],
  ['MEDIAN(B1:B3)',20,'MEDIAN(B1:B2)',15],
  ['MODE(A1:A3)',2,'MODE(B1:B3)','#N/A'],
  ['LARGE(B1:B3,2)',20,'LARGE(B1:B3,0)','#NUM!'],
  ['SMALL(B1:B3,2)',20,'SMALL(B1:B3,4)','#NUM!'],
  ['RANK(20,B1:B3)',2,'RANK(99,B1:B3)','#N/A'],
  ['RANK.EQ(2,A1:A3)',1,'RANK.EQ(2,A1:A3,1)',2],
  ['COUNT(A1:C3)',6,'COUNT(A4:A5)',0],
  ['COUNTA(A1:C3)',9,'COUNTA(A4:A6)',0],
  ['COUNTBLANK(A1:A4)',1,'COUNTBLANK(A1:A3)',0],
  ['COUNTIF(B1:B3,">=20")',2,'COUNTIF(C1:C3,"R*")',2],
  ['COUNTIFS(A1:A3,2,C1:C3,"Red")',1,'COUNTIFS(A1:A3,2,B1:B2,20)','#VALUE!'],
  ['SUMIF(C1:C3,"Red",B1:B3)',40,'SUMIF(A1:A3,3)',0],
  ['SUMIFS(B1:B3,A1:A3,2,C1:C3,"Red")',30,'SUMIFS(A1:A3,B1:B3,99)',0],
  ['AVERAGEIF(C1:C3,"Red",B1:B3)',20,'AVERAGEIF(B1:B3,99)','#DIV/0!'],
  ['AVERAGEIFS(B1:B3,A1:A3,2)',25,'AVERAGEIFS(B1:B3,A1:A3,4)','#DIV/0!'],
  ['TRUE()',true,'TRUE(1)','#VALUE!'],
  ['FALSE()',false,'FALSE(1)','#VALUE!'],
  ['IF(TRUE,1,D1)',1,'IF(FALSE,1/0,4)',4],
  ['IFS(FALSE,0,TRUE,2)',2,'IFS(FALSE,0)','#N/A'],
  ['AND(TRUE,TRUE)',true,'AND(1,0)',false],
  ['OR(FALSE,TRUE)',true,'OR(0,0)',false],
  ['NOT(FALSE)',true,'NOT("x")','#VALUE!'],
  ['IFERROR(1/0,7)',7,'IFERROR(2,1/0)',2],
  ['IFNA(MATCH(9,A1:A3,0),3)',3,'IFNA(1/0,0)','#DIV/0!'],
  ['VLOOKUP(2,A1:C3,2,FALSE)',20,'VLOOKUP(5,A1:C3,2,FALSE)','#N/A'],
  ['HLOOKUP(10,A1:B3,3,FALSE)',30,'HLOOKUP(1,A1:B3,4)','#REF!'],
  ['XLOOKUP(20,B1:B3,C1:C3)','Blue','XLOOKUP(7,A1:A3,C1:C3,"none")','none'],
  ['INDEX(A1:C3,2,3)','Blue','INDEX(A1:B2,3,1)','#REF!'],
  ['MATCH("Red",C1:C3,0)',1,'MATCH(25,B1:B3)',2],
  ['LEFT("abc",2)','ab','LEFT("abc",-1)','#VALUE!'],
  ['RIGHT("abc")','c','RIGHT("abc",0)',''],
  ['MID("abc",2,2)','bc','MID("abc",0,1)','#VALUE!'],
  ['LEN("Odia")',4,'LEN("")',0],
  ['TRIM("  A   B ")','A B','TRIM(" ")',''],
  ['UPPER("cat")','CAT','UPPER(22)','22'],
  ['LOWER("CAT")','cat','LOWER("")',''],
  ['PROPER("test name")','Test Name','PROPER("a-b")','A-B'],
  ['CONCAT(A1:B1)','110','CONCAT("")',''],
  ['CONCATENATE("A",2)','A2','CONCATENATE(TRUE,"")','TRUE'],
  ['TEXTJOIN("-",TRUE,A1:A4)','1-2-2','TEXTJOIN(",",FALSE,A3:A4)','2,'],
  ['SUBSTITUTE("foo","o","a")','faa','SUBSTITUTE("foo","o","a",2)','foa'],
  ['REPLACE("abc",2,1,"X")','aXc','REPLACE("abc",0,1,"X")','#VALUE!'],
  ['FIND("b","abc")',2,'FIND("A","abc")','#VALUE!'],
  ['SEARCH("A","abc")',1,'SEARCH("z","abc")','#VALUE!'],
  ['EXACT("a","a")',true,'EXACT("a","A")',false],
  ['VALUE("12%")',0.12,'VALUE("oops")','#VALUE!'],
  ['TEXT(0.25,"0%")','25%','TEXT(45292,"yyyy-mm-dd")','2024-01-01'],
  ['DATE(2024,1,1)',45292,'DATE(2023,13,1)',45292],
  ['TODAY()',45292,'TODAY(1)','#VALUE!'],
  ['NOW()',45292.5,'NOW(1)','#VALUE!'],
  ['DAY(TODAY())',1,'DAY(60)',29],
  ['MONTH(TODAY())',1,'MONTH(-1)','#NUM!'],
  ['YEAR(TODAY())',2024,'YEAR(0)',1900],
  ['TIME(12,0,0)',0.5,'TIME(-1,0,0)','#NUM!'],
  ['DAYS(9,2)',7,'DAYS(2,9)',-7],
  ['DATEDIF(DATE(2000,1,2),TODAY(),"Y")',23,'DATEDIF(2,1,"M")','#NUM!'],
  ['WEEKDAY(TODAY())',2,'WEEKDAY(TODAY(),2)',1],
  ['NETWORKDAYS(45292,45298)',5,'NETWORKDAYS(45292,45298,45292)',4],
  ['WORKDAY(45296,1)',45299,'WORKDAY(45292,-1)',45289],
  ['ROUND(PMT(8%/12,60,-200000),2)',4055.28,'PMT(0,10,-100)',10],
  ['PV(10%,1,0,-110)',100,'PV(0,10,-10)',100],
  ['FV(10%,1,0,-100)',110,'FV(0,10,-10)',100],
  ['NPER(10%,0,-100,110)',1,'NPER(0,-5,100)',20],
  ['SUBTOTAL(9,B1:B3)',60,'SUBTOTAL(999,A1:A3)','#VALUE!'],
  ['SUMPRODUCT(A1:A3,B1:B3)',110,'SUMPRODUCT(A1:A3,B1:B2)','#VALUE!'],
  ['ROW(A3)',3,'ROW()',1],
  ['COLUMN(B1)',2,'COLUMN()',4],
  ['ISNUMBER(A1)',true,'ISNUMBER("1")',false],
  ['ISTEXT(C1)',true,'ISTEXT(A4)',false],
  ['ISBLANK(A4)',true,'ISBLANK("")',false],
]
for (const [fn,result,edge,expected] of cases) test(fn, () => {
  for (const [expr,want] of [[fn,result],[edge,expected]]) {
    const actual = calc(expr)
    if (typeof want === 'number') assert.ok(Math.abs(actual-want)<1e-8,expr+' got '+actual)
    else assert.equal(actual,want,expr)
  }
})

test('every registered function has a test pair', () => {
  for (const name of registry.keys()) {
    assert.ok(cases.some(([normal,,edge]) => [normal,edge].every(expr => expr.includes(name+'('))), name)
  }
})

test('safe parsing, literal strings, precedence and formula errors', () => {
  assert.equal(calc('2+3*4^2'),50)
  assert.equal(calc('-2^2'),4)
  assert.equal(calc('IF(AVERAGE(B1:B3)>=20,"A"&1,"B")'),'A1')
  assert.equal(calc('IFERROR(1/0,2)+3'),5)
  assert.equal(calc('10%*200'),20)
  assert.equal(calc('D1+1'),'#CIRC!')
  assert.equal(calc('SUM(1,'),'#VALUE!')
  assert.equal(calc('WEBSERVICE("https://example.org")'),'#NAME?')
  assert.equal(calc('constructor("return 1")()'),'#VALUE!')
  assert.equal(calc('globalThis.x=1;alert(1)'),'#VALUE!')
  assert.equal(calc('IW1'),'#REF!')
  assert.equal(calc('A10001'),'#REF!')
})

test('translate mixed references, skipping strings and respecting locks', () => {
  const translate = formula => translateFormula({ formula, rowOffset:1,columnOffset:2 })
  assert.equal(translate('=$A1+B$1+$C$1+Sheet2!C1&"A1"'),'=$A2+D$1+$C$1+Sheet2!E2&"A1"')
  assert.equal(translate('=IV10000'),'=#REF!')
  let item = { text:'=A1', caret:3 }
  for (const expected of ['=$A$1','=A$1','=$A1','=A1']) {
    item = toggleLock(item.text,item.caret)
    assert.equal(item.text,expected)
  }
})

test('recalculate only dependencies including blanks and previous failures', () => {
  const calculate = createCalculator()
  const book = createBook()
  const row = ['1','=A1+C1','','=B1*2','=SUM(3,4)']
  book.sheets[0].rows[0] = row
  const recalc = () => calculate({ workbook:book,timestamp })
  assert.equal(recalc().evaluated,3)
  row[2]='10'
  const updated = recalc()
  assert.equal(updated.evaluated,2)
  assert.equal(updated.results[1][0][3],22)
  row[0]='=B1'
  assert.equal(recalc().results[1][0][3],'#CIRC!')
  row[0]='=1/0'
  assert.equal(recalc().results[1][0][3],'#DIV/0!')
  row[0]='3'
  assert.equal(recalc().results[1][0][3],26)
  assert.equal(recalc().evaluated,0)
})

test('rename, duplicate, delete, undo, redo and cross-sheet range references', () => {
  const calculate=createCalculator()
  let book=createBook()
  const act = (type, details={}) => { book=reduceBook(book,{ type,...details }) }
  const write = value => act('write',{ value,point:{r:0,c:0} })
  const output = () => calculate({ workbook:book,timestamp }).results[2][0][0]
  write('12')
  act('add')
  write('=SUM(Sheet1!A1:B2)')
  assert.equal(output(),12)
  act('duplicate')
  assert.equal(calculate({workbook:book,timestamp}).results[3][0][0],12)
  act('switch',{id:1})
  act('rename',{name:"Staff's Pay"})
  assert.equal(output(),12)
  act('clear',{range:{top:0,left:0,bottom:1,right:1}})
  assert.equal(output(),0)
  act('undo')
  act('remove')
  assert.equal(output(),'#REF!')
  act('undo')
  assert.equal(output(),12)
  act('redo')
  assert.equal(output(),'#REF!')
})

test('10,000 populated cells and a deep dependency chain', () => {
  const book=createBook(), calculate=createCalculator()
  const rows=book.sheets[0].rows
  for(let i=0;i<9999;i++) rows[i]={0:'=A'+(i+2)+'+1'}
  rows[9999]={0:'1'}
  assert.equal(calculate({workbook:book,timestamp}).results[1][0][0],10000)
  rows[9999][0]='2'
  assert.equal(calculate({workbook:book,timestamp}).results[1][0][0],10001)
})

test('aggregates recalculate on insertions, clearing and formula dependencies', () => {
  const book=createBook(), calculate=createCalculator()
  const rows=book.sheets[0].rows
  rows[0]={0:'=SUM(B1:B5000)'}
  for(let i=1;i<5000;i++) rows[i]={0:'1',1:'=A'+(i+1)+'*2'}
  const run = () => calculate({workbook:book,timestamp}).results[1][0][0]
  assert.equal(run(),9998)
  rows[0][1]='1'
  assert.equal(run(),9999)
  delete rows[0][1]
  assert.equal(run(),9998)
  rows[1][0]='3'
  assert.equal(run(),10002)
  rows[1][0]='=A1'
  assert.equal(run(),'#CIRC!')
})

test('criteria and lookup wildcard matching', () => {
  assert.equal(calc('COUNTIF(C1:C3,"?e*")'),2)
  assert.equal(calc('XLOOKUP("Bl*",C1:C3,B1:B3,"none",2)'),20)
})
