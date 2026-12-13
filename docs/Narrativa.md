# Guion de implementación

## 01 · Propuesta A — Dos tarjetas, una final

Lina sostiene la medalla. «Acaban de anunciar a Azul. Tengo aquí el acta firmada y dice que ganó Verde. ¿A quién le entrego esto?»

Segunda intervención. «La cabina preparó las dos partidas. Antes de llamar a los equipos, averigua qué terminó en la pantalla».

Mantener las rutas actuales. El jugador debe poder reconstruir el incidente con dos documentos.

- arbitraje/acta.txt — «S07 · Semifinal · Azul 3–1 Rojo. F08 · Final · Verde 3–1 Azul. Acta firmada a las 18:02».
- cabina/operador.txt — «Guardé las dos tarjetas con el mismo diseño. El marcador de la vista previa y el de la sala se veían idénticos». Esta pista ayuda, pero no demuestra qué se publicó.
- marcador/.publicacion.log — «17:50 Vista previa S07. 18:03 Destino F08 · Tarjeta enviada S07 · Pantalla AZUL 3–1 VERDE». El sistema conserva los nombres de la final y carga los puntos de la tarjeta previa.

Conclusiones. «Se cortó la conexión del marcador», «Se publicaron los puntos de la semifinal» y «Se modificó el acta después de publicar». Aceptar la segunda con acta e historial.

Lina ante un informe incompleto. «Me falta una comparación. Necesito saber qué se jugó y qué se mostró».
Lina ante una hipótesis errónea. «Si eso ocurrió, ¿cómo explicas la hora de publicación y el destino del envío?».
Lina ante pruebas insuficientes. «La vista previa nos da una pista. ¿Dónde quedó registrado lo que recibió la pantalla?».
Fallo técnico. «No pudimos enviar el informe. Guardamos tu selección para reintentar».
Victoria. «¡Era la tarjeta S07! La final es F08. Verde gana 3 a 1. Ahora sí, vamos al podio».
Puente. Suena una impresora por el intercomunicador. Leo pregunta «¿Te queda un minuto? Acabo de entregar tres turnos a la misma persona».

## 01 · Propuesta B — El reclamo de Azul

Alternativa a la apertura A. Conserva los documentos y la resolución. Entra un mensaje del supuesto ganador. «Somos de Azul. Nos están llamando al podio, pero perdimos la final. ¿Pueden revisarlo antes de que salgamos?». Lina añade «Los dos equipos recuerdan el resultado. Necesito pruebas para corregir la pantalla». Al cerrar, Azul felicita a Verde. Esta variante da protagonismo al juego limpio. Elegir una sola apertura.

## 02 · Una fila interminable

Leo señala el panel. «Atendí a una sola estudiante. La impresora le dio los turnos 81, 82 y 83. Si llamo al 82, ¿a quién estoy llamando?».
La estudiante de auriculares responde al interactuar. «Pulsé una vez. La pantalla decía “esperando confirmación” y después salieron tres papeles».
Leo entrega la misión. «Busca la solicitud R17. Quiero saber si se repitió el papel, el envío o el registro. Comprueba las tres cosas antes de cerrar la fila».

Pulsar T junto al kiosco K2. En la terminal, ls muestra oficina, kiosco y servidor. La guía usa únicamente la sintaxis de los comandos. Las sugerencias de investigación se solicitan en la libreta. El jugador puede contar coincidencias con grep -c o leer con cat con el mismo valor probatorio. El informe pide comparar la operación de R17, sus reintentos y el turno del primer reintento. Al terminar se explica la idempotencia. Una búsqueda sin coincidencias no añade evidencia. La libreta distingue la operación OP-46 de los tres turnos emitidos.

Primer error. «¿Cuántas veces pulsó la estudiante? ¿Cuántos turnos distintos guardó el sistema?».
Segundo apoyo opcional. «Sigue R17 en las tres carpetas. Las horas te indican el orden».
Victoria. «R17 era una sola solicitud. El kiosco volvió a enviarla y el servidor creó un turno por cada intento. Conservamos el 81. ¡Que pase la siguiente persona!». Terminar la animación del papel, mostrar el visto verde, avanzar la fila un puesto y cambiar el panel de «81 · 82 · 83» a «Atendiendo 81 · Siguiente 84». La última estudiante permanece en la fila hasta que avance su turno.

## 03 · El osito de miel

**Enlace con Inscripciones.** Al cerrar K2, Mara llama a Leo por la lista corregida del turno 81. Una campana suena en Custodia. En el inventario se identifica a Honey Bear como HB, un sensor de prácticas. V3 es la bóveda de la feria.

**En la sala.** El panel indica dos envíos activos. La luz en el suelo guía al jugador hasta Mara. «Leo acaba de corregir la lista. Iba a guardarla cuando sonó Honey Bear. Ahora veo dos envíos en la bóveda». Mara pide leer la placa del osito antes de abrir el portátil. La placa indica que ambos relojes coinciden. Es posible inspeccionarla antes de hablar con Mara. La partida recuerda la lectura y dirige al auditor a V3 cuando completa ambos pasos.

**En la terminal.** La carpeta recepcion contiene el inventario y una entrega que enlaza con Leo. El sensor distingue la prueba de sonido del ensayo. La bóveda muestra el acta F08 del primer caso, un envío del programa y otro del padrón. Hay que identificar el ensayo por su hora, contrastar el destino autorizado y justificar qué operación requiere una pausa. El archivo de entrega y el manual aportan contexto. El informe pide tres evidencias distintas y tres datos además de la hipótesis.

**Cierre.** Ante un error Mara indica qué dato conviene revisar. Si el auditor acierta, V3 muestra el envío pausado y el que continúa. Cambian las luces, suena una melodía y Mara celebra el cierre de la feria. La campaña conserva los tres expedientes para repetirlos.

## Hilo común de la campaña · NØ

1. **Marcador.** Una silueta interrumpe la pantalla de resultados. La publicación se produjo antes de la consulta de NØ. Se confirma el error de la tarjeta y queda abierta la pregunta de por qué otra sesión buscó Inscripciones.
2. **Inscripciones.** La señal aparece durante el atasco. El registro documenta que NØ consultó el destino del padrón. Al recuperar ese documento, el auditor recibe el mensaje «Vas aprendiendo, auditor». La repetición de turnos sigue siendo un problema de idempotencia.
3. **Custodia.** La campana corresponde al ensayo. El registro de V3 vincula el envío no autorizado con la sesión de NULL. La decisión debe proteger el padrón y mantener el programa en curso. Una vez validado el informe, la escena representa el aislamiento de esa sesión en el mundo digital.

La identidad es la del avatar dentro del juego. Las horas de los registros y el destino de cada envío sustentan la decisión. La captura se puede omitir o repetir. El cierre suma las estadísticas de la última victoria de cada caso.
