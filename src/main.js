import { InstanceBase, InstanceStatus, Regex, TCPHelper } from '@companion-module/base'
import { listChoices, salvoLine } from './command.js'
import { UpgradeScripts } from './upgrades.js'

export { UpgradeScripts }

export default class PatchCordInstance extends InstanceBase {
	async init(config) {
		this.choices = { salvos: [], routers: [] }
		this.defineActions()
		await this.configUpdated(config)
	}

	defineActions() {
		this.setActionDefinitions({
			salvo: {
				name: 'Fire salvo',
				options: [
					{
						type: 'dropdown',
						id: 'by',
						label: 'Fire by',
						default: 'list',
						choices: [
							{ id: 'list', label: 'From list' },
							{ id: 'name', label: 'Typed name' },
							{ id: 'hotkey', label: 'Hotkey number' },
						],
						disableAutoExpression: true,
					},
					{
						type: 'dropdown',
						id: 'salvo',
						label: 'Salvo',
						default: '',
						choices: [{ id: '', label: '(pick a salvo)' }, ...this.choices.salvos],
						allowCustom: true, // a saved button must survive Patch Cord being closed
						isVisibleExpression: "$(options:by) == 'list'",
					},
					{
						type: 'textinput',
						id: 'name',
						label: 'Salvo name',
						default: '',
						useVariables: true,
						isVisibleExpression: "$(options:by) == 'name'",
					},
					{
						type: 'number',
						id: 'hotkey',
						label: 'Hotkey number',
						default: 1,
						min: 1,
						max: 9,
						isVisibleExpression: "$(options:by) == 'hotkey'",
					},
					{
						type: 'dropdown',
						id: 'router',
						label: 'Router',
						default: '',
						choices: [{ id: '', label: 'All armed windows' }, ...this.choices.routers],
						allowCustom: true,
					},
				],
				callback: ({ options }) => {
					const line = salvoLine(options)
					if (!line) this.log('warn', 'Salvo not sent: give a salvo without double quotes, or a hotkey from 1 to 9')
					else if (!this.socket?.isConnected) this.log('warn', 'Salvo not sent: not connected to Patch Cord')
					// an older Patch Cord ignores the router and would fire every armed window
					else if (options.router && !this.listed)
						this.log('warn', 'Salvo not sent: update Patch Cord to choose a router')
					else this.socket.send(line)
				},
			},
		})
	}

	ask() {
		if (this.socket?.isConnected) this.socket.send('LIST\n')
	}

	receive(data) {
		this.buffer = Buffer.concat([this.buffer, data])
		let end
		while ((end = this.buffer.indexOf(10)) >= 0) {
			const choices = listChoices(this.buffer.toString('utf8', 0, end))
			this.buffer = this.buffer.subarray(end + 1)
			if (!choices) continue
			this.listed = true
			if (JSON.stringify(choices) === JSON.stringify(this.choices)) continue
			this.choices = choices
			this.defineActions()
		}
		if (this.buffer.length > 1e6) this.buffer = Buffer.alloc(0)
	}

	async configUpdated(config) {
		await this.destroy()
		const host = config.host?.trim()
		if (!host || !config.port) return this.updateStatus(InstanceStatus.BadConfig)
		this.socket = new TCPHelper(host, config.port)
		this.socket.on('status_change', (status, message) => this.updateStatus(status, message))
		this.socket.on('error', (err) => this.log('debug', err.message))
		this.socket.on('connect', () => {
			this.listed = false // until this Patch Cord answers LIST
			this.buffer = Buffer.alloc(0)
			this.ask()
		})
		this.socket.on('data', (data) => this.receive(data))
		this.timer = setInterval(() => this.ask(), 3000) // Patch Cord doesn't push changes
	}

	async destroy() {
		clearInterval(this.timer)
		this.socket?.destroy()
		this.socket = undefined
	}

	getConfigFields() {
		return [
			{
				type: 'textinput',
				id: 'host',
				label: 'Patch Cord host',
				width: 8,
				default: '127.0.0.1',
				regex: Regex.HOSTNAME,
			},
			{ type: 'number', id: 'port', label: 'Serial port (TCP)', width: 4, default: 53536, min: 1, max: 65535 },
		]
	}
}
