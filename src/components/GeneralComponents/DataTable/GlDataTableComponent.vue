<template>
  <div class="p-0">
     <button ref="hiddenPrintBtn" v-print="printObj" style="display: none"></button>
    <div
      class="flex flex-col flex-wrap gap-2 pb-2 lg:gap-4 lg:pb-4 xl:flex-row xl:items-center xl:justify-between"
    >
      <!-- Below lg: search first, then page size and sort on one line. From lg up: as before. -->
      <div class="flex items-center gap-2 max-lg:order-2">
        <span class="font-medium max-lg:hidden print:inline!"> {{ language?.show ?? "Show" }} </span>

        <div class="mt-[9px] max-lg:w-24 max-lg:shrink-0">
          <dropdown :language="language"
            :has_cancel="false"
            :options="showNoOfEntries"
            v-model="itemsPerPage"
            :is_required="false"
            field_name="NoOfEntries"
            label_name=""
            :default_value="10"
            :show="false"
            :placeholder="language?.please_select_an_option ?? 'Please select an option'"
          >
          </dropdown>
        </div>

        <span class="font-medium max-lg:hidden print:inline!"> {{ language?.entries ?? "Entries" }} </span>

        <!-- The header row is hidden below lg, so sorting is offered here. -->
        <div v-if="sortOptions.length" class="mt-[9px]" :class="recordClasses.sortField" data-gl-sort>
          <GlDropdown :language="language" :has_cancel="false" :hide_search="true" :options="sortOptions"
            :modelValue="sortKey" @update:modelValue="setSortKey" :is_required="false"
            :field_name="'sort_' + Random_string" label_name="" :show="false"
            :placeholder="language?.sort_by ?? 'Sort by'">
          </GlDropdown>
        </div>

        <gl-button v-if="sortOptions.length" tag="button" button_type="light" :has_border_reduced="false"
          :classes="recordClasses.sortOrderButton + ' mt-[9px]'" data-gl-sort-order
          :aria-label="sortOrderLabel(sortOrder === 1)"
          :svg_icon="sortOrder === 1 ? sortAscendingIcon : sortDescendingIcon" @click="sortOrder *= -1">
        </gl-button>
      </div>

      <label for="table-search" class="sr-only">Search</label>
      <div class="relative max-lg:order-1">
        <div
          class="absolute inset-y-0 left-0 flex items-center pointer-events-none rtl:inset-r-0 rtl:right-0 ps-3"
        >
         
        </div>
        <input
          type="text"
          v-model="search"
          class="gl-input-form max-lg:text-base"
          :placeholder="language?.search ? language?.search + ' ...' : 'Search ...'"
        />
      </div>
    </div>


    <!-- Print / Excel buttons -->
            <div class="flex flex-wrap mb-3">
                <gl-button
                    @click="delayedPrint"
                    tag="button"
                    :is_loading="isLoadingPrint"
                    button_type="light"
                    :has_border_reduced="false"
                    classes="rounded-s-lg"
                    svg_icon='<svg  aria-hidden="true" xmlns="http://www.w3.org/2000/svg"  fill="none" viewBox="0 0 24 24">
                 <path stroke="currentColor" stroke-linejoin="round" stroke-width="2" d="M16.444 18H19a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h2.556M17 11V5a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v6h10ZM7 15h10v4a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-4Z"/>
                 </svg>'
                >
                    {{ language?.print ?? "Print" }}
                </gl-button>
                <gl-button
                    @click="exportToExcel"
                    tag="button"
                    button_type="light"
                    :has_border_reduced="false"
                    classes="rounded-e-lg"
                     svg_icon='<svg  aria-hidden="true" xmlns="http://www.w3.org/2000/svg"  fill="none" viewBox="0 0 24 24">
                 <path stroke="currentColor" stroke-linejoin="round" stroke-width="2" d="M10 3v4a1 1 0 0 1-1 1H5m14-4v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7.914a1 1 0 0 1 .293-.707l3.914-3.914A1 1 0 0 1 9.914 3H18a1 1 0 0 1 1 1Z"/>
                 </svg>
                  '
                >
                   
                    {{ language?.excel ?? "Excel" }}
                </gl-button>
            </div>

    <div :id="'print_' + Random_string" class="overflow-auto rounded-lg dark:text-gray-400 dark:bg-gray-800" :class="recordClasses.frame">
      <table :id="'table' + Random_string"
        class="w-full h-full max-w-full overflow-hidden bg-white border-separate xl:overflow-auto lg:border-collapse print:border-collapse! border-spacing-y-5 lg:border-spacing-y-0 print:border-spacing-y-0! dark:border-gray-800 dark:bg-gray-900" :class="recordClasses.table"
      >
        <thead
          class="hidden text-sm font-normal text-center text-gray-600 print:table-header-group! lg:table-header-group dark:border-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-400 print:border-[1px]!"
        >
          <tr>
            <th
              v-for="(column, index) in columns"
              :key="index"
              @click="sort(column.field_name, column.sortable)"
              :aria-sort="sortKey === column.field_name ? (sortOrder === 1 ? 'ascending' : 'descending') : 'none'"
              class="w-full px-4 py-2 print:w-2/12! print:border!"
              :class="manyColumns ? 'lg:w-auto lg:px-2' : 'lg:w-2/12'"
            >


            <div class="inline-flex items-center justify-center gap-1">
              <span>{{ column.field_label }}</span>
              <span v-if="sortKey === column.field_name" class="print:hidden!">
                 <svg class="w-4 h-4"  aria-hidden="true" xmlns="http://www.w3.org/2000/svg"  fill="none" viewBox="0 0 24 24">
                 <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 20V7m0 13-4-4m4 4 4-4m4-12v13m0-13 4 4m-4-4-4 4"/>
                 </svg>

              </span>
              </div>

            </th>
          </tr>
        </thead>
        <!-- Below lg the body is a list of records: one column, two where the table is 640px wide or more. -->
        <tbody class="bg-white dark:bg-gray-900" :class="recordClasses.body">
          <tr v-if="isLoading" :class="recordClasses.fullRow">
            <td :colspan="columns.length" :class="recordClasses.fullCell">
              <div
                role="status"
                class=" p-4 space-y-4 border border-gray-200 divide-y divide-gray-200 rounded-sm shadow-sm animate-pulse dark:divide-gray-700 md:p-6 dark:border-gray-700"
              >
                <div class="flex items-center justify-between">
                  <div>
                    <div
                      class="h-3 bg-gray-300 rounded-full dark:bg-gray-600 w-24 mb-3"
                    ></div>
                    <div
                      class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"
                    ></div>
                  </div>
                  <div
                    class="h-3 bg-gray-300 rounded-full dark:bg-gray-700 w-12"
                  ></div>
                </div>
                <div class="flex items-center justify-between pt-4">
                  <div>
                    <div
                      class="h-3 bg-gray-300 rounded-full dark:bg-gray-600 w-24 mb-3"
                    ></div>
                    <div
                      class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"
                    ></div>
                  </div>
                  <div
                    class="h-3 bg-gray-300 rounded-full dark:bg-gray-700 w-12"
                  ></div>
                </div>
                <div class="flex items-center justify-between pt-4">
                  <div>
                    <div
                      class="h-3 bg-gray-300 rounded-full dark:bg-gray-600 w-24 mb-3"
                    ></div>
                    <div
                      class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"
                    ></div>
                  </div>
                  <div
                    class="h-3 bg-gray-300 rounded-full dark:bg-gray-700 w-12"
                  ></div>
                </div>
                <div class="flex items-center justify-between pt-4">
                  <div>
                    <div
                      class="h-3 bg-gray-300 rounded-full dark:bg-gray-600 w-24 mb-3"
                    ></div>
                    <div
                      class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"
                    ></div>
                  </div>
                  <div
                    class="h-3 bg-gray-300 rounded-full dark:bg-gray-700 w-12"
                  ></div>
                </div>
                <div class="flex items-center justify-between pt-4">
                  <div>
                    <div
                      class="h-3 bg-gray-300 rounded-full dark:bg-gray-600 w-24 mb-3"
                    ></div>
                    <div
                      class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"
                    ></div>
                  </div>
                  <div
                    class="h-3 bg-gray-300 rounded-full dark:bg-gray-700 w-12"
                  ></div>
                </div>
                <span class="sr-only">Loading...</span>
              </div>
            </td>
          </tr>

          <tr
            v-if="!isLoading"
            v-for="(item, index) in paginatedData"
            :key="index"
            class="text-gray-500   dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 dark:hover:text-gray-200"
            :class="recordClasses.row"
          >

          <!-- Below lg each row is a record: its head holds the first column and the actions; every other column is a line with its label on one side and its value on the other. -->
            <td
              v-for="(column, colIndex) in columns"
              :key="colIndex"
              :data-label="column.field_label" :data-gl-cell="recordRoles[colIndex]?.role"
              :class="[recordClasses.cell, recordCellClass(colIndex, item, index), manyColumns ? 'lg:px-2' : 'lg:px-4']"
            >
             <div :class="[column.field_name === 'action'
                ? ''
                : 'overflow-auto', recordValueClass(colIndex, column, item[column.field_name])]" class=" td_overflow_auto max-h-40 max-w-100">
             
                <component
                  v-if="column.tdComp"
                  :is="forDynCompIs(column.tdComp)"
                  :row="item"
                  :field="column.field_name"
                  :xprops="xprops"
                  :tdProps="column.tdProps"
                  @editAction="(payload) => { editAction(item); cellAction('editAction', item, payload, column) }"
                  @generalAction="(payload) => { generalAction(item); cellAction('generalAction', item, payload, column) }"
                  @deleteAction="(payload) => cellAction('deleteAction', item, payload, column)"
                  @cellAction="(action, payload) => cellAction(action, item, payload, column)"
                >
                </component>
                <template v-else>
                  <p v-if="isEscapedColumn(column)" class="text-pretty">{{ item[column.field_name] }}</p>
                  <p v-else class="text-pretty" v-html="item[column.field_name]"></p>

                </template>
              </div>
            </td>

            <!-- Below lg a record shows its first fields; this opens the rest. Never printed, never exported. -->
            <td v-if="hiddenFieldCount > 0" data-gl-record-toggle :class="recordClasses.toggleCell">
              <button type="button" :aria-expanded="isRecordOpen(item, index)" @click="toggleRecord(item, index)"
                :class="recordClasses.toggleButton">
                {{ recordToggleLabel(item, index) }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div
         v-if="paginatedData.length > 0"
      class="flex items-center justify-between px-4 py-3 bg-white border-gray-200 sm:px-6 dark:text-gray-400 dark:bg-gray-800"
     >
      

        <div class="flex flex-col items-center w-full gap-2">
                    <p class="text-sm text-gray-700 dark:text-gray-400">
                        {{ language?.showing ?? "Showing" }}
                        <span class="font-semibold text-gray-900 dark:text-white">{{ firstItemIndex }}</span>
                        {{ language?.to ?? "to" }}
                        <span class="font-semibold text-gray-900 dark:text-white">{{ lastItemIndex }}</span>
                        {{ language?.of ?? "of" }}
                        <span class="font-semibold text-gray-900 dark:text-white">{{ filteredData.length }}</span>
                        {{ language?.entries ?? "entries" }}
                    </p>
                    <nav aria-label="Page navigation">
                        <ul class="flex items-center h-8 -space-x-px text-sm">
                            <li>
                                <a href="#" @click.prevent="previousPage" class="flex items-center justify-center h-8 px-3 leading-tight text-gray-500 bg-white border border-gray-300 ms-0 border-e-0 rounded-s-lg hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white">
                                    <span class="sr-only">Previous</span>
                                    <svg class="w-2.5 h-2.5 rtl:rotate-180" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                                        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 1 1 5l4 4"/>
                                    </svg>
                                </a>
                            </li>

                            <template v-for="pageNumber in displayedPageNumbers" :key="pageNumber">
                                <!-- A phone shows the two pages either side of the current one, so the bar fits. -->
                                <li :class="Math.abs(pageNumber - currentPage) > 2 ? 'hidden sm:block' : ''">
                                    <a
                                        href="#"
                                        @click.prevent="goToPage(pageNumber)"
                                        :class="currentPage === pageNumber
                                            ? 'z-10 flex items-center justify-center h-8 px-3 leading-tight text-blue-600 border border-blue-300 bg-blue-50 hover:bg-blue-100 hover:text-blue-700 dark:border-gray-700 dark:bg-gray-700 dark:text-white'
                                            : 'flex items-center justify-center h-8 px-3 leading-tight text-gray-500 bg-white border border-gray-300 hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white'"
                                        :aria-current="currentPage === pageNumber ? 'page' : undefined"
                                    >{{ pageNumber }}</a>
                                </li>
                            </template>

                            <li>
                                <a href="#" @click.prevent="nextPage" class="flex items-center justify-center h-8 px-3 leading-tight text-gray-500 bg-white border border-gray-300 rounded-e-lg hover:bg-gray-100 hover:text-gray-700 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white">
                                    <span class="sr-only">Next</span>
                                    <svg class="w-2.5 h-2.5 rtl:rotate-180" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 6 10">
                                        <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m1 9 4-4-4-4"/>
                                    </svg>
                                </a>
                            </li>
                        </ul>
                    </nav>
                </div>
    </div>
  </div>
</template>

<script>
import print from "vue3-print-nb";
import GlDropdown from "/src/components/GeneralComponents/GlDropdown.vue";
import { recordList } from "/src/components/GeneralComponents/DataTable/recordList.js";
// xlsx is loaded on demand inside exportToExcel() to keep it out of the
// eager bundle — see the dynamic import() below.
export default {
  mixins: [recordList],
  components: { GlDropdown },
  props: {
    data: Array,
    columns: Array,
    get_item_url: String,
    xprops: Object,
    language: {
      type: Object,
      required: false,
      default: () => { },
    },
    // Render plain (non-tdComp) cells as text instead of HTML. Off by default
    // for backward compatibility. A column can opt out either way with
    // `html: false` (always escape) or `html: true` (always render HTML).
    escape_html: {
      type: Boolean,
      default: false,
    },

  },
  data() {
     const randomString = this.generateRandomString(6);
    return {

      isLoadinPrint: false,
      Random_string: randomString,
      printObj: {
        id: "print_" + randomString,
        popTitle: "",
        // preview:true,

        beforeOpenCallback(vue) {


        },
        openCallback(vue) {

          vue.isLoadinPrint = false;


        },
        closeCallback(vue) {

         
         

          vue.isLoadinPrint = false;

        }
      },

      isLoading: false,
     
     // data:[],
      showNoOfEntries: [5, 10, 20, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000,11000,12000,13000,14000,15000,16000,17000,18000,19000,20000],
      search: "",
      

      sortKey: "",
      sortOrder: 1,
      currentPage: 1,
      itemsPerPage: 10,
      jumpToPage: "",
      maxDisplayedPages: 10, // Set the maximum number of displayed pagination buttons
    };
  },
  emits: ['editAction','generalAction','deleteAction','cell-action'],

  computed: {

    // With more than six columns a twelfth each asks for more than the table
    // has: the columns then take the width their content needs and pad less.
    manyColumns() {
      return (this.columns?.length ?? 0) > 6;
    },

     itemLists() {
      return this.data;
    },

    // The columns the sort control offers below lg, where the header row is
    // hidden: the ones a header click sorts by, which is every column of data.
    sortOptions() {
      return (this.columns ?? [])
        .filter((column) => column.field_name !== "action")
        .map((column) => ({ id: column.field_name, name: this.sortOptionName(column.field_label) }));
    },



   filteredData() {
      const searchTerm = this.search.toLowerCase();
      const sortedData = this.sortData(this.itemLists);
      
      if (!searchTerm) {
        return sortedData;
      }
      
      return sortedData.filter((item) => {
        return this.columns.some((column) => {
          const value = item[column.field_name];
          return (
            value !== null &&
            value !== undefined &&
            String(value).toLowerCase().includes(searchTerm)
          );
        });
      });
    },
    totalPages() {
     
      return Math.ceil(this.filteredData.length / this.itemsPerPage);
    },
    paginatedData() {
      const startIndex = (this.currentPage - 1) * this.itemsPerPage;
      const endIndex = startIndex + this.itemsPerPage;
      return this.filteredData.slice(startIndex, endIndex);
    },
    displayedPageNumbers() {
      let startPage = Math.max(
        this.currentPage - Math.floor(this.maxDisplayedPages / 2),
        1
      );
      let endPage = startPage + this.maxDisplayedPages - 1;

      if (endPage > this.totalPages) {
        endPage = this.totalPages;
        startPage = Math.max(endPage - this.maxDisplayedPages + 1, 1);
      }

      return Array.from(
        { length: endPage - startPage + 1 },
        (_, index) => startPage + index
      );
    },
    firstItemIndex() {
      return this.itemsPerPage * (this.currentPage - 1) + 1;
    },
    lastItemIndex() {
      const endIndex = this.itemsPerPage * this.currentPage;
      return endIndex > this.filteredData.length
        ? this.filteredData.length
        : endIndex;
    },
  },
  methods: {



     async exportToExcel() {
      const xlsxModule = await import('xlsx');
      const XLSX = xlsxModule.default || xlsxModule;

      // Get the table element
      const table = document.querySelector('#table' + this.Random_string);

      // Get the headers from <thead>
      const headers = Array.from(table.querySelectorAll('thead th'))
        .map((th) => th.innerText);

      // Define a list of headers to exclude (e.g., "Name", "City", etc.)
      const headersToExclude = ['action']; // Add the headers you want to exclude

      // Exclude the first column (header + its data)
      const headersToExcludeWithFirstColumn = ['', ...headersToExclude];

      // Find the indices of columns to exclude based on header names
      const excludeIndices = headers
        .map((header, index) => (headersToExcludeWithFirstColumn.includes(header) ? index : -1))
        .filter((index) => index !== -1);

      // Get the rows from <tbody>
      const rows = Array.from(table.querySelectorAll('tbody tr')).map((tr) => {
        // The "Show more" cell of a record is not a column.
        const cells = Array.from(tr.querySelectorAll('td:not([data-gl-record-toggle])'))
          .map((td) => td.innerText); // Keep the cell value as is, without modifying it

        // Remove the cells that correspond to the excluded columns
        return cells.filter((_, index) => !excludeIndices.includes(index));
      });

      // Remove the excluded headers from the header array
      const filteredHeaders = headers.filter((_, index) => !excludeIndices.includes(index));

      // Combine the filtered headers and rows into one array
      const data = [filteredHeaders, ...rows];

      // Convert the array into a worksheet
      const ws = XLSX.utils.aoa_to_sheet(data);

      // Create a new workbook and append the worksheet
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, this.language?.excel_sheet_name ?? 'Sheet1');

      // A right-to-left page exports a right-to-left sheet.
      if (document.documentElement.dir === 'rtl') {
        wb.Workbook = { Views: [{ RTL: true }] };
      }

      // Set the file name for the export
      const fileName = (this.language?.excel_file_name ?? 'exported-file') + '.xlsx';

      // Trigger the download of the Excel file
      XLSX.writeFile(wb, fileName);

    },

    generateRandomString(stringLength) {
      let result = "";
      const alphaNumericCharacters =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
      const alphabetsLength = alphaNumericCharacters.length;
      for (let i = 0; i < stringLength; i++) {
        result += alphaNumericCharacters.charAt(
          Math.floor(Math.random() * alphabetsLength)
        );
      }
      return result;
    },


     delayedPrint() {

     


      this.isLoadinPrint = true;

      this.$nextTick(() => {
        this.$refs.hiddenPrintBtn?.click();
        this.isLoadinPrint = false;
      });



    },


    editAction(data) {
    
    this.$emit("editAction",data);
  },

  deleteAction() {
    
    this.$emit("deleteAction");
  },

  

  generalAction(data) {

  this.$emit("generalAction",data);
},

  // Every cell event, with whatever the cell sent along. Cells can also emit
  // their own named actions: emit('cellAction', 'restart', payload).
  cellAction(action, row, payload, column) {
    this.$emit("cell-action", { action, row, payload, field: column?.field_name });
  },

  isEscapedColumn(column) {
    if (column?.html === false) return true;
    if (column?.html === true) return false;
    return this.escape_html;
  },
  forDynCompIs(component) {
    return typeof component === "object" ? component : null;
  },



    handleItemsPerPageChange(entrie) {
      this.itemsPerPage = entrie;
    },

    goToPage(pageNumber) {
      if (pageNumber >= 1 && pageNumber <= this.totalPages) {
        this.currentPage = pageNumber;
      }
    },
    // Sort by another column from the control shown below lg, keeping the direction.
    setSortKey(field) {
      if (field) {
        this.sortKey = field;
      }
    },

    sort(column) {


     



      if (column === this.sortKey) {
        this.sortOrder *= -1;
      } else {
        this.sortKey = column;
        this.sortOrder = 1;
      }
    },
    sortData(data) {
      if (this.sortKey) {
        return data.slice().sort((a, b) => {
          return (a[this.sortKey] < b[this.sortKey] ? -1 : 1) * this.sortOrder;
        });
      }
      return data;
    },
    previousPage() {
      if (this.currentPage > 1) {
        this.currentPage--;
      }
    },
    nextPage() {
      if (this.currentPage < this.totalPages) {
        this.currentPage++;
      }
    },

    firstPage() {
      this.currentPage = 1;
    },
    lastPage() {
      this.currentPage = this.totalPages;
    },
    goToPage(pageNumber) {
      if (pageNumber >= 1 && pageNumber <= this.totalPages) {
        this.currentPage = pageNumber;
      }
    },


    GetItemLists() {
      this.isLoading = true;
      

      

      axios
        .get(this.xprops.route_get_data)
        .then((response) => {
          this.itemLists = response.data;
          this.isLoading = false;
        })
        .catch((error) => {
          console.error(error);
          this.isLoading = false;
        });
    },





  },
  watch: {
    // Another page, search or order starts with every record closed.
    paginatedData() {
      this.closeRecords();
    },
  },
  mounted() {
   // this.GetItemLists();

   
   
  },
  directives: {
    print,
  },
};
</script>

<style scoped>
@media print {
  @page { size: auto; margin: 20px 20px 20px 20px;  }





  table tr {
    page-break-inside: avoid;
  }

  table tr td {
    page-break-inside: avoid;
  }

  .td_overflow_auto {
    overflow: visible !important;
    max-height: none !important;
  }
}
</style>
