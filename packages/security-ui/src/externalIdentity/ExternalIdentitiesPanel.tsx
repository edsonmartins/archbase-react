/**
 * ExternalIdentitiesPanel — vínculos de um usuário com o IdP externo (listar, vincular, desvincular).
 * @status experimental
 */
import { ArchbaseDialog, ArchbaseNotifications } from '@archbase/components';
import type { ArchbaseExternalIdentityLink, ArchbaseExternalIdentityService } from '@archbase/security';
import { ActionIcon, Alert, Autocomplete, Button, Group, Loader, Stack, Table, Text, TextInput, Tooltip } from '@mantine/core';
import { IconLink, IconUnlink } from '@tabler/icons-react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { formatarDataHora, mensagemDeErro, useOptionalExternalIdentityService } from './useExternalIdentityService';

export interface ExternalIdentitiesPanelProps {
	userId: string;
	/** Padrão: o serviço registrado no IoC (`ARCHBASE_IOC_API_TYPE.ExternalIdentity`). */
	service?: ArchbaseExternalIdentityService;
	/** Ids de provedor configurados no backend (`archbase.security.oidc.providers.<id>`), para sugestão. */
	providers?: string[];
	/** Só lista; sem vincular nem desvincular. */
	readOnly?: boolean;
	/** Chamado a cada carga — o `UserModal` usa para saber se a senha é do IdP. */
	onLinksChange?: (links: ArchbaseExternalIdentityLink[]) => void;
}

/**
 * Vínculo manual entre a identidade do IdP (`provedor + sub`) e o usuário, para quem o vínculo
 * automático não alcança: IdP sem e-mail verificado, `link-by-email=never`, tenant pelo cabeçalho.
 * O servidor exige administrador; sem o módulo, o painel diz que ele não está disponível.
 */
export function ExternalIdentitiesPanel({
	userId,
	service: serviceProp,
	providers,
	readOnly,
	onLinksChange,
}: ExternalIdentitiesPanelProps) {
	const registrado = useOptionalExternalIdentityService();
	const service = serviceProp ?? registrado;
	const [links, setLinks] = useState<ArchbaseExternalIdentityLink[]>([]);
	const [carregando, setCarregando] = useState(false);
	const [erro, setErro] = useState<string | null>(null);
	const [providerId, setProviderId] = useState<string>(providers?.length === 1 ? (providers[0] ?? '') : '');
	const [subject, setSubject] = useState('');
	const [gravando, setGravando] = useState(false);
	// Em ref: callback novo a cada render do pai não deve recarregar a lista.
	const aoMudar = useRef(onLinksChange);
	aoMudar.current = onLinksChange;

	const carregar = useCallback(async () => {
		if (!service || !userId) return;
		setCarregando(true);
		setErro(null);
		try {
			const lidos = await service.listByUser(userId);
			setLinks(lidos);
			aoMudar.current?.(lidos);
		} catch (e) {
			setErro(mensagemDeErro(e, 'Não foi possível ler os vínculos'));
		} finally {
			setCarregando(false);
		}
	}, [service, userId]);

	useEffect(() => {
		carregar();
	}, [carregar]);

	if (!service) {
		return null;
	}

	const vincular = async () => {
		setGravando(true);
		try {
			await service.link({ providerId: providerId.trim(), subject: subject.trim(), userId });
			setSubject('');
			ArchbaseNotifications.showSuccess('Informação', 'Identidade vinculada');
			await carregar();
		} catch (e) {
			ArchbaseNotifications.showError('Atenção', mensagemDeErro(e, 'Não foi possível vincular'));
		} finally {
			setGravando(false);
		}
	};

	const desvincular = (link: ArchbaseExternalIdentityLink) => {
		ArchbaseDialog.showConfirmDialogYesNo(
			'Confirme',
			`Desvincular a identidade ${link.subject} do provedor ${link.providerId}? O usuário deixa de entrar por ela.`,
			async () => {
				try {
					await service.unlink(link.providerId, link.subject);
					ArchbaseNotifications.showSuccess('Informação', 'Identidade desvinculada');
					await carregar();
				} catch (e) {
					ArchbaseNotifications.showError('Atenção', mensagemDeErro(e, 'Não foi possível desvincular'));
				}
			},
			() => {},
		);
	};

	return (
		<Stack gap="xs">
			<Group gap="xs">
				<Text fz={14} fw={500}>
					Identidades externas
				</Text>
				{carregando ? <Loader size="xs" /> : null}
			</Group>
			{erro ? (
				<Alert color="yellow" p="xs">
					{erro}
				</Alert>
			) : null}
			{!erro && !carregando && links.length === 0 ? (
				<Text size="sm" c="dimmed">
					Nenhum vínculo com provedor de identidade.
				</Text>
			) : null}
			{links.length > 0 ? (
				<Table withTableBorder striped>
					<Table.Thead>
						<Table.Tr>
							<Table.Th>Provedor</Table.Th>
							<Table.Th>Sujeito (sub)</Table.Th>
							<Table.Th>Vinculado em</Table.Th>
							{!readOnly ? <Table.Th w={40} /> : null}
						</Table.Tr>
					</Table.Thead>
					<Table.Tbody>
						{links.map((link) => (
							<Table.Tr key={`${link.providerId}/${link.subject}`}>
								<Table.Td>{link.providerId}</Table.Td>
								<Table.Td style={{ wordBreak: 'break-all' }}>{link.subject}</Table.Td>
								<Table.Td>{formatarDataHora(link.linkedAt)}</Table.Td>
								{!readOnly ? (
									<Table.Td>
										<Tooltip label="Desvincular">
											<ActionIcon
												variant="subtle"
												color="red"
												aria-label={`Desvincular ${link.subject}`}
												onClick={() => desvincular(link)}
											>
												<IconUnlink size={16} />
											</ActionIcon>
										</Tooltip>
									</Table.Td>
								) : null}
							</Table.Tr>
						))}
					</Table.Tbody>
				</Table>
			) : null}
			{!readOnly && !erro ? (
				<Group align="flex-end" gap="xs">
					<Autocomplete
						label="Provedor"
						placeholder="ex.: archguard"
						data={providers ?? []}
						value={providerId}
						onChange={setProviderId}
						w={180}
					/>
					<TextInput
						label="Sujeito (sub) no provedor"
						placeholder="identificador estável do usuário no IdP"
						value={subject}
						onChange={(e) => setSubject(e.currentTarget.value)}
						style={{ flex: 1 }}
					/>
					<Button
						leftSection={<IconLink size={16} />}
						disabled={!providerId.trim() || !subject.trim()}
						loading={gravando}
						onClick={vincular}
					>
						Vincular
					</Button>
				</Group>
			) : null}
		</Stack>
	);
}
