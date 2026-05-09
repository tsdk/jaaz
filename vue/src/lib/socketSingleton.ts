import { SocketIOManager } from '@/lib/socket'

let instance: SocketIOManager | null = null

export function getSocketManager(): SocketIOManager | null {
  return instance
}

export async function ensureSocket(): Promise<SocketIOManager> {
  if (instance) return instance
  const url =
    import.meta.env.DEV ? 'http://127.0.0.1:57988' : window.location.origin
  instance = new SocketIOManager({
    serverUrl: url,
    autoConnect: false,
  })
  await instance.connect(url)
  return instance
}
