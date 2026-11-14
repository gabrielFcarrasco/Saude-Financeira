import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { collection, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/firebase';

const CATEGORIAS = [
  { id: 'pacote', nome: 'Pacote Completo', cor: '#f43f5e', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg> },
  { id: 'espaco', nome: 'Apenas Espaço', cor: '#8b5cf6', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg> },
  { id: 'buffet', nome: 'Alimentação', cor: '#f59e0b', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg> },
  { id: 'assessoria', nome: 'Assessoria', cor: '#14b8a6', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg> },
  { id: 'foto', nome: 'Foto e Vídeo', cor: '#0ea5e9', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle></svg> },
  { id: 'musica', nome: 'Música / DJ', cor: '#ec4899', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg> },
  { id: 'decoracao', nome: 'Decoração', cor: '#10b981', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg> },
  { id: 'vestuario', nome: 'Vestuário / Beleza', cor: '#d946ef', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"></path></svg> },
  { id: 'outros', nome: 'Outros', cor: '#64748b', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg> }
];

const AVALIACOES_CONFIG: Record<string, { label: string, cor: string, bg: string, border: string, icon: React.ReactNode }> = {
  verde: { 
    label: 'Favorito', cor: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', border: '#10b981', 
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> 
  },
  amarelo: { 
    label: 'Em Análise', cor: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)', border: '#f59e0b', 
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg> 
  },
  vermelho: { 
    label: 'Descartado', cor: '#ef4444', bg: 'rgba(239, 68, 68, 0.1)', border: '#ef4444', 
    icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg> 
  }
};

const STATUS_CONFIG: Record<string, { label: string, cor: string }> = {
  pesquisando: { label: 'Em Pesquisa', cor: '#8b5cf6' },
  negociando: { label: 'Negociando', cor: '#f59e0b' },
  fechado: { label: 'Fechado', cor: '#10b981' }
};

const MOTIVOS_RAPIDOS = [
  'Preço muito alto', 'Sem data disponível', 'Localização ou Acesso ruim', 
  'Pouca confiança no serviço', 'Condições inflexíveis', 'Outra preferência'
];

// FUNÇÃO INTELIGENTE PARA IDENTIFICAR O TIPO DE LINK
const gerarLinkContato = (contato: string) => {
  if (!contato) return '';
  const texto = contato.trim();
  if (texto.startsWith('@')) return `https://instagram.com/${texto.substring(1)}`;
  if (texto.startsWith('http')) return texto;
  if (texto.startsWith('www.')) return `https://${texto}`;
  
  const apenasNumeros = texto.replace(/\D/g, '');
  if (apenasNumeros.length >= 10 && apenasNumeros.length <= 13) {
    // Adiciona o 55 (Brasil) por padrão caso não tenha
    return `https://wa.me/${apenasNumeros.length === 11 || apenasNumeros.length === 10 ? '55' : ''}${apenasNumeros}`;
  }
  return texto;
};

export const CasamentoModalPlanner = ({
  plannerAberto, setPlannerAberto, casalId, fornecedores, formatMoney, tetoCasamento, valorComprometido
}: any) => {

  const [formAberto, setFormAberto] = useState(false);
  const [idEdicao, setIdEdicao] = useState<string | null>(null);
  
  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState('espaco');
  const [itensInclusos, setItensInclusos] = useState('');
  const [status, setStatus] = useState('pesquisando');
  const [avaliacao, setAvaliacao] = useState('amarelo');
  const [valorInicial, setValorInicial] = useState(''); 
  const [valor, setValor] = useState(''); 
  const [contato, setContato] = useState('');
  const [temContratoAnexado, setTemContratoAnexado] = useState(false); 
  const [motivoDescarte, setMotivoDescarte] = useState('');

  const [isProcessando, setIsProcessando] = useState(false);
  
  const [filtroAvaliacao, setFiltroAvaliacao] = useState('todos');
  const [busca, setBusca] = useState('');

  const fornecedoresFiltrados = useMemo(() => {
    return fornecedores.filter((f: any) => {
      const atendeBusca = f.nome?.toLowerCase().includes(busca.toLowerCase());
      const avalAtual = f.avaliacao || (f.status === 'fechado' ? 'verde' : 'amarelo');
      
      const atendeAvaliacao = 
        filtroAvaliacao === 'todos' ? true :
        filtroAvaliacao === 'fechado' ? f.status === 'fechado' :
        avalAtual === filtroAvaliacao;

      return atendeBusca && atendeAvaliacao;
    });
  }, [fornecedores, busca, filtroAvaliacao]);

  if (!plannerAberto) return null;

  const handleMask = (e: any, setter: any) => {
    const numbers = e.target.value.replace(/\D/g, '');
    setter(numbers ? (parseInt(numbers, 10) / 100).toFixed(2) : '');
  };

  const formatMask = (val: string | number) => {
    if (!val) return '';
    return Number(val).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const abrirFormNovo = () => {
    setIdEdicao(null); setNome(''); setCategoria('espaco'); setItensInclusos(''); setStatus('pesquisando'); 
    setAvaliacao('amarelo'); setValorInicial(''); setValor(''); setContato(''); setTemContratoAnexado(false);
    setMotivoDescarte('');
    setFormAberto(true);
  };

  const abrirFormEdicao = (f: any) => {
    setIdEdicao(f.id); setNome(f.nome); setCategoria(f.categoria); setItensInclusos(f.itensInclusos || ''); setStatus(f.status || 'pesquisando'); 
    setAvaliacao(f.avaliacao || (f.status === 'fechado' ? 'verde' : 'amarelo'));
    setValorInicial(f.valorInicial ? f.valorInicial.toString() : '');
    setValor(f.valor ? f.valor.toString() : ''); 
    setContato(f.contato || '');
    setTemContratoAnexado(f.temContratoAnexado || false);
    setMotivoDescarte(f.motivoDescarte || '');
    setFormAberto(true);
  };

  const handleSalvar = async () => {
    if (!casalId || !nome) return;
    setIsProcessando(true);
    try {
      const payload = { 
        nome, categoria, itensInclusos, status, avaliacao,
        valorInicial: Number(valorInicial || 0), valor: Number(valor || 0), 
        contato, temContratoAnexado, motivoDescarte, updatedAt: serverTimestamp() 
      };
      if (idEdicao) await updateDoc(doc(db, 'casais', casalId, 'fornecedores', idEdicao), payload);
      else await addDoc(collection(db, 'casais', casalId, 'fornecedores'), { ...payload, createdAt: serverTimestamp() });
      setFormAberto(false);
    } catch (e) { console.error(e); } finally { setIsProcessando(false); }
  };

  const handleExcluir = async () => {
    if (!idEdicao || !window.confirm("Deseja realmente apagar este fornecedor?")) return;
    setIsProcessando(true);
    try {
      await deleteDoc(doc(db, 'casais', casalId, 'fornecedores', idEdicao));
      setFormAberto(false);
    } catch (e) {} finally { setIsProcessando(false); }
  };

  const percentualTeto = tetoCasamento > 0 ? (valorComprometido / tetoCasamento) * 100 : 0;

  return createPortal(
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      
      <div className="animate-slide-up" style={{ background: 'var(--bg)', borderRadius: '24px', width: '100%', maxWidth: '750px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.3)' }}>
        
        {/* CABEÇALHO DO MODAL */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 24px', borderBottom: '1px solid var(--border)', background: 'var(--code-bg)' }}>
          <div>
            <h3 style={{ margin: 0, color: 'var(--text-h)', fontSize: '1.2rem' }}>Fornecedores & Propostas</h3>
          </div>
          <button onClick={() => setPlannerAberto(false)} style={{ background: 'var(--bg)', border: '1px solid var(--border)', width: '32px', height: '32px', borderRadius: '50%', color: 'var(--text-h)', cursor: 'pointer', fontWeight: 'bold' }}>X</button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>
          
          {!formAberto ? (
            /* ==============================
               TELA 1: LISTAGEM E DASHBOARD
               ============================== */
            <>
              {/* RESUMO FINANCEIRO */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
                <div style={{ flex: '1 1 200px', background: 'var(--code-bg)', padding: '16px', borderRadius: '16px', border: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text)', textTransform: 'uppercase' }}>Valor Comprometido</span>
                  <h2 style={{ margin: '4px 0 0 0', color: '#10b981', fontSize: '1.4rem' }}>{formatMoney(valorComprometido)}</h2>
                </div>
                <div style={{ flex: '1 1 200px', background: 'var(--code-bg)', padding: '16px', borderRadius: '16px', border: '1px dashed var(--border)' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text)', textTransform: 'uppercase' }}>Restante no Teto</span>
                  <h2 style={{ margin: '4px 0 0 0', color: 'var(--text-h)', fontSize: '1.4rem' }}>{formatMoney(tetoCasamento - valorComprometido)}</h2>
                </div>
              </div>

              {/* BARRA DE PROGRESSO */}
              <div style={{ width: '100%', height: '8px', background: 'var(--border)', borderRadius: '10px', overflow: 'hidden', marginBottom: '24px' }}>
                <div style={{ width: `${Math.min(percentualTeto, 100)}%`, height: '100%', background: percentualTeto > 90 ? '#ef4444' : '#10b981', transition: 'width 1s ease' }}></div>
              </div>

              {/* BUSCA E FILTROS */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text)' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                  </div>
                  <input 
                    type="text" placeholder="Buscar pelo nome do fornecedor..." value={busca} onChange={(e) => setBusca(e.target.value)}
                    style={{ width: '100%', padding: '12px 16px 12px 42px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--code-bg)', color: 'var(--text-h)', fontSize: '0.95rem', outline: 'none' }}
                  />
                </div>
                
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <button onClick={() => setFiltroAvaliacao('todos')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', border: filtroAvaliacao === 'todos' ? '1px solid var(--text-h)' : '1px solid var(--border)', background: filtroAvaliacao === 'todos' ? 'var(--text-h)' : 'var(--bg)', color: filtroAvaliacao === 'todos' ? 'var(--bg)' : 'var(--text)', fontWeight: 'bold', fontSize: '0.8rem', cursor: 'pointer' }}>
                    Todos
                  </button>
                  <button onClick={() => setFiltroAvaliacao('fechado')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', border: filtroAvaliacao === 'fechado' ? '1px solid #10b981' : '1px solid var(--border)', background: filtroAvaliacao === 'fechado' ? '#10b981' : 'var(--bg)', color: filtroAvaliacao === 'fechado' ? '#fff' : 'var(--text)', fontWeight: 'bold', fontSize: '0.8rem', cursor: 'pointer' }}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> Fechados
                  </button>
                  <button onClick={() => setFiltroAvaliacao('verde')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', border: filtroAvaliacao === 'verde' ? '1px solid #10b981' : '1px solid var(--border)', background: filtroAvaliacao === 'verde' ? 'rgba(16, 185, 129, 0.1)' : 'var(--bg)', color: filtroAvaliacao === 'verde' ? '#10b981' : 'var(--text)', fontWeight: 'bold', fontSize: '0.8rem', cursor: 'pointer' }}>
                    {AVALIACOES_CONFIG.verde.icon} Favoritos
                  </button>
                  <button onClick={() => setFiltroAvaliacao('amarelo')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', border: filtroAvaliacao === 'amarelo' ? '1px solid #f59e0b' : '1px solid var(--border)', background: filtroAvaliacao === 'amarelo' ? 'rgba(245, 158, 11, 0.1)' : 'var(--bg)', color: filtroAvaliacao === 'amarelo' ? '#f59e0b' : 'var(--text)', fontWeight: 'bold', fontSize: '0.8rem', cursor: 'pointer' }}>
                    {AVALIACOES_CONFIG.amarelo.icon} Em Análise
                  </button>
                  <button onClick={() => setFiltroAvaliacao('vermelho')} style={{ display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '10px', border: filtroAvaliacao === 'vermelho' ? '1px solid #ef4444' : '1px solid var(--border)', background: filtroAvaliacao === 'vermelho' ? 'rgba(239, 68, 68, 0.1)' : 'var(--bg)', color: filtroAvaliacao === 'vermelho' ? '#ef4444' : 'var(--text)', fontWeight: 'bold', fontSize: '0.8rem', cursor: 'pointer' }}>
                    {AVALIACOES_CONFIG.vermelho.icon} Descartados
                  </button>
                </div>
              </div>

              {/* LISTA DE FORNECEDORES */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {fornecedoresFiltrados.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '30px', background: 'var(--code-bg)', borderRadius: '16px', border: '1px dashed var(--border)' }}>
                    <span style={{ color: 'var(--text)' }}>Nenhuma proposta encontrada.</span>
                  </div>
                ) : (
                  fornecedoresFiltrados.map((f: any) => {
                    const cat = CATEGORIAS.find(c => c.id === f.categoria) || CATEGORIAS[CATEGORIAS.length - 1];
                    const avalKey = f.avaliacao || (f.status === 'fechado' ? 'verde' : 'amarelo');
                    const stat = STATUS_CONFIG[f.status || 'pesquisando'];
                    const economia = (f.valorInicial || 0) - (f.valor || 0);

                    return (
                      <div key={f.id} onClick={() => abrirFormEdicao(f)} style={{ background: 'var(--bg)', padding: '16px', borderRadius: '16px', border: `1px solid ${AVALIACOES_CONFIG[avalKey].border}`, cursor: 'pointer', transition: '0.2s' }}>
                        
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flex: 1, minWidth: '200px' }}>
                            
                            <div style={{ width: '44px', height: '44px', borderRadius: '14px', background: `${cat.cor}15`, color: cat.cor, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                              {cat.icon}
                            </div>

                            <div>
                              <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 4px 0', color: 'var(--text-h)', fontSize: '1.05rem', wordBreak: 'break-word' }}>
                                {f.nome}
                                <span style={{ color: AVALIACOES_CONFIG[avalKey].cor, display: 'flex' }}>
                                  {AVALIACOES_CONFIG[avalKey].icon}
                                </span>
                              </h4>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text)' }}>{cat.nome} • <span style={{ color: stat.cor, fontWeight: 'bold' }}>{stat.label}</span></span>
                            </div>
                          </div>
                          
                          <div style={{ textAlign: 'right', minWidth: '100px' }}>
                            <span style={{ fontWeight: 'bold', color: f.status === 'fechado' ? '#10b981' : 'var(--text-h)', fontSize: '1.1rem' }}>
                              {f.valor ? formatMoney(f.valor) : (f.valorInicial ? formatMoney(f.valorInicial) : '--')}
                            </span>
                          </div>
                        </div>

                        {f.itensInclusos && (
                          <div style={{ marginTop: '12px', fontSize: '0.8rem', color: 'var(--text)', background: 'var(--code-bg)', padding: '8px 12px', borderRadius: '8px' }}>
                            {f.itensInclusos}
                          </div>
                        )}

                        {/* EXIBIÇÃO DO LINK DE CONTATO CLICÁVEL NA LISTA */}
                        {f.contato && (
                          <div style={{ marginTop: '8px' }}>
                            <a 
                              href={gerarLinkContato(f.contato)} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()} 
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-h)', fontWeight: 'bold', textDecoration: 'none', background: 'var(--code-bg)', padding: '6px 12px', borderRadius: '8px', border: '1px solid var(--border)', transition: '0.2s' }}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                              {f.contato.startsWith('@') ? 'Ver Instagram' : f.contato.replace(/\D/g, '').length >= 10 ? 'Enviar WhatsApp' : 'Acessar Link'}
                            </a>
                          </div>
                        )}

                        {f.motivoDescarte && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontSize: '0.75rem', color: '#ef4444', fontWeight: 'bold' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"></line></svg>
                            {f.motivoDescarte}
                          </div>
                        )}
                        
                        {economia > 0 && f.status === 'fechado' && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', fontSize: '0.75rem', color: '#10b981', fontWeight: 'bold' }}>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><line x1="7" y1="7" x2="7.01" y2="7"></line></svg>
                            Economia: {formatMoney(economia)}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

            </>
          ) : (
            /* ==============================
               TELA 2: FORMULÁRIO DE CADASTRO
               ============================== */
            <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text)', fontWeight: 'bold' }}>Nome do Fornecedor / Empresa</label>
                <input type="text" value={nome} onChange={e => setNome(e.target.value)} placeholder="Ex: Buffet Sol e Lua..." style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--code-bg)', color: 'var(--text-h)', marginTop: '4px', fontSize: '1rem', outline: 'none' }} />
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ flex: '1 1 150px' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text)', fontWeight: 'bold' }}>Categoria</label>
                  <select value={categoria} onChange={e => setCategoria(e.target.value)} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--code-bg)', color: 'var(--text-h)', marginTop: '4px', fontSize: '0.9rem', outline: 'none' }}>
                    {CATEGORIAS.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                  </select>
                </div>
                <div style={{ flex: '1 1 150px' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text)', fontWeight: 'bold' }}>Status Atual</label>
                  <select value={status} onChange={e => {
                    setStatus(e.target.value);
                    if (e.target.value === 'fechado') setAvaliacao('verde');
                  }} style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--code-bg)', color: 'var(--text-h)', marginTop: '4px', fontSize: '0.9rem', outline: 'none' }}>
                    {Object.entries(STATUS_CONFIG).map(([key, conf]) => <option key={key} value={key}>{conf.label}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text)', fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>Avaliação / Sinalizador</label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {Object.entries(AVALIACOES_CONFIG).map(([key, conf]) => (
                    <button
                      key={key} type="button"
                      onClick={() => setAvaliacao(key)}
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '10px 12px', borderRadius: '10px', border: avaliacao === key ? `2px solid ${conf.cor}` : '1px solid var(--border)', background: avaliacao === key ? conf.bg : 'var(--code-bg)', color: avaliacao === key ? conf.cor : 'var(--text)', fontWeight: 'bold', fontSize: '0.85rem', cursor: 'pointer', flex: '1 1 auto', transition: '0.2s' }}
                    >
                      {conf.icon} {conf.label}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', background: 'var(--code-bg)', padding: '16px', borderRadius: '16px', border: '1px solid var(--border)' }}>
                <div style={{ flex: '1 1 140px' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text)', fontWeight: 'bold' }}>Valor Inicial / 1ª Proposta</label>
                  <input type="text" inputMode="numeric" value={formatMask(valorInicial)} onChange={(e) => handleMask(e, setValorInicial)} placeholder="R$ 0,00" style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-h)', marginTop: '4px', fontSize: '0.95rem', outline: 'none' }} />
                </div>
                <div style={{ flex: '1 1 140px' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: 'bold' }}>Valor Final (Fechado)</label>
                  <input type="text" inputMode="numeric" value={formatMask(valor)} onChange={(e) => handleMask(e, setValor)} placeholder="R$ 0,00" style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--accent)', background: 'var(--bg)', color: 'var(--text-h)', marginTop: '4px', fontSize: '0.95rem', fontWeight: 'bold', outline: 'none' }} />
                </div>
              </div>

              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text)', fontWeight: 'bold' }}>Detalhes da Proposta</label>
                <textarea rows={3} value={itensInclusos} onChange={e => setItensInclusos(e.target.value)} placeholder="O que está incluso na proposta? (Ex: Gerador, 5 horas de festa...)" style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--code-bg)', color: 'var(--text-h)', marginTop: '4px', fontSize: '0.9rem', outline: 'none', resize: 'vertical' }} />
              </div>

              {/* CAMPO DE CONTATO COM BOTÃO DE ACESSO */}
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text)', fontWeight: 'bold' }}>Contato / Instagram / Link</label>
                <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                  <input type="text" value={contato} onChange={e => setContato(e.target.value)} placeholder="@instagram, WhatsApp, ou link..." style={{ flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid var(--border)', background: 'var(--code-bg)', color: 'var(--text-h)', fontSize: '0.9rem', outline: 'none' }} />
                  
                  {contato && (
                    <a 
                      href={gerarLinkContato(contato)} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      title="Testar Link"
                      style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px', borderRadius: '12px', background: 'var(--code-bg)', border: '1px solid var(--border)', color: 'var(--text-h)', cursor: 'pointer', transition: '0.2s' }}
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
                    </a>
                  )}
                </div>
              </div>

              {avaliacao === 'vermelho' && (
                <div style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.3)', padding: '16px', borderRadius: '16px' }}>
                  <label style={{ fontSize: '0.75rem', color: '#ef4444', fontWeight: 'bold' }}>Motivo do Descarte</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', margin: '8px 0' }}>
                    {MOTIVOS_RAPIDOS.map((m, i) => (
                      <button key={i} type="button" onClick={() => setMotivoDescarte(prev => prev ? `${prev} • ${m}` : m)} style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text)', padding: '6px 10px', borderRadius: '8px', fontSize: '0.75rem', cursor: 'pointer', transition: '0.15s' }}>+ {m}</button>
                    ))}
                  </div>
                  <input type="text" value={motivoDescarte} onChange={e => setMotivoDescarte(e.target.value)} placeholder="Escreva o motivo específico..." style={{ width: '100%', padding: '12px', borderRadius: '10px', border: '1px solid var(--border)', background: 'var(--bg)', color: 'var(--text-h)', fontSize: '0.85rem', outline: 'none' }} />
                </div>
              )}

              {status === 'fechado' && (
                <div onClick={() => setTemContratoAnexado(!temContratoAnexado)} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--code-bg)', border: '1px solid var(--border)', padding: '16px', borderRadius: '12px', cursor: 'pointer' }}>
                  <input type="checkbox" checked={temContratoAnexado} readOnly style={{ width: '18px', height: '18px', cursor: 'pointer' }} />
                  <span style={{ fontWeight: 'bold', color: 'var(--text-h)', fontSize: '0.9rem' }}>Contrato já assinado e salvo em segurança</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* RODAPÉ DO MODAL (BOTÕES) */}
        <div style={{ padding: '20px 24px', borderTop: '1px solid var(--border)', background: 'var(--code-bg)', display: 'flex', gap: '12px' }}>
          {!formAberto ? (
            <button onClick={abrirFormNovo} style={{ width: '100%', padding: '14px', borderRadius: '12px', background: 'var(--accent)', color: '#fff', border: 'none', fontWeight: 'bold', fontSize: '1rem', cursor: 'pointer' }}>
              + Cadastrar Fornecedor
            </button>
          ) : (
            <>
              {idEdicao && (
                <button onClick={handleExcluir} disabled={isProcessando} style={{ padding: '14px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: 'none', fontWeight: 'bold', cursor: 'pointer' }}>
                  Excluir
                </button>
              )}
              <button onClick={() => setFormAberto(false)} disabled={isProcessando} style={{ flex: 1, padding: '14px', borderRadius: '12px', background: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--border)', fontWeight: 'bold', cursor: 'pointer' }}>
                Cancelar
              </button>
              <button onClick={handleSalvar} disabled={isProcessando || !nome} style={{ flex: 2, padding: '14px', borderRadius: '12px', background: 'var(--accent)', color: '#fff', border: 'none', fontWeight: 'bold', cursor: 'pointer', opacity: (!nome || isProcessando) ? 0.5 : 1 }}>
                {isProcessando ? 'Salvando...' : 'Salvar Proposta'}
              </button>
            </>
          )}
        </div>

      </div>
    </div>,
    document.body
  );
};