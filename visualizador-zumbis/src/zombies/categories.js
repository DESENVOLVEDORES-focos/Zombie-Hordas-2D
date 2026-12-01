// Ordem oficial das categorias e dos personagens (26 no total, cada um uma única vez).
// `path` é a pasta relativa a src/zombies/ e a exports/.
export const categories = [
  { id: 'base-e-pressao', label: 'Base e pressão', path: 'base-e-pressao',
    zombies: ['comum', 'corredor', 'rastejante', 'saltador', 'incendiario', 'kamikaze'] },
  { id: 'ataque-a-distancia', label: 'Controle e suporte — Ataque à distância e controle', short: 'Ataque à distância e controle',
    path: 'controle-e-suporte/ataque-a-distancia', zombies: ['cuspidor', 'puxador', 'fungico'] },
  { id: 'suporte-e-invocacao', label: 'Controle e suporte — Suporte e invocação', short: 'Suporte e invocação',
    path: 'controle-e-suporte/suporte-e-invocacao', zombies: ['parasita', 'incubador', 'transportador', 'curandeiro', 'inspirador', 'gritador'] },
  { id: 'anti-torreta-e-caos', label: 'Anti-torreta e caos', path: 'anti-torreta-e-caos',
    zombies: ['explosivo', 'cegante', 'eletrico'] },
  { id: 'pesos-pesados', label: 'Pesos pesados', path: 'pesos-pesados',
    zombies: ['punho-de-pedra', 'tanque', 'escudo', 'demolidor', 'blindado', 'carregador', 'carapaca'] },
  { id: 'boss', label: 'Boss', path: 'boss', zombies: ['devorador'] },
];
