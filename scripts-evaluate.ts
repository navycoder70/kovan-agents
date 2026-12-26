import {writeFileSync} from 'node:fs'
import {evaluate} from './src/evaluate'
const result=evaluate()
writeFileSync('docs/benchmark.json',JSON.stringify(result,null,2)+'\n')
console.table(result.summary)
console.log('Matched scenarios',result.cohort)
