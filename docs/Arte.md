# Arte y animación de la feria

## Recursos de distribución

Los 29 PNG maestros se conservan en [arte/originales](../arte/originales). La distribución contiene 27 imágenes WebP en [public/assets](../public/assets). La puerta, la hoja de poses inicial y el fondo original del menú se conservan como referencia. Las versiones animadas ocupan su lugar en el juego.

La primera optimización redujo los recursos de 31 995 655 a 4 690 082 bytes. Custodia y NULL añaden 784 412 bytes y el menú animado aporta 358 118 bytes, para un total de 5 832 612 bytes. Son tamaños en disco de la carpeta completa. La descarga de una partida depende de los casos que se abran y de la caché.

Para regenerar los WebP, instala FFmpeg con libwebp, asegúrate de que `ffmpeg` esté en el PATH o define la variable `FFMPEG` con la ruta al ejecutable. Ejecuta `node tools/optimizar.mjs` desde la raíz. El script sobrescribe las copias para web. El desarrollo habitual y la compilación usan los WebP del repositorio y no requieren FFmpeg.

Los fondos se ajustan al lienzo de 1280 × 720. Las portadas miden 576 × 576, salvo la de Custodia, de 960 × 960, que conserva el original de la portada del osito. Las hojas anteriores conservan dimensiones, transparencia y coordenadas de recorte. El motor libera las texturas y animaciones exclusivas al pasar a otro caso.

## Menú principal

El fondo del auditorio y las cuatro poses del auditor se regeneran con `node tools/optimizar.mjs --menu`. La [animación de portada](../src/interfaz/portada.ts) usa el reloj de Phaser a ocho pasos por segundo. El auditor respira, se ajusta los auriculares y mira hacia la pantalla cuando aparece NULL. El reflejo del piso y el piloto de la mesa cambian con la señal.

La portada solicita la hoja de NULL a los 1,5 segundos y muestra la primera interferencia a los 3,25 segundos si la imagen está lista. Después de cada reacción espera entre 12 y 21 segundos. El reloj de la secuencia se pausa al abrir un panel o al ocultar la pestaña. Con la preferencia de movimiento reducido, la portada permanece estática.

## Custodia

[La sala](../src/casos/custodia/custodia.ts) combina un fondo WebP de 1280 × 720 con circuitos, rótulos, luces, hélices, plantas y personajes independientes. [Mara](../src/casos/custodia/mara.ts) y Honey Bear usan nuevas hojas ilustradas. Los originales de esta fase se generaron con asistencia de IA y se pueden volver a convertir con `node tools/optimizar.mjs --custodia`.

| Recurso | Disposición web | Contenido |
| --- | --- | --- |
| [Mara](../public/assets/caso-03/mara.webp) | 3 × 2, cuadros de 288 px | Reposo, parpadeo, voz, lectura, alarma y saludo. |
| [Honey Bear](../public/assets/caso-03/bear.webp) | 2 × 2, cuadros de 224 px | Espera, orejas caídas, sobresalto y celebración. |
| [NULL](../public/assets/caso-03/null.webp) | 3 × 2, cuadros de 224 px | Desafío, guiño, señal, dos pasos de carrera y captura. Se comparte entre los tres casos. |
| [Custodia](../public/assets/caso-03/custodia.webp) | 1280 × 720 | Sala sin personajes ni textos. |
| [Celebración](../public/assets/caso-03/fiesta.webp) | 960 × 480 | Retrato de grupo. Se solicita al completar el caso 03. |

[Las interferencias](../src/motor/intrusion.ts) se limitan a las pantallas. [La captura](../src/casos/custodia/captura.ts) usa el reloj de Phaser, la puerta de la terminal y los sprites del auditor. Las barras de la jaula se trazan en el juego. El botón **Ver captura** repite la animación sin volver a consultar el veredicto.

[Las señales](../src/casos/custodia/senales.ts) cambian cada 145 ms. Un pulso recorre el camino al siguiente puesto. La placa cambia al leerla y el panel refleja el estado de los envíos. Las señales ayudan a orientarse y no intervienen en las colisiones ni en el veredicto.

## Inscripciones y marcador

El [montaje de la sala de inscripciones](Arte-Caso-02.md) utiliza el atlas de src/casos/inscripciones/atlas.json y los seis PNG originales de arte/originales/caso-02. La hoja extra se describe en [Reacciones de los estudiantes](Reacciones.md). La portada entregada coincide con la existente. Se reutilizan el auditor, las puertas y los iconos. Los botones se recortan en CSS para conservar controles HTML y texto accesible. La fila se desplaza por posición y los dos fondos de inscripciones se solicitan al entrar en sus escenas.

Se conservaron los originales y las referencias. El paquete Personalidad_Caso_01 aporta cinco imágenes. El selector usa las portadas cuadradas de public/assets/covers, con los títulos y controles independientes. Las tiras idle-front.png y laptop-open.png están junto a walk.png en arte/originales/characters/player. Cada tira tiene cuatro cuadros de 543 × 724.

## Animaciones del caso 01

- Las suelas se alinean con las filas 631 en reposo y 637 al abrir el portátil. Los centros de apoyo de la apertura son 280, 242, 243 y 243. Los ajustes afectan al dibujo y conservan el punto de colisión.
- Los perfiles del bolso ya se balancean. El motor prepara una sola vez cuatro variantes de los pasos frontales y de espalda. El desplazamiento de tres píxeles de textura equivale a 1,38 píxeles en la sala y 1,68 en la terminal.
- Phaser limita el juego a 32 actualizaciones por segundo. Los reflejos son tres líneas semitransparentes. Los doce píxeles del portátil duran 205 ms. El reloj y las interpolaciones pertenecen a la escena. La interfaz reutiliza el indicador de error y descarta las hojas al terminar la animación.
- La conversación y la victoria utilizan dos hojas de Lina. El retrato se actualiza cuando cambia el cuadro de la animación.

## Arte anterior

Los fondos se generaron con la herramienta integrada de imágenes a partir de menu.png y terminal.png. La hoja original poses.png se basa en sala.png y la puerta original en terminal.png. Se conservan como referencias.

## arte/originales/backgrounds/menu.png

Use case: precise-object-edit. Edit this 16:9 pixel-art game illustration. Remove the entire title logo, all menu buttons, lettering, and music icon from the scene. Fill behind them seamlessly with dark shadowed wall on the left and auditorium seats. Leave the left area very dark so we can render our own title and interactive UI. Preserve the composition, purple and turquoise lighting, pixel art, trophy, full character on the right and laptop exactly. No UI, no text, no new subjects.

## arte/originales/backgrounds/digital.png

Use case: precise-object-edit. Edit this wide 16:9 pixel art game stage into an EMPTY playable environment. Remove all three golden folders, all doors, the auditor, UI, text, labels, buttons and console. Preserve the background stars, galaxy, floating cities, flags at edges, neon pixel artwork and perspective. Retain the large purple flat performance platform across entire width for the player to walk on, top surface at 60% of image height, now completely clear, no structures on it. Extend neon floor grid to the bottom. No characters or text.

## arte/originales/characters/poses.png

Use case: background-extraction. From the provided pixel art game reference extract TWO small game sprites onto a fully transparent single wide sprite sheet. Left half centered: ONLY Lina, purple haired referee with bun and headset, white shirt, looking left, seated upper body behind desk, from head to her hands resting flat at waist level, without desk or computer. Right half centered: ONLY the yellow hoodie boy with teal headphones kneeling in profile facing right and opening his laptop on top of his satchel as shown in the middle of the image. Preserve design, crisp pixel art, posture and colors. Two separate subjects with ample transparent gap. Each occupies similar height and stays within own half. No shadow, no UI, no keys, no text, no background, no surrounding objects.

## arte/originales/puerta.png

Use case: background-extraction. From this pixel-art game reference isolate ONE single locked GOLDEN FOLDER shaped door from the left. Front-facing symmetrical centered nearly square sprite with transparent background, complete and uncropped. Keep its exact pixel art design, yellow tab, circuit lines, luminous gold pixel trim, dark purple door with small golden lock, but make the large dark nameplate ABOVE the door BLANK with no letters whatsoever. Remove all text, characters, stage, shadow, stars and other elements. Only one gold folder door.

## Nuevas animaciones e iconos del caso 01

Las cuatro hojas se crearon con la herramienta integrada de generación de imágenes. Las dos poses de referencia se conservan en poses.png y la puerta en puerta.png. Las hojas de Lina se basan en la primera imagen. Para las puertas y los iconos se usó la segunda.

- lina-dialogo.png contiene cuatro gestos. Lina parpadea en reposo y mueve la boca durante la conversación.
- lina-medalla.png contiene cuatro poses de celebración. El retrato del diálogo y de la victoria comparte los cuadros y el reloj de la árbitra de la sala.
- puertas.png contiene cuatro cuadros, desde la carpeta cerrada hasta la apertura del portal turquesa.
- archivos.png contiene el documento dorado con lápiz para .txt a la izquierda y el registro turquesa con reloj para .log a la derecha.

Las tres hojas de animación se leen de izquierda a derecha y de arriba abajo. El juego ajusta el encuadre de Lina en src/casos/marcador/lina.ts. Los nombres de los archivos y carpetas se dibujan por separado.

### Instrucciones de generación utilizadas

#### arte/originales/characters/lina-dialogo.png

Make a production-ready transparent sprite sheet for a 2D pixel art game in 4 EXACT equal quadrants (2 columns x 2 rows). Use ONLY the purple-haired female university referee Lina from the LEFT of this reference as the edit target. Omit the boy and his laptop entirely. Match her exactly, her slightly left-facing pose, navy-outlined black oval eyes, violet bangs, high bun and teal gaming headset with microphone, white collared jacket with gold badge and purple university crest. Crisp bold pixel clusters, clear at small size. Four frames of one character only, waist up, clean flat bottom, no torso below hands. Each frame sits within its own quadrant, identical scale, shoulders, head and eyeline aligned across all cells with clear transparent margins on all sides. No background, no furniture, no separators, labels, UI or frame numbers. She is seated as in reference with both hands flat, same concerned expression. Change ONLY eyes and mouth between poses. Top left: neutral eyes open mouth closed. Top right: eyes open mouth talking, small open O. Bottom left: eyes open, mouth wider as she speaks. Bottom right: blink, both eyes fully CLOSED, mouth closed. Keep outfit, hands and hair stationary, no medal.

#### arte/originales/characters/lina-medalla.png

Make a production-ready transparent sprite sheet for a 2D pixel art game in 4 EXACT equal quadrants (2 columns x 2 rows). Use ONLY the purple-haired female university referee Lina from the LEFT of this reference as the edit target. Omit the boy and his laptop entirely. Match her exactly, her slightly left-facing pose, navy-outlined black oval eyes, violet bangs, high bun and teal gaming headset with microphone, white collared jacket with gold badge and purple university crest. Crisp bold pixel clusters, clear at small size. Four frames of one character only, waist up, clean flat bottom, no torso below hands. Each frame sits within its own quadrant, identical scale, shoulders, head and eyeline aligned across all cells with clear transparent margins on all sides. No background, no furniture, no separators, labels, UI or frame numbers. Give her a big smile of victory and an oversized round GOLD MEDAL on a turquoise ribbon. Make a clear four-frame progression in reading order. Top left: she smiles, grasping ribbon at desk level, medal at chest. Top right: she raises hand to shoulder height, dangling gold medal. Bottom left: arm raised proudly to left of her face lifting medal to cheek level. Bottom right: raises arm and medal high in celebration with eyes happily closed and two tiny yellow pixel sparkles. Same arm at viewer's LEFT throughout, other hand resting on table edge without furniture. Keep her full raised hand, bun and medal within the frame.

#### arte/originales/puertas.png

Edit this pixel art folder-door asset into a transparent square sprite sheet, 2x2 grid with 4 equally sized frames of the same unchanged golden folder in four stages of opening. Full golden folder visible in every quadrant, centered, identical straight-on view, pixelated golden circuitry, blank dark horizontal nameplate above door, amber luminous edges. Transparent space separating each frame. ONLY the purple door in the bottom center opens like sliding double doors. Top left: locked door as reference with gold lock. Top right: unlocked golden padlock, thin vertical turquoise light seam. Bottom left: purple doors half slid apart, bright turquoise pixel portal in middle. Bottom right: doors fully open, luminous cyan and mint portal filled with square pixel sparkles. Keep perspective, scale, silhouette and lighting stable. No text, UI, characters, scenery, dividers, ground, shadows or labels.

#### arte/originales/archivos.png

Create exactly TWO inventory item icons side-by-side, transparent background, wide horizontal 2:1 image, one centered in each half. Reference image only for matching the arcade pixel art style, NO folders, locks or doors. Each icon is a chunky upright rectangular computer FILE with folded upper right corner, dark purple thick outline and pixelated highlights. Left: golden parchment document with dark indigo horizontal writing lines and small turquoise pencil at bottom right representing a .txt plain text file. Right: turquoise cyan file with a dark inset console panel with tiny mint terminal lines and a golden clock at bottom right representing a .log event record. Same size and angle, front view, bold pixel grid like 48x48 pixel RPG loot, legible at small scale. No text or lettering, no background or shadows.
