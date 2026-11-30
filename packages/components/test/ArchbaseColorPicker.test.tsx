import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { ArchbaseDataSource, ArchbaseDataSourceV2 } from '@archbase/data';
import { ArchbaseColorPicker } from '../src/editors/ArchbaseColorPicker';

interface Registro {
	id: number;
	cor?: string | null;
}

const wrapper = ({ children }: { children: React.ReactNode }) => <MantineProvider>{children}</MantineProvider>;

const REGISTROS: Registro[] = [
	{ id: 1, cor: '#ff0000' },
	{ id: 2, cor: null },
];

function criarV1(records: Registro[] = REGISTROS) {
	return new ArchbaseDataSource<Registro, number>('cores', {
		records: records.map((r) => ({ ...r })),
		grandTotalRecords: records.length,
		currentPage: 0,
		totalPages: 1,
		pageSize: 10,
	});
}

function criarV2(records: Registro[] = REGISTROS) {
	return new ArchbaseDataSourceV2<Registro>({
		name: 'cores-v2',
		records: records.map((r) => ({ ...r })),
	});
}

function getInput() {
	return screen.getByLabelText('Cor') as HTMLInputElement;
}

describe('ArchbaseColorPicker', () => {
	it('renderiza um ColorInput com label, description e error', () => {
		render(<ArchbaseColorPicker label="Cor" description="Cor do tema" error="Obrigatório" value="#00ff00" />, {
			wrapper,
		});
		expect(getInput()).toHaveValue('#00ff00');
		expect(screen.getByText('Cor do tema')).toBeInTheDocument();
		expect(screen.getByText('Obrigatório')).toBeInTheDocument();
	});

	it('modo controlado: acompanha value e chama onChangeValue(value, event) só com cor válida', () => {
		const onChangeValue = vi.fn();
		const { rerender } = render(<ArchbaseColorPicker label="Cor" value="#000000" onChangeValue={onChangeValue} />, {
			wrapper,
		});
		fireEvent.change(getInput(), { target: { value: '#12' } });
		expect(getInput()).toHaveValue('#12');
		expect(onChangeValue).not.toHaveBeenCalled();

		fireEvent.change(getInput(), { target: { value: '#123456' } });
		expect(onChangeValue).toHaveBeenLastCalledWith('#123456', undefined);

		rerender(<ArchbaseColorPicker label="Cor" value="#abcdef" onChangeValue={onChangeValue} />);
		expect(getInput()).toHaveValue('#abcdef');
	});

	it('disabled e readOnly são repassados', () => {
		const { rerender } = render(<ArchbaseColorPicker label="Cor" disabled />, { wrapper });
		expect(getInput()).toBeDisabled();
		rerender(<ArchbaseColorPicker label="Cor" readOnly />);
		expect(getInput()).toHaveAttribute('readonly');
	});

	describe.each([
		['V1', criarV1],
		['V2', criarV2],
	])('DataSource %s', (_nome, criar) => {
		it('lê o valor, acompanha a navegação e fica somente leitura em browse', async () => {
			const ds = criar();
			render(<ArchbaseColorPicker<Registro, number> dataSource={ds} dataField="cor" label="Cor" />, { wrapper });
			expect(getInput()).toHaveValue('#ff0000');
			expect(getInput()).toHaveAttribute('readonly');

			await act(async () => {
				ds.next();
			});
			expect(getInput()).toHaveValue('');
		});

		it('grava via setFieldValue em edição, ignorando valores parciais', async () => {
			const ds = criar();
			const onChangeValue = vi.fn();
			render(
				<ArchbaseColorPicker<Registro, number>
					dataSource={ds}
					dataField="cor"
					label="Cor"
					onChangeValue={onChangeValue}
				/>,
				{ wrapper },
			);
			await act(async () => {
				ds.edit();
			});
			expect(getInput()).not.toHaveAttribute('readonly');

			fireEvent.change(getInput(), { target: { value: '#0f' } });
			expect(ds.getFieldValue('cor')).toBe('#ff0000');

			fireEvent.change(getInput(), { target: { value: '#00ff00' } });
			expect(ds.getFieldValue('cor')).toBe('#00ff00');
			expect(onChangeValue).toHaveBeenLastCalledWith('#00ff00', undefined);
		});
	});

	it('exibe erro de campo emitido pelo DataSource e limpa ao editar', async () => {
		const ds = criarV1();
		render(<ArchbaseColorPicker<Registro, number> dataSource={ds} dataField="cor" label="Cor" />, { wrapper });
		await act(async () => {
			ds.edit();
			ds.setFieldError('cor', ['Cor inválida']);
		});
		expect(screen.getByText('Cor inválida')).toBeInTheDocument();

		fireEvent.change(getInput(), { target: { value: '#0000ff' } });
		expect(screen.queryByText('Cor inválida')).not.toBeInTheDocument();
	});
});
