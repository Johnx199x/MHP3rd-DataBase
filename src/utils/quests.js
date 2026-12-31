/**
 * Normalización de nombres de mapa.
 *
 * `data.json` guarda abreviaturas (`Plains`, `Forest`, `Island`), pero el
 * juego y las descripciones usan nombres completos. Aquí se traducen solo
 * para mostrar y buscar; los datos no se tocan.
 */
export const MAP_LABELS = {
  Plains: 'Sandy Plains',
  Forest: 'Flooded Forest',
  Island: 'Deserted Island',
  Desert: 'Desert',
  Tundra: 'Tundra',
  Volcano: 'Volcano',
  'Misty Peaks': 'Misty Peaks'
}

export const formatMapName = (map) => {
  if (!map || map === 'unknown') return 'Unknown'
  return MAP_LABELS[map] || map
}
