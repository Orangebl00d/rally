const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')

// Load the app's source files in the same shared scope used by the build.
const read = name => readFileSync(join(__dirname, name), 'utf8')
const { DAYS, MOVES, movesFor, timeline } = Function(
  read('library.js') + '\n;' + read('timeline.js') +
  '\nreturn { DAYS, MOVES, movesFor, timeline }'
)()

const plans = [
  'squat push calf row bridge bird',
  'rock gate ankle side hinge balance',
  'circles forearm slides reach turn swing',
  'split push calf row bridge plank',
  'rock arch clock side turn pivot'
]
const split = new Set('row split plank gate ankle balance circles arch clock hip'.split(' '))
assert.equal(DAYS.length, plans.length)
assert.equal(MOVES.hip.side, 'knee forward')
for (const [d, plan] of plans.entries()) {
  const first = plan.split(' ')
  const second = plan.replace(/^rock /, 'hip ').split(' ')
  assert.deepEqual(movesFor(d, 2), second)
  assert.deepEqual(movesFor(d, 1), first)
  assert.deepEqual(DAYS[d].moves, first)
  assert.equal(DAYS[d].type, d === 0 || d === 3 ? 'Strength' : 'Mobility')

  const intervals = timeline(d)
  let cursor = 0
  function expect(start, duration, phase, id, round = 0, index = -1, side = null) {
    if (phase !== 'rest') assert.ok(MOVES[id], 'Missing move ' + id)
    assert.deepEqual(intervals[cursor++], { start, duration, phase, id, round, index, side },
      DAYS[d].day + ' at ' + start + 's')
  }
  expect(0, 180, 'warm', 'march')
  expect(180, 60, 'warm', 'step')
  expect(240, 60, 'warm', 'arms')
  first.concat(second).forEach((id, slot) => {
    const round = slot < 6 ? 1 : 2
    const start = 300 + 60 * slot
    const index = slot % 6
    if (split.has(id)) {
      expect(start, 20, 'work', id, round, index, 0)
      expect(start + 20, 20, 'work', id, round, index, 1)
    } else {
      expect(start, 40, 'work', id, round, index)
    }
    expect(start + 40, 20, 'rest', 'rest', round)
  })
  expect(1020, 180, 'cool', 'walk')
  assert.equal(cursor, intervals.length)
  assert.equal(intervals.reduce((total, item) => total + item.duration, 0), 1200)
}
console.log('Timeline passed for all five 20-minute workouts.')
