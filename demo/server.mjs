import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

const page = readFileSync(new URL('./public/index.html', import.meta.url))

export function createDemo() {
  const clients = new Set()
  const tickets = []
  const snapshot = () => JSON.stringify(tickets)
  return createServer(async (req, res) => {
    res.setHeader('Cache-Control', 'no-store')
    const send = (status, body) => {
      res.writeHead(status, {'Content-Type':'application/json'})
      res.end(JSON.stringify(body))
    }
    if (req.method === 'GET' && req.url === '/') {
      res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'})
      return res.end(page)
    }
    if (req.method === 'GET' && req.url === '/events') {
      res.writeHead(200, {'Content-Type':'text/event-stream'})
      clients.add(res)
      res.on('close', () => clients.delete(res))
      return res.write('data: ' + snapshot() + '\n\n')
    }
    if (req.method !== 'POST' || !['/book','/advance'].includes(req.url))
      return send(404, {error:'Unknown route'})
    if (req.headers['content-type']?.split(';', 1)[0].trim().toLowerCase() !== 'application/json')
      return send(415, {error:'Expected JSON'})
    let raw = ''
    try {
      for await (const part of req) {
        raw += part
        if (raw.length > 512) return send(413, {error:'Request too large'})
      }
      const input = JSON.parse(raw)
      let ticket
      if (req.url === '/book') {
        if (!['Wheat','Paddy','Maize'].includes(input?.crop) ||
            !Number.isInteger(input?.weight) || input.weight < 1 || input.weight > 100)
          return send(400, {error:'Select a crop and enter 1–100 whole quintals.'})
        if (tickets.length >= 100) return send(409, {error:'Demo limit reached. Restart the server.'})
        ticket = {id:tickets.length+1, crop:input.crop, weight:input.weight, status:'Waiting'}
        tickets.push(ticket)
      } else {
        ticket = tickets.find(t => t.status !== 'Completed')
        if (!ticket || ticket.id !== input?.id || ticket.status !== input?.status)
          return send(409, {error:'Queue changed. Check the current token.'})
        ticket.status = ticket.status === 'Waiting' ? 'Serving' : 'Completed'
      }
      for (const stream of clients) stream.write('data: ' + snapshot() + '\n\n')
      send(200, ticket)
    } catch {
      send(400, {error:'Invalid request'})
    }
  })
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  createDemo().listen(4178,'127.0.0.1',()=>console.log('KrishiSetu at http://127.0.0.1:4178'))
