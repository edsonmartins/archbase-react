/**
 * ArchbaseIdentityMigrationView — migração de identidades para um IdP externo: export, dry-run,
 * execução com o planHash conferido e histórico.
 * @status experimental
 */
import { ArchbaseDialog, ArchbaseNotifications } from '@archbase/components';
import {
	getChangedIdentityMigrationPlan,
	type ArchbaseExternalIdentityService,
	type ArchbaseIdentityMigrationAction,
	type ArchbaseIdentityMigrationPlan,
	type ArchbaseIdentityMigrationReason,
	type ArchbaseIdentityMigrationRun,
} from '@archbase/security';
import {
	Alert,
	Autocomplete,
	Badge,
	Button,
	Checkbox,
	Code,
	FileButton,
	Group,
	Paper,
	ScrollArea,
	Stack,
	Table,
	Tabs,
	Text,
	Textarea,
} from '@mantine/core';
import { IconDownload, IconFlask, IconPlayerPlay, IconUpload } from '@tabler/icons-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { identityMigrationUsersToCsv, parseIdentityMigrationEntries } from './migrationCsv';
import { formatarDataHora, mensagemDeErro, useOptionalExternalIdentityService } from './useExternalIdentityService';

export interface ArchbaseIdentityMigrationViewProps {
	/** Padrão: o serviço registrado no IoC (`ARCHBASE_IOC_API_TYPE.ExternalIdentity`). */
	service?: ArchbaseExternalIdentityService;
	/** Ids de provedor configurados no backend, para sugestão. */
	providers?: string[];
	height?: string | number;
}

const ACOES: Record<ArchbaseIdentityMigrationAction, { label: string; cor: string }> = {
	LINK: { label: 'Vincular', cor: 'green' },
	ALREADY_LINKED: { label: 'Já vinculado', cor: 'gray' },
	SKIP: { label: 'Ignorar', cor: 'orange' },
};

export const IDENTITY_MIGRATION_REASONS: Record<ArchbaseIdentityMigrationReason, string> = {
	INVALID_ENTRY: 'Linha inválida',
	USER_NOT_FOUND: 'Usuário não encontrado',
	AMBIGUOUS_EMAIL: 'E-mail de mais de um usuário',
	DUPLICATE_SUBJECT: 'Sujeito repetido no arquivo',
	DUPLICATE_USER: 'Usuário repetido no arquivo',
	SUBJECT_LINKED_TO_OTHER_USER: 'Sujeito já vinculado a outro usuário',
	USER_LINKED_TO_OTHER_SUBJECT: 'Usuário já vinculado a outro sujeito',
	ADMINISTRATOR: 'Administrador (fora sem "incluir administradores")',
};

const EXEMPLO = 'subject,email\n0f4c9e1a-...,ana@empresa.com';

/**
 * Troca do login próprio por um IdP sem recadastrar ninguém (README do `archbase-security-oidc`,
 * "Migração de identidades"). Nada aqui tira acesso: só cria vínculos. A execução só vale para o
 * plano conferido — se algo mudou desde o dry-run, o servidor devolve o plano novo e nada grava.
 */
export function ArchbaseIdentityMigrationView({ service: serviceProp, providers, height }: ArchbaseIdentityMigrationViewProps) {
	const registrado = useOptionalExternalIdentityService();
	const service = serviceProp ?? registrado;
	const [aba, setAba] = useState<string | null>('migracao');
	const [providerId, setProviderId] = useState<string>(providers?.length === 1 ? (providers[0] ?? '') : '');
	const [texto, setTexto] = useState('');
	const [incluirAdmins, setIncluirAdmins] = useState(false);
	const [plano, setPlano] = useState<ArchbaseIdentityMigrationPlan | null>(null);
	const [planoMudou, setPlanoMudou] = useState(false);
	const [ocupado, setOcupado] = useState<'export' | 'plan' | 'execute' | null>(null);
	const [erro, setErro] = useState<string | null>(null);
	const [historico, setHistorico] = useState<ArchbaseIdentityMigrationRun[]>([]);

	const lidas = useMemo(() => parseIdentityMigrationEntries(texto), [texto]);

	// O plano vale para as entradas, o provedor e a opção de administradores com que foi feito.
	useEffect(() => {
		setPlano(null);
		setPlanoMudou(false);
	}, [texto, providerId, incluirAdmins]);

	const carregarHistorico = useCallback(async () => {
		if (!service) return;
		try {
			setHistorico(await service.history());
		} catch (e) {
			setErro(mensagemDeErro(e, 'Não foi possível ler o histórico'));
		}
	}, [service]);

	useEffect(() => {
		if (aba === 'historico') carregarHistorico();
	}, [aba, carregarHistorico]);

	if (!service) {
		return (
			<Alert color="yellow" title="Serviço não registrado">
				Registre o <code>ArchbaseExternalIdentityService</code> em{' '}
				<code>ARCHBASE_IOC_API_TYPE.ExternalIdentity</code>.
			</Alert>
		);
	}

	const exportar = async () => {
		setOcupado('export');
		setErro(null);
		try {
			const usuarios = await service.exportUsers(providerId.trim());
			baixar(`usuarios-${providerId.trim()}.csv`, identityMigrationUsersToCsv(usuarios));
			ArchbaseNotifications.showSuccess('Informação', `${usuarios.length} usuário(s) exportado(s)`);
		} catch (e) {
			setErro(mensagemDeErro(e, 'Não foi possível exportar'));
		} finally {
			setOcupado(null);
		}
	};

	const simular = async () => {
		setOcupado('plan');
		setErro(null);
		try {
			setPlano(
				await service.plan({ providerId: providerId.trim(), entries: lidas.entries, includeAdministrators: incluirAdmins }),
			);
			setPlanoMudou(false);
		} catch (e) {
			setErro(mensagemDeErro(e, 'Não foi possível simular'));
		} finally {
			setOcupado(null);
		}
	};

	const executar = () => {
		if (!plano) return;
		const vincular = plano.items.filter((i) => i.action === 'LINK').length;
		ArchbaseDialog.showConfirmDialogYesNo(
			'Confirme a migração',
			`Gravar ${vincular} vínculo(s) do plano ${plano.planHash.slice(0, 12)}… no provedor ${plano.providerId}?`,
			async () => {
				setOcupado('execute');
				setErro(null);
				try {
					const executado = await service.execute({
						providerId: plano.providerId,
						entries: lidas.entries,
						includeAdministrators: incluirAdmins,
						planHash: plano.planHash,
					});
					setPlano(executado);
					ArchbaseNotifications.showSuccess('Informação', 'Migração executada');
				} catch (e) {
					const novo = getChangedIdentityMigrationPlan(e);
					if (novo) {
						setPlano(novo);
						setPlanoMudou(true);
					} else {
						setErro(mensagemDeErro(e, 'Não foi possível executar'));
					}
				} finally {
					setOcupado(null);
				}
			},
			() => {},
		);
	};

	return (
		<Paper p="md" style={{ height, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
			<Tabs value={aba} onChange={setAba} style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
				<Tabs.List>
					<Tabs.Tab value="migracao">Migração</Tabs.Tab>
					<Tabs.Tab value="historico">Histórico</Tabs.Tab>
				</Tabs.List>

				<Tabs.Panel value="migracao" pt="md" style={{ flex: 1, minHeight: 0 }}>
					<ScrollArea h="100%">
						<Stack gap="md">
							<Group align="flex-end" gap="xs">
								<Autocomplete
									label="Provedor de destino"
									placeholder="ex.: archguard"
									data={providers ?? []}
									value={providerId}
									onChange={setProviderId}
									w={220}
								/>
								<Button
									variant="default"
									leftSection={<IconDownload size={16} />}
									disabled={!providerId.trim()}
									loading={ocupado === 'export'}
									onClick={exportar}
								>
									Exportar usuários (CSV)
								</Button>
							</Group>
							<Text size="sm" c="dimmed">
								1. Exporte os usuários e crie-os no IdP. 2. Monte o CSV com o <code>sub</code> que o IdP deu a
								cada um. 3. Simule, confira o relatório e execute.
							</Text>

							<Textarea
								label="Entradas"
								description='CSV com cabeçalho: "subject" e "email" ou "userId". Até 10.000 linhas.'
								placeholder={EXEMPLO}
								autosize
								minRows={5}
								maxRows={12}
								value={texto}
								onChange={(e) => setTexto(e.currentTarget.value)}
								styles={{ input: { fontFamily: 'monospace' } }}
							/>
							<Group gap="xs">
								<FileButton accept=".csv,text/csv,text/plain" onChange={(f) => f && f.text().then(setTexto)}>
									{(props) => (
										<Button {...props} variant="default" size="xs" leftSection={<IconUpload size={14} />}>
											Carregar arquivo
										</Button>
									)}
								</FileButton>
								<Text size="xs" c="dimmed">
									{lidas.entries.length} linha(s) válida(s)
								</Text>
							</Group>
							{lidas.errors.length > 0 ? (
								<Alert color="orange" p="xs" title="Linhas ignoradas">
									{lidas.errors.slice(0, 10).map((e) => (
										<Text key={e.line} size="xs">
											Linha {e.line}: {e.message}
										</Text>
									))}
								</Alert>
							) : null}
							<Checkbox
								label="Incluir administradores"
								description="Desligado por padrão: com disable-on-link, o administrador vinculado perde a senha local — o acesso de emergência se o IdP cair."
								checked={incluirAdmins}
								onChange={(e) => setIncluirAdmins(e.currentTarget.checked)}
							/>
							<Group gap="xs">
								<Button
									leftSection={<IconFlask size={16} />}
									disabled={!providerId.trim() || lidas.entries.length === 0}
									loading={ocupado === 'plan'}
									onClick={simular}
								>
									Simular (dry-run)
								</Button>
								<Button
									color="red"
									leftSection={<IconPlayerPlay size={16} />}
									disabled={!plano || !plano.items.some((i) => i.action === 'LINK')}
									loading={ocupado === 'execute'}
									onClick={executar}
								>
									Executar plano
								</Button>
							</Group>

							{erro ? <Alert color="red">{erro}</Alert> : null}
							{planoMudou ? (
								<Alert color="orange" title="O plano mudou desde o dry-run">
									Alguém vinculou, criou ou alterou usuários. Nada foi gravado. Confira o plano abaixo e execute
									de novo.
								</Alert>
							) : null}
							{plano ? <RelatorioDoPlano plano={plano} /> : null}
						</Stack>
					</ScrollArea>
				</Tabs.Panel>

				<Tabs.Panel value="historico" pt="md" style={{ flex: 1, minHeight: 0 }}>
					<ScrollArea h="100%">
						<Table striped withTableBorder>
							<Table.Thead>
								<Table.Tr>
									<Table.Th>Quando</Table.Th>
									<Table.Th>Modo</Table.Th>
									<Table.Th>Provedor</Table.Th>
									<Table.Th>Entradas</Table.Th>
									<Table.Th>Vinculados</Table.Th>
									<Table.Th>Ignorados</Table.Th>
									<Table.Th>Plano</Table.Th>
									<Table.Th>Por</Table.Th>
								</Table.Tr>
							</Table.Thead>
							<Table.Tbody>
								{historico.map((r) => (
									<Table.Tr key={r.id}>
										<Table.Td>{formatarDataHora(r.executedAt)}</Table.Td>
										<Table.Td>
											<Badge variant="light" color={r.mode === 'EXECUTE' ? 'red' : 'blue'}>
												{r.mode === 'EXECUTE' ? 'Execução' : 'Dry-run'}
											</Badge>
										</Table.Td>
										<Table.Td>{r.providerId}</Table.Td>
										<Table.Td>{r.entries}</Table.Td>
										<Table.Td>{r.linked}</Table.Td>
										<Table.Td>{r.skipped}</Table.Td>
										<Table.Td>
											<Code>{r.planHash?.slice(0, 12)}</Code>
										</Table.Td>
										<Table.Td>{r.userId}</Table.Td>
									</Table.Tr>
								))}
							</Table.Tbody>
						</Table>
						{historico.length === 0 ? (
							<Text size="sm" c="dimmed" mt="sm">
								Nenhuma execução registrada.
							</Text>
						) : null}
					</ScrollArea>
				</Tabs.Panel>
			</Tabs>
		</Paper>
	);
}

function RelatorioDoPlano({ plano }: { plano: ArchbaseIdentityMigrationPlan }) {
	const { cutover } = plano;
	return (
		<Stack gap="sm">
			<Group gap="xs">
				<Text fw={600}>Relatório</Text>
				{Object.entries(plano.summary ?? {}).map(([acao, n]) => (
					<Badge key={acao} variant="light" color={ACOES[acao as ArchbaseIdentityMigrationAction]?.cor}>
						{ACOES[acao as ArchbaseIdentityMigrationAction]?.label ?? acao}: {n}
					</Badge>
				))}
				<Text size="xs" c="dimmed">
					planHash <Code>{plano.planHash}</Code>
				</Text>
			</Group>
			{cutover ? (
				<Alert color={cutover.activeUsersWithoutLink > 0 ? 'yellow' : 'green'} p="xs" title="Se o corte fosse feito agora">
					<Text size="sm">
						Senha local: <b>{cutover.localPassword}</b>. Usuários ativos sem vínculo:{' '}
						<b>{cutover.activeUsersWithoutLink}</b>. Administradores sem vínculo (acesso de emergência):{' '}
						<b>{cutover.administratorsWithoutLink}</b>.
					</Text>
				</Alert>
			) : null}
			<Table striped withTableBorder>
				<Table.Thead>
					<Table.Tr>
						<Table.Th>Linha</Table.Th>
						<Table.Th>Sujeito</Table.Th>
						<Table.Th>E-mail / usuário</Table.Th>
						<Table.Th>Ação</Table.Th>
						<Table.Th>Motivo</Table.Th>
					</Table.Tr>
				</Table.Thead>
				<Table.Tbody>
					{plano.items.map((item) => (
						<Table.Tr key={`${item.line}-${item.subject}`}>
							<Table.Td>{item.line}</Table.Td>
							<Table.Td style={{ wordBreak: 'break-all' }}>{item.subject}</Table.Td>
							<Table.Td>{item.email ?? item.userId}</Table.Td>
							<Table.Td>
								<Badge size="sm" variant="light" color={ACOES[item.action]?.cor}>
									{ACOES[item.action]?.label ?? item.action}
								</Badge>
							</Table.Td>
							<Table.Td>{item.reason ? IDENTITY_MIGRATION_REASONS[item.reason] ?? item.reason : ''}</Table.Td>
						</Table.Tr>
					))}
				</Table.Tbody>
			</Table>
			{plano.unmatched?.length ? (
				<Stack gap={4}>
					<Text fw={600} size="sm">
						Usuários do tenant fora do arquivo ({plano.unmatched.length})
					</Text>
					<Table withTableBorder>
						<Table.Tbody>
							{plano.unmatched.map((u) => (
								<Table.Tr key={u.userId}>
									<Table.Td>{u.name}</Table.Td>
									<Table.Td>{u.email}</Table.Td>
									<Table.Td>
										{u.administrator ? <Badge size="xs">admin</Badge> : null}
										{u.deactivated ? <Badge size="xs" color="gray">inativo</Badge> : null}
									</Table.Td>
								</Table.Tr>
							))}
						</Table.Tbody>
					</Table>
				</Stack>
			) : null}
		</Stack>
	);
}

function baixar(nome: string, conteudo: string) {
	const url = URL.createObjectURL(new Blob([conteudo], { type: 'text/csv;charset=utf-8' }));
	const a = document.createElement('a');
	a.href = url;
	a.download = nome;
	a.click();
	URL.revokeObjectURL(url);
}
