import { ARCHBASE_IOC_API_TYPE } from '@archbase/core';
import { Alert, Button, Center, Loader, Stack, Text } from '@mantine/core';
import { useContainer } from 'inversify-react';
import React, { ReactNode, useEffect, useState } from 'react';
import { ArchbaseAuthenticator } from '../ArchbaseAuthenticator';
import { ArchbaseTokenManager } from '../ArchbaseTokenManager';
import { ArchbaseOidcAuthenticator, ArchbaseOidcLoginResult } from './ArchbaseOidcAuthenticator';

export interface ArchbaseOidcCallbackProps {
	/** Padrão: o autenticador registrado no IoC (`ARCHBASE_IOC_API_TYPE.Authenticator`). */
	authenticator?: ArchbaseOidcAuthenticator;
	/** Chamado depois de gravar o token. Sem ele, recarrega a aplicação em `returnTo` (ou `defaultReturnTo`). */
	onSuccess?: (result: ArchbaseOidcLoginResult) => void;
	onError?: (error: Error) => void;
	/** Destino quando o login não guardou um `returnTo`. Padrão `/`. */
	defaultReturnTo?: string;
	/** Ação de "tentar de novo" na tela de erro. Padrão: novo `beginLogin`. */
	onRetry?: () => void;
	loading?: ReactNode;
}

/**
 * Rota de retorno do IdP (`redirectUri`): conclui o login e grava o token no `ArchbaseTokenManager`.
 *
 * <p>Sem `onSuccess`, faz `window.location.replace(returnTo)`: a aplicação recarrega e o
 * `useArchbaseAuthenticationManager` encontra o token no armazenamento ao montar, como em qualquer
 * sessão restaurada. O `returnTo` só é seguido se for caminho da própria origem.
 */
export function ArchbaseOidcCallback({
	authenticator,
	onSuccess,
	onError,
	defaultReturnTo = '/',
	onRetry,
	loading,
}: ArchbaseOidcCallbackProps) {
	const tokenManager = useContainer((c) => c.get<ArchbaseTokenManager>(ARCHBASE_IOC_API_TYPE.TokenManager));
	const registrado = useContainer((c) => c.get<ArchbaseAuthenticator>(ARCHBASE_IOC_API_TYPE.Authenticator));
	const oidc = authenticator ?? (registrado as unknown as ArchbaseOidcAuthenticator);
	const [erro, setErro] = useState<Error | null>(null);

	useEffect(() => {
		let ativo = true;
		if (typeof (oidc as any)?.completeLogin !== 'function') {
			setErro(new Error('O autenticador registrado não é um ArchbaseOidcAuthenticator'));
			return;
		}
		oidc
			.completeLogin()
			.then((result) => {
				tokenManager.saveToken(result.token);
				if (result.username) {
					tokenManager.saveUsername(result.username);
				}
				if (!ativo) return;
				if (onSuccess) {
					onSuccess(result);
				} else {
					window.location.replace(safeReturnTo(result.returnTo, defaultReturnTo));
				}
			})
			.catch((e: Error) => {
				if (!ativo) return;
				setErro(e);
				onError?.(e);
			});
		return () => {
			ativo = false;
		};
		// Uma vez por montagem: o código de autorização vale uma vez só.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	if (erro) {
		return (
			<Center h="100vh">
				<Stack maw={480}>
					<Alert color="red" title="Não foi possível entrar">
						<Text size="sm">{erro.message}</Text>
					</Alert>
					<Button onClick={() => (onRetry ? onRetry() : oidc.beginLogin({ returnTo: defaultReturnTo }))}>
						Tentar de novo
					</Button>
				</Stack>
			</Center>
		);
	}
	return (
		<>
			{loading ?? (
				<Center h="100vh">
					<Loader />
				</Center>
			)}
		</>
	);
}

/** Só caminhos da própria origem: `returnTo` absoluto ou `//host` levaria o usuário para fora. */
export function safeReturnTo(returnTo: string | undefined, fallback = '/'): string {
	if (!returnTo || !returnTo.startsWith('/') || returnTo.startsWith('//') || returnTo.startsWith('/\\')) {
		return fallback;
	}
	return returnTo;
}
