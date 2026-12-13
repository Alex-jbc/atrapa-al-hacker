<p align="center">
  <img src="docs/media/logo.png" width="500" alt="Atrapa al hacker">
</p>

<p align="center"><strong>«Cada carpeta es una puerta, cada archivo es una pista y cada comando te acerca a la verdad»</strong></p>

<p align="center"><strong><a href="https://main.dfyau3mddz1ki.amplifyapp.com/">▶ Jugar ahora en AWS</a></strong> · Tres casos en el navegador · Sin instalación</p>

La árbitra sostiene la medalla. La pantalla anuncia a un equipo y el acta da por ganador a otro. Abre la terminal, escribe `ls` y elige qué puerta investigar.

En **Atrapa al hacker** eres el auditor de una feria universitaria. La terminal simulada te permite aprender desde cero con archivos ficticios. Cuando escribes `cd`, tu personaje atraviesa la puerta que elegiste.

La libreta guarda lo que investigas. Con `grep -c` anotas el conteo, con `grep` reúnes las líneas coincidentes y con `cat` lees el documento completo. Las consultas al mismo archivo se combinan en una sola ficha. Elige una hipótesis, adjunta pruebas distintas y envía tu informe. Si la explicación falla, puedes corregirla sin perder lo investigado.

[Cómo empezar en local](#cómo-empezar) · [Controles](#controles) · [Arquitectura](#arquitectura) · [Pruebas](#pruebas)

![El auditor frente a las tres puertas que revela el comando ls en la terminal de Custodia](docs/media/terminal.webp)

## La feria universitaria

| Expediente | El misterio | Tu informe |
| --- | --- | --- |
| 01 · El marcador corrupto | Lina tiene dos resultados para una misma final. ¿Qué ocurrió antes de la premiación? | Una hipótesis y dos pruebas. |
| 02 · Una fila interminable | Leo atendió a una estudiante y el kiosco imprimió tres turnos. ¿Cuántas solicitudes hubo? | Tres pruebas y una comparación de operaciones, reintentos y turnos. |
| 03 · El osito de miel | Suena la alarma de Honey Bear. Mara debe decidir qué hacer con dos envíos activos. | Tres pruebas y una comparación de horarios y destinos. |

Entre los registros se repite una firma, **NØ**. Sigue su rastro sin perder de vista las horas de cada incidente. Cada veredicto correcto abre el siguiente expediente. La feria se completa al resolver los tres. Puedes repetir un caso sin perder la victoria anterior.

![Sala de Custodia con el osito Honey Bear, el panel V3 y Mara esperando al auditor](docs/media/custodia-v3.webp)

## Cómo empezar

Necesitas Git, Node.js 22.12 o posterior, npm, Python 3 y un navegador moderno. Desde una terminal ejecuta lo siguiente.

```sh
git clone https://github.com/Alex-jbc/atrapa-al-hacker.git
cd atrapa-al-hacker
npm ci
npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

Abre [el juego local](http://127.0.0.1:5174/) y mantén la terminal abierta. Selecciona **Jugar → El marcador corrupto**. Puedes leer la guía antes de empezar y volver a consultarla durante la investigación.

Para jugar en local basta con dejar `VITE_VEREDICTO_URL` vacía, como en [.env.example](.env.example). La libreta mostrará **Ensayo local**. Vite busca `python` en Windows y `python3` en otros sistemas. Si usas otro intérprete, define `PYTHON` en tu terminal antes de iniciar Vite.

En el menú, el auditor se ajusta los auriculares cuando NULL interrumpe la transmisión del auditorio. Para mantener la portada estática, activa la opción de reducir movimiento en tu dispositivo.

## Controles

En **celular o tableta**, desliza el mando circular para caminar. Toca el botón de acción al acercarte a un personaje o a la computadora. En la terminal, toca el campo, escribe un comando y pulsa **↵**. También puedes insertar un ejemplo desde **Guía**, completarlo con **Tab** o recuperar comandos con **↑** y **↓**. Abre **Libreta** para preparar el informe. Puedes girar la pantalla durante la investigación.

En **portátil o escritorio** usa el teclado o selecciona los botones con el ratón.

| Tecla | Acción |
| --- | --- |
| Flechas y Enter | Elegir una opción del menú. |
| W A S D | Caminar en la sala o en el mundo digital cuando el auditor tiene el control. |
| E | Conversar, inspeccionar una placa o avanzar un diálogo. |
| T | Abrir el portátil en el punto indicado o regresar a la sala. |
| Esc | Dejar de escribir, cerrar la libreta o pausar en la sala. |
| F | Abrir la libreta y preparar el informe. |
| Enter | Volver a escribir o ejecutar el comando actual. |
| Tab, ↑ y ↓ | Completar una palabra o recorrer el historial del expediente. |

### Tu primera investigación

Habla con Lina, acércate al marcador y pulsa **T**. Prueba estas líneas de una en una dentro del juego.

```text
ls
cd cabina
ls
cat operador.txt
cd ..
```

Con `ls -a` puedes ver también archivos ocultos. Usa `grep texto archivo` para buscar líneas y, a partir del segundo caso, `grep -c texto archivo` para contar coincidencias. `cd` sin argumentos vuelve a la raíz. Si te pierdes, escribe `help` o abre **Guía** para insertar un ejemplo sin ejecutarlo.

Para revisar las pruebas, pulsa **Esc** y después **F**, o selecciona **Libreta**. Los comandos solo consultan el árbol de archivos ficticio en memoria. La música se activa tras la primera interacción y puedes ajustar el volumen en **Opciones**.

### Guardado y estadísticas

El juego guarda posición, diálogos completados, carpeta, pruebas, borrador, victorias y estadísticas en `localStorage` bajo `atrapa.progreso.v1`. Vuelve al mismo navegador y dirección para continuar. Cambiar el puerto, el dominio o el perfil cambia el espacio de guardado. Si falla el almacenamiento, un aviso indica que la partida solo se conserva durante la sesión.

El reloj descuenta las pausas, el tiempo con la pestaña oculta y la espera del veredicto. El resumen cuenta los informes evaluados, los errores de consola y las ayudas solicitadas. La guía y Tab son gratuitos. El historial conserva hasta 50 comandos por expediente y se vacía al recargar.

## Arquitectura

Phaser 3 gestiona las escenas y las animaciones. TypeScript conecta el movimiento, la terminal y la libreta con el estado de la partida. Los controles y los textos se presentan en HTML sobre el lienzo del juego.

```mermaid
flowchart TD
  subgraph Juego["Navegador"]
    Menu["Menú y expedientes"] --> Sala["Sala y diálogos"]
    Sala <--> Digital["Mundo digital y terminal simulada"]
    Digital --> Archivos["Archivos ficticios en memoria"]
    Archivos --> Libreta["Libreta e informe"]
    Sala --> Libreta
    Libreta --> Cliente["Cliente de veredictos"]
    Libreta <--> Progreso["Partida en localStorage"]
  end
  subgraph Local["Disponible en desarrollo local"]
    Vite["Vite y adaptador Python"] --> Python["Controlador local"]
  end
  subgraph AWS["AWS · Ohio"]
    Amplify["Amplify Hosting"] -->|Sirve dist| Menu
    API["API Gateway HTTP"] --> Lambda["Lambda en Python"]
  end
  Cliente -->|POST /veredicto| Vite
  Cliente -->|POST /veredicto| API
```

**Hoy en local.** El [cliente de veredictos](src/servicios/veredicto.ts) envía el informe a Vite. El [adaptador](dev/veredicto.py) invoca el mismo [controlador Python](aws/veredicto/lambda_function.py) preparado para Lambda. Una desconexión permite reintentar sin rehacer el informe.

**En AWS.** [Amplify Hosting](https://main.dfyau3mddz1ki.amplifyapp.com/) sirve el contenido de `dist`. La libreta envía el informe por HTTPS a API Gateway y la función Lambda devuelve el veredicto. La [plantilla SAM](aws/template.yaml) define el backend en Ohio. La publicación es manual y usa `npm run build:aws` con la URL de la API. Consulta [las instrucciones de despliegue](docs/AWS.md).

### Dónde hacer cada cambio

| Directorio | Responsabilidad |
| --- | --- |
| [src/scenes](src/scenes) | Ciclo de vida de menú, sala y mundo digital. |
| [src/juego](src/juego) | Reglas, progreso, colisiones, terminal e historial. Los expedientes están en [casos.json](src/casos.json). |
| [src/casos](src/casos) | Montaje y animaciones de Marcador, Inscripciones y Custodia. |
| [src/motor](src/motor) | Recursos compartidos, movimiento del auditor, ambiente y música. |
| [src/interfaz](src/interfaz) | Mando, adaptación de pantalla, guía, libreta y componentes HTML. |
| [src/servicios](src/servicios) | Comunicación con el veredicto local o remoto. |
| [dev](dev) y [aws](aws) | Adaptador de desarrollo, infraestructura y validación en Python. |
| [arte/originales](arte/originales) y [public/assets](public/assets) | PNG maestros y copias WebP que recibe el navegador. |

Los gráficos de distribución ocupan **5,83 MB**. El fondo y las cuatro poses del menú suman 358 KB. La portada carga la hoja de NULL después de mostrar los controles. Los escenarios se cargan a demanda y las texturas exclusivas se liberan al cambiar de expediente. El [proceso de arte](docs/Arte.md) explica cómo regenerar las imágenes y cómo se animan el auditor, Mara y Honey Bear.

## Pruebas

Desde la raíz, instala las dependencias con `npm ci` y comprueba el controlador y la compilación.

```sh
python -m unittest discover -s tests
npm run build
node tests/distribucion.mjs
```

La última prueba abre una vista previa local de `dist` en Edge. Verifica la carga inicial, el gesto del mando y el cambio entre los tres casos. Al terminar cierra la vista previa. Phaser se compila por separado para poder conservar el motor en caché al actualizar el juego.

Para las pruebas de partida, deja el servidor de desarrollo abierto con la configuración local y ejecuta en otra terminal los siguientes comandos. Se usa Playwright Core con Edge instalado. Para Chrome define `BROWSER=chrome`. La variable `DEMO_URL` permite elegir otro puerto.

```sh
npm test
node tests/adaptador.mjs
node tests/progreso.mjs
node tests/custodia.mjs
node tests/null.mjs
node tests/portada.mjs
node tests/adaptable.mjs
node tests/memoria.mjs
node tests/reloj.mjs
node tests/personalidad.mjs
node tests/ambiente.mjs
node tests/escenarios.mjs
```

Los recorridos comprueban movimiento, diálogos, foco de la consola, informes, reintentos, desbloqueo y persistencia al repetir. Las pruebas visuales revisan el pie del personaje, las reacciones de la fila y las animaciones del entorno. Las capturas de prueba quedan en `node_modules/.demo/`. Las pruebas de resolución contienen detalles de los desenlaces.

## Limitaciones

- El progreso pertenece a cada navegador. No hay sincronización entre dispositivos.
- Las pruebas táctiles simulan tamaños y orientación en Edge. Queda validar el teclado virtual y las áreas seguras en dispositivos físicos, incluido Safari en iOS. El límite configurado de 32 FPS no garantiza una velocidad sostenida en todos los equipos.
- La demo pública depende de la vigencia y los créditos del plan gratuito de AWS. El modo local funciona sin una cuenta de AWS.

## Autor y créditos

**Alexander Jorge Bastidas Ceron** · Proyecto individual para el reto 04 de Videojuegos de la hackatón de Código Facilito.

Diseño, narrativa y desarrollo de Alexander Jorge Bastidas Ceron con asistencia de Codex en programación y pruebas. Arte en píxeles con apoyo de generación de imágenes por IA y animaciones programadas para el juego. Música original con Web Audio. Motor Phaser 3, TypeScript, Vite, Python y tipografía Jersey 10 distribuida por Fontsource.

[Proceso de arte](docs/Arte.md) · [Montaje de Inscripciones](docs/Arte-Caso-02.md) · [Animación de los estudiantes](docs/Reacciones.md)
