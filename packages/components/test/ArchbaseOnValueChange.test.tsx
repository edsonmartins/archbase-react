import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MantineProvider } from '@mantine/core';
import { ArchbaseTextArea } from '../src/editors/ArchbaseTextArea';
import { ArchbasePasswordEdit } from '../src/editors/ArchbasePasswordEdit';
import { ArchbaseLookupEdit } from '../src/editors/ArchbaseLookupEdit';
import { ArchbaseLookupNumber } from '../src/editors/ArchbaseLookupNumber';

/**
 * ArchbaseTextArea, ArchbasePasswordEdit, ArchbaseLookupEdit e ArchbaseLookupNumber chamam o
 * legado `onChangeValue` como (event, value) — ordem mantida para não quebrar quem já usa — e o
 * novo `onValueChange` como (value, event), igual ao ArchbaseEdit.
 */

const wrapper = ({ children }: { children: React.ReactNode }) => <MantineProvider>{children}</MantineProvider>;

const lookup = () => Promise.resolve({});

function esperarOrdens(onChangeValue: ReturnType<typeof vi.fn>, onValueChange: ReturnType<typeof vi.fn>, valor: any) {
	expect(onChangeValue).toHaveBeenCalled();
	expect(onValueChange).toHaveBeenCalledTimes(onChangeValue.mock.calls.length);

	const [eventoLegado, valorLegado] = onChangeValue.mock.calls.at(-1)!;
	expect(valorLegado).toEqual(valor);
	expect(eventoLegado).toBeTypeOf('object');

	const [valorNovo, eventoNovo] = onValueChange.mock.calls.at(-1)!;
	expect(valorNovo).toEqual(valor);
	expect(eventoNovo).toBe(eventoLegado);
}

describe('onValueChange (value, event) x onChangeValue legado (event, value)', () => {
	it('ArchbaseTextArea', () => {
		const onChangeValue = vi.fn();
		const onValueChange = vi.fn();
		render(<ArchbaseTextArea label="Obs" onChangeValue={onChangeValue} onValueChange={onValueChange} />, {
			wrapper,
		});
		fireEvent.change(screen.getByLabelText('Obs'), { target: { value: 'texto' } });
		esperarOrdens(onChangeValue, onValueChange, 'texto');
	});

	it('ArchbasePasswordEdit', () => {
		const onChangeValue = vi.fn();
		const onValueChange = vi.fn();
		render(<ArchbasePasswordEdit label="Senha" onChangeValue={onChangeValue} onValueChange={onValueChange} />, {
			wrapper,
		});
		fireEvent.change(screen.getByLabelText('Senha'), { target: { value: 's3nh@' } });
		esperarOrdens(onChangeValue, onValueChange, 's3nh@');
	});

	it('ArchbaseLookupEdit', () => {
		const onChangeValue = vi.fn();
		const onValueChange = vi.fn();
		render(
			<ArchbaseLookupEdit
				label="Cliente"
				lookupValueDelegator={lookup}
				onChangeValue={onChangeValue}
				onValueChange={onValueChange}
			/>,
			{ wrapper },
		);
		fireEvent.change(screen.getByLabelText('Cliente'), { target: { value: 'ABC' } });
		esperarOrdens(onChangeValue, onValueChange, 'ABC');
	});

	it('ArchbaseLookupNumber', async () => {
		const user = userEvent.setup();
		const onChangeValue = vi.fn();
		const onValueChange = vi.fn();
		render(
			<ArchbaseLookupNumber
				label="Código"
				lookupValueDelegator={lookup}
				onChangeValue={onChangeValue}
				onValueChange={onValueChange}
			/>,
			{ wrapper },
		);
		await user.type(screen.getByLabelText('Código'), '42');
		esperarOrdens(onChangeValue, onValueChange, 42);
	});

	it('onValueChange é opcional: só onChangeValue continua funcionando', () => {
		const onChangeValue = vi.fn();
		render(<ArchbaseTextArea label="Obs" onChangeValue={onChangeValue} />, { wrapper });
		fireEvent.change(screen.getByLabelText('Obs'), { target: { value: 'x' } });
		expect(onChangeValue.mock.calls.at(-1)![1]).toBe('x');
	});
});
