/**
 * ArchbaseScimTokenView — tokens SCIM do tenant: criar (valor exibido uma vez), listar e revogar.
 * @status experimental
 */
import { ArchbaseDialog, ArchbaseNotifications } from '@archbase/components';
import type { ArchbaseExternalIdentityService, ArchbaseScimTokenCreated, ArchbaseScimTokenInfo } from '@archbase/security';
import {
	ActionIcon,
	Alert,
	Autocomplete,
	Badge,
	Button,
	Code,
	CopyButton,
	Group,
	Loader,
	Modal,
	NumberInput,
	Paper,
	ScrollArea,
	Stack,
	Table,
	Text,
	TextInput,
	Tooltip,
} from '@mantine/core';
import { IconCheck, IconCopy, IconPlus, IconRefresh, IconTrashX } from '@tabler/icons-react';
import React, { useCallback, useEffect, useState } from 'react';
import { formatarDataHora, mensagemDeErro, useOptionalExternalIdentityService } from './useExternalIdentityService';

export interface ArchbaseScimTokenViewProps {
	/** Padrão: o serviço registrado no IoC (`ARCHBASE_IOC_API_TYPE.ExternalIdentity`). */
	service?: ArchbaseExternalIdentityService;
	/** Ids de provedor com `scim.enabled` no backend, para sugestão. */
	providers?: string[];
	height?: string | number;
}

type Situacao = { label: string; cor: string };

export function scimTokenStatus(token: ArchbaseScimTokenInfo, agora: Date = new Date()): Situacao {
	if (token.revokedAt) return { label: 'Revogado', cor: 'gray' };
	if (token.expiresAt && new Date(token.expiresAt) <= agora) return { label: 'Vencido', cor: 'red' };
	return { label: 'Ativo', cor: 'green' };
}

/**
 * O administrador gera o token e o cola na configuração de provisionamento do IdP (Entra ID:
 * "Token secreto"; Okta: "API Token" com "HTTP Header"). O servidor guarda só o hash: o valor
 * aparece uma única vez, na criação — perdido, revoga-se e cria-se outro.
 */
export function ArchbaseScimTokenView({ service: serviceProp, providers, height }: ArchbaseScimTokenViewProps) {
	const registrado = useOptionalExternalIdentityService();
	const service = serviceProp ?? registrado;
	const [tokens, setTokens] = useState<ArchbaseScimTokenInfo[]>([]);
	const [carregando, setCarregando] = useState(false);
	const [erro, setErro] = useState<string | null>(null);
	const [criando, setCriando] = useState(false);
	const [criado, setCriado] = useState<ArchbaseScimTokenCreated | null>(null);

	const carregar = useCallback(async () => {
		if (!service) return;
		setCarregando(true);
		setErro(null);
		try {
			setTokens(await service.listScimTokens());
		} catch (e) {
			setErro(mensagemDeErro(e, 'Não foi possível ler os tokens SCIM'));
		} finally {
			setCarregando(false);
		}
	}, [service]);

	useEffect(() => {
		carregar();
	}, [carregar]);

	if (!service) {
		return (
			<Alert color="yellow" title="Serviço não registrado">
				Registre o <code>ArchbaseExternalIdentityService</code> em{' '}
				<code>ARCHBASE_IOC_API_TYPE.ExternalIdentity</code>.
			</Alert>
		);
	}

	const revogar = (token: ArchbaseScimTokenInfo) => {
		ArchbaseDialog.showConfirmDialogYesNo(
			'Confirme',
			`Revogar o token SCIM "${token.description || token.id}" do provedor ${token.providerId}? O IdP deixa de provisionar usuários com ele.`,
			async () => {
				try {
					await service.revokeScimToken(token.id);
					ArchbaseNotifications.showSuccess('Informação', 'Token SCIM revogado');
					await carregar();
				} catch (e) {
					ArchbaseNotifications.showError('Atenção', mensagemDeErro(e, 'Não foi possível revogar'));
				}
			},
			() => {},
		);
	};

	return (
		<Paper p="md" style={{ height, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
			<Group mb="sm" gap="xs">
				<Button color="green" leftSection={<IconPlus size={16} />} onClick={() => setCriando(true)}>
					Novo token
				</Button>
				<Button variant="default" leftSection={<IconRefresh size={16} />} onClick={carregar}>
					Atualizar
				</Button>
				{carregando ? <Loader size="xs" /> : null}
			</Group>
			{erro ? (
				<Alert color="red" mb="sm">
					{erro}
				</Alert>
			) : null}
			<ScrollArea style={{ flex: 1 }}>
				<Table striped withTableBorder highlightOnHover>
					<Table.Thead>
						<Table.Tr>
							<Table.Th>Provedor</Table.Th>
							<Table.Th>Descrição</Table.Th>
							<Table.Th>Criado em</Table.Th>
							<Table.Th>Expira em</Table.Th>
							<Table.Th>Último uso</Table.Th>
							<Table.Th>Situação</Table.Th>
							<Table.Th w={40} />
						</Table.Tr>
					</Table.Thead>
					<Table.Tbody>
						{tokens.map((token) => {
							const situacao = scimTokenStatus(token);
							return (
								<Table.Tr key={token.id}>
									<Table.Td>{token.providerId}</Table.Td>
									<Table.Td>{token.description}</Table.Td>
									<Table.Td>{formatarDataHora(token.createdAt)}</Table.Td>
									<Table.Td>{formatarDataHora(token.expiresAt)}</Table.Td>
									<Table.Td>{token.lastUsedAt ? formatarDataHora(token.lastUsedAt) : <Text c="dimmed" size="sm">nunca</Text>}</Table.Td>
									<Table.Td>
										<Badge variant="light" color={situacao.cor}>
											{situacao.label}
										</Badge>
									</Table.Td>
									<Table.Td>
										<Tooltip label="Revogar">
											<ActionIcon
												variant="subtle"
												color="red"
												disabled={!!token.revokedAt}
												aria-label={`Revogar ${token.description || token.id}`}
												onClick={() => revogar(token)}
											>
												<IconTrashX size={16} />
											</ActionIcon>
										</Tooltip>
									</Table.Td>
								</Table.Tr>
							);
						})}
					</Table.Tbody>
				</Table>
				{!carregando && !erro && tokens.length === 0 ? (
					<Text size="sm" c="dimmed" mt="sm">
						Nenhum token SCIM neste tenant.
					</Text>
				) : null}
			</ScrollArea>

			{criando ? (
				<NovoTokenModal
					service={service}
					providers={providers}
					onClose={() => setCriando(false)}
					onCreated={(t) => {
						setCriando(false);
						setCriado(t);
						carregar();
					}}
				/>
			) : null}
			{criado ? <TokenCriadoModal token={criado} onClose={() => setCriado(null)} /> : null}
		</Paper>
	);
}

function NovoTokenModal({
	service,
	providers,
	onClose,
	onCreated,
}: {
	service: ArchbaseExternalIdentityService;
	providers?: string[];
	onClose: () => void;
	onCreated: (token: ArchbaseScimTokenCreated) => void;
}) {
	const [providerId, setProviderId] = useState<string>(providers?.length === 1 ? (providers[0] ?? '') : '');
	const [descricao, setDescricao] = useState('');
	const [validade, setValidade] = useState<number | string>('');
	const [gravando, setGravando] = useState(false);
	const [erro, setErro] = useState<string | null>(null);

	const criar = async () => {
		setGravando(true);
		setErro(null);
		try {
			onCreated(
				await service.createScimToken({
					providerId: providerId.trim(),
					description: descricao.trim() || undefined,
					validityDays: typeof validade === 'number' ? validade : undefined,
				}),
			);
		} catch (e) {
			setErro(mensagemDeErro(e, 'Não foi possível criar o token'));
		} finally {
			setGravando(false);
		}
	};

	return (
		<Modal opened onClose={onClose} title="Novo token SCIM">
			<Stack>
				<Autocomplete
					label="Provedor"
					placeholder="ex.: entra"
					description="Precisa ter scim.enabled=true no backend"
					data={providers ?? []}
					value={providerId}
					onChange={setProviderId}
					required
				/>
				<TextInput
					label="Descrição"
					placeholder="ex.: Entra ID produção"
					maxLength={200}
					value={descricao}
					onChange={(e) => setDescricao(e.currentTarget.value)}
				/>
				<NumberInput
					label="Validade (dias)"
					description="Vazio: o máximo configurado (scim.token-max-validity)"
					min={1}
					allowDecimal={false}
					value={validade}
					onChange={setValidade}
				/>
				{erro ? <Alert color="red">{erro}</Alert> : null}
				<Group justify="flex-end">
					<Button variant="default" onClick={onClose}>
						Cancelar
					</Button>
					<Button disabled={!providerId.trim()} loading={gravando} onClick={criar}>
						Gerar token
					</Button>
				</Group>
			</Stack>
		</Modal>
	);
}

function TokenCriadoModal({ token, onClose }: { token: ArchbaseScimTokenCreated; onClose: () => void }) {
	return (
		<Modal opened onClose={onClose} title="Token SCIM gerado" closeOnClickOutside={false} size="lg">
			<Stack>
				<Alert color="yellow" title="Copie agora">
					Este valor não será exibido de novo: o servidor guarda só o hash. Cole-o no IdP como token secreto
					(URL do locatário: <code>https://&lt;sua-api&gt;/scim/v2</code>).
				</Alert>
				<Group wrap="nowrap" align="flex-start">
					<Code block style={{ flex: 1, wordBreak: 'break-all', whiteSpace: 'pre-wrap' }}>
						{token.token}
					</Code>
					<CopyButton value={token.token}>
						{({ copied, copy }) => (
							<Tooltip label={copied ? 'Copiado' : 'Copiar'}>
								<ActionIcon variant="light" color={copied ? 'teal' : undefined} onClick={copy} aria-label="Copiar token">
									{copied ? <IconCheck size={16} /> : <IconCopy size={16} />}
								</ActionIcon>
							</Tooltip>
						)}
					</CopyButton>
				</Group>
				<Text size="xs" c="dimmed">
					Provedor {token.providerId} · expira em {formatarDataHora(token.expiresAt)}
				</Text>
				<Group justify="flex-end">
					<Button onClick={onClose}>Copiei o token</Button>
				</Group>
			</Stack>
		</Modal>
	);
}
