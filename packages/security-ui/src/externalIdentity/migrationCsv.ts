import type { ArchbaseIdentityMigrationEntry, ArchbaseIdentityMigrationUser } from '@archbase/security';

export interface ParsedMigrationEntries {
	entries: ArchbaseIdentityMigrationEntry[];
	/** Linhas recusadas, com o número da linha no texto (a partir de 1). */
	errors: { line: number; message: string }[];
}

/**
 * Lê as entradas da migração: CSV com cabeçalho contendo `subject` e ao menos uma de `email` ou
 * `userId` (separador vírgula ou ponto e vírgula, aspas opcionais). Linhas em branco são ignoradas.
 * Erros de linha não derrubam o resto: o dry-run do servidor é quem decide, e mostra o motivo.
 */
export function parseIdentityMigrationEntries(texto: string): ParsedMigrationEntries {
	const linhas = texto.split(/\r?\n/);
	const resultado: ParsedMigrationEntries = { entries: [], errors: [] };
	const indiceCabecalho = linhas.findIndex((l) => l.trim() !== '');
	if (indiceCabecalho < 0) {
		return resultado;
	}
	const linhaCabecalho = linhas[indiceCabecalho] ?? '';
	const separador = linhaCabecalho.includes(';') ? ';' : ',';
	const cabecalho = dividir(linhaCabecalho, separador).map((c) => c.toLowerCase());
	const iSubject = cabecalho.indexOf('subject');
	const iEmail = cabecalho.indexOf('email');
	const iUserId = cabecalho.indexOf('userid');
	if (iSubject < 0 || (iEmail < 0 && iUserId < 0)) {
		resultado.errors.push({
			line: indiceCabecalho + 1,
			message: 'O cabeçalho precisa de "subject" e de "email" ou "userId"',
		});
		return resultado;
	}
	for (let i = indiceCabecalho + 1; i < linhas.length; i++) {
		const linha = linhas[i] ?? '';
		if (linha.trim() === '') continue;
		const campos = dividir(linha, separador);
		const subject = campos[iSubject] ?? '';
		const email = iEmail >= 0 ? campos[iEmail] ?? '' : '';
		const userId = iUserId >= 0 ? campos[iUserId] ?? '' : '';
		if (!subject || (!email && !userId)) {
			resultado.errors.push({ line: i + 1, message: 'Informe subject e email ou userId' });
			continue;
		}
		const entry: ArchbaseIdentityMigrationEntry = { subject };
		if (email) entry.email = email;
		if (userId) entry.userId = userId;
		resultado.entries.push(entry);
	}
	return resultado;
}

/** CSV do `export`, para criar os usuários no IdP de destino. */
export function identityMigrationUsersToCsv(users: ArchbaseIdentityMigrationUser[]): string {
	const colunas: (keyof ArchbaseIdentityMigrationUser)[] = [
		'userId',
		'email',
		'name',
		'userName',
		'administrator',
		'deactivated',
		'linkedSubject',
	];
	const linhas = users.map((u) => colunas.map((c) => escapar(u[c])).join(','));
	return [colunas.join(','), ...linhas].join('\n');
}

function dividir(linha: string, separador: string): string[] {
	const campos: string[] = [];
	let atual = '';
	let entreAspas = false;
	for (let i = 0; i < linha.length; i++) {
		const c = linha[i];
		if (c === '"') {
			if (entreAspas && linha[i + 1] === '"') {
				atual += '"';
				i++;
			} else {
				entreAspas = !entreAspas;
			}
		} else if (c === separador && !entreAspas) {
			campos.push(atual.trim());
			atual = '';
		} else {
			atual += c;
		}
	}
	campos.push(atual.trim());
	return campos;
}

function escapar(valor: unknown): string {
	if (valor === null || valor === undefined) return '';
	let texto = String(valor);
	// Planilha executa célula que começa com = + - @: o nome vem do cadastro, não é confiável.
	if (/^[=+\-@]/.test(texto)) texto = `'${texto}`;
	return /[",\n;]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
}
