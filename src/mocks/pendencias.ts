import { usePendenciasStore } from '../stores/pendenciasStore';

/** Resolve quando os contadores do menu forem atualizados, ultima etapa ao resolver um item de
 * fila. Chamar antes de disparar a acao. */
export function proximaAtualizacaoDePendencias(): Promise<void> {
  return new Promise((resolve) => {
    const cancelar = usePendenciasStore.subscribe(() => {
      cancelar();
      resolve();
    });
  });
}
