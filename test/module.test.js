import { test } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import PatchCord from '../src/main.js'

const wait = () => new Promise((done) => setTimeout(done, 100))

// the real action and TCPHelper against a pretend Patch Cord; only Companion's side is stubbed
test('lists salvos, and only names a router once Patch Cord has answered', async () => {
	let received = ''
	let client
	const server = net.createServer((c) => (client = c).on('data', (d) => (received += d)))
	await new Promise((done) => server.listen(0, '127.0.0.1', done))
	let actions
	const m = Object.assign(Object.create(PatchCord.prototype), {
		setActionDefinitions: (a) => (actions = a),
		updateStatus: () => {},
		log: () => {},
	})
	await m.init({ host: '127.0.0.1', port: server.address().port })
	await wait()
	const fire = (options) => actions.salvo.callback({ options })
	fire({ by: 'name', name: 'Walk in' })
	fire({ by: 'hotkey', hotkey: 3, router: 'hub' }) // no reply yet: an old Patch Cord would fire everything
	await wait()
	assert.equal(received, 'LIST\nSALVO "Walk in"\n')

	const reply = Buffer.from('[{"name":"Hüb","address":"hub","salvos":[{"name":"Go"}]}]\n')
	const middle = reply.indexOf(0xc3) + 1 // split inside a character
	client.write(reply.subarray(0, middle))
	await wait()
	client.write(reply.subarray(middle))
	await wait()
	const [, list, , , router] = actions.salvo.options
	assert.deepEqual(list.choices.at(-1), { id: 'Go', label: 'Go' })
	assert.deepEqual(router.choices.at(-1), { id: 'hub', label: 'Hüb (hub)' })
	received = ''
	fire({ by: 'list', salvo: 'Go', router: 'hub' })
	await wait()
	assert.equal(received, 'SALVO "Go" "hub"\n')
	await m.destroy()
	server.close()
})
