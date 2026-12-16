<template>



     <!-- The box the All button is placed in. It carries the space under the underline bar, so the button is as high as the bar and no higher. For pills it adds no space of its own, also inside a space-y parent. -->
     <div :class="isUnderline ? 'relative min-w-0 mb-4' : 'mb-0'">
     <!-- The underline bar stays one row on a phone and scrolls sideways, instead of wrapping into rows. The room for the All button is a box after the last tab (::after), which every browser counts in what can be scrolled; end padding is not counted everywhere. -->
     <ul ref="tabList" role="tablist" class="flex flex-row mb-0 list-none text-gray-500 dark:text-gray-400" :class="[isUnderline ? 'flex-nowrap overflow-x-auto overflow-y-hidden [scrollbar-width:none] lg:flex-wrap gap-1 px-2 bg-white border border-gray-200 rounded-xl dark:bg-gray-900 dark:border-gray-700' : 'flex-wrap gap-2 pt-3 pb-4', tabsOverflow ? 'max-lg:after:shrink-0 max-lg:after:w-18' : '', tabsWrapperClass]">
          <li
            v-for="(tab, index) in tabs"
            :key="tab.title"
            role="presentation"
            @click="selectedTitle = tab.title"
            class="-mb-px text-center"
            :class="{
              'flex-auto ': autoFlexTabs && !isUnderline,
              'shrink-0 whitespace-nowrap': isUnderline,
            }"
          >


            <a
               :id="tabId(index)"
               role="tab"
               :aria-selected="selectedTitle === tab.title ? 'true' : 'false'"
               :aria-controls="panelId"
               :tabindex="isTabFocusable(tab, index) ? 0 : -1"
               @keydown="onTabKeydown($event, index)"
               :class="tabClasses(tab)"
              class="block leading-normal tabs_buttons"
            >
              <span
                v-if="tab.icon && isSvgIcon(tab.icon)"
                class="inline-flex items-center justify-center me-2 align-middle"
                v-html="tab.icon"
              ></span>
              <i v-else-if="tab.icon" :class="tab.icon" class="me-2 text-sm"></i>{{ tab.title }}
              <span
                v-if="tab.badge !== undefined && tab.badge !== null && tab.badge !== ''"
                class="inline-flex items-center px-2 py-0.5 ms-2 text-[11px] font-semibold rounded-full align-middle"
                :class="selectedTitle === tab.title && !isUnderline ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200'"
              >{{ tab.badge }}</span>
            </a>
          </li>
        </ul>

        <!-- Below lg a row wider than the bar scrolls sideways with no scrollbar: All lists every tab. It fades in over the row, from the side the row runs under. -->
        <button
          v-if="isUnderline && tabsOverflow"
          ref="allTabsButton"
          type="button"
          aria-haspopup="dialog"
          :aria-expanded="allTabsOpen ? 'true' : 'false'"
          :aria-label="allTabsTitle"
          class="absolute inset-y-px end-px z-10 inline-flex items-center gap-1 ps-7 pe-3 text-sm font-bold text-gray-900 cursor-pointer rounded-e-[11px] bg-linear-to-r from-transparent to-white to-[18px] rtl:bg-linear-to-l lg:hidden dark:text-white dark:to-gray-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary dark:focus-visible:ring-primaryDark"
          @click="openAllTabs"
        >
          {{ allTabsLabel }}
          <svg class="w-4 h-4" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
          </svg>
        </button>
     </div>

     <!-- Mounted on first use: a closed dialog that mounts releases the page scroll lock another open dialog holds. -->
     <GlModal
       v-if="isUnderline && allTabsMounted"
       :is_open="allTabsOpen"
       :title="allTabsTitle"
       max_width="max-w-md"
       bodyClass="p-3"
       :hide_model_footer="true"
       @closeModal="allTabsOpen = false"
     >
       <template #body>
         <div class="grid grid-cols-2 gap-1.5">
           <GLButton
             v-for="tab in tabs"
             :key="tab.title"
             type="button"
             button_type="light"
             :icon="tab.icon && !isSvgIcon(tab.icon) ? tab.icon : ''"
             :svg_icon="tab.icon && isSvgIcon(tab.icon) ? tab.icon : ''"
             :aria-current="selectedTitle === tab.title ? 'true' : undefined"
             :title="tab.title"
             :classes="allTabsItemClasses(tab)"
             @click="chooseTab(tab)"
           >
             <!-- A title wider than its item goes onto a second line; the item grows with it. -->
             <span class="min-w-0 leading-tight text-start wrap-break-word">{{ tab.title }}</span>
             <span
               v-if="tab.badge !== undefined && tab.badge !== null && tab.badge !== ''"
               class="inline-flex items-center px-2 py-0.5 ms-auto shrink-0 text-[11px] font-semibold text-gray-700 bg-gray-100 rounded-full dark:bg-gray-700 dark:text-gray-200"
             >{{ tab.badge }}</span>
           </GLButton>
         </div>
       </template>
     </GlModal>



    <div
      v-show="selectedTitle"
      class="relative flex flex-col w-full min-w-0 mb-6 wrap-break-word  rounded-[20px]  border border-gray-200 dark:border-gray-700 "
    >
      <!-- Below 640px 8px at the sides instead of 16px: what a tab holds brings padding of its own. -->
      <div class="flex-auto px-4 py-5 max-sm:px-2 max-sm:py-3">
        <div
          :id="panelId"
          role="tabpanel"
          :aria-labelledby="selectedIndex >= 0 ? tabId(selectedIndex) : undefined"
          tabindex="0"
          class="tab-content tab-space"
        >
          <slot />
        </div>
      </div>
    </div>

</template>

<script setup>

import { defineProps, defineEmits, useSlots,onMounted,onBeforeUnmount,Comment,ref, provide, watch, computed, nextTick } from 'vue';
import { nextGlId } from './useGlFocusTrap.js';
import GlModal from './GlModal.vue';
import GLButton from './GLButton.vue';

const props = defineProps({
  autoFlexTabs: {
    type: Boolean,
    default: true,
  },
  tabsWrapperClass: {
    type: String,
    default: '',
  },
  activeTab: {
    type: String,
    default: '',
  },
  // 'pills' (the default) draws each tab as a button; 'underline' draws a
  // single bar with a line under the selected tab, for pages with many tabs.
  variant: {
    type: String,
    default: 'pills',
  },
  // Keep a tab's content mounted once it has been opened, so coming back to
  // it does not reload it or lose its page, search and scroll.
  keepAlive: {
    type: Boolean,
    default: false,
  },
  // Underline only: the button that lists every tab when the row is wider
  // than the bar, and the title of that list.
  allTabsLabel: {
    type: String,
    default: 'All',
  },
  allTabsTitle: {
    type: String,
    default: 'All tabs',
  },
});
const emit = defineEmits(['TabChange']);
const slots = useSlots();

//const tabs = ref(slots.default().map((tab) => tab.props));

// Filter out Comment vnodes (produced by v-if=false) before reading props
const tabs = ref(
    (slots.default?.() ?? [])
        .filter(vnode => vnode.type !== Comment && vnode.props !== null)
        .map(vnode => vnode.props)
);

const isSvgIcon = (val) =>
  typeof val === 'string' && /<\s*(svg|path|g|circle|rect)\b/i.test(val);



const selectedTitle = ref("");

provide('selectedTitle', selectedTitle);
provide('glTabsKeepAlive', computed(() => props.keepAlive));

const isUnderline = computed(() => props.variant === 'underline');

const tabClasses = (tab) => {
  const selected = selectedTitle.value === tab.title;

  if (isUnderline.value) {
    return [
      'px-3 pt-3.5 pb-3 text-sm border-b-[3px] cursor-pointer',
      selected
        ? 'font-bold text-gray-900 border-primary dark:text-white dark:border-primaryDark'
        : 'font-medium border-transparent hover:text-gray-900 hover:border-gray-300 dark:hover:text-white dark:hover:border-gray-600',
    ];
  }

  return [
    'px-5 py-3 text-xs font-bold rounded-xl',
    selected
      ? 'text-white  bg-primary dark:bg-primaryDark'
      : ' bg-gray-50 dark:bg-gray-900  hover:text-gray-900 hover:bg-gray-100  dark:hover:bg-gray-800 dark:hover:text-white border border-gray-300 dark:border-gray-700 hover:border-primary dark:hover:border-primaryDark',
  ];
};

// ARIA wiring: one tabpanel, labelled by whichever tab is selected.
const uid = nextGlId("gl-tabs");
const panelId = `${uid}-panel`;
const tabId = (index) => `${uid}-tab-${index}`;
const tabList = ref(null);

const selectedIndex = computed(() => tabs.value.findIndex((tab) => tab.title === selectedTitle.value));

// Roving tabindex: only the selected tab (or the first one when none is
// selected yet) is in the page tab order; arrows move between the others.
const isTabFocusable = (tab, index) =>
  selectedIndex.value >= 0 ? tab.title === selectedTitle.value : index === 0;

const focusTab = (index) => {
  const tab = tabs.value[index];
  if (!tab) return;
  selectedTitle.value = tab.title;
  document.getElementById(tabId(index))?.focus();
};

const onTabKeydown = (event, index) => {
  const count = tabs.value.length;
  if (count === 0) return;

  const isRtl = tabList.value ? getComputedStyle(tabList.value).direction === 'rtl' : false;
  const next = isRtl ? 'ArrowLeft' : 'ArrowRight';
  const previous = isRtl ? 'ArrowRight' : 'ArrowLeft';

  let target = null;
  if (event.key === next) {
    target = (index + 1) % count;
  } else if (event.key === previous) {
    target = (index - 1 + count) % count;
  } else if (event.key === 'Home') {
    target = 0;
  } else if (event.key === 'End') {
    target = count - 1;
  } else if (event.key === 'Enter' || event.key === ' ') {
    target = index;
  }

  if (target === null) return;
  event.preventDefault();
  focusTab(target);
};

// Utility to convert titles to slugs
const slugify = (text) => {
  return text.trim().toLowerCase().replace(/\s+/g, '-');
};


// Set while this component is the one writing the hash.
//
// Assigning window.location.hash makes the browser fire hashchange on a later
// task, and this component listens for it — so its own write came back in as if
// somebody had navigated, and TabChange was emitted a second time, late. Work
// that a consumer ties to the event (flushing an input before its panel
// unmounts, re-binding a plugin) then ran against a DOM that had already moved
// on.
let writingHash = false;

const handleTabChange = (newTitle) => {

 const slug = slugify(newTitle);
  const nextHash = encodeURIComponent(slug);

  // Only flag when a hashchange is actually coming: assigning the value it
  // already holds fires nothing, and a flag left standing would swallow the
  // next genuine navigation instead.
  if (window.location.hash.replace('#', '') !== nextHash) {
    writingHash = true;
    window.location.hash = nextHash;
  }

  emit('TabChange', newTitle);
};

// Method to programmatically change tabs
const setActiveTab = (title) => {

    if (typeof title !== 'string') return;
  const tab = tabs.value.find((tab) => tab.title === title);
  if (tab) {
    selectedTitle.value = title;
  }
};

defineExpose({
  setActiveTab,
});


const updateTabFromHash = () => {
  // Our own write, echoing back. The tab is already the one in the hash, so
  // there is nothing to do and re-entering here would emit TabChange twice.
  if (writingHash) {
    writingHash = false;
    return;
  }

  const hash = decodeURIComponent(window.location.hash.replace('#', ''));

  const tab = tabs.value.find((tab) => slugify(tab.title) === hash);
  if (tab) {
    selectedTitle.value = tab.title;
  }
  else {
   // selectedTitle.value = tabs.value[0].title;
    //emit('TabChange', tabs.value[0].title);
  }
};




// The list of every tab, for an underline bar whose row is wider than the bar.
const tabsOverflow = ref(false);
const allTabsOpen = ref(false);
const allTabsMounted = ref(false);
const allTabsButton = ref(null);
let tabsObserver = null;

/**
 * Scrolls a sideways-scrolling tab bar until the selected tab shows, so a
 * tab opened from the address (#activity, say) isn't hidden off the edge.
 */
const revealSelectedTab = () => {
  const list = tabList.value;
  const tab = list?.querySelector('[aria-selected="true"]');

  if (!tab || list.scrollWidth <= list.clientWidth) {
    return;
  }

  const listBox = list.getBoundingClientRect();
  const tabBox = tab.getBoundingClientRect();

  // The All button lies over the end of the bar: a tab under it does not show.
  const covered = allTabsButton.value?.offsetWidth ?? 0;
  const isRtl = getComputedStyle(list).direction === 'rtl';
  const left = listBox.left + (isRtl ? covered : 0);
  const right = listBox.right - (isRtl ? 0 : covered);

  if (tabBox.left < left || tabBox.right > right) {
    list.scrollLeft += isRtl ? tabBox.right - right + 16 : tabBox.left - left - 16;
  }
};

/**
 * Tells whether the underline row is wider than its bar. From lg up the row
 * wraps, so it never is.
 */
const measureTabsOverflow = () => {
  const list = tabList.value;

  if (!list || !isUnderline.value) {
    return;
  }

  const first = list.firstElementChild;
  const last = list.lastElementChild;

  // No tabs, or a bar that is not shown: nothing overflows.
  if (!first || !last || !list.clientWidth) {
    tabsOverflow.value = false;

    return;
  }

  // Measured from the first tab to the last one, not from scrollWidth: browsers
  // disagree on what counts in it at the end of a row.
  const firstBox = first.getBoundingClientRect();
  const lastBox = last.getBoundingClientRect();
  const edge = parseFloat(getComputedStyle(list).paddingInlineStart) || 0;
  const row = Math.max(firstBox.right, lastBox.right) - Math.min(firstBox.left, lastBox.left) + 2 * edge;

  tabsOverflow.value = row > list.clientWidth + 0.5;
};

const openAllTabs = () => {
  allTabsMounted.value = true;
  allTabsOpen.value = true;
};

const allTabsItemClasses = (tab) => [
  'w-full min-w-0 h-auto! min-h-10 justify-start! focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-primaryDark [&_svg]:w-4 [&_svg]:h-4',
  selectedTitle.value === tab.title ? 'font-bold! border-primary! dark:border-primaryDark!' : '',
].join(' ');

const chooseTab = (tab) => {
  allTabsOpen.value = false;

  if (selectedTitle.value === tab.title) {
    // The selection does not change, so nothing else scrolls the bar to this tab.
    nextTick(revealSelectedTab);
  }

  selectedTitle.value = tab.title;
};

watch(selectedTitle, (newTitle) => {
  handleTabChange(newTitle);
  nextTick(revealSelectedTab);
});

// The All button takes room at the end of the bar, so the open tab may now lie under it.
watch(tabsOverflow, () => nextTick(revealSelectedTab));

// Parent-driven updates via :activeTab prop
watch(() => props.activeTab, (newTitle) => {
  if (newTitle && newTitle !== selectedTitle.value) {
    setActiveTab(newTitle);
  }
});


onMounted(() => {
  updateTabFromHash();
  // If hash didn't resolve a tab, fall back to the activeTab prop
  if (!selectedTitle.value && props.activeTab) {
    setActiveTab(props.activeTab);
  }
  window.addEventListener('hashchange', updateTabFromHash);
  window.addEventListener('resize', measureTabsOverflow);
  // The bar also changes width with no window resize, when a side menu opens or closes.
  if (typeof ResizeObserver !== 'undefined' && tabList.value) {
    tabsObserver = new ResizeObserver(measureTabsOverflow);
    tabsObserver.observe(tabList.value, { box: 'border-box' });
  }
  nextTick(measureTabsOverflow);
});

onBeforeUnmount(() => {
  window.removeEventListener('hashchange', updateTabFromHash);
  window.removeEventListener('resize', measureTabsOverflow);
  tabsObserver?.disconnect();
});




</script>

<style scoped></style>
