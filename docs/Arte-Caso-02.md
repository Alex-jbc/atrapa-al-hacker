# Una fila interminable · Guía de montaje

El ZIP es un kit para integrar sobre la última demo. Copiar solo los recursos necesarios a public. Los originales del auditor, el portátil, las puertas y los iconos se incluyen en compartidos para proyectos que aún no los tengan. Las ilustraciones nuevas se generaron con IA. Los cuatro estudiantes son personajes distintos en pose de espera. Sus desplazamientos pueden animarse por posición.

## Coordenadas sugeridas para 1280 × 720

- sala.png y digital.png son fondos de 1672 × 941. Ajustar cada uno a la pantalla. En la sala, iniciar al auditor en (638, 610) y dejar libre un pasillo central.
- Panel de turnos centrado en (680, 138), área útil aproximada 300 × 90. Dibujar números y estado en Phaser.
- Leo detrás del mostrador. Anclar la base visible del torso en (1080, 276), con unos 95 px de alto. Usar los cuadros preocupado, hablando, parpadeo y victoria. Animar el diálogo alternando los dos primeros y sincronizar el retrato.
- K2 interactivo en (406, 376), con unos 145 px de altura de gabinete. Anclar la base física por frame según atlas.json. Secuencia 0, 1, 2 durante la impresión y 3 al resolver. Los kioscos integrados en la pared son decorativos. Identificar K2 mediante un rótulo de Phaser.
- Estudiantes en (497, 405), (574, 417), (653, 433), (732, 449). Empezar por el cuadro 2, luego 0, 1 y 3. Mantener 90–100 px de altura visible y dar paso por debajo. La estudiante de auriculares avanza al mostrador al terminar.
- Mundo digital. Anclar pies y puertas cerca de y=444. Centros x=260, 640 y 1020. La consola ocupa la franja inferior. Reutilizar puertas, archivos y mecánica del primer caso.
- Botones en orden normal, foco, pulsado y deshabilitado. Superponer texto claro en morado y gris, oscuro sobre amarillo y turquesa. Etiquetas sugeridas «Investigar», «Hablar con Leo», «Comparar», «Enviar informe» y «Continuar». Mantener el estilo actual de la demo.

## Recortes

atlas.json es un manifiesto de rectángulos, con coordenadas en píxeles de la hoja original. Cargar cada PNG como imagen y registrar los recortes con textures.get(clave).add(nombre, 0, x, y, w, h). Usar las coordenadas de ancla de cada frame divididas por su ancho y alto como origen del sprite. El kiosco y los botones usan recortes irregulares. El manifiesto es para registro manual en Phaser. Las posiciones de escena se ajustan al probar las colisiones del proyecto real.

## Datos

caso-02.json sirve de entrada de diseño. Adaptar nombres de campos al esquema del motor. solucion-02.privado.json pertenece a la validación del lado servidor y usa índices desde cero. Las tres pruebas deben ser distintas y aceptarse en cualquier orden. Los nombres de archivo distinguen oficina, kiosco y servidor. La impresora y el aviso son pistas complementarias.
