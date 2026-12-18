import { useState, type FormEvent } from 'react'
import { Fuel, Gift, History, QrCode, CheckCircle2, ScanLine } from 'lucide-react'

type Tab = 'abastecer' | 'retirada' | 'turno'

type EventoTurno = {
  id: string
  hora: string
  tipo: 'Abastecimento' | 'Retirada'
  cliente: string
  detalhe: string
  pontos: string
}

const PRODUTOS = ['Gasolina Comum', 'Gasolina Aditivada', 'Etanol', 'Diesel S10', 'Conveniência']

function App() {
  const [tab, setTab] = useState<Tab>('abastecer')
  const [cartaoOuCpf, setCartaoOuCpf] = useState('ELO-4821-9034')
  const [produto, setProduto] = useState(PRODUTOS[1])
  const [valor, setValor] = useState('180')
  const [litros, setLitros] = useState('28.5')
  const [codigoRetirada, setCodigoRetirada] = useState('RES-8492-X7')
  const [reservaEncontrada, setReservaEncontrada] = useState<{
    codigo: string
    cliente: string
    premio: string
    status: 'Reservado' | 'Retirado'
  } | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [eventos, setEventos] = useState<EventoTurno[]>([
    {
      id: 'e1',
      hora: '14:22',
      tipo: 'Abastecimento',
      cliente: 'ELO-4821-9034',
      detalhe: 'Gasolina Aditivada · R$ 200,00',
      pontos: '+20 pts',
    },
  ])

  const valorNum = Number(valor.replace(',', '.')) || 0
  const pontosPrevistos = Math.floor(valorNum * 0.1) // 1 ponto a cada R$ 10

  function notify(msg: string) {
    setToast(msg)
    setTimeout(() => setToast(null), 2600)
  }

  function simularLeituraQr() {
    setCartaoOuCpf('ELO-4821-9034')
    notify('QR Code do cliente lido: ELO-4821-9034')
  }

  function lancarAbastecimento(e: FormEvent) {
    e.preventDefault()
    if (!cartaoOuCpf.trim() || valorNum <= 0) {
      notify('Informe o cartão/CPF e um valor válido.')
      return
    }
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    setEventos((prev) => [
      {
        id: crypto.randomUUID(),
        hora,
        tipo: 'Abastecimento',
        cliente: cartaoOuCpf.trim(),
        detalhe: `${produto} · R$ ${valorNum.toFixed(2).replace('.', ',')}`,
        pontos: `+${pontosPrevistos} pts`,
      },
      ...prev,
    ])
    notify(`Abastecimento lançado! +${pontosPrevistos} pts creditados.`)
    setValor('')
    setLitros('')
  }

  function buscarReserva(e: FormEvent) {
    e.preventDefault()
    if (!codigoRetirada.trim()) return
    setReservaEncontrada({
      codigo: codigoRetirada.trim().toUpperCase(),
      cliente: 'Alisson Dias (ELO-4821-9034)',
      premio: 'Café Expresso + Pão de Queijo',
      status: 'Reservado',
    })
  }

  function confirmarEntrega() {
    if (!reservaEncontrada) return
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    setReservaEncontrada({ ...reservaEncontrada, status: 'Retirado' })
    setEventos((prev) => [
      {
        id: crypto.randomUUID(),
        hora,
        tipo: 'Retirada',
        cliente: reservaEncontrada.cliente,
        detalhe: `${reservaEncontrada.premio} (${reservaEncontrada.codigo})`,
        pontos: 'Entregue',
      },
      ...prev,
    ])
    notify(`Retirada ${reservaEncontrada.codigo} validada com sucesso!`)
  }

  return (
    <div className="op-shell">
      {toast && <div className="toast">{toast}</div>}

      <header className="op-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="brand-mark">e+</div>
          <div>
            <strong style={{ display: 'block', fontSize: 16 }}>App do Posto</strong>
            <small style={{ opacity: 0.85, fontSize: 11 }}>Posto Centro · Frentista: Carlos</small>
          </div>
        </div>
        <span className="badge" style={{ background: 'rgba(255,255,255,0.14)', color: '#d7ed9f' }}>
          Turno Ativo
        </span>
      </header>

      <div className="tabs">
        <button className={`tab-btn ${tab === 'abastecer' ? 'active' : ''}`} onClick={() => setTab('abastecer')}>
          <Fuel size={16} /> Abastecer
        </button>
        <button className={`tab-btn ${tab === 'retirada' ? 'active' : ''}`} onClick={() => setTab('retirada')}>
          <Gift size={16} /> Retirada
        </button>
        <button className={`tab-btn ${tab === 'turno' ? 'active' : ''}`} onClick={() => setTab('turno')}>
          <History size={16} /> Turno ({eventos.length})
        </button>
      </div>

      <main className="content">
        {tab === 'abastecer' && (
          <>
            <div className="scanner-box">
              <ScanLine size={28} color="#d7ed9f" />
              <strong style={{ fontSize: 15 }}>Identificar Cliente na Pista</strong>
              <small style={{ opacity: 0.8 }}>Leia o QR Code do app do cliente ou digite o CPF</small>
              <button type="button" className="btn-lg btn-accent" style={{ marginTop: 6 }} onClick={simularLeituraQr}>
                <QrCode size={18} /> Ler QR Code do Cliente
              </button>
            </div>

            <form className="card" onSubmit={lancarAbastecimento}>
              <div className="field">
                <label htmlFor="cliente">Cartão elo+ ou CPF</label>
                <input
                  id="cliente"
                  className="input tnum"
                  value={cartaoOuCpf}
                  onChange={(e) => setCartaoOuCpf(e.target.value)}
                  placeholder="ELO-0000-0000 ou CPF"
                />
              </div>

              <div className="field">
                <label htmlFor="produto">Produto</label>
                <select id="produto" className="input" value={produto} onChange={(e) => setProduto(e.target.value)}>
                  {PRODUTOS.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div className="field">
                  <label htmlFor="valor">Valor (R$)</label>
                  <input
                    id="valor"
                    className="input tnum"
                    inputMode="decimal"
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    placeholder="0,00"
                  />
                </div>
                <div className="field">
                  <label htmlFor="litros">Litros (opcional)</label>
                  <input
                    id="litros"
                    className="input tnum"
                    inputMode="decimal"
                    value={litros}
                    onChange={(e) => setLitros(e.target.value)}
                    placeholder="0,0"
                  />
                </div>
              </div>

              <div className="pts-preview">
                <span>Pontos a creditar</span>
                <span className="tnum" style={{ fontSize: 18 }}>+{pontosPrevistos} pts</span>
              </div>

              <button type="submit" className="btn-lg btn-primary">
                <CheckCircle2 size={18} /> Confirmar Abastecimento
              </button>
            </form>
          </>
        )}

        {tab === 'retirada' && (
          <>
            <form className="card" onSubmit={buscarReserva}>
              <div className="field">
                <label htmlFor="codigo">Código ou QR de Retirada</label>
                <input
                  id="codigo"
                  className="input tnum"
                  value={codigoRetirada}
                  onChange={(e) => setCodigoRetirada(e.target.value)}
                  placeholder="RES-0000-XX"
                />
              </div>
              <button type="submit" className="btn-lg btn-secondary">
                Buscar Reserva
              </button>
            </form>

            {reservaEncontrada && (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong className="tnum" style={{ fontSize: 16, color: 'var(--ink-strong)' }}>
                    {reservaEncontrada.codigo}
                  </strong>
                  <span className={`badge ${reservaEncontrada.status === 'Retirado' ? 'badge-success' : 'badge-warning'}`}>
                    {reservaEncontrada.status}
                  </span>
                </div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--ink-strong)' }}>{reservaEncontrada.premio}</div>
                  <small style={{ color: 'var(--ink-muted)' }}>{reservaEncontrada.cliente}</small>
                </div>
                {reservaEncontrada.status === 'Reservado' && (
                  <button className="btn-lg btn-primary" onClick={confirmarEntrega}>
                    <CheckCircle2 size={18} /> Confirmar Entrega do Prêmio
                  </button>
                )}
              </div>
            )}
          </>
        )}

        {tab === 'turno' && (
          <div className="card">
            <strong style={{ display: 'block', marginBottom: 10, color: 'var(--ink-strong)' }}>
              Movimentações do turno
            </strong>
            {eventos.map((ev) => (
              <div key={ev.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderTop: '1px solid var(--border)', gap: 10 }}>
                <div>
                  <strong style={{ fontSize: 13, display: 'block', color: 'var(--ink-strong)' }}>
                    {ev.tipo} · {ev.cliente}
                  </strong>
                  <small style={{ color: 'var(--ink-muted)' }}>{ev.hora} · {ev.detalhe}</small>
                </div>
                <span className="badge badge-success tnum">{ev.pontos}</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

export default App
