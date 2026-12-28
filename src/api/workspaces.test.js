import { describe, expect, it, vi } from 'vitest'
import { createWorkspacesApi } from './workspaces'

const ID = '0ec9d56e-74ad-451a-aed3-2f15328c7523'

describe('createWorkspacesApi', () => {
  it('lista devolvendo só o vetor de análises', async () => {
    const client = { request: vi.fn().mockResolvedValue({ workspaces: [{ id: '1' }] }) }

    const result = await createWorkspacesApi(client).list('tok')

    expect(client.request).toHaveBeenCalledWith('/workspaces', { token: 'tok' })
    expect(result).toEqual([{ id: '1' }])
  })

  it('abre uma análise pelo id e devolve só ela', async () => {
    const client = { request: vi.fn().mockResolvedValue({ workspace: { id: ID, data: {} } }) }

    const result = await createWorkspacesApi(client).get('tok', ID)

    expect(client.request).toHaveBeenCalledWith(`/workspaces/${ID}`, { token: 'tok' })
    expect(result).toEqual({ id: ID, data: {} })
  })

  it('cria enviando só nome e dados', async () => {
    const client = { request: vi.fn().mockResolvedValue({ workspace: { id: ID } }) }

    const result = await createWorkspacesApi(client).create('tok', {
      name: 'A',
      data: { version: 1 },
      extra: 'x',
    })

    expect(client.request).toHaveBeenCalledWith('/workspaces', {
      method: 'POST',
      token: 'tok',
      body: { name: 'A', data: { version: 1 } },
    })
    expect(result).toEqual({ id: ID })
  })

  it('atualiza por PUT no endereço da análise', async () => {
    const client = { request: vi.fn().mockResolvedValue({ workspace: { id: ID } }) }

    await createWorkspacesApi(client).update('tok', ID, { name: 'B', data: { version: 1 } })

    expect(client.request).toHaveBeenCalledWith(`/workspaces/${ID}`, {
      method: 'PUT',
      token: 'tok',
      body: { name: 'B', data: { version: 1 } },
    })
  })

  it('apaga por DELETE', async () => {
    const client = { request: vi.fn().mockResolvedValue(null) }

    await createWorkspacesApi(client).remove('tok', ID)

    expect(client.request).toHaveBeenCalledWith(`/workspaces/${ID}`, {
      method: 'DELETE',
      token: 'tok',
    })
  })

  it('codifica o id para não alterar o caminho da requisição', async () => {
    const client = { request: vi.fn().mockResolvedValue({}) }

    await createWorkspacesApi(client).get('tok', '../auth/me')

    expect(client.request.mock.calls[0][0]).toBe('/workspaces/..%2Fauth%2Fme')
  })
})