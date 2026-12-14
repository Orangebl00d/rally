const DAYS = [
  { short: 'Mon', day: 'Monday', title: 'Strength A', type: 'Strength',
    moves: ['squat', 'push', 'calf', 'row', 'bridge', 'bird'] },
  { short: 'Tue', day: 'Tuesday', title: 'Hips & ankles', type: 'Mobility',
    moves: ['rock', 'gate', 'ankle', 'side', 'hinge', 'balance'] },
  { short: 'Wed', day: 'Wednesday', title: 'Shoulders & turns', type: 'Mobility',
    moves: ['circles', 'forearm', 'slides', 'reach', 'turn', 'swing'] },
  { short: 'Thu', day: 'Thursday', title: 'Strength B', type: 'Strength',
    moves: ['split', 'push', 'calf', 'row', 'bridge', 'plank'] },
  { short: 'Fri', day: 'Friday', title: 'Balance & rotation', type: 'Mobility',
    moves: ['rock', 'arch', 'clock', 'side', 'turn', 'pivot'] }
]

// Days are zero-based. Rounds follow the labels on the workout screen.
function movesFor(d, r) {
  const moves = DAYS[d].moves.slice()
  if (r === 2 && moves[0] === 'rock') moves[0] = 'hip'
  return moves
}

function timeline(d) {
  const intervals = []
  let start = 0
  function add(id, phase, duration, round = 0, index = -1, side = null) {
    intervals.push({ id, phase, round, index, side, start, duration })
    start += duration
  }

  add('march', 'warm', 180)
  add('step', 'warm', 60)
  add('arms', 'warm', 60)
  for (let round = 1; round <= 2; round++) {
    movesFor(d, round).forEach((id, index) => {
      if (MOVES[id].side) {
        add(id, 'work', 20, round, index, 0)
        add(id, 'work', 20, round, index, 1)
      } else {
        add(id, 'work', 40, round, index)
      }
      add('rest', 'rest', 20, round)
    })
  }
  add('walk', 'cool', 180)
  return intervals
}
