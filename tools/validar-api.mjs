// Amplify inyecta la salida VeredictoUrl de la pila en el entorno de compilación.
// La etapa $default no lleva prefijo. Evitar publicar una URL local o de otra región.
const url = process.env.VITE_VEREDICTO_URL ?? ''
if (!/^https:\/\/[a-z0-9]+\.execute-api\.us-east-2\.amazonaws\.com\/veredicto$/.test(url)) {
  console.error('VITE_VEREDICTO_URL debe ser la salida HTTPS VeredictoUrl de la pila en us-east-2.')
  process.exitCode = 1
}
