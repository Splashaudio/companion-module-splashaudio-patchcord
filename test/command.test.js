import { test } from 'node:test'
import assert from 'node:assert/strict'
import { listChoices, salvoLine } from '../src/command.js'

test('names are quoted, hotkeys are not, unsendable input is refused', () => {
	assert.equal(salvoLine({ by: 'name', name: ' Walk in ' }), 'SALVO "Walk in"\n')
	assert.equal(salvoLine({ by: 'name', name: '3' }), 'SALVO "3"\n')
	assert.equal(salvoLine({ by: 'hotkey', hotkey: 3 }), 'SALVO 3\n')
	for (const name of ['', 'a"b', 'a”b', 'a\nROUTE 1 1']) assert.equal(salvoLine({ by: 'name', name }), null)
	for (const hotkey of [0, 10, 1.5, 'x']) assert.equal(salvoLine({ by: 'hotkey', hotkey }), null)
})

test('list choices and a chosen router', () => {
	assert.equal(salvoLine({ by: 'list', salvo: 'Go', router: '10.0.0.1:9991' }), 'SALVO "Go" "10.0.0.1:9991"\n')
	assert.equal(salvoLine({ by: 'hotkey', hotkey: 3, router: 'a"b' }), null)
	assert.equal(salvoLine({ by: 'list', salvo: '' }), null)
	const reply =
		'[{"name":"A","address":"1","salvos":[{"name":"Go"}]},{"name":"B","address":"2","salvos":[{"name":"Go"}]}]'
	assert.deepEqual(listChoices(reply).salvos, [{ id: 'Go', label: 'Go' }])
	assert.equal(listChoices(reply).routers.length, 2)
	assert.equal(listChoices('nonsense'), null)
})
