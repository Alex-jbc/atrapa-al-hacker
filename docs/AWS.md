# Atrapa al hacker · Despliegue en AWS

La demo tiene tres expedientes. El navegador guarda la partida y envía únicamente el informe a la API. En desarrollo, Vite pasa ese informe a Python local. En producción, Amplify Hosting sirve el juego y API Gateway HTTP llama a Lambda. El paquete no despliega recursos por sí solo.

**En producción** · [Jugar en Amplify](https://main.dfyau3mddz1ki.amplifyapp.com/). La primera publicación corresponde a [8a2f8a4](https://github.com/Alex-jbc/atrapa-al-hacker/commit/8a2f8a41800f14edb9f629d6bdf7398e50f1af4b). Se validó la plantilla con SAM CLI 1.175.0 y se desplegó la pila `atrapa-al-hacker` en Ohio (`us-east-2`) con un conjunto de cambios de CloudFormation y un ZIP de Lambda en S3 privado.

### Actualizar el sitio existente

La rama de alojamiento `main` se publica manualmente. Un push a GitHub solo actualiza las fuentes. Para publicar otra versión en la misma dirección, ejecuta en PowerShell desde la raíz del repositorio con las dependencias instaladas:

```powershell
$env:VITE_VEREDICTO_URL='https://wkxug3zkdg.execute-api.us-east-2.amazonaws.com/veredicto'
npm run build:aws
if ($LASTEXITCODE -ne 0) { throw 'Falló la compilación' }
Compress-Archive -Path dist/* -DestinationPath juego-web.zip -Force
Remove-Item Env:VITE_VEREDICTO_URL
```

Publica `juego-web.zip` en la rama existente de Amplify Hosting y verifica el enlace. Conserva el ZIP de fuentes fuera del sitio. El archivo `amplify.yml` queda disponible para una futura conexión automática con GitHub.

Si cambia el controlador, vuelve a validar y empaquetar la función. Actualiza la misma pila con un artefacto nuevo y conserva `OrigenJuego=https://main.dfyau3mddz1ki.amplifyapp.com`. Si cambia la salida `VeredictoUrl`, actualiza el comando anterior y recompila el sitio.

## Estructura del proyecto

Trabaja desde el repositorio clonado o extrae el paquete de despliegue en un directorio privado. Abre una terminal en la carpeta que contiene package.json. Conserva la estructura relativa.

| Ruta | Propósito |
| --- | --- |
| aws/template.yaml | Plantilla SAM. Define la API HTTP, CORS, Lambda y la salida VeredictoUrl. |
| aws/veredicto/lambda_function.py | Punto de entrada lambda_function.lambda_handler. Usa la biblioteca estándar de Python. |
| aws/veredicto/soluciones.json | Reglas y desenlaces del servidor. El repositorio público permite leerlos. Se excluyen de dist. |
| tools/validar-api.mjs | Comprueba el endpoint de Ohio antes de compilar para Amplify. |
| amplify.yml | Instala dependencias, comprueba la variable pública, compila y publica dist. |
| package.json, package-lock.json | Scripts y versiones para npm ci. |
| tsconfig.json, vite.config.ts, index.html | Compilación estricta, configuración de Vite y entrada web. |
| src/servicios/veredicto.ts | Cliente HTTP del juego. Recibe una señal de cancelación de libreta.ts. |
| src/, public/assets/ | Motor, escenas, datos jugables y recursos WebP para el navegador. |
| dev/veredicto.py | Adaptador de desarrollo que llama al controlador sin usar AWS. |
| tests/ | Pruebas locales del backend y recorridos de navegador. |
| .env.example | Una URL pública vacía para desarrollo local. |
| docs/AWS.md, docs/Narrativa.md | Despliegue y guion de la campaña. |

No hay requirements.txt porque el controlador solo importa json y pathlib. La configuración samconfig.toml es local. Si SAM genera uno durante el despliegue, mantenlo en el entorno de trabajo. El backend incluye las respuestas del juego. Restringe el acceso a las fuentes cuando deban mantenerse privadas. Publica únicamente dist en el alojamiento web.

## Variables y parámetros

| Nombre | Dónde se configura | Valor |
| --- | --- | --- |
| VITE_VEREDICTO_URL | Amplify o entorno de compilación | URL HTTPS completa de la salida VeredictoUrl, incluida la ruta /veredicto. Sin barra final. Es visible en el navegador. |
| OrigenJuego | Parámetro de SAM | Origen HTTPS exacto de la rama o dominio de Amplify, sin ruta ni barra final. |
| PYTHON | Terminal local, opcional | Ejecutable de Python para Vite. Por defecto python en Windows y python3 en otros sistemas. |
| BROWSER, DEMO_URL | Pruebas opcionales | Por defecto msedge y http://127.0.0.1:5174/. |

En desarrollo basta con dejar VITE_VEREDICTO_URL vacía. Vite lee la variable al iniciar o compilar. Tras cambiarla reinicia el servidor o recompila. La compilación local sin URL muestra «API sin configurar» al enviar. Los secretos de AWS se gestionan fuera del proyecto y nunca se asignan a variables VITE_.

Amplify ejecuta `npm run build:aws`. Exporta la variable en el entorno del proceso antes de ejecutar este comando. Solo admite `https://<id>.execute-api.us-east-2.amazonaws.com/veredicto` para esta pila. Una URL con formato correcto todavía requiere una prueba de conexión desde el dominio real.

## 1. Verificar sin conexión a AWS

Utiliza Node.js 22.12 o posterior, npm y Python 3. Para SAM utiliza un entorno compatible con el runtime python3.13 de la plantilla. En PowerShell puedes fijar `$env:SAM_CLI_TELEMETRY='0'` para desactivar la telemetría de SAM.

```sh
npm ci
python -m unittest discover -s tests
npm run build
npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

Abre http://127.0.0.1:5174/. La libreta debe indicar «Ensayo local». En otra terminal, con Edge instalado, ejecuta las pruebas. Usan perfiles aislados y no modifican la partida del jugador.

```sh
npm test
node tests/adaptador.mjs
node tests/progreso.mjs
node tests/custodia.mjs
node tests/escenarios.mjs
```

El adaptador se ejecuta con el servidor de desarrollo. El comando npm run preview sirve los archivos compilados y carece de ese adaptador.

## 2. Contrato HTTP

| Método y ruta | Función |
| --- | --- |
| POST /veredicto | Recibe application/json. Devuelve la evaluación del informe. Etapa $default en API Gateway, evento HTTP v2. |
| OPTIONS /veredicto | API Gateway atiende la comprobación CORS del navegador para el origen autorizado, POST y content-type. |

No hay rutas de cuentas, guardado ni descarga de soluciones. El tiempo de espera de Lambda es de 5 segundos, la memoria de 128 MB y el cliente cancela a los 12 segundos. Una interrupción permite reintentar sin perder las evidencias.

Los índices casoId e hipotesis empiezan en cero. evidencias es una lista de rutas distintas sin barra inicial, sin importar el orden. comparacion es una lista ordenada de tres cadenas cuando corresponde.

| casoId | Caso | Evidencias | comparacion |
| --- | --- | --- | --- |
| 0 | El marcador corrupto | 2 | Se omite. |
| 1 | Una fila interminable | 3 | Obligatoria. Operación, número de reintentos y turno del primer reintento. Omitir la comparación devuelve 400. |
| 2 | El osito de miel | 3 | Obligatoria. Inicio del ensayo HH:MM, destino autorizado de V3 y hora del envío elegido HH:MM. |

Ejemplo de informe válido con una hipótesis equivocada

```json
{"casoId":0,"hipotesis":0,"evidencias":["cabina/operador.txt","arbitraje/acta.txt"]}
```

Respuesta HTTP 200

```json
{"correcto":false,"motivo":"hipotesis","mensaje":"Revisa las pruebas."}
```

Una respuesta correcta incluye correcto verdadero, motivo correcto y el desenlace en mensaje. Una decisión equivocada también devuelve 200. Los motivos de corrección son hipotesis, pruebas, operacion, reintentos, turno, ensayo, destino y envio.

Un formato inválido o pruebas duplicadas devuelven 400 con un campo error. El controlador rechaza otros métodos con 405 si llegan a la función. La API solo tiene la ruta POST y CORS. El adaptador local también devuelve 413 para informes de más de 4096 caracteres, 415 si falta el tipo JSON, 503 si Python falla y 502 si su respuesta no se puede leer.

## 3. Preparar la pila en local

Con SAM CLI y Python 3.13, desde la raíz, ejecuta estos pasos después de `npm run build`. La última prueba compara el contenido del paquete con el código fuente, revisa los tres expedientes y comprueba que los desenlaces no están en el frontend.

```sh
sam validate --lint --template-file aws/template.yaml --region us-east-2
sam build --template-file aws/template.yaml --region us-east-2
node tests/infraestructura.mjs
```

Si se usa uv en lugar de una instalación global, sustituye `sam` por `uvx --python 3.13 --from aws-sam-cli==1.175.0 sam`. La carpeta `.aws-sam` es local. La función usa la biblioteca estándar y no necesita dependencias externas.

## 4. Desplegar solo con autorización

1. Revisa permisos, región, presupuesto y el perfil local de AWS. El despliegue puede generar costes. La API es pública y CORS no autentica clientes. La plantilla configura cinco solicitudes por segundo y ráfagas de diez, sin garantizar un límite de gasto.
2. Tras la autorización, prepara Amplify Hosting y obtén el origen exacto para la rama. Si el primer build se inicia sin VITE_VEREDICTO_URL, amplify.yml lo detiene deliberadamente.
3. Comprueba el dominio real de la rama, la salida del paso local y los permisos para S3, IAM, CloudFormation, API Gateway, Lambda y CloudWatch Logs. Comprueba que el plan gratuito sigue activo y los créditos disponibles. El grupo de registros de Lambda conserva siete días. La retención limita el almacenamiento y no impone un tope de gasto.
4. Sustituye el origen de ejemplo y el perfil si corresponde. Revisa el conjunto de cambios antes de ejecutarlo. SAM puede crear un bucket de artefactos durante este paso.

```sh
sam deploy --guided --confirm-changeset --region us-east-2 --profile atrapa-al-hacker --stack-name atrapa-al-hacker --template-file .aws-sam/build/template.yaml --parameter-overrides OrigenJuego=https://ejemplo.amplifyapp.com
```

5. Copia VeredictoUrl desde las salidas de la pila a VITE_VEREDICTO_URL en Amplify. Configura la raíz de la aplicación donde está package.json y vuelve a compilar. Para carga manual configura primero la variable en tu terminal, ejecuta `npm run build:aws` y comprime solo el contenido de dist, con index.html en la raíz. Conserva el ZIP de fuentes fuera del alojamiento público.
6. Desde el dominio HTTPS revisa OPTIONS y POST en la pestaña Red. Comprueba que la libreta indique «API remota». Prueba un error, un reintento y la resolución de los tres casos. Contrasta las invocaciones con CloudWatch. Si cambia el dominio, modifica OrigenJuego y vuelve a desplegar la pila.
7. Al terminar la evaluación revisa el consumo y, con autorización, retira los recursos que ya no uses, incluyendo alojamiento, pila, artefactos y registros retenidos.

## Referencias oficiales

- [Validación de SAM](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-cli-command-reference-sam-validate.html)
- [Despliegue de SAM](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/sam-cli-command-reference-sam-deploy.html)
- [Configuración CORS de HTTP API](https://docs.aws.amazon.com/apigateway/latest/developerguide/http-api-cors.html)
- [Especificación de compilación de Amplify](https://docs.aws.amazon.com/amplify/latest/userguide/yml-specification-syntax.html)
