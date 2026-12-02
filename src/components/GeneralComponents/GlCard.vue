<template>
  <div  :class="cardClass">
    <div
      class="bg-white border rounded-lg  shadow-default dark:bg-gray-900 dark:border-gray-700"
    >
      <div v-if="$slots.header" class="px-3 py-4 border-b  dark:border-gray-700">
        <h3 class="font-semibold text-black dark:text-white">
          <slot name="header"></slot>
        </h3>
      </div>




      <!--
        12px below 640px instead of 24px: a card often sits inside a tab panel and holds cards of its own.
        Written as max-sm so that from 640px up body_class overrides the padding exactly as before.
      -->
      <div v-if="$slots.body" class="p-6 max-sm:p-3" :class="bodyClass">
        <slot name="body"></slot>
      </div>
    </div>
  </div>
</template>



<script setup>
import { computed } from 'vue';



const props = defineProps({
   

  class: {
        type: String,
        default: "",
    },
    body_class: {
        type: String,
        default: "",
    },

   

   
});



const cardClass = computed(() => {

        return props.class;
     
    });

    const bodyClass = computed(() => {

         return props.body_class;

});





</script>



<style scoped></style>
