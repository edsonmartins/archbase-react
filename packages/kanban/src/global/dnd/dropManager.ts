/*
 * Copyright 2024 Hazem Braiek
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *
 * AVISO DE MODIFICAÇÃO (Apache-2.0, seção 4(b)): este arquivo foi alterado
 * pelo projeto Archbase React (2026) em relação ao react-kanban-kit original:
 * - dropHandler passou a definir `parentId` do cartão (numa cópia do cartão) e
 *   a ajustar `totalChildrenCount`/`totalItemsCount` das colunas de origem e
 *   destino. O ajuste é aplicado depois dos callbacks e só quando o callback
 *   não alterou o campo, para não duplicar o contorno antigo;
 * - dropHandler resolve a posição de inserção com fallback para o fim da
 *   coluna quando `taskAbove`/`taskBelow` não são encontrados, e não perde o
 *   cartão quando a coluna de destino não existe;
 * - handleCardDrop: soltar o cartão na área vazia da própria coluna não usa
 *   mais o próprio cartão como `taskAbove`;
 * - dropColumnHandler limita `toIndex` ao tamanho da lista.
 * A semântica original de mutação foi mantida: as colunas (e o `root`) são
 * alteradas in-place e o retorno é uma cópia rasa de `dataSource`.
 */
import {
  BoardData,
  BoardItem,
  DropColumnParams,
  DropParams,
} from "@/components";
import { extractClosestEdge } from "@atlaskit/pragmatic-drag-and-drop-hitbox/closest-edge";
import { reorderWithEdge } from "@atlaskit/pragmatic-drag-and-drop-hitbox/util/reorder-with-edge";

const isCardData = (data: Record<string, unknown>) => data?.type === "card";
const isColumnData = (data: Record<string, unknown>) => data?.type === "column";

const getTasksByColumnId = (columnId: string, dataSource: BoardData) => {
  const tasks: BoardItem[] = [];
  const column = dataSource[columnId];
  if (!column) return tasks;
  const parentTasks = column.children;
  parentTasks?.forEach((taskId) => {
    const task = dataSource[taskId];
    if (task) tasks.push(task);
  });
  return tasks;
};

export const handleCardDrop = ({
  source,
  location,
  columns,
  dataSource,
  onCardMove,
  onColumnMove,
}: DropParams) => {
  // ── Column drop ───────────────────────────────────────────────────
  if (isColumnData(source.data)) {
    if (!onColumnMove) return;

    const innerMost = location.current.dropTargets[0];
    if (!innerMost) return;

    const dropTargetData = innerMost.data;
    if (!isColumnData(dropTargetData)) return;

    const sourceColumnId = source.data.columnId as string;
    const targetColumnId = dropTargetData.columnId as string;
    if (sourceColumnId === targetColumnId) return;

    const sourceIndex = columns.findIndex((c) => c.id === sourceColumnId);
    const targetIndex = columns.findIndex((c) => c.id === targetColumnId);
    if (sourceIndex === -1 || targetIndex === -1) return;

    const closestEdge = extractClosestEdge(dropTargetData);
    const reordered = reorderWithEdge({
      axis: "horizontal",
      list: columns,
      startIndex: sourceIndex,
      indexOfTarget: targetIndex,
      closestEdgeOfTarget: closestEdge,
    });

    onColumnMove({
      columnId: sourceColumnId,
      fromIndex: sourceIndex,
      toIndex: reordered.findIndex((c) => c.id === sourceColumnId),
    });

    return;
  }

  if (!isCardData(source.data)) return;

  const draggingCardId = source.data.itemId;
  const sourceColumnId = source.data.columnId;

  const innerMost = location.current.dropTargets[0];
  if (!innerMost) return;

  const dropTargetData = innerMost.data;

  // Case 1: Dropping on another card
  if (dropTargetData["card-drop-target"]) {
    const targetColumnId = dropTargetData.columnId;
    const targetCardId = dropTargetData.itemId;
    const closestEdge = extractClosestEdge(dropTargetData);

    // Find the cards involved
    const sourceColumn = dataSource[sourceColumnId];
    const targetColumn = dataSource[targetColumnId];

    if (!sourceColumn || !targetColumn) return;

    // For same column reordering
    if (sourceColumnId === targetColumnId) {
      // Get all tasks in the column
      const allTasks = getTasksByColumnId(targetColumnId, dataSource);

      // Find source and target indices
      const sourceIndex = allTasks.findIndex(
        (task) => task.id === draggingCardId,
      );
      const targetIndex = allTasks.findIndex(
        (task) => task.id === targetCardId,
      );

      if (sourceIndex === -1 || targetIndex === -1) return;

      // No change needed if same position
      if (sourceIndex === targetIndex) return;

      // Use reorderWithEdge to get the correct new order
      const reordered = reorderWithEdge({
        axis: "vertical",
        list: allTasks,
        startIndex: sourceIndex,
        indexOfTarget: targetIndex,
        closestEdgeOfTarget: closestEdge,
      });

      // Calculate the new position based on the reordered array
      const newPosition = reordered.findIndex(
        (task) => task.id === draggingCardId,
      );

      // Find tasks above and below the insertion point
      const taskAbove = newPosition > 0 ? reordered[newPosition - 1] : null;
      const taskBelow =
        newPosition < reordered.length - 1 ? reordered[newPosition + 1] : null;

      // Call the provided onCardMove handler
      if (onCardMove) {
        onCardMove({
          cardId: draggingCardId,
          fromColumnId: sourceColumnId,
          toColumnId: targetColumnId,
          taskAbove: taskAbove?.id,
          taskBelow: taskBelow?.id,
          position: newPosition,
        });
      }
    }
    // Moving between columns
    else {
      // Get all tasks in the target column
      const allTargetTasks = getTasksByColumnId(targetColumnId, dataSource);

      // Find the target task index
      const targetIndex = allTargetTasks.findIndex(
        (task) => task.id === targetCardId,
      );
      if (targetIndex === -1) return;
      const finalIndex =
        closestEdge === "bottom" ? targetIndex + 1 : targetIndex;

      // Get the dragging task from source column
      const draggingTask = getTasksByColumnId(sourceColumnId, dataSource).find(
        (task) => task.id === draggingCardId,
      );
      if (!draggingTask) return;

      // Create a temporary array with the dragging task inserted at the target position
      const tempArray = [...allTargetTasks];
      tempArray.splice(finalIndex, 0, draggingTask);

      // Use reorderWithEdge to get the correct final position
      const reordered = reorderWithEdge({
        axis: "vertical",
        list: tempArray,
        startIndex: finalIndex,
        indexOfTarget: finalIndex,
        closestEdgeOfTarget: closestEdge,
      });

      // Calculate the new position based on the reordered array
      const newPosition = reordered.findIndex(
        (task) => task.id === draggingCardId,
      );

      const taskAbove = newPosition > 0 ? reordered[newPosition - 1] : null;
      const taskBelow =
        newPosition < reordered.length - 1 ? reordered[newPosition + 1] : null;

      if (onCardMove) {
        onCardMove({
          cardId: draggingCardId,
          fromColumnId: sourceColumnId,
          toColumnId: targetColumnId,
          taskAbove: taskAbove?.id,
          taskBelow: taskBelow?.id,
          position: newPosition,
        });
      }
    }
  }
  // Case 2: Dropping directly on a column (not on a card)
  else if (isColumnData(dropTargetData)) {
    const targetColumnId = dropTargetData.columnId;
    // Na própria coluna, o cartão arrastado não conta como vizinho nem como
    // posição: sem isso ele virava `taskAbove` de si mesmo.
    const targetTasks = getTasksByColumnId(targetColumnId, dataSource).filter(
      (task) => task.id !== draggingCardId,
    );
    const taskAbove =
      targetTasks.length > 0 ? targetTasks[targetTasks.length - 1] : null;

    if (onCardMove) {
      onCardMove({
        cardId: draggingCardId,
        fromColumnId: sourceColumnId,
        toColumnId: targetColumnId,
        taskAbove: taskAbove?.id,
        taskBelow: null,
        position: targetTasks.length,
      });
    }
  }
};

export const dropColumnHandler = (
  drop: DropColumnParams,
  dataSource: BoardData,
) => {
  const { columnId, toIndex } = drop;
  const newDataSource = { ...dataSource };
  const rootChildren = [...(newDataSource["root"]?.children || [])];
  const currentIndex = rootChildren.indexOf(columnId);

  if (currentIndex === -1) return newDataSource;

  rootChildren.splice(currentIndex, 1);
  // Limita o destino ao intervalo válido (índice negativo ou além do fim).
  rootChildren.splice(
    Math.max(0, Math.min(toIndex, rootChildren.length)),
    0,
    columnId,
  );
  // Como no original, o `root` é alterado in-place.
  if (newDataSource["root"]) {
    newDataSource["root"].children = rootChildren;
  }

  return newDataSource;
};

export interface DropHandlerParams {
  cardId: string;
  fromColumnId: string;
  toColumnId: string;
  taskAbove: string | null;
  taskBelow: string | null;
  /** Posição informada por `onCardMove`; usada só como fallback. */
  position?: number;
}

type Contagens = Pick<BoardItem, "totalChildrenCount" | "totalItemsCount">;

const lerContagens = (coluna: BoardItem | undefined): Contagens => ({
  totalChildrenCount: coluna?.totalChildrenCount,
  totalItemsCount: coluna?.totalItemsCount,
});

/**
 * Soma `delta` às contagens da coluna (in-place), mas só nos campos numéricos
 * que o callback do consumidor NÃO alterou — quem já ajusta a contagem no
 * callback (contorno das versões antigas) tem o seu valor respeitado.
 */
const ajustarContagens = (
  coluna: BoardItem | undefined,
  antes: Contagens,
  delta: number,
) => {
  if (!coluna) return;
  for (const campo of ["totalChildrenCount", "totalItemsCount"] as const) {
    const valor = coluna[campo];
    if (typeof valor === "number" && valor === antes[campo]) {
      coluna[campo] = Math.max(0, valor + delta);
    }
  }
};

/**
 * Calcula o índice de inserção em `children` (que já não contém o cartão).
 * Usa `taskAbove`/`taskBelow`; se nenhum for encontrado, usa o fim da lista.
 * Sem nenhum dos dois (coluna vazia), usa `position` ou o início.
 */
const resolverIndiceInsercao = (
  children: string[],
  cardId: string,
  taskAbove: string | null,
  taskBelow: string | null,
  position?: number,
) => {
  if (taskAbove && taskAbove !== cardId) {
    const i = children.indexOf(taskAbove);
    if (i !== -1) return i + 1;
  }
  if (taskBelow && taskBelow !== cardId) {
    const i = children.indexOf(taskBelow);
    if (i !== -1) return i;
  }
  if (!taskAbove && !taskBelow) {
    if (typeof position === "number" && position >= 0) {
      return Math.min(position, children.length);
    }
    return 0;
  }
  return children.length;
};

/**
 * Produz o novo `BoardData` após mover um cartão.
 *
 * Mantém o contrato original do react-kanban-kit (colunas alteradas in-place,
 * retorno = cópia rasa de `dataSource`, callbacks chamados na mesma ordem e com
 * as contagens ainda não ajustadas) e acrescenta:
 * - `parentId` do cartão passa a ser `toColumnId` (numa cópia do cartão);
 * - entre colunas diferentes, `totalChildrenCount` (e `totalItemsCount`, quando
 *   definido) é decrementado na origem e incrementado no destino, depois dos
 *   callbacks e só se o callback não tiver alterado o campo;
 * - `totalItems` continua sendo ajustado como no original.
 */
export const dropHandler = (
  drop: DropHandlerParams,
  dataSource: BoardData,
  updateDroppedItem?: (targetColumn: BoardItem, droppedItem: any) => any,
  updateDestinationColumn?: (targetColumn: BoardItem) => any,
  updateSourceColumn?: (sourceColumn: BoardItem) => any,
) => {
  const { cardId, fromColumnId, toColumnId, taskAbove, taskBelow, position } =
    drop;

  const newDataSource = { ...dataSource };

  // Sem coluna de destino não há para onde mover: não perde o cartão.
  if (!newDataSource[toColumnId]) return newDataSource;

  const mesmaColuna = fromColumnId === toColumnId;
  const estavaNaOrigem =
    !!newDataSource[fromColumnId]?.children?.includes(cardId);

  // ── Origem (in-place, como no original) ───────────────────────────
  const contagensOrigem = lerContagens(newDataSource[fromColumnId]);
  if (newDataSource[fromColumnId]?.children) {
    newDataSource[fromColumnId].children = newDataSource[
      fromColumnId
    ].children.filter((id: string) => id !== cardId);
    if (
      newDataSource[fromColumnId]?.totalItems !== undefined &&
      newDataSource[fromColumnId].totalItems > 0
    )
      newDataSource[fromColumnId].totalItems--;
  }

  if (updateSourceColumn && newDataSource[fromColumnId])
    newDataSource[fromColumnId] =
      updateSourceColumn(newDataSource[fromColumnId]) ||
      newDataSource[fromColumnId];

  if (!mesmaColuna && estavaNaOrigem)
    ajustarContagens(newDataSource[fromColumnId], contagensOrigem, -1);

  // ── Destino ───────────────────────────────────────────────────────
  const contagensDestino = lerContagens(newDataSource[toColumnId]);
  const targetChildren = (newDataSource[toColumnId]?.children || []).filter(
    (id: string) => id !== cardId,
  );
  const alreadyExistInTarget = (
    newDataSource[toColumnId]?.children || []
  ).includes(cardId);
  const insertIndex = resolverIndiceInsercao(
    targetChildren,
    cardId,
    taskAbove,
    taskBelow,
    position,
  );

  if (
    newDataSource[toColumnId]?.totalItems !== undefined &&
    !alreadyExistInTarget
  )
    newDataSource[toColumnId].totalItems++;

  // ── Cartão: cópia com o novo parentId ─────────────────────────────
  if (newDataSource[cardId]) {
    const cartao = { ...newDataSource[cardId], parentId: toColumnId };
    const updatedItem = updateDroppedItem?.(newDataSource[toColumnId], cartao);
    newDataSource[cardId] = updatedItem || cartao;
  }

  targetChildren.splice(insertIndex, 0, cardId);
  newDataSource[toColumnId].children = targetChildren;

  if (updateDestinationColumn && newDataSource[toColumnId])
    newDataSource[toColumnId] =
      updateDestinationColumn(newDataSource[toColumnId]) ||
      newDataSource[toColumnId];

  // Na mesma coluna o cartão já saiu de `children` no passo da origem, então
  // `alreadyExistInTarget` é falso; as contagens, porém, não mudam.
  if (!mesmaColuna && !alreadyExistInTarget)
    ajustarContagens(newDataSource[toColumnId], contagensDestino, 1);

  return newDataSource;
};
