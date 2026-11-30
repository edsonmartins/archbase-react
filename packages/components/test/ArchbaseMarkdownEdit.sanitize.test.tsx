import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { ArchbaseMarkdownEdit } from '../src/editors/ArchbaseMarkdownEdit';

/**
 * O preview do ArchbaseMarkdownEdit é injetado via dangerouslySetInnerHTML pelo
 * react-markdown-editor-lite. Por padrão o HTML bruto do Markdown deve sair escapado.
 */

// O build cjs do react-markdown-editor-lite (resolvido pelo vitest) usa o React global.
(globalThis as any).React = React;

const wrapper = ({ children }: { children: React.ReactNode }) => <MantineProvider>{children}</MantineProvider>;

const CONTEUDO = [
	'# Título',
	'',
	'<p><b>negrito</b> e <span style="color: red">vermelho</span></p>',
	'',
	'<table class="html-table"><tr><td>html</td></tr></table>',
	'',
	'<img id="img-xss" src="https://archbase.dev/logo.png" onerror="window.__xss = true">',
	'<img id="img-data" src="data:image/png;base64,iVBORw0KGgo=">',
	'<script>window.__xss = true</script>',
	'<iframe src="https://evil.example"></iframe>',
	'<a id="a-js" href="javascript:alert(1)">js</a> <a id="a-data" href="data:text/html,<b>x</b>">data</a>',
	'<a id="a-blank" href="https://archbase.dev" target="_blank">novo</a>',
	'',
	'[clique](javascript:alert(1)) e [site](https://archbase.dev)',
	'',
	'| a | b |',
	'|---|---|',
	'| 1 | 2 |',
	'',
	'```js',
	'const x = 1;',
	'```',
].join('\n');

async function renderPreview(props: Record<string, any> = {}) {
	const result = render(<ArchbaseMarkdownEdit value={CONTEUDO} {...props} />, { wrapper });
	let preview: HTMLElement | null = null;
	await waitFor(() => {
		preview = result.container.querySelector('.html-wrap, .custom-html-style') as HTMLElement | null;
		expect(preview).not.toBeNull();
		expect(preview!.innerHTML).toContain('<h1>');
	}, { timeout: 5000 });
	return preview! as HTMLElement;
}

describe('ArchbaseMarkdownEdit - sanitização do preview', () => {
	it('renderiza HTML seguro por padrão', async () => {
		const preview = await renderPreview();
		expect(preview.querySelector('b')?.textContent).toBe('negrito');
		expect(preview.querySelector('span[style]')).not.toBeNull();
		expect(preview.querySelector('table.html-table td')?.textContent).toBe('html');
		expect(preview.querySelector('#img-xss')?.getAttribute('src')).toBe('https://archbase.dev/logo.png');
		expect(preview.querySelector('#img-data')?.getAttribute('src')).toMatch(/^data:image\/png/);
		expect(preview.querySelector('#a-blank')?.getAttribute('rel')).toBe('noopener noreferrer');
	});

	it('remove script, iframe, atributos on* e URLs javascript:/data: por padrão', async () => {
		const preview = await renderPreview();
		expect(preview.querySelector('script')).toBeNull();
		expect(preview.querySelector('iframe')).toBeNull();
		expect(preview.querySelector('[onerror]')).toBeNull();
		expect(preview.querySelector('#a-js')?.hasAttribute('href')).toBe(false);
		expect(preview.querySelector('#a-data')?.hasAttribute('href')).toBe(false);
		expect(preview.querySelector('a[href^="javascript"]')).toBeNull();
	});

	it('mantém Markdown comum: tabelas GFM, código e links', async () => {
		const preview = await renderPreview();
		expect(preview.querySelector('table:not(.html-table) td')?.textContent).toBe('1');
		expect(preview.querySelector('pre code')?.textContent).toContain('const x = 1;');
		expect(preview.querySelector('a[href="https://archbase.dev"]')).not.toBeNull();
	});

	it('allowDangerousHtml renderiza o HTML sem sanitização', async () => {
		const preview = await renderPreview({ allowDangerousHtml: true });
		expect(preview.querySelector('#img-xss')?.getAttribute('onerror')).toBe('window.__xss = true');
		expect(preview.querySelector('iframe')).not.toBeNull();
	});

	it('aplica a função sanitize do usuário depois da sanitização padrão', async () => {
		const sanitize = vi.fn((html: string) => html.replace(/<b>negrito<\/b>/g, ''));
		const preview = await renderPreview({ sanitize });
		expect(sanitize).toHaveBeenCalled();
		// Recebe o HTML já sanitizado
		expect(sanitize.mock.calls[0][0]).not.toContain('<script');
		expect(preview.querySelector('b')).toBeNull();
	});
});
