/**
 * ApiTokenModal — modal para criação/edição de tokens de API.
 * @status stable
 */
import { ArchbaseDataSource } from '@archbase/data';
import { ArchbaseAsyncSelect, ArchbaseEdit, OptionsResult } from '@archbase/components';
import { useArchbaseRemoteServiceApi } from '@archbase/data';
import { Page } from '@archbase/data';
import { Modal } from '@mantine/core';
import { ActionIcon, Alert, Code, CopyButton, Grid, Group, Image, ScrollArea, Text, Tooltip, Button } from '@mantine/core';
import { IconAlertTriangle, IconCheck, IconCopy } from '@tabler/icons-react';
import { DateTimePicker, DateValue } from '@mantine/dates';
import { useFocusTrap } from '@mantine/hooks';
import { ARCHBASE_IOC_API_TYPE, builder, convertDateToISOString, emit, processErrorMessage, isBase64Validate, getI18nextInstance } from '@archbase/core';
import { useArchbaseV1V2Compatibility } from '@archbase/data';
import { useArchbaseTranslation } from '@archbase/core';
import React, { useState } from 'react';
import { NO_USER } from './ArchbaseSecurityView';
import { ArchbaseUserService } from '@archbase/security';
import { ApiTokenDto, GroupDto, UserDto } from '@archbase/security';

export const UserSelectItem = ({ image, label, description, ...others }) => (
	<div {...others}>
		<Group grow>
			<img style={{maxWidth:'32px'}} src={image} />
			<div>
				<Text size="sm">{label}</Text>
				<Text size="xs" opacity={0.65}>
					{description}
				</Text>
			</div>
		</Group>
	</div>
);

export interface ApiTokenModalProps {
	dataSource: ArchbaseDataSource<ApiTokenDto, string>;
	opened: boolean;
	onClickOk: (record?: ApiTokenDto, result?: any) => void;
	onClickCancel: (record?: ApiTokenDto) => void;
	onCustomSave?: (record?: ApiTokenDto, callback?: Function) => void;
	onAfterSave?: (record?: ApiTokenDto) => void;
}

export const ApiTokenModal = (props: ApiTokenModalProps) => {
	const focusTrapRef = useFocusTrap();
	const [value, setValue] = useState<DateValue | undefined>();
	const userApi = useArchbaseRemoteServiceApi<ArchbaseUserService>(ARCHBASE_IOC_API_TYPE.User);

	// 🔄 MIGRAÇÃO V1/V2: Hook de compatibilidade para ApiTokenModal
	const v1v2Compatibility = useArchbaseV1V2Compatibility<string>(
		'ApiTokenModal',
		props.dataSource,
		'expirationDate',
		''
	);

	// 🔄 MIGRAÇÃO V1/V2: Debug info para desenvolvimento
	if (process.env.NODE_ENV === 'development' && props.dataSource) {
		console.log(`[ApiTokenModal] DataSource version: ${v1v2Compatibility.dataSourceVersion}`);
	}

	const handleChange = (value: DateValue) => {
		if (!value) {
			// 🔄 MIGRAÇÃO V1/V2: Usar handleValueChange do padrão de compatibilidade
			v1v2Compatibility.handleValueChange(undefined);
		} else {
			// Convert string to Date if needed before calling convertDateToISOString
			const dateValue = typeof value === 'string' ? new Date(value) : value;
			const isoString = convertDateToISOString(dateValue);
			// 🔄 MIGRAÇÃO V1/V2: Usar handleValueChange do padrão de compatibilidade
			v1v2Compatibility.handleValueChange(isoString);
		}
		setValue(value);
	};

	const loadRemoteUsers = async (page: number, value: string): Promise<OptionsResult<UserDto>> => {
		return new Promise<OptionsResult<UserDto>>(async (resolve, reject) => {
			try {
				const filter = emit(builder.or(builder.eq('name', `^*${value.trim()}*`)));
				const result: Page<UserDto> = await userApi.findAllWithFilter(filter, page, 20);
				resolve({
					options: result.content,
					page: result.pageable!.pageNumber,
					totalPages: result.totalPages,
				});
			} catch (error) {
				reject(processErrorMessage(error));
			}
		});
	};

	const handleSave = () => {
		if (props.onCustomSave) {
			props.onCustomSave(props.dataSource.current, (success: boolean) => {
				if (success && props.onAfterSave) {
					props.onAfterSave(props.dataSource.current);
				}
				props.onClickOk(props.dataSource.current, success);
			});
		} else {
			props.onClickOk(props.dataSource.current, true);
		}
	};

	const handleCancel = () => {
		props.onClickCancel(props.dataSource.current);
	};

	return (
		<Modal
			opened={props.opened}
			onClose={handleCancel}
			title={getI18nextInstance().t('archbase:Token de API')}
			size="50%"
		>
			<ScrollArea style={{ height: '300px' }}>
				<ArchbaseEdit
					label={`${getI18nextInstance().t('archbase:Nome do token')}`}
					placeholder={`${getI18nextInstance().t('archbase:Informe o nome do token')}`}
					dataSource={props.dataSource}
					dataField="name"
				/>
				<ArchbaseEdit
					label={`${getI18nextInstance().t('archbase:Descrição do token')}`}
					placeholder={`${getI18nextInstance().t('archbase:Informe a descrição do token')}`}
					dataSource={props.dataSource}
					dataField="description"
				/>
				<DateTimePicker
					withSeconds={true}
					value={value}
					onChange={handleChange}
					label="Data/hora expiração"
					placeholder={'Selecione a data de expiração'}
				/>
				<ArchbaseAsyncSelect<any, string, UserDto>
					label={`${getI18nextInstance().t('archbase:Usuário')}`}
					dataSource={props.dataSource}
					dataField="user"
					placeholder={`${getI18nextInstance().t('archbase:Digite aqui o nome do usuário')}`}
					getOptionLabel={(option: UserDto) => option && option.email ? option.email : ''}
					getOptionValue={(option: UserDto) => option && option.id ? option.id.toString() : ''}
					getOptions={loadRemoteUsers}
					debounceTime={500}
					minCharsToSearch={1}
					itemComponent={UserSelectItem}
				/>
			</ScrollArea>
			
			<Group justify="flex-end" mt="md">
				<Button variant="default" onClick={handleCancel}>
					{getI18nextInstance().t('archbase:Cancelar')}
				</Button>
				<Button onClick={handleSave}>
					{getI18nextInstance().t('archbase:Salvar')}
				</Button>
			</Group>
		</Modal>
	);
};

export interface ApiTokenCreatedModalProps {
	/** Valor do token devolvido por `POST /api/v1/apiToken/create`. Vazio ou null fecha o modal. */
	token?: string | null;
	onClose: () => void;
}

/**
 * Mostra o token de API recém-criado, uma vez só. O archbase-security grava apenas o hash: a resposta da
 * criação é o único momento em que o valor existe fora de quem vai usá-lo, e a listagem não o devolve.
 */
export const ApiTokenCreatedModal = ({ token, onClose }: ApiTokenCreatedModalProps) => {
	const t = (chave: string, padrao: string) => getI18nextInstance().t(chave, padrao) as string;
	return (
		<Modal
			opened={!!token}
			onClose={onClose}
			title={t('archbase:api_token_criado_titulo', 'Token de API criado')}
			size="lg"
			closeOnClickOutside={false}
		>
			<Alert color="yellow" icon={<IconAlertTriangle size={18} />} mb="md">
				{t(
					'archbase:api_token_criado_aviso',
					'Copie o token agora. Ele não será exibido novamente: o servidor guarda apenas o hash.',
				)}
			</Alert>
			<Group gap="xs" wrap="nowrap" align="center">
				<Code block style={{ flex: 1, wordBreak: 'break-all' }} data-testid="api-token-criado">
					{token}
				</Code>
				<CopyButton value={token ?? ''}>
					{({ copied, copy }) => (
						<Tooltip label={copied ? t('archbase:api_token_copiado', 'Token copiado') : t('archbase:api_token_copiar', 'Copiar token')}>
							<ActionIcon
								variant="light"
								color={copied ? 'teal' : 'blue'}
								onClick={copy}
								aria-label={t('archbase:api_token_copiar', 'Copiar token')}
							>
								{copied ? <IconCheck size={18} /> : <IconCopy size={18} />}
							</ActionIcon>
						</Tooltip>
					)}
				</CopyButton>
			</Group>
			<Group justify="flex-end" mt="md">
				<Button onClick={onClose}>{t('archbase:api_token_fechar', 'Já copiei')}</Button>
			</Group>
		</Modal>
	);
};
