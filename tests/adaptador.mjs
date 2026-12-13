import assert from 'node:assert/strict'
const base = new URL(process.env.DEMO_URL || 'http://127.0.0.1:5174/')
assert.ok(['localhost','127.0.0.1'].includes(base.hostname))
for (const ruta of ['aws/veredicto/soluciones.json','dev/veredicto.py','.aws-sam/build/Veredicto/soluciones.json']) {
  const r = await fetch(new URL(ruta,base))
  assert.ok([403,404].includes(r.status),ruta+' '+r.status)
}
const enviar = (body, tipo='application/json') =>
  fetch(new URL('/veredicto',base),{method:'POST',headers:{'content-type':tipo},body})
assert.equal((await enviar('{}','text/plain')).status,415)
assert.equal((await enviar(' '.repeat(4097))).status,413)
const informe = {casoId:1,hipotesis:0,evidencias:['a','b','c']}
assert.equal((await enviar(JSON.stringify(informe))).status,400)
const res = await enviar(JSON.stringify({...informe,comparacion:['a','b','c']}))
assert.equal(res.status,200)
assert.equal((await res.json()).correcto,false)
console.log('Adaptador local, comparación obligatoria y rutas internas OK.')
