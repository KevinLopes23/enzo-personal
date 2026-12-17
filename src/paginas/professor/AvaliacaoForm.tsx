import { motion } from 'motion/react';
import { Camera, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { salvarAvaliacao } from '../../dados/acoes';
import { novoId } from '../../dados/armazenamento';
import { calcularImc, classificarImc, GRUPOS_MEDIDAS, lerMedidas, lerNumero } from '../../dominio/avaliacao';
import { hojeIso } from '../../dominio/agenda';
import type { Avaliacao, FotosAvaliacao } from '../../dominio/tipos';
import { useBanco } from '../../estado/Banco';
import { AreaTexto, Botao, Campo, Modal } from '../../ui/componentes';
import { comprimirFoto } from '../../ui/imagem';

type Textos = Record<string, string>;

const LADOS: ReadonlyArray<[keyof FotosAvaliacao, string]> = [['frente', 'Frente'], ['costas', 'Costas'], ['lado', 'Lado']];

function paraTextos(a: Avaliacao | null): Textos {
  if (!a) return {};
  return Object.fromEntries(Object.entries(a.medidas).filter(([k]) => k !== 'imc').map(([k, v]) => [k, String(v).replace('.', ',')]));
}

function SeletorFoto({ rotulo, valor, mudar }: { rotulo: string; valor?: string; mudar: (v: string | undefined) => void }) {
  const { avisar } = useBanco();
  const [carregando, setCarregando] = useState(false);
  const escolher = async (arquivo?: File) => {
    if (!arquivo) return;
    setCarregando(true);
    try {
      mudar(await comprimirFoto(arquivo));
    } catch (erro) {
      avisar(erro instanceof Error ? erro.message : 'Falha ao carregar a foto.', 'erro');
    } finally {
      setCarregando(false);
    }
  };
  return (
    <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-white/[0.04] ring-1 ring-white/10">
      {valor ? (
        <>
          <img src={valor} alt={`Foto de ${rotulo.toLowerCase()}`} className="size-full object-cover" />
          <button type="button" onClick={() => mudar(undefined)} aria-label={`Remover foto de ${rotulo}`}
            className="absolute right-2 top-2 rounded-full bg-tinta/80 p-1.5 text-papel hover:bg-sol"><X size={14} /></button>
        </>
      ) : (
        <label className="flex size-full cursor-pointer flex-col items-center justify-center gap-2 text-white/40 transition hover:bg-white/[0.06] hover:text-papel">
          <Camera size={22} />
          <span className="text-xs font-bold">{carregando ? 'Processando…' : 'Adicionar'}</span>
          <input type="file" accept="image/*" capture="environment" className="sr-only" onChange={(e) => void escolher(e.target.files?.[0])} />
        </label>
      )}
      <span className="absolute bottom-2 left-2 rounded-full bg-tinta/80 px-2 py-0.5 text-[10px] font-bold uppercase">{rotulo}</span>
    </div>
  );
}

function Formulario({ alunoId, inicial, aoFechar }: { alunoId: string; inicial: Avaliacao | null; aoFechar: () => void }) {
  const { atualizar, avisar } = useBanco();
  const [data, setData] = useState(inicial?.data ?? hojeIso());
  const [textos, setTextos] = useState<Textos>(() => paraTextos(inicial));
  const [pressao, setPressao] = useState(inicial?.pressaoArterial ?? '');
  const [fotos, setFotos] = useState<FotosAvaliacao>(inicial?.fotos ?? {});
  const [obs, setObs] = useState(inicial?.observacoes ?? '');

  const imc = calcularImc(lerNumero(textos.peso ?? ''), lerNumero(textos.altura ?? ''));

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const { medidas, problemas } = lerMedidas(textos);
    if (problemas.length) return avisar(problemas[0], 'erro');
    const avaliacao: Avaliacao = {
      id: inicial?.id ?? novoId('av'), alunoId, data, medidas, fotos,
      pressaoArterial: pressao.trim() || undefined, observacoes: obs.trim() || undefined,
    };
    if (!atualizar((d) => salvarAvaliacao(d, avaliacao), 'Avaliação salva!')) aoFechar();
  };

  return (
    <form onSubmit={enviar} className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-4">
        <div className="w-44"><Campo rotulo="Data" type="date" required value={data} onChange={(e) => setData(e.target.value)} /></div>
        <p className="text-sm text-white/45">Todos os campos são opcionais. Preencha só o que medir hoje.</p>
      </div>

      {GRUPOS_MEDIDAS.map((grupo, gi) => (
        <motion.fieldset key={grupo.titulo} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: gi * 0.06 }}>
          <legend className="titulo-estreito mb-3 text-lg text-areia">{grupo.titulo}</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {grupo.campos.map((c) => (
              <Campo key={c.chave} rotulo={c.rotulo} sufixo={c.unidade} inputMode="decimal" placeholder="—"
                value={textos[c.chave] ?? ''} onChange={(e) => { const valor = e.target.value; setTextos((t) => ({ ...t, [c.chave]: valor })); }} />
            ))}
            {grupo.titulo === 'Gerais' && (
              <div className="flex flex-col justify-center rounded-xl bg-lima/10 px-3.5 py-2 ring-1 ring-lima/30">
                <span className="text-xs font-semibold uppercase tracking-wider text-lima/80">IMC (automático)</span>
                <span className="titulo-largo text-xl text-lima">{imc?.toLocaleString('pt-BR') ?? '—'}</span>
                {imc && <span className="text-[11px] text-lima/70">{classificarImc(imc)}</span>}
              </div>
            )}
            {grupo.titulo === 'Sinais vitais' && (
              <Campo rotulo="Pressão arterial" placeholder="120/80" sufixo="mmHg" value={pressao} onChange={(e) => setPressao(e.target.value)} />
            )}
          </div>
        </motion.fieldset>
      ))}

      <fieldset>
        <legend className="titulo-estreito mb-3 text-lg text-areia">Fotos</legend>
        <div className="grid grid-cols-3 gap-3">
          {LADOS.map(([chave, rotulo]) => (
            <SeletorFoto key={chave} rotulo={rotulo} valor={fotos[chave]} mudar={(v) => setFotos((f) => ({ ...f, [chave]: v }))} />
          ))}
        </div>
      </fieldset>

      <AreaTexto rotulo="Observações" value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Como o aluno chegou, metas, cuidados…" />
      <Botao type="submit" variante="lima" className="sticky bottom-0 py-3.5 shadow-2xl">Salvar avaliação</Botao>
    </form>
  );
}

export function AvaliacaoForm({ alunoId, avaliacao, aberto, aoFechar }: { alunoId: string; avaliacao: Avaliacao | null; aberto: boolean; aoFechar: () => void }) {
  return (
    <Modal aberto={aberto} aoFechar={aoFechar} titulo={avaliacao ? 'Editar avaliação' : 'Nova avaliação física'} largo protegido>
      {aberto && <Formulario key={avaliacao?.id ?? 'nova'} alunoId={alunoId} inicial={avaliacao} aoFechar={aoFechar} />}
    </Modal>
  );
}
