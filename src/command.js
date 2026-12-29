// The line Patch Cord reads (Serial.swift / Serial.cs), or null if it can't be sent safely.
// Quoted means a name or router, a bare number means the hotkey. There is no escaping, so quotes and returns are refused.
const quote = (value) => {
	const s = String(value ?? '').trim()
	return s && !/["“”\r\n]/.test(s) ? `"${s}"` : null
}

export function salvoLine({ by, salvo, name, hotkey, router }) {
	const n = Number(hotkey)
	const what =
		by === 'hotkey' ? (Number.isInteger(n) && n >= 1 && n <= 9 ? n : null) : quote(by === 'list' ? salvo : name)
	const where = router ? quote(router) : ''
	if (what === null || where === null) return null
	return `SALVO ${what}${where && ' ' + where}\n`
}

// Dropdown choices from the reply to LIST, or null if the line is not one.
export function listChoices(line) {
	try {
		const salvos = new Map()
		const routers = new Map()
		for (const r of JSON.parse(line)) {
			routers.set(String(r.address), { id: String(r.address), label: `${r.name} (${r.address})` })
			for (const s of r.salvos) salvos.set(String(s.name), { id: String(s.name), label: String(s.name) })
		}
		return { salvos: [...salvos.values()], routers: [...routers.values()] }
	} catch {
		return null
	}
}
