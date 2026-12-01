import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { Resend } from 'resend';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const ALLOWED_ORIGINS = process.env.ALLOWED_ORIGINS || '*';

const originsArray = ALLOWED_ORIGINS.includes(',')
  ? ALLOWED_ORIGINS.split(',').map((o) => o.trim())
  : ALLOWED_ORIGINS;

app.set('trust proxy', 'loopback, linklocal, uniquelocal');
app.use(cors({ origin: originsArray }));
app.use(express.json({ limit: '20kb' }));

const JANELA_MS = 15 * 60 * 1000;
const MAX_ENVIOS = 5;
const envios = new Map<string, number[]>();

setInterval(() => {
  const limite = Date.now() - JANELA_MS;
  for (const [ip, horas] of envios) {
    if (horas.every((h) => h < limite)) envios.delete(ip);
  }
}, JANELA_MS).unref();

function passouDoLimite(ip: string): boolean {
  const agora = Date.now();
  const recentes = (envios.get(ip) ?? []).filter((h) => h > agora - JANELA_MS);
  if (recentes.length >= MAX_ENVIOS) return true;
  envios.set(ip, [...recentes, agora]);
  return false;
}

function texto(valor: unknown, max: number): string {
  return typeof valor === 'string' ? valor.trim().slice(0, max) : '';
}

function escapar(valor: string): string {
  return valor
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', message: 'API online' });
});

app.post('/api/contato', async (req: Request, res: Response): Promise<void> => {
  try {
    const corpo = req.body ?? {};

    // Campo isca do formulário: só robô preenche.
    if (texto(corpo.confirma_site, 200)) {
      res.status(200).json({ success: true, message: 'Mensagem recebida com sucesso!' });
      return;
    }

    const nome = texto(corpo.nome, 120).replace(/[\r\n]+/g, ' ');
    const email = texto(corpo.email, 200);
    const projeto = texto(corpo.projeto, 4000);
    const telefone = texto(corpo.telefone, 30);
    const tipo = texto(corpo.tipo, 60);

    if (!nome || !email || !projeto) {
      res.status(400).json({ success: false, error: 'Preencha nome, e-mail e a descrição do projeto.' });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ success: false, error: 'Confira o e-mail: o endereço parece incompleto.' });
      return;
    }

    if (passouDoLimite(req.ip ?? 'desconhecido')) {
      res.status(429).json({
        success: false,
        error: 'Muitos envios seguidos. Espere alguns minutos ou chame no WhatsApp.',
      });
      return;
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    const destinoEmail = process.env.DESTINO_EMAIL;

    if (!resendApiKey || !destinoEmail) {
      console.error('[contato] RESEND_API_KEY ou DESTINO_EMAIL não configurado; pedido não enviado');
      res.status(503).json({
        success: false,
        error: 'O formulário está fora do ar. Chame no WhatsApp que a gente responde por lá.',
      });
      return;
    }

    const resend = new Resend(resendApiKey);
    const { error } = await resend.emails.send({
      from: 'TearWeb Contato <onboarding@resend.dev>',
      to: [destinoEmail],
      replyTo: email,
      subject: `[Novo Orçamento] ${nome}`,
      html: `
        <div style="font-family: sans-serif; color: #111;">
          <h2>Novo pedido de orçamento</h2>
          <p><strong>Nome:</strong> ${escapar(nome)}</p>
          <p><strong>E-mail:</strong> ${escapar(email)}</p>
          <p><strong>WhatsApp:</strong> ${escapar(telefone) || 'não informado'}</p>
          <p><strong>Procura:</strong> ${escapar(tipo) || 'não informado'}</p>
          <p><strong>Projeto:</strong></p>
          <p style="white-space: pre-wrap;">${escapar(projeto)}</p>
        </div>
      `,
    });

    if (error) {
      console.error('[contato] Falha no Resend:', error);
      res.status(502).json({
        success: false,
        error: 'Não foi possível enviar agora. Tente de novo ou chame no WhatsApp.',
      });
      return;
    }

    res.status(200).json({ success: true, message: 'Mensagem recebida com sucesso!' });
  } catch (error) {
    console.error('[contato] Erro inesperado:', error);
    res.status(500).json({
      success: false,
      error: 'Não foi possível enviar agora. Tente de novo ou chame no WhatsApp.',
    });
  }
});

app.listen(PORT, () => {
  console.log(`API rodando na porta ${PORT}`);
});
