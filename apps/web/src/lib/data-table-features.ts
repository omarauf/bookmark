import {
  assignPrototypeAPIs,
  assignTableAPIs,
  type ColumnFilter,
  columnFacetingFeature,
  columnFilteringFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  createFacetedMinMaxValues,
  createFacetedUniqueValues,
  createPaginatedRowModel,
  createSortedRowModel,
  functionalUpdate,
  globalFilteringFeature,
  makeStateUpdater,
  metaHelper,
  type OnChangeFn,
  type RowData,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  setStateSlice,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  type Table,
  type TableFeature,
  type TableFeatures,
  tableFeatures,
  type Updater,
} from "@tanstack/react-table";
import {
  createDataTableFacetedRowModel,
  createDataTableFilteredRowModel,
  dataTableFilterFn,
} from "@/lib/data-table-filters";
import type { ColumnFilterItem, DataTableColumnMeta, JoinOperator } from "@/lib/data-table-types";
import {
  getFilterVariant,
  getIsPlainFilter,
  getPlainFilterValue,
  normalizeColumnFilter,
} from "@/lib/data-table-utils";

interface TableState_DataTableFiltering {
  joinOperator: JoinOperator;
}

interface TableOptions_DataTableFiltering {
  onJoinOperatorChange?: OnChangeFn<JoinOperator>;
}

interface Table_DataTableFiltering {
  getColumnFilterItems: () => ColumnFilterItem[];
  addColumnFilter: (filter: ColumnFilterItem) => void;
  updateColumnFilter: (
    filterId: string,
    updates: Partial<Omit<ColumnFilterItem, "filterId">>,
  ) => void;
  removeColumnFilter: (filterId: string) => void;
  getJoinOperator: () => JoinOperator;
  setJoinOperator: (updater: Updater<JoinOperator>) => void;
  resetJoinOperator: (defaultState?: boolean) => void;
}

/**
 * What the user selected, ready to send to an API: either every row matching
 * the current filters (`all`), or the ids picked across pages.
 */
export type BulkSelection =
  | { all: true; count: number }
  | { all: false; ids: string[]; count: number };

interface TableState_BulkSelection {
  bulkSelectAll: boolean;
}

interface TableOptions_BulkSelection {
  onBulkSelectAllChange?: OnChangeFn<boolean>;
}

interface Table_BulkSelection {
  /** Selects (or clears) every row across all pages, including rows not loaded. */
  setBulkSelectAll: (selected: boolean) => void;
  /** Replaces the selection with the rows on the current page. */
  selectBulkPage: () => void;
  clearBulkSelection: () => void;
  getBulkSelection: () => BulkSelection;
}

interface Row_BulkSelection {
  getIsBulkSelected: () => boolean;
}

declare module "@tanstack/react-table" {
  interface Plugins {
    dataTableFilteringFeature: TableFeature;
    bulkSelectionFeature: TableFeature;
  }

  interface TableState_FeatureMap {
    dataTableFilteringFeature: TableState_DataTableFiltering;
    bulkSelectionFeature: TableState_BulkSelection;
  }

  interface TableOptions_FeatureMap<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
  > {
    dataTableFilteringFeature: TableOptions_DataTableFiltering;
    bulkSelectionFeature: TableOptions_BulkSelection;
  }

  interface Table_FeatureMap<in out TFeatures extends TableFeatures, in out TData extends RowData> {
    dataTableFilteringFeature: Table_DataTableFiltering;
    bulkSelectionFeature: Table_BulkSelection;
  }

  interface Row_FeatureMap<in out TFeatures extends TableFeatures, in out TData extends RowData> {
    bulkSelectionFeature: Row_BulkSelection;
  }
}

type DataTableInstance = Table<DataTableFeatures, RowData>;

const dataTableFilteringFeature: TableFeature = {
  getInitialState: (initialState) => ({
    joinOperator: "and",
    ...initialState,
  }),
  getDefaultColumnDef: () => ({
    enableColumnFilter: false,
    filterFn: dataTableFilterFn,
  }),
  getDefaultTableOptions: (table) => {
    const options: TableOptions_DataTableFiltering = {
      onJoinOperatorChange: makeStateUpdater("joinOperator", table),
    };
    return options;
  },
  assignColumnPrototype: (prototype, table) => {
    const instance = asDataTable(table);

    assignPrototypeAPIs("dataTableFilteringFeature", prototype, table, {
      column_getFilterValue: {
        fn: (column: { id: string }) =>
          getPlainFilter(instance, column.id, instance.atoms.columnFilters.get()).value,
        memoDeps: () => [instance.atoms.columnFilters.get()],
      },
      column_setFilterValue: {
        fn: (column: { id: string }, updater: Updater<unknown>) =>
          setPlainFilter(instance, column.id, updater),
      },
    });
  },
  constructTableAPIs: (table) => {
    const instance = asDataTable(table);
    const resolve = (filter: ColumnFilter) =>
      normalizeColumnFilter(
        filter,
        getFilterVariant(instance.getColumn(filter.id)?.columnDef.meta),
      );

    const setJoinOperator = (updater: Updater<JoinOperator>) =>
      instance.options.onJoinOperatorChange?.((old) => functionalUpdate(updater, old));

    assignTableAPIs("dataTableFilteringFeature", table, {
      table_setColumnFilters: {
        fn: (updater: Updater<ColumnFilter[]>) =>
          setStateSlice(table, "columnFilters", (old: ColumnFilter[]) =>
            functionalUpdate(updater, old).filter(
              (filter) => !getShouldRemoveFilter(filter, instance),
            ),
          ),
      },
      table_getColumnFilterItems: {
        fn: () => instance.atoms.columnFilters.get().map(resolve),
        memoDeps: () => [instance.atoms.columnFilters.get()],
      },
      table_addColumnFilter: {
        fn: (filter: ColumnFilterItem) => instance.setColumnFilters((old) => [...old, filter]),
      },
      table_updateColumnFilter: {
        fn: (filterId: string, updates: Partial<Omit<ColumnFilterItem, "filterId">>) =>
          instance.setColumnFilters((old) =>
            old.map((filter) => {
              const item = resolve(filter);
              return item.filterId === filterId ? { ...item, ...updates } : filter;
            }),
          ),
      },
      table_removeColumnFilter: {
        fn: (filterId: string) =>
          instance.setColumnFilters((old) =>
            old.filter((filter) => resolve(filter).filterId !== filterId),
          ),
      },
      table_getJoinOperator: {
        fn: () => instance.atoms.joinOperator.get(),
      },
      table_setJoinOperator: { fn: setJoinOperator },
      table_resetJoinOperator: {
        fn: (defaultState?: boolean) =>
          setJoinOperator(defaultState ? "and" : (instance.initialState.joinOperator ?? "and")),
      },
    });
  },
};

/**
 * Lets a user select every row across all pages without loading them.
 * `bulkSelectAll` and `rowSelection` are exclusive: turning one on clears the other.
 */
const bulkSelectionFeature: TableFeature = {
  getInitialState: (initialState) => ({
    bulkSelectAll: false,
    ...initialState,
  }),
  getDefaultTableOptions: (table) => {
    const options: TableOptions_BulkSelection = {
      onBulkSelectAllChange: makeStateUpdater("bulkSelectAll", table),
    };
    return options;
  },
  assignRowPrototype: (prototype, table) => {
    const instance = asDataTable(table);

    assignPrototypeAPIs("bulkSelectionFeature", prototype, table, {
      row_getIsBulkSelected: {
        fn: (row: { id: string }) =>
          instance.atoms.bulkSelectAll.get() || instance.atoms.rowSelection.get()[row.id] === true,
      },
    });
  },
  constructTableAPIs: (table) => {
    const instance = asDataTable(table);
    const setBulkSelectAll = (selected: boolean) =>
      instance.options.onBulkSelectAllChange?.(selected);

    assignTableAPIs("bulkSelectionFeature", table, {
      table_setBulkSelectAll: {
        fn: (selected: boolean) => {
          instance.setRowSelection({});
          setBulkSelectAll(selected);
        },
      },
      table_selectBulkPage: {
        fn: () => {
          setBulkSelectAll(false);
          instance.setRowSelection(
            Object.fromEntries(instance.getRowModel().rows.map((row) => [row.id, true])),
          );
        },
      },
      table_clearBulkSelection: {
        fn: () => {
          setBulkSelectAll(false);
          instance.setRowSelection({});
        },
      },
      table_getBulkSelection: {
        fn: (): BulkSelection => {
          if (instance.atoms.bulkSelectAll.get()) {
            return { all: true, count: instance.getRowCount() };
          }
          const ids = instance.getSelectedRowIds();
          return { all: false, ids, count: ids.length };
        },
        memoDeps: () => [
          instance.atoms.bulkSelectAll.get(),
          instance.atoms.rowSelection.get(),
          instance.getRowCount(),
        ],
      },
    });
  },
};

/**
 * Feature hooks get a `Table` generic over any features. This feature is only
 * registered in `dataTableFeatures`, so its hooks can use that table's types.
 */
function asDataTable(table: object) {
  return table as DataTableInstance;
}

function getPlainFilter(instance: DataTableInstance, columnId: string, filters: ColumnFilter[]) {
  const variant = getFilterVariant(instance.getColumn(columnId)?.columnDef.meta);
  const index = filters.findIndex(
    (filter) => filter.id === columnId && getIsPlainFilter(normalizeColumnFilter(filter, variant)),
  );
  const filter = filters[index];
  const value = filter ? getPlainFilterValue(normalizeColumnFilter(filter, variant)) : undefined;

  return { index, filter, value };
}

function setPlainFilter(instance: DataTableInstance, columnId: string, updater: Updater<unknown>) {
  instance.setColumnFilters((old) => {
    const {
      index,
      filter: previous,
      value: previousValue,
    } = getPlainFilter(instance, columnId, old);
    const value = functionalUpdate(updater, previousValue);
    const next: ColumnFilter = previous?.filterId
      ? { id: columnId, value, filterId: previous.filterId }
      : { id: columnId, value };

    if (index === -1) return [...old, next];
    return old.map((filter, filterIndex) => (filterIndex === index ? next : filter));
  });
}

/**
 * TanStack's `autoRemove` rules for plain filters. Filters with an
 * `operator` are only removed by an `undefined` value, so empty drafts in the
 * filter list survive a column `filterFn` whose `autoRemove` would drop them.
 */
function getShouldRemoveFilter(filter: ColumnFilter, instance: DataTableInstance) {
  if (filter.value === undefined) return true;
  if (filter.operator) return false;

  const column = instance.getColumn(filter.id);
  if (!column) return false;

  const filterFn = column.getFilterFn();
  if (filterFn?.autoRemove) {
    return filterFn.autoRemove(filter.value, column);
  }
  return typeof filter.value === "string" && !filter.value;
}

export const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  columnFacetingFeature,
  columnOrderingFeature,
  columnPinningFeature,
  columnSizingFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  dataTableFilteringFeature,
  bulkSelectionFeature,
  filteredRowModel: createDataTableFilteredRowModel(),
  facetedRowModel: createDataTableFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
  facetedMinMaxValues: createFacetedMinMaxValues(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
  columnMeta: metaHelper<DataTableColumnMeta>(),
});

export type DataTableFeatures = typeof dataTableFeatures;
