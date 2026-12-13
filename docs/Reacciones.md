# El atasco de K2

[Hoja de poses](../arte/originales/caso-02/reacciones.png)

La herramienta integrada de generación de imágenes creó la hoja nueva a partir de [estudiantes.png](../arte/originales/caso-02/estudiantes.png). El original sigue en uso antes del incidente y durante el desenlace.

La hoja de 1536 × 1024 contiene dos filas de cuatro recortes. La primera muestra el susto y la segunda, la espera. Cada columna conserva el orden de la fila de K2. El atlas de src/casos/inscripciones/atlas.json ancla cada personaje en los pies. La animación mueve solo el dibujo y conserva sus colisiones.

El atasco comienza después del primer turno. Los saltos se encadenan desde la estudiante más cercana a la impresora. Al regresar de la terminal o continuar una investigación con la avería ya guardada, se recupera la espera. Al resolver el caso, los estudiantes reaccionan con alivio y la fila avanza.

El follaje de ambas salas se dibuja con una tira compartida de 24 cuadros en src/motor/ambiente.ts. Las luces usan la misma textura para tres lámparas. No se alteraron los fondos originales.

Para comprobar ambas salas con el servidor local en marcha, ejecuta `node tests/ambiente.mjs` y después `node tests/progreso.mjs`. Las pruebas usan un perfil de navegador aislado.

## Instrucción de generación utilizada

Use case: identity-preserve. Create a transparent PNG sprite sheet for the existing pixel art game Atrapa al hacker. The supplied original game sheet is the edit target and reference for four distinctive students. Draw EXACTLY 8 full-body matching pixel-art sprites in a uniform grid of FOUR columns x TWO rows (landscape 3:2 canvas). Each column always shows the SAME person twice, both facing LEFT like their reference. Maintain their exact outfits, skin colors, hairstyles, accessories, pixel size, heavy dark aubergine outline, 2.5-head stylized proportions, sneaker design and height. Use readable pixel clusters. Transparent space around each sprite, no overlaps, aligned soles at the bottom of each cell, all shoes and hair fully visible with padding on every side. No backgrounds, floor shadows, labels, lettering, dividers, effects, speech bubbles or floating symbols.
Columns in BOTH rows from left to right: 1) university student from reference bottom-left, black bob, lavender headphones, blue jacket and cream bag, holding a white ticket. 2) reference top-left, brown skin, high curly ponytail, mint hoodie, hoop earrings, crossbody bag and green phone. 3) reference top-right boy with backwards red cap, purple hoodie, backpack. 4) reference bottom-right boy with brown skin, short curly afro, green sweater, orange backpack, wristwatch.
TOP ROW is a sudden startled reaction to a printer malfunction on the LEFT: all four have comically surprised wide eyes and small round open mouths, flinching back with knees bent. Student 1 clutches her ticket at chest and grabs her headphones, 2 raises phone and recoils, 3 raises both open palms, 4 throws a forearm up defensively.
BOTTOM ROW the SAME four have been waiting in line way too long. Standing straight, feet planted as reference, visibly different poses and expressions. 1) worried, raised inner eyebrows looking down at the ticket and frowning, 2) anxious hand on cheek, phone lowered, 3) distinctly irritated with arms crossed, scowl and low brows, 4) impatient frown, looking pointedly at his watch and other hand on his hip. Strong gestures clearly readable at 96 pixels tall.
