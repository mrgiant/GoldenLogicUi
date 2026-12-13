<template>
  <div class="p-0">
   <!-- Below lg: search first, then page size, sort and direction on one line. From lg up: as before. -->
   <div class="flex flex-col flex-wrap gap-2 pb-2 lg:gap-4 lg:pb-4 xl:flex-row xl:items-center xl:justify-between">
      <div class="flex items-center gap-2 max-lg:order-2">
        <span class="font-medium max-lg:hidden print:inline!"> {{ language?.show ?? "Show" }} </span>

        <div class="mt-[3px] max-lg:w-24 max-lg:shrink-0">
          <dropdown :language="language" :options_top_size="0" :has_cancel="false" :options="pageOptions" v-model="perPage"
            :is_required="false" field_name="perPage" label_name="" :default_value="5" :show="false"
            :placeholder="language?.please_select_an_option ?? 'Please select an option'">
          </dropdown>
        </div>

        <span class="font-medium max-lg:hidden print:inline!"> {{ language?.entries ?? "Entries" }} </span>

        <!-- The header row is hidden below lg, so sorting is offered here. -->
        <div v-if="sortOptions.length" class="mt-[3px]" :class="recordClasses.sortField" data-gl-sort>
          <GlDropdown :language="language" :has_cancel="false" :hide_search="true" :options="sortOptions"
            :modelValue="sortField" @update:modelValue="setSortField" :is_required="false"
            field_name="groupBySort" label_name="" :show="false"
            :placeholder="language?.sort_by ?? 'Sort by'">
          </GlDropdown>
        </div>

        <gl-button v-if="sortOptions.length" tag="button" button_type="light" :has_border_reduced="false"
          :classes="recordClasses.sortOrderButton + ' mt-[3px]'" data-gl-sort-order
          :aria-label="sortOrderLabel(sortOrder === 'asc')"
          :svg_icon="sortOrder === 'asc' ? sortAscendingIcon : sortDescendingIcon" @click="toggleSortOrder">
        </gl-button>
      </div>

      <label for="table-search" class="sr-only">Search</label>
      <div class="relative max-lg:order-1">
        <div class="absolute inset-y-0 left-0 flex items-center pointer-events-none rtl:inset-r-0 rtl:right-0 ps-3">
        </div>
        <input type="text" v-model="search" @input="handleSearch()"
          class="gl-input-form max-lg:text-base"
          :placeholder="language?.search ? language?.search + ' ...' : 'Search ...'
            " />
      </div>
    </div>

    <div class="overflow-auto rounded-lg dark:text-gray-400 dark:bg-gray-800" :class="recordClasses.frame">
      <table
        class="w-full h-full max-w-full overflow-hidden bg-white border-separate xl:overflow-auto lg:border-collapse print:border-collapse! border-spacing-y-5 lg:border-spacing-y-0 print:border-spacing-y-0! dark:border-gray-800 dark:bg-gray-900" :class="recordClasses.table"
      >
        <thead
          class="hidden text-sm font-normal text-center text-gray-600 print:table-header-group! lg:table-header-group dark:border-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-400 print:border-[1px]!"
        >
          <tr>
            <th
              v-for="(column, index) in columns"
              :key="index"
              @click="updateSortColumn(column.field_name, column.sortable)"
              :aria-sort="sortField === column.field_name ? (sortOrder === 'asc' ? 'ascending' : 'descending') : (column.sortable ? 'none' : undefined)"
              class="w-full px-4 py-2"
              :class="manyColumns ? 'lg:w-auto lg:px-2' : 'lg:w-2/12'"
            >

             <div class="inline-flex items-center justify-center gap-1">
              <span>{{ column.field_label }}</span>
              <span v-if="sortField === column.field_name" class="print:hidden!">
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
                class="p-4 space-y-4 border border-gray-200 divide-y divide-gray-200 rounded-sm shadow-sm animate-pulse dark:divide-gray-700 md:p-6 dark:border-gray-700"
              >
                <div class="flex items-center justify-between">
                  <div>
                    <div
                      class="w-24 h-3 mb-3 bg-gray-300 rounded-full dark:bg-gray-600"
                    ></div>
                    <div
                      class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"
                    ></div>
                  </div>
                  <div
                    class="w-12 h-3 bg-gray-300 rounded-full dark:bg-gray-700"
                  ></div>
                </div>
                <div class="flex items-center justify-between pt-4">
                  <div>
                    <div
                      class="w-24 h-3 mb-3 bg-gray-300 rounded-full dark:bg-gray-600"
                    ></div>
                    <div
                      class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"
                    ></div>
                  </div>
                  <div
                    class="w-12 h-3 bg-gray-300 rounded-full dark:bg-gray-700"
                  ></div>
                </div>
                <div class="flex items-center justify-between pt-4">
                  <div>
                    <div
                      class="w-24 h-3 mb-3 bg-gray-300 rounded-full dark:bg-gray-600"
                    ></div>
                    <div
                      class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"
                    ></div>
                  </div>
                  <div
                    class="w-12 h-3 bg-gray-300 rounded-full dark:bg-gray-700"
                  ></div>
                </div>
                <div class="flex items-center justify-between pt-4">
                  <div>
                    <div
                      class="w-24 h-3 mb-3 bg-gray-300 rounded-full dark:bg-gray-600"
                    ></div>
                    <div
                      class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"
                    ></div>
                  </div>
                  <div
                    class="w-12 h-3 bg-gray-300 rounded-full dark:bg-gray-700"
                  ></div>
                </div>
                <div class="flex items-center justify-between pt-4">
                  <div>
                    <div
                      class="w-24 h-3 mb-3 bg-gray-300 rounded-full dark:bg-gray-600"
                    ></div>
                    <div
                      class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"
                    ></div>
                  </div>
                  <div
                    class="w-12 h-3 bg-gray-300 rounded-full dark:bg-gray-700"
                  ></div>
                </div>
                <span class="sr-only">Loading...</span>
              </div>
            </td>
          </tr>


          <template  v-for="(items, group) in groupedItems"  v-if="!isLoading">


            <!-- A group's title: below lg it runs the whole width above its records. -->
            <tr class="text-gray-500   dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 dark:hover:text-gray-200" :class="recordClasses.fullRow" data-gl-group><td :colspan="columns.length" class="text-pretty lg:table-cell lg:py-3 lg:px-4 lg:border dark:border-gray-700 max-lg:pt-2 max-lg:px-1 max-lg:text-sm max-lg:font-semibold max-lg:text-gray-900 dark:max-lg:text-white" :class="recordClasses.fullCell"> {{  group  }} </td></tr>





            <tr
           
            v-for="(item, index) in items" :key="index"
          
            class="text-gray-500  dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 dark:hover:text-gray-200"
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
                  @deleteAction="GetItemLists()"
                  @editAction="editAction(item)"
                >
                </component>
                <template v-else>
                  {{ item[column.field_name] }}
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
          
          </template>

         
        </tbody>
      </table>
    </div>

    <div
      class="flex items-center justify-between px-4 py-3 bg-white border-gray-200 sm:px-6 dark:text-gray-400 dark:bg-gray-800"
    >
      <TailwindPagination
        class="mt-3 mb-0"
        :data="itemLists"
        :limit="limit"
        :size="size"
        :align="align"
        :translation="paginationTranslation"
        @pagination-change-page="GetItemLists"
      />
    </div>
  </div>
</template>

<script>
import TailwindPagination from "/src/components/LaravelVuePagination/TailwindPagination.vue";
import GlDropdown from "/src/components/GeneralComponents/GlDropdown.vue";
import { recordList } from "/src/components/GeneralComponents/DataTable/recordList.js";

export default {
  mixins: [recordList],
  components: { TailwindPagination, GlDropdown },
  props: {
    data: Array,
    columns: Array,
    get_item_url: String,
    xprops: Object,
    refreshData: Boolean,
    groupField: String,
    // The sizes offered under "Show ... Entries". Left out, the table uses the
    // list the application provided for all its tables
    // (app.provide('glDataTablePageOptions', [5, 10, 20, 50])), and without
    // either the list below in pageOptions. The table starts at 5 rows, so
    // keep 5 in the list.
    page_options: {
      type: Array,
      required: false,
      default: null,
    },
  },
  inject: {
    glDataTablePageOptions: { default: null },
  },
  data() {
    return {
      isLoading: false,
      isMounted: false,
      limit: 5,
      showDisabled: false,
      size: "default",
      align: "left",
      search: "",
      isDropdownOpen: false,
      itemLists: [],

      tableData: [],
      sortField: this.columns[0].field_name,
      sortOrder: "desc",

      perPage: 5,
      page: 1,
    };
  },
  emits: ['editAction'],
  computed: {
    // The list given to this table, else the one the application provided,
    // else none (the built-in list is used).
    configuredPageOptions() {
      return [this.page_options, this.glDataTablePageOptions].find(
        (options) => Array.isArray(options) && options.length > 0
      ) ?? null;
    },

    pageOptions() {
      return this.configuredPageOptions ?? [5, 10, 20, 50];
    },

    // With more than six columns a twelfth each asks for more than the table
    // has: the columns then take the width their content needs and pad less.
    manyColumns() {
      return this.columns.length > 6;
    },

    // "Showing 1 to 10 of 50 Entries" in the table's language.
    paginationTranslation() {
      return {
        showing: this.language?.showing ?? "Showing",
        to: this.language?.to ?? "to",
        of: this.language?.of ?? "of",
        entries: this.language?.entries ?? "Entries",
      };
    },

    filteredData() {
      const searchTerm = this.search.toLowerCase();
      const sortedData = this.sortData(this.data);
      return sortedData.filter((item) => {
        return Object.values(item).some((value) =>
          value.toString().toLowerCase().includes(searchTerm)
        );
      });
    },

    groupedItems() {
    return this.groupBy(this.groupField);
  },

    // The columns the sort control offers below lg, where the header row is hidden.
    sortOptions() {
      return this.columns
        .filter((column) => column.sortable)
        .map((column) => ({ id: column.field_name, name: this.sortOptionName(column.field_label) }));
    },

 

  },
  methods: {


    groupBy(field) {

    if (!this.itemLists.data) {
      return [];
    }
    return this.itemLists.data.reduce((acc, item) => {
      const key = item[field];
      if (!acc[key]) {
        acc[key] = [];
      }
      const newItem = { ...item };
      delete newItem[field];
      acc[key].push(newItem);
      return acc;
    }, {});
  },



    editAction(data) {
    
      this.$emit("editAction",data);
    },
    forDynCompIs(component) {
      return typeof component === "object" ? component : null;
    },
    GetItemLists(page = 1) {
      this.isLoading = true;
      this.page = page;

      const params = {
        sort: this.sortField,
        order: this.sortOrder,
        s: this.search,
        limit: this.perPage,
        page: this.page,
      };

      axios
        .get(this.xprops.route_get_data, { params })
        .then((response) => {
          this.itemLists = response.data;
          this.closeRecords();
          this.isLoading = false;
        })
        .catch((error) => {
          console.error(error);
          this.isLoading = false;
        });
    },

    // Sort by another column from the control shown below lg, keeping the direction.
    setSortField(field) {
      if (!field || field === this.sortField) {
        return;
      }
      this.sortField = field;
      this.GetItemLists(this.page);
    },

    toggleSortOrder() {
      this.sortOrder = this.sortOrder === "asc" ? "desc" : "asc";
      this.GetItemLists(this.page);
    },

    updateSortColumn(column, sortable) {
      if (!sortable) {
        return;
      }

      if (column === this.sortField) {
        this.sortOrder = this.sortOrder === "asc" ? "desc" : "asc";
      } else {
        this.sortField = column;
        this.sortOrder = "asc";
      }
      this.GetItemLists(this.page);
    },
    handleSearch() {
      this.sortField = this.columns[0].field_name;
      this.sortOrder = "asc";
      this.page = 1;
      this.GetItemLists(this.page);
    },
  },

  mounted() {
    this.GetItemLists();
    this.isMounted = true;
  },

  watch: {
    searchFilter() {
      if (this.filteredOptions.length === 0) {
        this.selected = {};
      } else {
        this.selected = this.filteredOptions[0];
      }
      //this.$emit("filter", this.searchFilter);
    },

    perPage(value) {
      // A size above the largest one of a configured list becomes that largest one.
      const largest = this.configuredPageOptions ? Math.max(...this.configuredPageOptions.map(Number)) : null;
      if (largest !== null && Number(value) > largest) {
        // Runs this watcher again with the allowed size.
        this.perPage = largest;
        return;
      }
      this.page = 1;

      this.perPage = value;
      this.GetItemLists(this.page);
    },

    refreshData(newVal, oldVal) {
      if (this.isMounted && newVal !== oldVal) {
        this.GetItemLists();
      }
    },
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
