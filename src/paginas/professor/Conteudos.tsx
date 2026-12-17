import { Plus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { alunosDe, removerConteudo, salvarConteudo } from '../../dados/acoes';
import { novoId } from '../../dados/armazenamento';
import type { Conteudo } from '../../dominio/tipos';
import { useBanco } from '../../estado/Banco';
import { AreaTexto, Botao, Campo, Modal, Selecao, TituloPagina } from '../../ui/componentes';
import { linkSeguro, Mural } from '../compartilhado/Mural';

function Formulario({ inicial, aoFechar }: { inicial: Conteudo | null; aoFechar: () => void }) {
  const { db, atualizar, avisar } = useBanco();
  const [form, setForm] = useState({
    titulo: inicial?.titulo ?? '', corpo: inicial?.corpo ?? '', link: inicial?.link ?? '', alunoId: inicial?.alunoId ?? '',
  });

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const link = form.link.trim();
    if (link && !linkSeguro(link)) return avisar('O link precisa começar com https://', 'erro');
    const conteudo: Conteudo = {
      id: inicial?.id ?? novoId('ct'), criadoEm: inicial?.criadoEm ?? new Date().toISOString(),
      titulo: form.titulo.trim(), corpo: form.corpo.trim(), link: link || undefined, alunoId: form.alunoId || null,
    };
    if (!atualizar((d) => salvarConteudo(d, conteudo), inicial ? 'Conteúdo atualizado.' : 'Postado no mural!')) aoFechar();
  };

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <Selecao rotulo="Para quem" value={form.alunoId} onChange={(e) => setForm({ ...form, alunoId: e.target.value })}>
        <option value="">Todos os alunos</option>
        {alunosDe(db).filter((a) => a.ativo).map((a) => <option key={a.id} value={a.id}>Só {a.nome}</option>)}
      </Selecao>
      <Campo rotulo="Título" required value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
      <AreaTexto rotulo="Texto" rows={6} value={form.corpo} onChange={(e) => setForm({ ...form, corpo: e.target.value })} placeholder="Orientação, dica, aviso…" />
      <Campo rotulo="Link (opcional)" type="url" placeholder="https://youtube.com/…" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} />
      <Botao type="submit" variante="lima">{inicial ? 'Salvar' : 'Postar'}</Botao>
    </form>
  );
}

export default function Conteudos() {
  const { db, atualizar } = useBanco();
  const [aberto, setAberto] = useState<Conteudo | null | 'novo'>(null);
  const conteudos = [...db.conteudos].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm));

  return (
    <>
      <TituloPagina sobre="Professor" titulo="Mural" acao={<Botao variante="lima" onClick={() => setAberto('novo')}><Plus size={17} /> Novo conteúdo</Botao>} />
      <Mural
        conteudos={conteudos}
        aoEditar={setAberto}
        aoRemover={(c) => atualizar((d) => removerConteudo(d, c.id), 'Conteúdo excluído.')}
      />
      <Modal aberto={aberto !== null} aoFechar={() => setAberto(null)} titulo={aberto === 'novo' ? 'Novo conteúdo' : 'Editar conteúdo'}>
        {aberto !== null && <Formulario key={aberto === 'novo' ? 'novo' : aberto.id} inicial={aberto === 'novo' ? null : aberto} aoFechar={() => setAberto(null)} />}
      </Modal>
    </>
  );
}
