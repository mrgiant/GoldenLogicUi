/**
 * How the data tables draw their rows below lg (1024px).
 *
 * A row becomes a record: a head with the checkbox, the first column and the
 * actions, then one line per column with its label on one side and its value
 * on the other. Where the table is 640px wide or more the records sit two to
 * a row. Nothing here applies from lg up or in print, where a table is a table.
 *
 * The four tables share this file so that they look the same; each one says
 * which columns it shows (recordColumns) and whether its rows have a checkbox
 * (recordHasCheckbox).
 */
import DatatableDateTime from "/src/components/GeneralComponents/DataTable/DatatableDateTime.vue";
import DatatableDate from "/src/components/GeneralComponents/DataTable/DatatableDate.vue";

// How many fields a record shows under its head before "Show more".
export const RECORD_FIELD_LIMIT = 6;

const TABLE = "max-lg:block max-lg:bg-transparent dark:max-lg:bg-transparent print:table!";

// The box around the table. Its own width, not the screen's, decides how many
// records fit side by side: a tablet with the page's side menu open leaves the
// table no wider than a phone.
const FRAME = "@container";

// The list of records: one column, two once the table itself is 640px wide.
const BODY = "max-lg:bg-transparent dark:max-lg:bg-transparent max-lg:grid max-lg:grid-cols-1 max-lg:items-start max-lg:gap-2 max-lg:@min-[40rem]:grid-cols-2 max-lg:@min-[40rem]:gap-2.5 print:table-row-group!";

// A row that is not a record (loading, error, a group's title) takes the whole width.
const FULL_ROW = "max-lg:block max-lg:col-span-full print:table-row!";
const FULL_CELL = "max-lg:block print:table-cell!";

// A record: three columns for its head (checkbox, first column, actions); the fields span all three.
const ROW = "max-lg:grid max-lg:grid-cols-[auto_minmax(0,1fr)_auto] max-lg:overflow-hidden max-lg:rounded-lg max-lg:border max-lg:border-gray-200 dark:max-lg:border-gray-700 max-lg:bg-white dark:max-lg:bg-gray-900 print:table-row!";
const ROW_SELECTED = "max-lg:border-primary! dark:max-lg:border-primaryDark!";

const CHECKBOX_CELL = "print:hidden! text-center lg:table-cell lg:py-3 lg:px-4 lg:border! dark:border-gray-700 max-lg:col-start-1 max-lg:row-start-1 max-lg:flex max-lg:items-center max-lg:bg-gray-50 dark:max-lg:bg-gray-800";
// The checkbox is small; its label is the 44px area a finger needs.
const CHECKBOX_LABEL = "max-lg:flex max-lg:items-center max-lg:justify-center max-lg:w-11 max-lg:h-11";

// Every column's cell. Below lg it shows its label (data-label) before its value.
const CELL = "text-pretty before:content-[attr(data-label)] lg:before:content-none print:before:content-none! flex flex-row flex-wrap justify-between gap-x-4 wrap-anywhere lg:wrap-normal lg:table-cell print:table-cell! lg:py-3 print:py-3! print:px-4! lg:border! print:border! dark:border-gray-700";

// The first column: sits in the record's head, label then value. It never
// wraps as a whole: a long value (a UUID) breaks inside itself, beside its label.
const KEY_CELL = "max-lg:row-start-1 max-lg:flex-nowrap max-lg:items-baseline max-lg:justify-start max-lg:gap-x-1.5 max-lg:py-3 max-lg:px-3 max-lg:text-sm max-lg:bg-gray-50 dark:max-lg:bg-gray-800 max-lg:font-semibold max-lg:text-gray-900 dark:max-lg:text-white before:shrink-0 before:text-xs before:font-normal before:text-gray-500 dark:before:text-gray-400";

// The action column: the end of the record's head, without a label.
const ACTION_CELL = "max-lg:col-start-3 max-lg:row-start-1 max-lg:items-center max-lg:justify-end max-lg:px-1 max-lg:bg-gray-50 dark:max-lg:bg-gray-800 max-lg:before:content-none";

// Every other column: one line, label on one side and value on the other.
const FIELD_CELL = "max-lg:col-span-full max-lg:items-baseline max-lg:py-1.5 max-lg:px-3 max-lg:text-sm max-lg:border-t max-lg:border-gray-100 dark:max-lg:border-gray-700 max-lg:text-gray-900 dark:max-lg:text-gray-200 before:text-[13px] before:font-normal before:text-gray-500 dark:before:text-gray-400";
const FIELD_VALUE = "max-lg:ms-auto max-lg:min-w-0 max-lg:text-end";

// A field without a value shows a dash below lg, drawn in CSS so that print and Excel stay empty.
const EMPTY_VALUE = "max-lg:after:content-['—'] max-lg:after:text-gray-500 dark:max-lg:after:text-gray-400 print:after:content-none!";

// "Show more": not a column, so it stays out of the table from lg up, of print and of Excel.
const TOGGLE_CELL = "lg:hidden print:hidden! max-lg:block max-lg:col-span-full max-lg:border-t max-lg:border-gray-200 dark:border-gray-700";
const TOGGLE_BUTTON = "flex items-center justify-center w-full h-11 text-[13px] font-semibold text-primary dark:text-primaryDark hover:bg-gray-50 dark:hover:bg-gray-800";

// The sort control and its direction button, shown only below lg where the header row is hidden.
const SORT_FIELD = "flex-1 min-w-0 lg:hidden print:hidden!";
const SORT_ORDER_BUTTON = "w-10 px-0! shrink-0 rounded-lg lg:hidden! print:hidden!";

// Cells of the library that draw nothing for an empty value. Any other cell
// component may draw something of its own, so it never gets the dash.
const CELLS_EMPTY_WITHOUT_VALUE = [DatatableDateTime, DatatableDate];

const SORT_ASCENDING_ICON = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19V5m0 0-6 6m6-6 6 6"/></svg>';
const SORT_DESCENDING_ICON = '<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v14m0 0-6-6m6 6 6-6"/></svg>';

const fieldName = (column) => (column !== null && typeof column === "object" ? column.field_name : column);

export const recordList = {
  data() {
    return {
      // Records opened with "Show more", by row id.
      expandedRecords: {},

      recordClasses: {
        frame: FRAME,
        table: TABLE,
        body: BODY,
        fullRow: FULL_ROW,
        fullCell: FULL_CELL,
        row: ROW,
        rowSelected: ROW_SELECTED,
        checkboxCell: CHECKBOX_CELL,
        checkboxLabel: CHECKBOX_LABEL,
        cell: CELL,
        toggleCell: TOGGLE_CELL,
        toggleButton: TOGGLE_BUTTON,
        sortField: SORT_FIELD,
        sortOrderButton: SORT_ORDER_BUTTON,
      },

      sortAscendingIcon: SORT_ASCENDING_ICON,
      sortDescendingIcon: SORT_DESCENDING_ICON,
    };
  },

  computed: {
    // The columns a record is drawn from. A table that can hide columns gives its visible ones.
    recordColumns() {
      return this.columns ?? [];
    },

    recordHasCheckbox() {
      return false;
    },

    // What each column is in a record, in the order of recordColumns: the
    // "key" (first column, in the head), the "action" (end of the head) or a
    // "field" line with its place among the fields.
    recordRoles() {
      const keyIndex = this.recordColumns.findIndex((column) => fieldName(column) !== "action");
      let fieldIndex = 0;

      return this.recordColumns.map((column, index) => {
        if (fieldName(column) === "action") {
          return { role: "action" };
        }
        return index === keyIndex ? { role: "key" } : { role: "field", index: fieldIndex++ };
      });
    },

    recordHasAction() {
      return this.recordRoles.some((info) => info.role === "action");
    },

    // How many fields of a record wait behind "Show more".
    hiddenFieldCount() {
      const fields = this.recordRoles.filter((info) => info.role === "field").length;
      return Math.max(0, fields - RECORD_FIELD_LIMIT);
    },
  },

  methods: {
    // The classes that place a column's cell in the record.
    recordCellClass(colIndex, item, index) {
      const info = this.recordRoles[colIndex] ?? { role: "field", index: 0 };

      if (info.role === "action") {
        return ACTION_CELL;
      }

      if (info.role === "key") {
        return [
          KEY_CELL,
          this.recordHasCheckbox ? "max-lg:col-start-2 max-lg:ps-0" : "max-lg:col-start-1",
          this.recordHasAction ? "max-lg:col-end-3" : "max-lg:col-end-4",
        ];
      }

      const waiting = info.index >= RECORD_FIELD_LIMIT && !this.isRecordOpen(item, index);
      return [FIELD_CELL, waiting ? "max-lg:hidden" : ""];
    },

    recordValueClass(colIndex, column, value) {
      const role = this.recordRoles[colIndex]?.role;

      if (role === "field") {
        return [FIELD_VALUE, this.isEmptyCell(column, value) ? EMPTY_VALUE : ""];
      }

      return role === "key" ? "max-lg:min-w-0" : "";
    },

    // True when the cell draws nothing: a plain cell, or one of the library's
    // date cells, whose value is missing.
    isEmptyCell(column, value) {
      if (column?.tdComp && !CELLS_EMPTY_WITHOUT_VALUE.includes(column.tdComp)) {
        return false;
      }
      return value === null || value === undefined || value === "";
    },

    isRecordOpen(item, index) {
      return !!this.expandedRecords[item?.id ?? index];
    },

    toggleRecord(item, index) {
      const key = item?.id ?? index;
      this.expandedRecords = { ...this.expandedRecords, [key]: !this.expandedRecords[key] };
    },

    // A new page of rows starts with every record closed.
    closeRecords() {
      this.expandedRecords = {};
    },

    recordToggleLabel(item, index) {
      return this.isRecordOpen(item, index)
        ? (this.language?.show_less ?? "Show less")
        : `${this.language?.show_more ?? "Show more"} (${this.hiddenFieldCount})`;
    },

    sortOrderLabel(ascending) {
      return ascending
        ? (this.language?.sort_ascending ?? "Ascending, switch to descending")
        : (this.language?.sort_descending ?? "Descending, switch to ascending");
    },

    // "Sort: Name", the way a column reads in the sort control.
    sortOptionName(label) {
      return `${this.language?.sort ?? "Sort"}: ${label}`;
    },
  },
};
