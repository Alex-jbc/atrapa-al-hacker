import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

// El dominio de ejemplo solo se usa como cadena. No hacer peticiones a AWS.
const url = 'https://abc123def4.execute-api.us-east-2.amazonaws.com/veredicto'
for (const valor of ['', url.replace('https','http'), url.replace('east-2','east-1'),
  url+'/', url+'?dato=x', url.replace('/veredicto',''), 'https://localhost/veredicto', url]) {
  const r = spawnSync(process.execPath,['tools/validar-api.mjs'],{
    env:{...process.env,VITE_VEREDICTO_URL:valor},encoding:'utf8'
  })
  if (r.error) throw r.error
  assert.equal(r.status,valor===url ? 0 : 1,r.stderr)
  if(valor!==url) assert.match(r.stderr,/VITE_VEREDICTO_URL/)
}

const funcion = '.aws-sam/build/Veredicto'
const archivos = ['lambda_function.py','soluciones.json']
assert.deepEqual(readdirSync(funcion).sort(),archivos)
for (const archivo of archivos) {
  assert.deepEqual(readFileSync(join(funcion,archivo)),readFileSync(join('aws/veredicto',archivo)))
}
const soluciones = JSON.parse(readFileSync(join(funcion,'soluciones.json'),'utf8'))
const casos = JSON.parse(readFileSync('src/casos.json','utf8'))
assert.equal(casos.length,soluciones.length)
for (const [i,c] of casos.entries()) {
  const s=soluciones[i]
  assert.equal(new Set(s.proof).size,c.requiredEvidenceCount ?? 2)
  assert.ok(c.choices[s.answer])
  assert.equal(s.comparacion?.length ?? 0,i===0 ? 0 : 3)
  for(const ruta of s.proof) {
    const [dir,nombre] = ruta.split('/')
    assert.ok(c.rooms[dir]?.[nombre],ruta)
  }
}
const dist = readdirSync('dist',{recursive:true})
assert.ok(dist.includes('index.html'))
for (const nombre of dist) {
  assert.doesNotMatch(nombre,/(^|[\\/])(aws|\.env.*|soluciones\.json|.*\.py|.*\.map|template\.yaml)$/i)
  if (!/\.(html|js|css|json)$/.test(nombre)) continue
  const texto = readFileSync(join('dist',nombre),'utf8')
  for(const s of soluciones) assert.ok(!texto.includes(s.end),'Desenlace del servidor en '+nombre)
}
console.log('URL de Ohio, paquete de Lambda, tres expedientes y separación de dist OK.')
