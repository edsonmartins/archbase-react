/**
 * ArchbaseNavigationProvider — contexto de navegação para o layout admin (menus/abas).
 * @status stable
 */
import React, { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';

interface ArchbaseNavigationState {
	userCloseLinkRequest: string;
	linkClosed: string;
	isClosing: boolean;
	payload?: any;
}

interface ArchbaseNavigationAction {
	type: 'USER_CLOSE_REQUEST' | 'CLOSE_ALLOWED' | 'CLOSE_CANCELLED' | 'DONE' | 'CLEAR_PAYLOAD';
	link: string;
	payload?: any;
}

/**
 * Resposta de quem escuta o pedido de fechamento de uma aba.
 *
 * - `false` (ou uma Promise que resolve `false`): veta o fechamento; a aba continua aberta.
 * - `true`, `undefined` (sem retorno) ou Promise que resolve um desses: não se opõe.
 *
 * Retornar uma Promise faz o provider aguardar a resposta (ex.: diálogo "Descartar alterações?").
 */
export type ArchbaseNavigationCloseRequestResult = boolean | void | Promise<boolean | void>;

/** Callback chamado quando o usuário pede o fechamento da aba. */
export type ArchbaseNavigationCloseRequestHandler = () => ArchbaseNavigationCloseRequestResult;

export interface ArchbaseNavigationContextValues {
	state: ArchbaseNavigationState;
	dispatch: (action: ArchbaseNavigationAction) => void;
	/**
	 * Registra um handler de pedido de fechamento para a aba `id`. Devolve a função que
	 * remove o registro. Presente apenas quando há um `ArchbaseNavigationProvider`.
	 */
	registerCloseListener?: (id: string, handler: ArchbaseNavigationCloseRequestHandler) => () => void;
	/** `true` quando o contexto vem de um `ArchbaseNavigationProvider` (e não do valor padrão). */
	hasProvider?: boolean;
}

export const ArchbaseNavigationContext = createContext<ArchbaseNavigationContextValues>({
	state: { userCloseLinkRequest: '', linkClosed: '', isClosing: false },
	dispatch: (_action: ArchbaseNavigationAction) => {
		return null;
	},
	hasProvider: false,
});

interface ArchbaseNavigationProviderProps {
	children: ReactNode;
}

const initialState: ArchbaseNavigationState = {
	userCloseLinkRequest: '',
	linkClosed: '',
	isClosing: false,
};

const reducer = (state: ArchbaseNavigationState, action: ArchbaseNavigationAction): ArchbaseNavigationState => {
	switch (action.type) {
		case 'USER_CLOSE_REQUEST':
			return { ...state, userCloseLinkRequest: action.link, isClosing: true };
		case 'CLOSE_ALLOWED':
			return { ...state, linkClosed: action.link, userCloseLinkRequest: '', isClosing: false, payload: action.payload };
		case 'CLOSE_CANCELLED':
			// Só cancela o pedido que ainda está pendente para esta aba.
			if (state.userCloseLinkRequest !== action.link) {
				return state;
			}
			return { ...state, userCloseLinkRequest: '', isClosing: false };
		case 'DONE':
			return { ...state, linkClosed: action.link, isClosing: false };
		case 'CLEAR_PAYLOAD': {
			const newState = { ...state };
			delete newState.payload;
			return newState;
		}
		default:
			return state;
	}
};

export const ArchbaseNavigationProvider = ({ children }: ArchbaseNavigationProviderProps) => {
	const [state, rawDispatch] = useReducer(reducer, initialState);

	// Handlers registrados por aba (id = pathname da aba).
	const listenersRef = useRef(new Map<string, Set<ArchbaseNavigationCloseRequestHandler>>());
	// Pedido de fechamento em andamento. Fica nulo assim que alguém libera o fechamento
	// (ex.: o listener chamou `closeAllowed` por conta própria), para não decidir duas vezes.
	const pendingRef = useRef<{ link: string; seq: number } | null>(null);
	const seqRef = useRef(0);

	const dispatch = useCallback((action: ArchbaseNavigationAction) => {
		if (action.type === 'CLOSE_ALLOWED' && pendingRef.current?.link === action.link) {
			pendingRef.current = null;
		}
		rawDispatch(action);
	}, []);

	const registerCloseListener = useCallback((id: string, handler: ArchbaseNavigationCloseRequestHandler) => {
		const map = listenersRef.current;
		let set = map.get(id);
		if (!set) {
			set = new Set();
			map.set(id, set);
		}
		set.add(handler);
		return () => {
			const current = map.get(id);
			if (current) {
				current.delete(handler);
				if (current.size === 0) {
					map.delete(id);
				}
			}
		};
	}, []);

	// Decide o pedido de fechamento.
	//
	// - Sem listener registrado para a aba: libera no próximo tick (setTimeout(0)), como antes —
	//   a maioria das views não usa useArchbaseNavigationListener e deve fechar direto.
	// - Com listener(s): chama cada um e aguarda as respostas (inclusive Promises). Se algum
	//   responder `false`, o pedido é cancelado e a aba permanece aberta; caso contrário, fecha.
	//   Se um listener já liberou o fechamento chamando `closeAllowed`, nada mais é feito.
	useEffect(() => {
		const link = state.userCloseLinkRequest;
		if (!link) {
			return;
		}

		const seq = ++seqRef.current;
		pendingRef.current = { link, seq };
		const isCurrent = () => pendingRef.current?.seq === seq;
		const handlers = Array.from(listenersRef.current.get(link) ?? []);

		if (handlers.length === 0) {
			const timeoutId = setTimeout(() => {
				if (isCurrent()) {
					pendingRef.current = null;
					rawDispatch({ type: 'CLOSE_ALLOWED', link });
				}
			}, 0);
			return () => clearTimeout(timeoutId);
		}

		const results = handlers.map((handler) => {
			try {
				return Promise.resolve(handler()).catch((error) => {
					console.error('[ArchbaseNavigationProvider] Listener de fechamento falhou:', error);
					return undefined;
				});
			} catch (error) {
				console.error('[ArchbaseNavigationProvider] Listener de fechamento falhou:', error);
				return Promise.resolve(undefined);
			}
		});

		Promise.all(results).then((values) => {
			if (!isCurrent()) {
				return;
			}
			pendingRef.current = null;
			if (values.some((value) => value === false)) {
				rawDispatch({ type: 'CLOSE_CANCELLED', link });
			} else {
				rawDispatch({ type: 'CLOSE_ALLOWED', link });
			}
		});
	}, [state.userCloseLinkRequest]);

	const value = useMemo<ArchbaseNavigationContextValues>(
		() => ({ state, dispatch, registerCloseListener, hasProvider: true }),
		[state, dispatch, registerCloseListener],
	);

	return <ArchbaseNavigationContext.Provider value={value}>{children}</ArchbaseNavigationContext.Provider>;
};

export const useArchbaseNavigationContext = () => {
	const context = useContext(ArchbaseNavigationContext);
	if (!context) {
		throw new Error('useArchbaseNavigationContext deve ser usado dentro de um ArchbaseNavigationProvider');
	}
	return context;
};

export interface ArchbaseNavigationListenerType {
	closeAllowed: (payload?: any) => void;
	isClosing: boolean;
}

/**
 * Escuta o pedido de fechamento da aba `id` (o pathname da aba).
 *
 * O callback pode:
 * - chamar `closeAllowed(payload)` para fechar imediatamente (ex.: definir `redirectUrl`);
 * - retornar `false` (ou `Promise<false>`) para vetar o fechamento;
 * - retornar uma Promise para que o fechamento aguarde (ex.: diálogo de confirmação);
 * - não retornar nada: a aba fecha assim que todos os listeners dela responderem.
 */
export const useArchbaseNavigationListener = (
	id: string,
	onUserCloseRequest: ArchbaseNavigationCloseRequestHandler,
): ArchbaseNavigationListenerType => {
	const navigationContext = useArchbaseNavigationContext();
	const { state, dispatch, registerCloseListener } = navigationContext;

	const closeAllowed = useCallback(
		(payload?: any) => {
			dispatch({ type: 'CLOSE_ALLOWED', link: id, payload });
		},
		[dispatch, id],
	);

	const onUserCloseRequestRef = useRef(onUserCloseRequest);
	onUserCloseRequestRef.current = onUserCloseRequest;

	// Com ArchbaseNavigationProvider: registra o handler para que o provider o chame e aguarde.
	useEffect(() => {
		if (!registerCloseListener || !id) {
			return;
		}
		return registerCloseListener(id, () => onUserCloseRequestRef.current());
	}, [registerCloseListener, id]);

	// Contexto customizado (sem registro): mantém o comportamento legado de chamar o callback
	// num efeito quando o pedido de fechamento é para esta aba.
	useEffect(() => {
		if (registerCloseListener) {
			return;
		}
		if (state && state.userCloseLinkRequest && state.userCloseLinkRequest === id) {
			onUserCloseRequestRef.current();
		}
	}, [state, id, registerCloseListener]);

	const isClosing = state.isClosing && state.userCloseLinkRequest === id;

	return { closeAllowed, isClosing };
};
