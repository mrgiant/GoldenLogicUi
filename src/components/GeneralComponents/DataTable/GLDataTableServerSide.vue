<template>
  <DynamicConfirmation ref="ConfirmationDelete"></DynamicConfirmation>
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
            :field_name="'sort_' + Random_string" label_name="" :show="false"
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
        <!-- 16px below lg: a smaller field makes iOS zoom the page when it takes focus. -->
        <input type="text" v-model="search" @input="handleSearch()"
          class="gl-input-form max-lg:text-base"
          :placeholder="language?.search ? language?.search + ' ...' : 'Search ...'
            " />
      </div>
    </div>

    <div class="grid gap-4 mb-3 xs:grid-cols-1 xl:grid-cols-2 max-lg:empty:hidden" :class="xprops?.customFiltersMainClass">
      <template v-for="(column, index) in customFilters" :key="index">
        <GlDropdown :language="language" v-if="column.type == 'dropdown'" :has_cancel="true" :options="column.options"
          v-model="dynamicFilters[column.field_name]" :is_required="false" :field_name="column.field_name"
          :label_name="column.field_label" :show="false" :placeholder="language?.please_select_an_option ?? 'Please select an option'
            ">
        </GlDropdown>

        <GlTextInput v-if="column.type == 'text'" type="text" :is_required="false" :show="false"
          v-model="dynamicFilters[column.field_name]" :field_name="column.field_name" :label_name="column.field_label">
        </GlTextInput>

        <GlTextInput v-if="column.type == 'date'" type="date" :is_required="false" :show="false"
          v-model="dynamicFilters[column.field_name]" :field_name="column.field_name" :label_name="column.field_label">
        </GlTextInput>

        <GlDateRangePicker v-if="column.type == 'date_range'" :is_required="false" :show="false"
          v-model="dynamicFilters[column.field_name]" :field_name="column.field_name"
          :label_name="column.field_label" :date_format="column.date_format || 'YYYY-MM-DD'">
        </GlDateRangePicker>



      </template>

      <template v-for="(column, index) in columns" :key="index">
        <template v-if="
          column.hasOwnFilter && Object.keys(column.hasOwnFilter).length > 0
        ">
          <GlDropdown :language="language" v-if="column.hasOwnFilter.type == 'dropdown'" :has_cancel="true"
            :options="column.hasOwnFilter.options" v-model="dynamicFilters[column.field_name]" :is_required="false"
            :field_name="column.field_name" :label_name="column.field_label" :show="false" :placeholder="language?.please_select_an_option ?? 'Please select an option'
              ">
          </GlDropdown>

          <GlTextInput v-if="column.hasOwnFilter.type == 'text'" type="text" :is_required="false" :show="false"
            v-model="dynamicFilters[column.field_name]" :field_name="column.field_name"
            :label_name="column.field_label">
          </GlTextInput>

          <GlTextInput v-if="column.hasOwnFilter.type == 'date'" type="date" :is_required="false" :show="false"
            v-model="dynamicFilters[column.field_name]" :field_name="column.field_name"
            :label_name="column.field_label">
          </GlTextInput>
        </template>
      </template>
    </div>

    <!-- A phone lays the buttons out three to a row, each as wide as its column. -->
    <div class="grid grid-cols-3 gap-2 mb-3 sm:flex sm:flex-wrap lg:gap-0!">


        <gl-button v-if="enable_select_deselect_delete" @click="toggleSelectAll" tag="button" button_type="light"
        :has_border_reduced="false" :classes="'rounded-lg lg:rounded-none lg:rounded-s-lg! ' + phoneButtonClass">
        {{ language?.select_all ?? "Select all" }}
      </gl-button classes="rounded-lg lg:rounded-none!">
      <gl-button v-if="enable_select_deselect_delete" @click="toggleDeselectAll" tag="button" button_type="light"
        :has_border_reduced="false" :classes="'rounded-lg lg:rounded-none! ' + phoneButtonClass">
        {{ language?.deselect_all ?? "Deselect all" }}
      </gl-button>



      <gl-button @click="delayedPrint" tag="button" :is_loading="isLoadinPrint" button_type="light"
        :has_border_reduced="false" :classes="'rounded-lg lg:rounded-none ' + phoneButtonClass"
        
        svg_icon='<svg  aria-hidden="true" xmlns="http://www.w3.org/2000/svg"  fill="none" viewBox="0 0 24 24">
                 <path stroke="currentColor" stroke-linejoin="round" stroke-width="2" d="M16.444 18H19a1 1 0 0 0 1-1v-5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1h2.556M17 11V5a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v6h10ZM7 15h10v4a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-4Z"/>
                 </svg>'
                >
        {{ language?.print ?? "Print" }}
      </gl-button>


      <gl-button @click="exportToExcel" tag="button" button_type="light" :has_border_reduced="false" :classes="'rounded-lg lg:rounded-none ' + phoneButtonClass"
        
        svg_icon='<svg  aria-hidden="true" xmlns="http://www.w3.org/2000/svg"  fill="none" viewBox="0 0 24 24">
                 <path stroke="currentColor" stroke-linejoin="round" stroke-width="2" d="M10 3v4a1 1 0 0 1-1 1H5m14-4v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V7.914a1 1 0 0 1 .293-.707l3.914-3.914A1 1 0 0 1 9.914 3H18a1 1 0 0 1 1 1Z"/>
                 </svg>
                  '>
        {{ language?.excel ?? "Excel" }}
      </gl-button>

    


   <div  v-click-outside="closeColumnVisibilityDropdown">


<button :class="!enable_select_deselect_delete || !enable_delete || !can(`delete_${xprops?.permission}`) ? 'rounded-lg lg:rounded-e-lg!' : 'rounded-lg lg:rounded-none!'" v-on:click="toggleColumnVisibilityDropdown"   class="h-10 text-gray-900 bg-white border border-gray-300  hover:bg-gray-100         dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 dark:hover:border-gray-600   font-medium  text-sm px-3 py-2 text-center inline-flex items-center  rounded-lg lg:rounded-none! max-sm:w-full max-sm:justify-center max-sm:px-1.5 max-sm:text-[13px]" type="button"><svg class="w-4 h-4 me-3 max-sm:me-1.5 shrink-0" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"  fill="none" viewBox="0 0 24 24">
  <path stroke="currentColor" stroke-width="2" d="M21 12c0 1.2-4.03 6-9 6s-9-4.8-9-6c0-1.2 4.03-6 9-6s9 4.8 9 6Z"/>
  <path stroke="currentColor" stroke-width="2" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/>
</svg>
 <span class="max-sm:hidden">{{ language?.column_visibility ?? "Column visibility" }}</span><span class="sm:hidden">{{ language?.columns ?? "Columns" }}</span> <svg class="w-2.5 h-2.5 ms-3 max-sm:hidden" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 10 6">
<path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="m1 1 4 4 4-4"/>
</svg>
</button>

<!-- Dropdown menu -->
<div :id="'db_' + Random_string"  v-show="isOpenColumnVisibility" class="z-10 absolute  w-42 bg-white rounded-lg shadow-sm dark:bg-gray-700">
    <ul class="p-3 space-y-1 text-sm text-gray-700 dark:text-gray-200" :aria-labelledby="'db_' + Random_string">
      
      <li v-for="(column, colIndex) in columns">

        <div class="flex items-center p-2 rounded-sm hover:bg-gray-100 dark:hover:bg-gray-600">
          <input :id="'cb_'+ column.field_name" type="checkbox"  v-model="columnVisibility[column.field_name]" class="w-4 h-4 rounded-sm  ">
          <label :for="'cb_'+ column.field_name" class="w-full ms-2 text-sm font-medium text-gray-900 rounded-sm dark:text-gray-300">{{ column.field_label }}</label>
        </div>


      </li>
      
      
      
      
    </ul>
</div>
</div> 




      <gl-button v-if="enable_select_deselect_delete && enable_delete && can(`delete_${xprops?.permission}`)" tag="button" @click="deleteSelected" button_type="red"
        :has_border_reduced="false" :classes="'rounded-lg lg:rounded-none lg:rounded-e-lg! ' + phoneButtonClass" :is_disabled="checkedIds.length <= 0"
        
        svg_icon='<svg  aria-hidden="true" xmlns="http://www.w3.org/2000/svg"  fill="none" viewBox="0 0 24 24">
                 <path stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 7h14m-9 3v8m4-8v8M10 3h4a1 1 0 0 1 1 1v3H9V4a1 1 0 0 1 1-1ZM6 7h12v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7Z"/>
                </svg>'>
        <span class="max-sm:hidden">{{ language?.delete_selected ?? "Delete selected" }}</span><span class="sm:hidden">{{ language?.delete ?? "Delete" }}</span> {{ checkedIds.length > 0 ? `(${checkedIds.length})` : "" }}
      </gl-button>
    </div>

    <div :id="'print_' + Random_string" class="overflow-auto rounded-lg dark:text-gray-400 dark:bg-gray-800" :class="recordClasses.frame">
      <table :id="'table' + Random_string"
        class="w-full h-full max-w-full overflow-hidden bg-white border-separate xl:overflow-auto lg:border-collapse print:border-collapse! border-spacing-y-5 lg:border-spacing-y-0 print:border-spacing-y-0! dark:border-gray-800 dark:bg-gray-900" :class="recordClasses.table">
        <thead
          class="hidden text-sm font-normal text-center text-gray-600 print:table-header-group! lg:table-header-group dark:border-gray-600 bg-gray-50 dark:bg-gray-800 dark:text-gray-400 print:border-[1px]!">
          <tr>
            <th v-if="enable_select_deselect_delete" class="w-full px-4 py-2 lg:w-[3%]! print:hidden!"></th>

            <th v-for="(column, index) in visibleColumns" :key="index"
              @click="updateSortColumn(column.field_name, column.sortable)"
              :aria-sort="sortField === column.field_name ? (sortOrder === 'asc' ? 'ascending' : 'descending') : (column.sortable ? 'none' : undefined)"
              class="w-full px-4 py-2 print:w-2/12! print:border!"
              :class="manyColumns ? 'lg:w-auto lg:px-2' : 'lg:w-2/12'">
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
            <td :colspan="columns.length + (enable_select_deselect_delete ? 1 : 0)" :class="recordClasses.fullCell">
              <div role="status"
                class=" w-full p-4 space-y-4 border border-gray-200 divide-y divide-gray-200 rounded-sm shadow-sm animate-pulse dark:divide-gray-700 md:p-6 dark:border-gray-700">
                <div class="flex items-center justify-between">
                  <div>
                    <div class="w-24 h-3 mb-3 bg-gray-300 rounded-full dark:bg-gray-600"></div>
                    <div class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"></div>
                  </div>
                  <div class="w-12 h-3 bg-gray-300 rounded-full dark:bg-gray-700"></div>
                </div>
                <div class="flex items-center justify-between pt-4">
                  <div>
                    <div class="w-24 h-3 mb-3 bg-gray-300 rounded-full dark:bg-gray-600"></div>
                    <div class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"></div>
                  </div>
                  <div class="w-12 h-3 bg-gray-300 rounded-full dark:bg-gray-700"></div>
                </div>
                <div class="flex items-center justify-between pt-4">
                  <div>
                    <div class="w-24 h-3 mb-3 bg-gray-300 rounded-full dark:bg-gray-600"></div>
                    <div class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"></div>
                  </div>
                  <div class="w-12 h-3 bg-gray-300 rounded-full dark:bg-gray-700"></div>
                </div>
                <div class="flex items-center justify-between pt-4">
                  <div>
                    <div class="w-24 h-3 mb-3 bg-gray-300 rounded-full dark:bg-gray-600"></div>
                    <div class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"></div>
                  </div>
                  <div class="w-12 h-3 bg-gray-300 rounded-full dark:bg-gray-700"></div>
                </div>
                <div class="flex items-center justify-between pt-4">
                  <div>
                    <div class="w-24 h-3 mb-3 bg-gray-300 rounded-full dark:bg-gray-600"></div>
                    <div class="w-32 h-2 bg-gray-200 rounded-full dark:bg-gray-700"></div>
                  </div>
                  <div class="w-12 h-3 bg-gray-300 rounded-full dark:bg-gray-700"></div>
                </div>
                <span class="sr-only">Loading...</span>
              </div>
            </td>
          </tr>

          <tr v-if="!isLoading && error" :class="recordClasses.fullRow">
            <td :colspan="columns.length + (enable_select_deselect_delete ? 1 : 0)" class="px-5 py-6 border! dark:border-gray-700 max-lg:rounded-lg" :class="recordClasses.fullCell">
              <div role="alert" class="flex flex-col items-center justify-center gap-3 text-center">
                <p class="text-sm font-medium text-red-700 dark:text-red-400">
                  {{ language?.failed_to_load_data ?? "Could not load the data." }}
                </p>
                <p v-if="errorMessage" class="text-xs text-gray-500 dark:text-gray-400">{{ errorMessage }}</p>
                <gl-button tag="button" button_type="light" @click="retry">
                  {{ language?.retry ?? "Retry" }}
                </gl-button>
              </div>
            </td>
          </tr>

          <tr v-if="!isLoading && !error" v-for="(item, index) in itemLists.data" :key="index"
            class="text-gray-500   dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 dark:hover:text-gray-200"
            :class="[recordClasses.row, checkedIds.includes(item.id) ? recordClasses.rowSelected : '']">
            <!-- Below lg each row is a record: its head holds the checkbox, the first column and the actions; every other column is a line with its label on one side and its value on the other. -->


            <td v-if="enable_select_deselect_delete" :class="recordClasses.checkboxCell">
              <label :class="recordClasses.checkboxLabel">
                <input :checked="checkedIds.includes(item.id)" @change="toggleCheck(item.id)" type="checkbox" value=""
                  class="w-4 h-4 rounded-sm" />
              </label>
            </td>

            <td v-for="(column, colIndex) in visibleColumns" :style="column?.style" :key="colIndex"
              :data-label="column.field_label" :data-gl-cell="recordRoles[colIndex]?.role"
              :class="[recordClasses.cell, recordCellClass(colIndex, item, index), manyColumns ? 'lg:px-2' : 'lg:px-4']">
              <div :class="[column.field_name === 'action'
                ? ''
                : 'overflow-auto', recordValueClass(colIndex, column, item[column.field_name])]" class=" td_overflow_auto max-h-40 max-w-100">
                <component v-if="column.tdComp" :language="language" :is="forDynCompIs(column.tdComp)" :row="item"
                  :field="column.field_name" :xprops="xprops" :tdProps="column.tdProps"
                  @deleteAction="(payload) => { GetItemLists(); cellAction('deleteAction', item, payload, column) }"
                  @editAction="(payload) => { editAction(item); cellAction('editAction', item, payload, column) }"
                  @generalAction="(payload) => { generalAction(item); cellAction('generalAction', item, payload, column) }"
                  @generalAction1="(payload) => { generalAction1(item); cellAction('generalAction1', item, payload, column) }"
                  @generalAction2="(payload) => { generalAction2(item); cellAction('generalAction2', item, payload, column) }"
                  @cellAction="(action, payload) => cellAction(action, item, payload, column)">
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
        </tbody>
      </table>
    </div>


    <div class="flex items-center justify-between bg-white border-gray-200 dark:text-gray-400 dark:bg-gray-800">
      <TailwindPagination class="mt-3 mb-0" classes="px-4 py-3 sm:px-6" :data="itemLists" :limit="limit" :size="size"
        :align="align" :translation="paginationTranslation" @pagination-change-page="GetItemLists" />
    </div>
  </div>
</template>

<script>
import TailwindPagination from "/src/components/LaravelVuePagination/TailwindPagination.vue";

import GlTextInput from "/src/components/GeneralComponents/GlTextInput.vue";
import GlDropdown from "/src/components/GeneralComponents/GlDropdown.vue";
import GlDateRangePicker from "/src/components/GeneralComponents/GlDateRangePicker.vue";
import GlButton from "/src/components/GeneralComponents/GlButton.vue";
import DynamicConfirmation from "/src/components/GeneralComponents/DynamicConfirmation.vue";

import GlToast from "/src/Stores/toast.js";
// xlsx is loaded on demand inside exportToExcel() to keep it out of the
// eager bundle — see the dynamic import() below.
import print, { triggerPrint } from '/src/print/print.js';
import { recordList } from "/src/components/GeneralComponents/DataTable/recordList.js";

export default {
  mixins: [recordList],
  components: {
    TailwindPagination,
    GlTextInput,
    GlDropdown,
    GlDateRangePicker,
    GlButton,
    DynamicConfirmation,
  },
  props: {
    columns: {
      type: Array,
      required: false,
      default: () => [],
    },

    language: {
      type: Object,
      required: false,
      default: () => { },
    },

    enable_select_deselect_delete: {
      type: Boolean,
      required: false,
      default: true,
    },

    enable_delete: {
      type: Boolean,
      required: false,
      default: true,
    },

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


    data: Array,

    get_item_url: String,
    xprops: Object,
    refreshData: Boolean,
  },
  inject: {
    glDataTablePageOptions: { default: null },
  },
  data() {

    const randomString = this.generateRandomString(6);


    return {
      Random_string: randomString,
      printObj: {
        id: "print_" + randomString,
        popTitle: "",
        extraHead: '<meta charset="UTF-8">,<meta name="viewport"content="width=device-width">,<meta http-equiv="X-UA-Compatible" content="ie=edge">',

        beforeOpenCallback(vue) {


        },
        openCallback(vue) {

          vue.isLoadinPrint = false;


        },
        closeCallback(vue) {

         
          vue.columnVisibility['action'] = true;

          vue.isLoadinPrint = false;

        }
      },
      checkedIds: [],
      dynamicFilters: {},
      dynamicQueryString: {},
      isLoading: false,
      isLoadinPrint: false,
      isOpenColumnVisibility: false,
      isMounted: false,
      limit: 5,
      showDisabled: false,
      size: "default",
      align: "left",
      search: "",
      isDropdownOpen: false,
      itemLists: [],


      columnVisibility: [],

      tableData: [],

      sortField: this.xprops.defaultSortField
        ? this.xprops.defaultSortField
        : this.columns && this.columns.length > 0
          ? this.columns[0].field_name
          : "",

      sortOrder: "desc",

      perPage: 5,
      page: 1,

      // Set when the last data request failed; cleared by the next success.
      error: false,
      errorMessage: "",
      requestSequence: 0,
      applyingState: false,
      lastStateSignature: "",

      // A phone gives each toolbar button a third of the row.
      phoneButtonClass: "max-sm:w-full max-sm:px-1.5 max-sm:text-[13px]",
    };
  },
  emits: ["editAction", "generalAction","generalAction1","generalAction2","checkedIdsAction","cell-action","error","state-change"],
  computed: {
    columns1() {
      return this.columns;
    },

    // The list given to this table, else the one the application provided,
    // else none (the built-in list is used).
    configuredPageOptions() {
      return [this.page_options, this.glDataTablePageOptions].find(
        (options) => Array.isArray(options) && options.length > 0
      ) ?? null;
    },

    pageOptions() {
      return this.configuredPageOptions ?? [5, 10, 20, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];
    },

    // With more than six columns a twelfth each asks for more than the table
    // has: the columns then take the width their content needs and pad less.
    manyColumns() {
      return this.visibleColumns.length > 6;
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

    customFilters() {
      return this.xprops.customFilters;
    },


    visibleColumns() {

      return this.columns.filter(col => this.columnVisibility[col.field_name]);



    },

    hiddenColumnNames() {
      return this.columns
        .filter((col) => this.columnVisibility[col.field_name] === false)
        .map((col) => col.field_name);
    },

    // The columns the sort control offers below lg, where the header row is hidden.
    sortOptions() {
      return this.columns
        .filter((col) => col.sortable)
        .map((col) => ({
          id: col.field_name,
          name: this.sortOptionName(col.field_label),
        }));
    },

    // The record layout below lg draws the columns that are switched on.
    recordColumns() {
      return this.visibleColumns;
    },

    recordHasCheckbox() {
      return this.enable_select_deselect_delete;
    }



  },
  methods: {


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

    closeColumnVisibilityDropdown() {
      this.isOpenColumnVisibility = false;
    },
    toggleColumnVisibilityDropdown() {

      this.isOpenColumnVisibility = !this.isOpenColumnVisibility;
    },


    delayedPrint() {
      this.columnVisibility['action'] = false;
      this.isLoadinPrint = true;

      this.$nextTick(() => {
        triggerPrint(this.printObj, this);
      });
    },

    setDynamicQueryString(queryString) {
      this.dynamicQueryString = queryString;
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



    async deleteSelected() {
      if (this.checkedIds.length <= 0) {
        GlToast.methods.add({
          message:
            this.language?.please_select_at_least_one_item_to_delete ??
            "Please select at least one item to delete",
          type: "error",
          duration: 5000,
        });

        return;
      }

      const ok = await this.$refs.ConfirmationDelete.show({
        title:
          this.language?.title_delete_confirmation ?? "Delete Confirmation",
        message:
          this.language?.message_delete_confirmation ??
          "Are you sure you want to delete the selected items?",
        okButton:
          this.language?.okbutton_delete_confirmation ?? "Yes, delete it",
        cancelButton:
          this.language?.cancelbutton_delete_confirmation ?? "Cancel",
        hasLoading: true,
      });

      if (ok) {


        this.$refs.ConfirmationDelete.showLoading();

        this.isLoading = true;

        
        /*
        for (const id of this.checkedIds) {
         
          await axios
            .delete(`${this.xprops.route}/${id}`)
            .then(() => {


            })
            .catch((error) => {

              console.log(`Error deleting item with ID ${id}:`, error);
            });

        }

        */


        const results = await Promise.allSettled(
             this.checkedIds.map(id => axios.delete(`${this.xprops.route}/${id}`))
        );

        const failures = results
          .map((result, index) => ({ result, id: this.checkedIds[index] }))
          .filter(({ result }) => result.status === 'rejected');

        this.checkedIds = [];

        this.$refs.ConfirmationDelete.hideLoading();

        if (failures.length === 0) {
          GlToast.methods.add({
            message:
              this.language?.selected_items_deleted_successfully ??
              "Selected items deleted successfully.",
            type: "success",
            duration: 5000,
          });
        } else {
          const reason = failures[0].result.reason?.response?.data?.message;
          const deleted = results.length - failures.length;
          GlToast.methods.add({
            message:
              `${deleted} of ${results.length} deleted. Not deleted: #${failures.map(({ id }) => id).join(', #')}.` +
              (reason ? ` ${reason}` : ''),
            type: "error",
            duration: 10000,
          });
        }

        this.GetItemLists();
      } else {
        return;
      }
    },

    toggleSelectAll() {
      this.checkedIds = this.itemLists.data.map((item) => item.id);
      this.$emit('checkedIdsAction', this.checkedIds);
    },

    toggleDeselectAll() {
      this.checkedIds = [];
      this.$emit('checkedIdsAction', this.checkedIds);
    },

    toggleCheck(id) {
      if (this.checkedIds.includes(id)) {
        this.checkedIds = this.checkedIds.filter((item) => item !== id);
      } else {
        this.checkedIds.push(id);
      }

      this.$emit('checkedIdsAction', this.checkedIds);
    },

    editAction(data) {
      this.$emit("editAction", data);
    },

    generalAction(data) {
      this.$emit("generalAction", data);
    },
    generalAction1(data) {
      this.$emit("generalAction1", data);
    },
    generalAction2(data) {
      this.$emit("generalAction2", data);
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
        ...this.dynamicFilters,
        ...this.dynamicQueryString,
      };

      this.emitStateChange();

      // Only the latest request may update the table, so a slow earlier
      // response can't overwrite the result of a newer search or filter.
      const requestId = ++this.requestSequence;

      axios
        .get(this.xprops.route_get_data, { params })
        .then((response) => {
          if (requestId !== this.requestSequence) {
            return;
          }
          this.itemLists = response.data;
          this.closeRecords();
          this.error = false;
          this.errorMessage = "";
          this.isLoading = false;
        })
        .catch((error) => {
          if (requestId !== this.requestSequence) {
            return;
          }
          this.error = true;
          this.errorMessage = error?.response?.data?.message || error?.message || "";
          this.isLoading = false;
          this.$emit("error", error);
        });
    },

    retry() {
      this.GetItemLists(this.page);
    },

    // Every cell event, with whatever the cell sent along. Cells can also emit
    // their own named actions: emit('cellAction', 'restart', payload).
    cellAction(action, row, payload, column) {
      this.$emit("cell-action", { action, row, payload, field: column?.field_name });
    },

    /**
     * The table's current view, for saved views or URL sync:
     * { search, filters, sort, direction, perPage, page, hiddenColumns }.
     */
    getState() {
      return {
        search: this.search ?? "",
        filters: JSON.parse(JSON.stringify(this.dynamicFilters || {})),
        sort: this.sortField ?? "",
        direction: this.sortOrder ?? "desc",
        perPage: this.perPage,
        page: this.page,
        hiddenColumns: [...this.hiddenColumnNames],
      };
    },

    /**
     * Apply a (partial) state from getState() and reload once. Keys that are
     * left out keep their current value.
     */
    setState(state = {}) {
      if (!state || typeof state !== "object") {
        return;
      }

      // Hold back the perPage / filter watchers so the changes below cause
      // one request instead of one per field.
      this.applyingState = true;

      if ("search" in state) {
        this.search = state.search ?? "";
      }
      if ("filters" in state) {
        this.dynamicFilters = { ...(state.filters || {}) };
      }
      if (state.sort) {
        this.sortField = state.sort;
      }
      if (state.direction === "asc" || state.direction === "desc") {
        this.sortOrder = state.direction;
      }
      if (state.perPage) {
        this.perPage = this.allowedPerPage(Number(state.perPage) || this.perPage);
      }
      if (Array.isArray(state.hiddenColumns)) {
        this.columns.forEach((col) => {
          this.columnVisibility[col.field_name] = !state.hiddenColumns.includes(col.field_name);
        });
      }

      const page = Number(state.page) > 0 ? Number(state.page) : 1;

      this.$nextTick(() => {
        this.applyingState = false;
        this.GetItemLists(page);
      });
    },

    // A size above the largest one of a configured list (a view saved
    // before the list was shortened) becomes that largest one.
    allowedPerPage(value) {
      if (!this.configuredPageOptions) {
        return value;
      }
      const largest = Math.max(...this.configuredPageOptions.map(Number));
      return Number(value) > largest ? largest : value;
    },

    emitStateChange() {
      if (this.isLoadinPrint) {
        return;
      }
      const state = this.getState();
      const signature = JSON.stringify(state);
      if (signature !== this.lastStateSignature) {
        this.lastStateSignature = signature;
        this.$emit("state-change", state);
      }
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
      this.sortField =
        this.columns && this.columns.length > 0
          ? this.columns[0].field_name
          : "";
      this.sortOrder = "asc";
      this.page = 1;
      this.GetItemLists(this.page);
    },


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




  },

  mounted() {

    this.columns.forEach(col => {

      this.columnVisibility[col.field_name] = true;

    });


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
      const allowed = this.allowedPerPage(value);
      if (allowed !== value) {
        // Runs this watcher again with the allowed size.
        this.perPage = allowed;
        return;
      }
      if (this.applyingState) {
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

    dynamicFilters: {
      handler(newFilters) {
        if (this.applyingState) {
          return;
        }

        this.GetItemLists();
      },
      deep: true,
    },

    hiddenColumnNames() {
      if (this.isMounted) {
        this.emitStateChange();
      }
    }

  },
  directives: {
    print,
  },
};
</script>

<style scoped>
@media print {
  

  @page { size: auto !important; margin: 20px 20px 20px 20px;  }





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

           tfoot { display: table-footer-group; }
            .no-print { display: none !important; }
            html, body { width: 210mm; height: 297mm; }
             .page { page-break-after: always; }

        td { white-space: normal !important; word-wrap: break-word; }
        table { table-layout: fixed; }

        td > div > div
        {
          white-space: normal !important; word-wrap: break-word !important;
        }


  
}
</style>