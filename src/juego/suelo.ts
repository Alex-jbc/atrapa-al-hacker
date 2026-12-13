export const lugares = [[497,405],[574,417],[653,433],[732,449]] as const

// Límites en coordenadas de los pies, con holgura para las zapatillas.
export function transitable(x: number, y: number, casoId=0): boolean {
  if (casoId===2) {
    if (y<304 || y>678 || x<112 || x>1168) return false
    if ((x<375 || x>890) && y<371) return false
    if (x>502 && x<778 && y<346) return false
    return y<550 || (x>212 && x<1068)
  }
  if (casoId===1) {
    if (x<160 || x>1170 || y<282 || y>679) return false
    if ((x<339 && y<347) || (x>940 && y<372)) return false
    if (y>465 && x<Math.min(559,299+(y-465)*1.68)) return false
    if (y>466 && x>Math.max(816,1180-(y-466)*1.97)) return false
    if (x>334 && x<461 && y<410) return false
    for (const [px,py] of lugares) {
      if (((x-px)/38)**2 + ((y-py)/22)**2 < 1) return false
    }
    return true
  }
  if (x < 155 || x > 1175 || y < 265 || y > 684) return false
  if (y < 315 && x < 340) return false // servidores
  if (y < 365 && x < 252) return false
  if (x > 490 && x < 898 && y < 326) return false // mesa y sillas
  if (x > 946 && y < 377) return false // recepción
  if ((x > 1090 && y > 396) || (x > 1010 && y > 463)) return false
  if (x < 492 && y > 435 + Math.max(0, x - 373) * 0.92) return false
  if ((x > 760 && y > 566) || (x > 717 && y > 646)) return false
  return true
}
