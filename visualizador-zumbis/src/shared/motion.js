// Movimento demonstrativo para criaturas liberadas (andam em linha reta; nunca "voltam").
// travel(a, b, t0, t1, t, {keepGoing}) -> { x, y, angle, moving, arrived }
//  - entre t0 e t1 vai de a até b; depois fica no lugar (arrived) ou, com keepGoing,
//    continua andando na mesma direção e velocidade.
export function travel(a, b, t0, t1, t, o = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], k = (t - t0) / (t1 - t0);
  const u = Math.max(0, o.keepGoing ? k : Math.min(k, 1));
  return { x: a[0] + dx * u, y: a[1] + dy * u, angle: Math.atan2(dy, dx), moving: k > 0 && (o.keepGoing || k < 1), arrived: !o.keepGoing && k >= 1 };
}
