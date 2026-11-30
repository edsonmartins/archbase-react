/**
 * ArchbaseColorPicker — seletor de cor (ColorInput do Mantine) integrado ao DataSource (v1/v2),
 * com suporte a validação e modo controlado.
 * @status stable
 */
import { ColorInput, isColorValid } from '@mantine/core';
import type { ColorInputProps, MantineSize } from '@mantine/core';
import { useForceUpdate } from '@mantine/hooks';
import type { CSSProperties, FocusEvent, ReactNode, RefObject } from 'react';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { DataSourceEvent, IArchbaseDataSourceBase } from '@archbase/data';
import { DataSourceEventNames, useArchbaseDidUpdate } from '@archbase/data';
import { useValidationErrors } from '@archbase/core';

export type ArchbaseColorPickerFormat = 'hex' | 'hexa' | 'rgb' | 'rgba' | 'hsl' | 'hsla';

export interface ArchbaseColorPickerProps<T = any, ID = any> {
	/** Fonte de dados onde será atribuído o valor do seletor (V1 ou V2) */
	dataSource?: IArchbaseDataSourceBase<T>;
	/** Campo onde deverá ser atribuído o valor do seletor na fonte de dados */
	dataField?: string;
	/** Valor (cor) quando usado sem DataSource. Ao mudar, o componente acompanha o novo valor */
	value?: string;
	/** Indicador se o seletor está desabilitado */
	disabled?: boolean;
	/** Indicador se o seletor é somente leitura. Obs: usado em conjunto com o status da fonte de dados */
	readOnly?: boolean;
	/** Indicador se o preenchimento é obrigatório */
	required?: boolean;
	/** Título do seletor */
	label?: ReactNode;
	/** Descrição do seletor */
	description?: ReactNode;
	/** Último erro ocorrido no seletor */
	error?: string;
	/** Texto sugestão quando vazio */
	placeholder?: string;
	/** Formato do valor gravado (padrão 'hex') */
	format?: ArchbaseColorPickerFormat;
	/** Cores pré-definidas exibidas abaixo do seletor */
	swatches?: string[];
	/** Número de swatches por linha */
	swatchesPerRow?: number;
	/** Exibe o seletor (saturação/matiz) no dropdown. Com false, só os swatches */
	withPicker?: boolean;
	/** Exibe o botão de conta-gotas (quando o navegador suporta) */
	withEyeDropper?: boolean;
	/** Exibe a amostra da cor à esquerda do input */
	withPreview?: boolean;
	/** Impede a digitação: a cor só pode ser escolhida pelo seletor/swatches */
	disallowInput?: boolean;
	/** Fecha o dropdown ao clicar em um swatch */
	closeOnColorSwatchClick?: boolean;
	/** Tamanho do input */
	size?: MantineSize;
	/** Largura do input */
	width?: string | number;
	/** Estilo do input */
	style?: CSSProperties;
	/** Props extras repassadas ao ColorInput do Mantine */
	colorInputProps?: Partial<Omit<ColorInputProps, 'value' | 'onChange' | 'defaultValue'>>;
	/** Referência para o input interno */
	innerRef?: RefObject<HTMLInputElement | null>;
	/**
	 * Evento quando o valor é alterado. Só é disparado com uma cor válida ou vazio ('').
	 * O ColorInput do Mantine não expõe o evento de origem, por isso `event` é sempre undefined.
	 */
	onChangeValue?: (value: string, event?: any) => void;
	/** Evento quando o foco sai do seletor */
	onFocusExit?: (event: FocusEvent<HTMLInputElement>) => void;
	/** Evento quando o seletor recebe o foco */
	onFocusEnter?: (event: FocusEvent<HTMLInputElement>) => void;
}

function toColorString(value: any): string {
	if (value === null || value === undefined) {
		return '';
	}
	return String(value);
}

export function ArchbaseColorPicker<T = any, ID = any>({
	dataSource,
	dataField,
	value,
	disabled = false,
	readOnly = false,
	required,
	label,
	description,
	error,
	placeholder,
	format = 'hex',
	swatches,
	swatchesPerRow,
	withPicker,
	withEyeDropper,
	withPreview,
	disallowInput,
	closeOnColorSwatchClick,
	size,
	width,
	style,
	colorInputProps,
	innerRef,
	onChangeValue,
	onFocusExit,
	onFocusEnter,
}: ArchbaseColorPickerProps<T, ID>) {
	const [currentValue, setCurrentValue] = useState<string>(() =>
		dataSource && dataField ? toColorString(dataSource.getFieldValue(dataField)) : toColorString(value),
	);
	const [internalError, setInternalError] = useState<string | undefined>(error);
	const forceUpdate = useForceUpdate();

	// Contexto de validação (opcional - pode não existir)
	const validationContext = useValidationErrors();
	const fieldKey = `${dataField}`;
	const contextError = validationContext?.getError(fieldKey);

	// Apenas atualizar se o prop error vier definido
	useEffect(() => {
		if (error !== undefined && error !== internalError) {
			setInternalError(error);
		}
	}, [error]);

	// Modo controlado (sem DataSource): acompanha mudanças do prop value
	useEffect(() => {
		if (!(dataSource && dataField)) {
			setCurrentValue(toColorString(value));
		}
	}, [value]);

	const loadDataSourceFieldValue = () => {
		if (dataSource && dataField) {
			setCurrentValue(toColorString(dataSource.getFieldValue(dataField)));
		} else {
			setCurrentValue(toColorString(value));
		}
	};

	const dataSourceEvent = (event: DataSourceEvent<T>) => {
		if (dataSource && dataField) {
			if (
				event.type === DataSourceEventNames.dataChanged ||
				event.type === DataSourceEventNames.recordChanged ||
				event.type === DataSourceEventNames.afterScroll ||
				event.type === DataSourceEventNames.afterCancel ||
				event.type === DataSourceEventNames.afterInsert ||
				event.type === DataSourceEventNames.afterEdit
			) {
				loadDataSourceFieldValue();
				// Força re-render em V1 e V2: o readOnly depende do estado do DataSource (browse/edit),
				// que muda sem que o valor do campo mude.
				forceUpdate();
			}

			if (event.type === DataSourceEventNames.onFieldError && event.fieldName === dataField) {
				setInternalError(event.error);
				validationContext?.setError(fieldKey, event.error);
			}
		}
	};

	// Ref para manter o callback sempre atualizado (evita closure desatualizada)
	const dataSourceEventRef = useRef(dataSourceEvent);
	dataSourceEventRef.current = dataSourceEvent;

	// Wrappers estáveis: o listener registrado nunca muda
	const stableDataSourceEvent = useCallback((event: DataSourceEvent<T>) => {
		dataSourceEventRef.current(event);
	}, []);
	const fieldChangedListener = useCallback(() => {
		dataSourceEventRef.current({ type: DataSourceEventNames.dataChanged } as DataSourceEvent<T>);
	}, []);

	// Registrar listeners com cleanup apropriado
	useEffect(() => {
		loadDataSourceFieldValue();
		if (dataSource && dataField) {
			const hasFieldListener = typeof (dataSource as any).addFieldChangeListener === 'function';
			dataSource.addListener(stableDataSourceEvent);
			if (hasFieldListener) {
				(dataSource as any).addFieldChangeListener(dataField, fieldChangedListener);
			}

			return () => {
				dataSource.removeListener(stableDataSourceEvent);
				if (hasFieldListener) {
					(dataSource as any).removeFieldChangeListener(dataField, fieldChangedListener);
				}
			};
		}
	}, [dataSource, dataField, stableDataSourceEvent, fieldChangedListener]);

	useArchbaseDidUpdate(() => {
		loadDataSourceFieldValue();
	}, []);

	const handleChange = (changedValue: string) => {
		// O input acompanha tudo o que é digitado...
		setCurrentValue(changedValue);

		// ...mas só cores válidas (ou vazio) chegam ao DataSource e ao onChangeValue. Assim um valor
		// parcial como '#12' não é gravado no registro enquanto o usuário digita.
		const isEmpty = changedValue.trim() === '';
		if (!isEmpty && !isColorValid(changedValue)) {
			return;
		}
		const newValue = isEmpty ? '' : changedValue;

		// Limpa erro quando o usuário edita o campo
		if (internalError || contextError) {
			setInternalError(undefined);
			validationContext?.clearError(fieldKey);
		}

		if (dataSource && dataField) {
			if (dataSource.isBrowsing() || toColorString(dataSource.getFieldValue(dataField)) === newValue) {
				return;
			}
			dataSource.setFieldValue(dataField, newValue);
		}

		onChangeValue?.(newValue, undefined);
	};

	const isReadOnly = () => {
		let tmpReadOnly = readOnly;
		if (dataSource && !readOnly) {
			tmpReadOnly = dataSource.isBrowsing();
		}
		return tmpReadOnly;
	};

	const displayError = internalError || contextError;

	return (
		<ColorInput
			{...colorInputProps}
			ref={innerRef as any}
			value={currentValue}
			onChange={handleChange}
			onFocus={onFocusEnter}
			onBlur={onFocusExit}
			format={format}
			swatches={swatches}
			swatchesPerRow={swatchesPerRow}
			withPicker={withPicker}
			withEyeDropper={withEyeDropper}
			withPreview={withPreview}
			disallowInput={disallowInput}
			closeOnColorSwatchClick={closeOnColorSwatchClick}
			disabled={disabled}
			readOnly={isReadOnly()}
			required={required}
			label={label}
			description={description}
			error={displayError}
			placeholder={placeholder}
			size={size}
			style={{ width, ...style }}
		/>
	);
}
