import { ARCHBASE_IOC_API_TYPE } from '@archbase/core';
import type { ArchbaseExternalIdentityService } from '@archbase/security';
import { useContainer } from 'inversify-react';

/**
 * O serviço de identidades externas, ou `null` quando a aplicação não o registrou. É opcional: o
 * `UserModal` é usado também por quem não tem o `archbase-security-oidc` no backend, e lá o painel
 * de vínculos simplesmente não aparece.
 */
export function useOptionalExternalIdentityService(): ArchbaseExternalIdentityService | null {
	return useContainer((c) =>
		c.isBound(ARCHBASE_IOC_API_TYPE.ExternalIdentity)
			? c.get<ArchbaseExternalIdentityService>(ARCHBASE_IOC_API_TYPE.ExternalIdentity)
			: null,
	);
}

/** Data ISO para exibição; vazio quando ausente. */
export function formatarDataHora(valor?: string | null): string {
	if (!valor) return '';
	const data = new Date(valor);
	return Number.isNaN(data.getTime()) ? valor : data.toLocaleString();
}

/** Mensagem do corpo de erro do backend (`message`), com recurso à do próprio erro. */
export function mensagemDeErro(error: any, padrao: string): string {
	const corpo = error?.response?.data ?? error?.data;
	if (error?.response?.status === 404 && !corpo?.message) {
		return 'Endpoint não encontrado: o backend tem o módulo archbase-security-oidc?';
	}
	if (error?.response?.status === 403 && !corpo?.message) {
		return 'Acesso negado: a operação exige usuário administrador';
	}
	return corpo?.message ?? (error instanceof Error ? error.message : padrao);
}
