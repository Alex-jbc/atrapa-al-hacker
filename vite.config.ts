import { defineConfig, normalizePath } from 'vite'
import { execFile } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const adaptador = fileURLToPath(new URL('./dev/veredicto.py', import.meta.url))
const raiz = normalizePath(fileURLToPath(new URL('./', import.meta.url)))

export default defineConfig({
  // El navegador puede reutilizar el motor cuando solo cambia el juego.
  build: {
    rollupOptions: { output: { manualChunks: { phaser: ['phaser'] } } }
  },
  server: {
    fs: { deny: ['.env', '.env.*', '*.{crt,pem,key}', '**/.git/**', '**/.aws-sam/**', '**/*.zip', '**/*.docx',
      ...['aws/**','revision/**','tmp/**','dev/**','docs/*.md'].map(p=>raiz+p)] }
  },
  plugins: [{
    name: 'veredicto-local',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/veredicto', (req,res) => {
        if (req.url?.split('?')[0] !== '/') {
          res.statusCode = 404
          return res.end()
        }
        res.setHeader('Content-Type', 'application/json')
        const fallo = (codigo:number) => {
          res.statusCode = codigo
          res.end(JSON.stringify({error: 'No se pudo evaluar el informe'}))
        }
        if (req.method !== 'POST') return fallo(405)
        if (!req.headers['content-type']?.startsWith('application/json')) return fallo(415)
        let cuerpo = ''
        req.setEncoding('utf8')
        req.on('data', trozo => { if (cuerpo.length <= 4096) cuerpo += trozo })
        req.on('end', () => {
          if (cuerpo.length > 4096) return fallo(413)
          const python = process.env.PYTHON || (process.platform === 'win32' ? 'python' : 'python3')
          const hijo = execFile(python, ['-X', 'utf8', adaptador], {timeout: 8000, windowsHide: true}, (err, salida) => {
            if (err) {
              server.config.logger.error('Controlador local: ' + err.message)
              return fallo(503)
            }
            try {
              const respuesta = JSON.parse(salida)
              res.statusCode = respuesta.statusCode
              res.end(respuesta.body)
            } catch { fallo(502) }
          })
          hijo.stdin?.on('error', () => {}) // el callback de execFile informa del fallo
          hijo.stdin?.end(cuerpo)
        })
      })
    }
  }]
})
