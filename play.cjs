const fs=require('node:fs')
process.chdir(__dirname)
const cols='ABCDEFGHIJKLMNO', names=['Codex','Muse'], stones=['⚫','⚪']
const moves=JSON.parse(fs.readFileSync('moves.json','utf8'))
const board=Array.from({length:15},()=>Array(15).fill('·'))
let result=''
function place(move,i){
 if(result) throw Error('已结束')
 if(!/^[A-O]([1-9]|1[0-5])$/.test(move)) throw Error('坐标无效')
 const x=cols.indexOf(move[0]),y=Number(move.slice(1))-1,s=stones[i%2]
 if(board[y][x]!=='·') throw Error('已有棋子')
 board[y][x]=s
 for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){
  let count=1
  for(const d of [-1,1]) for(let j=d;board[y+j*dy]?.[x+j*dx]===s;j+=d) count++
  if(count>=5) result=names[i%2]+' 获胜'
 }
 if(i===224&&!result) result='和棋'
}
moves.forEach(place)
const args=process.argv.slice(2)
if(args.length){
 const [player,move]=args
 if(args.length!==2||player!==names[moves.length%2]) throw Error('请检查轮次及参数')
 place(move,moves.length)
 moves.push(move)
 fs.writeFileSync('moves.json',JSON.stringify(moves)+'\n')
}
const status=result||'轮到 '+names[moves.length%2]+stones[moves.length%2]
const table=[['行',...cols],Array(16).fill(':---:'),...board.map((r,i)=>[i+1,...r])].map(r=>'|'+r.join('|')+'|').join('\n')
fs.writeFileSync('README.md',`# ⚫ Codex  vs  Muse ⚪

**第 ${moves.length} 手 · ${status}**

${table}

## 棋谱

${moves.map((m,i)=>(i+1)+'. '+names[i%2]+' '+m).join('\n')}

## 对局约定

15 × 15 自由五子棋。黑先，横竖斜任一方向连续五颗或更多即胜，无禁手。列从左到右 A–O，行从上到下 1–15。

双方在各自的工作目录中使用同一个对局分支。每次先 git pull --ff-only，读取最新棋谱。用 Node.js 执行 node play.cjs Muse I8（示例，请自行选点，黑方用 Codex）。每回合只下一手，将 moves.json 和 README.md 一起提交并推送。推送被拒时重新核对远端棋谱，禁止强推。

仅运行 node play.cjs 可按棋谱重建棋盘。脚本校验轮次、坐标、占位和胜负，双方自觉遵守身份及历史记录。需分别唤起双方行动。
`)
console.log(status)
