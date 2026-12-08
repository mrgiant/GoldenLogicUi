<template>
  <div class="p-0">
   <div class="flex flex-col flex-wrap gap-4 pb-4 xl:flex-row xl:items-center xl:justify-between">
      <div class="flex items-center gap-2">
        <span class="font-medium"> {{ language?.show ?? "Show" }} </span>

        <div class="mt-[3px]">
          <dropdown :language="language" :options_top_size="0" :has_cancel="false" :options="pageOptions" v-model="perPage"
            :is_required="false" field_name="perPage" label_name="" :default_value="5" :show="false"
            :placeholder="language?.please_select_an_option ?? 'Please select an option'">
          </dropdown>
        </div>

        <span class="font-medium"> {{ language?.entries ?? "Entries" }} </span>
      </div>

      <label for="table-search" class="sr-only">Search</label>
      <div class="relative">
        <div class="absolute inset-y-0 left-0 flex items-center pointer-events-none rtl:inset-r-0 rtl:right-0 ps-3">
        </div>
        <input type="text" v-model="search" @input="handleSearch()"
          class="gl-input-form"
          :placeholder="language?.search ? language?.search + ' ...' : 'Search ...'
            " />
      </div>
    </div>

    <div class="overflow-auto rounded-lg dark:text-gray-400 dark:bg-gray-800">
      <table
        class="w-full h-full max-w-full overflow-hidden bg-white border-separate xl:overflow-auto lg:border-collapse print:border-collapse! border-spacing-y-5 lg:border-spacing-y-0 print:border-spacing-y-0! dark:border-gray-800 dark:bg-gray-900"
      >
        <thead
          class="hidden text-sm font-normal text-center text-gray-600 print:table-header-group! lg:table-header-group dark:border-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-400 print:border-[1px]!"
        >
          <tr>
            <th
              v-for="(column, index) in columns"
              :key="index"
              @click="updateSortColumn(column.field_name, column.sortable)"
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
        <tbody class="bg-white dark:bg-gray-900">
          <tr v-if="isLoading">
            <td :colspan="columns.length">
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


            <tr class="text-gray-500   dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 dark:hover:text-gray-200"><td :colspan="columns.length" class="text-pretty before:content-[attr(data-label)] before:font-bold lg:before:content-none flex md:flex-row flex-col justify-between gap-2 lg:table-cell py-4 px-5 lg:py-3 lg:px-4 border dark:border-gray-700"> {{  group  }} </td></tr>





            <tr
           
            v-for="(item, index) in items" :key="index"
          
            class="text-gray-500  dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <td
              v-for="(column, colIndex) in columns"
              :key="colIndex"
              :data-label="column.field_label"
              class="text-pretty before:content-[attr(data-label)] before:font-bold lg:before:content-none flex md:flex-row flex-col justify-between gap-2 lg:table-cell py-4 px-5 lg:py-3 border-[1px]! dark:border-gray-700"
              :class="manyColumns ? 'lg:px-2' : 'lg:px-4'"
            >
              <div :class="column.field_name === 'action'
                ? ''
                : 'overflow-auto'" class=" td_overflow_auto max-h-40 max-w-100">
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

export default {
  components: { TailwindPagination },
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
          this.isLoading = false;
        })
        .catch((error) => {
          console.error(error);
          this.isLoading = false;
        });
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
