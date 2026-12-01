const NUMERO = '5533998453545';

export const TELEFONE = '(33) 99845-3545';

export function linkWhatsapp(mensagem = 'Olá! Vim pelo site da TearWeb e quero um orçamento.') {
  return `https://wa.me/${NUMERO}?text=${encodeURIComponent(mensagem)}`;
}
