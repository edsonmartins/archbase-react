import { describe, expect, it } from 'vitest';
import {
  dropColumnHandler,
  dropHandler,
  handleCardDrop,
} from '../src/global/dnd/dropManager';
import type { BoardData, BoardItem, DropCardParams } from '../src/components/types';

const cartao = (id: string, parentId: string): BoardItem => ({
  id,
  title: id,
  parentId,
  children: [],
  totalChildrenCount: 0,
  type: 'card',
});

const criarQuadro = (): BoardData => ({
  root: { id: 'root', title: 'Quadro', parentId: null, children: ['todo', 'doing'], totalChildrenCount: 2 },
  todo: { id: 'todo', title: 'A fazer', parentId: 'root', children: ['t1', 't2', 't3'], totalChildrenCount: 3 },
  doing: { id: 'doing', title: 'Fazendo', parentId: 'root', children: ['t4'], totalChildrenCount: 1 },
  t1: cartao('t1', 'todo'),
  t2: cartao('t2', 'todo'),
  t3: cartao('t3', 'todo'),
  t4: cartao('t4', 'doing'),
});

/** Congela em profundidade: qualquer mutação do estado de entrada lança erro. */
const congelar = <T>(obj: T): T => {
  Object.values(obj as object).forEach((v) => {
    if (v && typeof v === 'object') congelar(v);
  });
  return Object.freeze(obj);
};

describe('dropHandler', () => {
  it('move entre colunas: atualiza parentId, children e totalChildrenCount', () => {
    const novo = dropHandler(
      { cardId: 't2', fromColumnId: 'todo', toColumnId: 'doing', taskAbove: 't4', taskBelow: null },
      criarQuadro(),
    );

    expect(novo.t2.parentId).toBe('doing');
    expect(novo.todo.children).toEqual(['t1', 't3']);
    expect(novo.todo.totalChildrenCount).toBe(2);
    expect(novo.doing.children).toEqual(['t4', 't2']);
    expect(novo.doing.totalChildrenCount).toBe(2);
  });

  it('mantém a semântica de mutação do original: colunas in-place, retorno é cópia rasa', () => {
    const quadro = criarQuadro();
    const t2Original = quadro.t2;
    const novo = dropHandler(
      { cardId: 't2', fromColumnId: 'todo', toColumnId: 'doing', taskAbove: 't4', taskBelow: null },
      quadro,
    );
    expect(novo).not.toBe(quadro);
    // as colunas são os mesmos objetos, alterados
    expect(novo.todo).toBe(quadro.todo);
    expect(novo.doing).toBe(quadro.doing);
    expect(quadro.todo.children).toEqual(['t1', 't3']);
    expect(quadro.doing.children).toEqual(['t4', 't2']);
    expect(quadro.doing.totalChildrenCount).toBe(2);
    // o cartão não era alterado pelo original: o novo parentId vai numa cópia
    expect(t2Original.parentId).toBe('todo');
    expect(novo.t2).not.toBe(t2Original);
  });

  it('insere antes de taskBelow', () => {
    const novo = dropHandler(
      { cardId: 't3', fromColumnId: 'todo', toColumnId: 'doing', taskAbove: null, taskBelow: 't4' },
      criarQuadro(),
    );
    expect(novo.doing.children).toEqual(['t3', 't4']);
  });

  it('reordena dentro da mesma coluna sem mudar contagens', () => {
    const quadro = criarQuadro();
    quadro.todo.totalItems = 3;
    const novo = dropHandler(
      { cardId: 't1', fromColumnId: 'todo', toColumnId: 'todo', taskAbove: 't3', taskBelow: null },
      quadro,
    );
    expect(novo.todo.children).toEqual(['t2', 't3', 't1']);
    expect(novo.todo.totalChildrenCount).toBe(3);
    expect(novo.todo.totalItems).toBe(3);
    expect(novo.t1.parentId).toBe('todo');

    const paraCima = dropHandler(
      { cardId: 't3', fromColumnId: 'todo', toColumnId: 'todo', taskAbove: null, taskBelow: 't1' },
      criarQuadro(),
    );
    expect(paraCima.todo.children).toEqual(['t3', 't1', 't2']);
    expect(paraCima.todo.totalChildrenCount).toBe(3);
  });

  it('coluna vazia de destino', () => {
    const quadro = criarQuadro();
    quadro.doing = { ...quadro.doing, children: [], totalChildrenCount: 0 };
    delete (quadro as Partial<BoardData>).t4;
    const novo = dropHandler(
      { cardId: 't1', fromColumnId: 'todo', toColumnId: 'doing', taskAbove: null, taskBelow: null },
      quadro,
    );
    expect(novo.doing.children).toEqual(['t1']);
    expect(novo.doing.totalChildrenCount).toBe(1);
    expect(novo.todo.totalChildrenCount).toBe(2);
  });

  it('carregamento incremental: soma/subtrai 1 de totalChildrenCount (não usa children.length)', () => {
    const quadro = criarQuadro();
    quadro.todo = { ...quadro.todo, totalChildrenCount: 50 };
    quadro.doing = { ...quadro.doing, totalChildrenCount: 20, totalItemsCount: 20 };
    const novo = dropHandler(
      { cardId: 't1', fromColumnId: 'todo', toColumnId: 'doing', taskAbove: 't4', taskBelow: null },
      quadro,
    );
    expect(novo.todo.totalChildrenCount).toBe(49);
    expect(novo.doing.totalChildrenCount).toBe(21);
    expect(novo.doing.totalItemsCount).toBe(21);
    expect('totalItemsCount' in novo.todo).toBe(false);
  });

  it('mantém o ajuste de totalItems do original', () => {
    const quadro = criarQuadro();
    quadro.todo = { ...quadro.todo, totalItems: 3 };
    quadro.doing = { ...quadro.doing, totalItems: 1 };
    const novo = dropHandler(
      { cardId: 't1', fromColumnId: 'todo', toColumnId: 'doing', taskAbove: 't4', taskBelow: null },
      quadro,
    );
    expect(novo.todo.totalItems).toBe(2);
    expect(novo.doing.totalItems).toBe(2);
  });

  it('vizinho não encontrado: insere no fim em vez do topo', () => {
    const novo = dropHandler(
      { cardId: 't1', fromColumnId: 'todo', toColumnId: 'doing', taskAbove: 'nao-carregado', taskBelow: null },
      criarQuadro(),
    );
    expect(novo.doing.children).toEqual(['t4', 't1']);
  });

  it('callbacks seguem o contrato antigo: children já movidos, contagens ainda não ajustadas', () => {
    const novo = dropHandler(
      { cardId: 't1', fromColumnId: 'todo', toColumnId: 'doing', taskAbove: 't4', taskBelow: null },
      criarQuadro(),
      (coluna, item) => {
        // como no original: chamado antes da inserção no destino
        expect(coluna.id).toBe('doing');
        expect(item.parentId).toBe('doing');
        return { ...item, content: { status: coluna.id } };
      },
      (destino) => {
        expect(destino.children).toEqual(['t4', 't1']);
        expect(destino.totalChildrenCount).toBe(1);
        return { ...destino, title: 'Destino' };
      },
      (origem) => {
        expect(origem.children).toEqual(['t2', 't3']);
        expect(origem.totalChildrenCount).toBe(3);
        return undefined; // mantém a coluna
      },
    );
    expect(novo.t1.content).toEqual({ status: 'doing' });
    expect(novo.t1.parentId).toBe('doing');
    expect(novo.doing.title).toBe('Destino');
    expect(novo.doing.totalChildrenCount).toBe(2);
    expect(novo.todo.totalChildrenCount).toBe(2);
  });

  it('contorno antigo do README (+1/-1 nos callbacks) não conta em dobro', () => {
    const novo = dropHandler(
      { cardId: 't1', fromColumnId: 'todo', toColumnId: 'doing', taskAbove: 't4', taskBelow: null },
      criarQuadro(),
      () => {},
      (destino) => ({ ...destino, totalChildrenCount: destino.totalChildrenCount + 1 }),
      (origem) => ({ ...origem, totalChildrenCount: origem.totalChildrenCount - 1 }),
    );
    expect(novo.doing.totalChildrenCount).toBe(2);
    expect(novo.todo.totalChildrenCount).toBe(2);
    expect(novo.t1.parentId).toBe('doing');
  });

  it('contorno antigo da doc (children.length + parentId no callback) continua correto', () => {
    const novo = dropHandler(
      { cardId: 't1', fromColumnId: 'todo', toColumnId: 'doing', taskAbove: 't4', taskBelow: null },
      criarQuadro(),
      (coluna, cartao) => ({ ...cartao, parentId: coluna.id }),
      (destino) => ({ ...destino, totalChildrenCount: destino.children.length }),
      (origem) => ({ ...origem, totalChildrenCount: origem.children.length }),
    );
    expect(novo.doing.totalChildrenCount).toBe(2);
    expect(novo.todo.totalChildrenCount).toBe(2);
    expect(novo.t1.parentId).toBe('doing');
  });

  it('coluna de destino inexistente não perde o cartão nem altera a origem', () => {
    const quadro = congelar(criarQuadro());
    const novo = dropHandler(
      { cardId: 't1', fromColumnId: 'todo', toColumnId: 'nao-existe', taskAbove: null, taskBelow: null },
      quadro,
    );
    expect(novo.todo.children).toEqual(['t1', 't2', 't3']);
  });
});

describe('handleCardDrop + dropHandler', () => {
  it('soltar na área vazia da própria coluna leva o cartão para o fim', () => {
    const quadro = criarQuadro();
    let movimento!: DropCardParams;
    handleCardDrop({
      source: { id: 't1', data: { type: 'card', itemId: 't1', columnId: 'todo' } },
      location: { current: { dropTargets: [{ data: { type: 'column', columnId: 'todo' } }] } },
      columns: [quadro.todo, quadro.doing],
      dataSource: quadro,
      onCardMove: (m) => (movimento = m),
    });
    expect(movimento.taskAbove).toBe('t3');
    expect(movimento.position).toBe(2);
    expect(dropHandler(movimento, quadro).todo.children).toEqual(['t2', 't3', 't1']);
  });

  it('soltar na área vazia de outra coluna', () => {
    const quadro = criarQuadro();
    let movimento!: DropCardParams;
    handleCardDrop({
      source: { id: 't1', data: { type: 'card', itemId: 't1', columnId: 'todo' } },
      location: { current: { dropTargets: [{ data: { type: 'column', columnId: 'doing' } }] } },
      columns: [quadro.todo, quadro.doing],
      dataSource: quadro,
      onCardMove: (m) => (movimento = m),
    });
    const novo = dropHandler(movimento, quadro);
    expect(novo.doing.children).toEqual(['t4', 't1']);
    expect(novo.doing.totalChildrenCount).toBe(2);
    expect(novo.t1.parentId).toBe('doing');
  });
});

describe('dropColumnHandler', () => {
  it('reordena root.children alterando o root in-place, como o original', () => {
    const quadro = criarQuadro();
    const novo = dropColumnHandler({ columnId: 'todo', fromIndex: 0, toIndex: 1 }, quadro);
    expect(novo).not.toBe(quadro);
    expect(novo.root).toBe(quadro.root);
    expect(novo.root.children).toEqual(['doing', 'todo']);
  });

  it('coluna inexistente ou índice fora do intervalo', () => {
    expect(dropColumnHandler({ columnId: 'x', fromIndex: 0, toIndex: 1 }, criarQuadro()).root.children).toEqual([
      'todo',
      'doing',
    ]);
    expect(dropColumnHandler({ columnId: 'todo', fromIndex: 0, toIndex: 99 }, criarQuadro()).root.children).toEqual([
      'doing',
      'todo',
    ]);
  });
});
