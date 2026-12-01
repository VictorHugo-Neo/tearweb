import { useState, type FormEvent } from 'react';
import { linkWhatsapp, TELEFONE } from '../lib/contato';
import { SERVICOS } from '../lib/servicos';

type Estado = 'parado' | 'enviando' | 'enviado';

const TIPOS = [...SERVICOS.map((s) => s.nome), 'Ainda não sei'];

export default function Contato() {
  const [estado, setEstado] = useState<Estado>('parado');
  const [erro, setErro] = useState('');
  const [aberto, setAberto] = useState(false);

  async function enviar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setErro('');
    setEstado('enviando');

    try {
      const apiUrl = import.meta.env.PUBLIC_API_URL || '';
      const resposta = await fetch(`${apiUrl}/api/contato`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const dados = await resposta.json().catch(() => ({}));

      if (!resposta.ok || !dados.success) {
        setErro(dados.error || 'Não foi possível enviar agora. Tente de novo ou chame no WhatsApp.');
        setEstado('parado');
        return;
      }

      setEstado('enviado');
    } catch {
      setErro('Sem conexão com o servidor. Tente de novo ou chame no WhatsApp.');
      setEstado('parado');
    }
  }

  return (
    <section id="contato" className="secao escuro bg-tear-marinho text-tear-white">
      <div className="faixa grid gap-8 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div>
          <h2 className="titulo">Conte o que você precisa</h2>
          <p className="mt-4 max-w-[40ch] text-lg leading-normal">
            A avaliação é gratuita e sem compromisso. Se preferir resolver na conversa, chame no WhatsApp.
          </p>
          <a href={linkWhatsapp()} target="_blank" rel="noopener" className="botao mt-5">
            Chamar no WhatsApp
          </a>
          <p className="mt-3">{TELEFONE}</p>
          {!aberto && estado !== 'enviado' && (
            <button
              type="button"
              aria-expanded={false}
              aria-controls="formulario"
              className="ligacao mt-2 block cursor-pointer py-2 sm:hidden"
              onClick={() => setAberto(true)}
            >
              Prefiro enviar por formulário
            </button>
          )}
        </div>

        {estado === 'enviado' ? (
          <div role="status" className="self-start">
            <h3 className="text-3xl">Pedido enviado.</h3>
            <p className="mt-3 text-lg">A resposta vai para o e-mail que você informou.</p>
            <button type="button" className="ligacao mt-6 cursor-pointer py-2" onClick={() => setEstado('parado')}>
              Enviar outro pedido
            </button>
          </div>
        ) : (
          <form id="formulario" onSubmit={enviar} className={`relative gap-x-4 gap-y-3 sm:grid sm:grid-cols-2 ${aberto ? 'grid' : 'hidden'}`}>
            <div>
              <label htmlFor="nome" className="mb-1 block font-bold">Nome</label>
              <input id="nome" name="nome" required maxLength={120} autoComplete="name" className="campo" />
            </div>
            <div>
              <label htmlFor="email" className="mb-1 block font-bold">E-mail</label>
              <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" className="campo" />
            </div>
            <div>
              <label htmlFor="telefone" className="mb-1 block font-bold">WhatsApp (opcional)</label>
              <input id="telefone" name="telefone" type="tel" maxLength={30} autoComplete="tel" className="campo" />
            </div>
            <div>
              <label htmlFor="tipo" className="mb-1 block font-bold">O que você procura</label>
              <select id="tipo" name="tipo" defaultValue="Ainda não sei" className="campo">
                {TIPOS.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="projeto" className="mb-1 block font-bold">Sobre o projeto</label>
              <textarea
                id="projeto"
                name="projeto"
                rows={3}
                required
                maxLength={4000}
                placeholder="Ex.: tenho uma loja de roupas e quero mostrar os produtos na internet"
                className="campo resize-y"
              />
            </div>

            {/* Campo isca: invisível para pessoas, preenchido por robôs */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="confirma_site">Não preencha</label>
              <input id="confirma_site" name="confirma_site" tabIndex={-1} autoComplete="off" />
            </div>

            <div className="sm:col-span-2">
              {erro && (
                <p role="alert" className="mb-4 rounded bg-tear-nevoa px-4 py-3 font-bold text-tear-marinho">
                  {erro}
                </p>
              )}
              <button
                type="submit"
                disabled={estado === 'enviando'}
                className="botao botao-claro w-full cursor-pointer disabled:cursor-wait disabled:opacity-70 sm:w-auto"
              >
                {estado === 'enviando' ? 'Enviando…' : 'Enviar pedido'}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
