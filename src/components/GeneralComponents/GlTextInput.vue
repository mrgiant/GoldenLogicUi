<script setup>
import { computed, onMounted, ref, watch } from "vue";

const props = defineProps({
    is_required: {
        type: Boolean,
        default: false,
    },

    show: {
        type: Boolean,
        default: false,
    },

    error_message: {
        type: String,
        default: "",
    },


    modelValue: {
        type: [String, Number],
        default: "",
    },

    type: {
        type: String,
        default: "text",
    },
    field_name: {
        type: String,
        default: "",
    },

    label_name: {
        type: String,
        default: "",
    },

    description: {
        type: String,
        default: "",
    },

    placeholder: {
        type: String,
        default: "",
    },
    minlength: {
        type: String,
        default: null,
    },
    maxlength: {
        type: String,
        default: null,
    },

    // Passed to the input as they are, and left off it when not given:
    // inputmode picks the keyboard a phone shows, autocomplete what the
    // browser offers to fill in.
    inputmode: {
        type: String,
        default: null,
    },
    autocomplete: {
        type: String,
        default: null,
    },

    input_class: {
        type: String,
        default: "",
    },
    container_class: {
        type: String,
        default: "",
    },

    inputGroupType: {
        type: String,
        default: "",
    },

    inputGroupText: {
        type: String,
        default: "",
    },

    disabled: {
        type: Boolean,
        default: false,
    },

    // type="password" only: an eye button that shows / hides what was typed.
    password_toggle: {
        type: Boolean,
        default: false,
    },
    show_password_label: {
        type: String,
        default: "Show password",
    },
    hide_password_label: {
        type: String,
        default: "Hide password",
    },

});

const emit = defineEmits(["update:modelValue", "keydown", "blur-sm","keyup","input"]);

const input = ref(null);

const hasPasswordToggle = computed(() => props.password_toggle && props.type === "password");
const passwordVisible = ref(false);
const inputType = computed(() => (hasPasswordToggle.value && passwordVisible.value ? "text" : props.type));


onMounted(() => {
    if (input.value !== null && input.value.hasAttribute("autofocus")) {
        input.value.focus();
    }


});






// Keep what was typed even when nothing binds v-model (e.g. a plain Blade form):
// a re-render, such as the password eye switching the type, must not wipe it.
const typedValue = ref(props.modelValue);
watch(() => props.modelValue, (value) => { typedValue.value = value; });

const proxyValue = computed({

    get() {
        return typedValue.value;
    },
    set(newValue) {
        typedValue.value = newValue;
        emit("update:modelValue", newValue);


    }


});




defineExpose({ focus: () => input.value.focus() });
</script>

<template>
    <div :class="field_name" v-if="show">
       
        <label v-if="label_name" class="gl-label-form">{{ label_name }}</label>

        <p class="mt-1 text-gray-900 dark:text-white">
            {{
                type == "password"
                    ? modelValue.replace(/./g, "*")
                    : modelValue
            }}
        </p>

        <hr class="opacity-100! bg-gray-200 border-0 dark:bg-gray-700" />
    </div>

    <div :class="{
        [field_name]: field_name && field_name !== '',
        [container_class]: container_class && container_class !== ''
    }" v-if="!show">
        <label v-if="label_name" :class="{
            'gl-label-form': error_message == '',
            'gl-label-form-invalid': error_message !== '',
            required: is_required,
        }" :for="field_name">{{ label_name }}</label>

        <div v-if="inputGroupType" class="flex items-center">

            <label v-if="inputGroupType=='prepend'" v-html="inputGroupText"
                class="h-10 z-10 inline-flex items-center shrink-0 px-4  text-sm font-medium text-center text-gray-500 bg-gray-100 border border-gray-300 dark:text-gray-400 rounded-s-lg focus:outline-hidden dark:bg-gray-700 dark:border-gray-600">

            </label>

            <div class="relative w-full">

                <input :minlength="minlength" :maxlength="maxlength" :inputmode="inputmode" :autocomplete="autocomplete" class="rtl:text-right rounded-none!" :required="is_required"
                    :name="field_name" :id="field_name" :disabled="disabled"



                    :class="{
                        'gl-input-form': error_message == '',
                        'gl-input-form-invalid': error_message !== '',
                        [input_class]: input_class && input_class !== '',
                        'border-e-0! rounded-s-lg!': inputGroupType == 'append',
                        'border-s-0! rounded-e-lg!': inputGroupType == 'prepend',
                        'opacity-70 cursor-not-allowed bg-gray-100 dark:bg-gray-700': disabled
                    }" :type="type" v-model="proxyValue" @keydown="$emit('keydown', $event)" @keyup="$emit('keyup', $event)"    @blur="$emit('blur-sm', $event)" @input="$emit('input', $event)"
                    ref="input" :placeholder="placeholder" />


            </div>

            <label v-if="inputGroupType=='append'" v-html="inputGroupText"
                class="h-10 z-10 inline-flex items-center shrink-0 px-4  text-sm font-medium text-center text-gray-500 bg-gray-100 border border-gray-300 dark:text-gray-400 rounded-e-lg focus:outline-hidden dark:bg-gray-700 dark:border-gray-600">

            </label>

        </div>






        <div v-if="inputGroupType==''" :class="{ relative: hasPasswordToggle }">
            <input :minlength="minlength" :maxlength="maxlength" :inputmode="inputmode" :autocomplete="autocomplete" class="rtl:text-right"
                :required="is_required" :name="field_name" :id="field_name" :disabled="disabled" :class="{
                    'gl-input-form': error_message == '',
                    'gl-input-form-invalid': error_message !== '',
                    [input_class]: input_class && input_class !== '',
                    'opacity-70 cursor-not-allowed bg-gray-100 dark:bg-gray-700': disabled,
                    'pe-10!': hasPasswordToggle

                }" :type="inputType" v-model="proxyValue" @keydown="$emit('keydown', $event)" @keyup="$emit('keyup', $event)" @blur="$emit('blur-sm', $event)" @input="$emit('input', $event)"
                ref="input" :placeholder="placeholder" />

            <button v-if="hasPasswordToggle" type="button" data-password-toggle
                class="absolute inset-y-0 end-0 flex items-center px-3 text-gray-500 hover:text-gray-700 focus:outline-hidden focus-visible:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 cursor-pointer"
                :aria-label="passwordVisible ? hide_password_label : show_password_label"
                :title="passwordVisible ? hide_password_label : show_password_label"
                :aria-pressed="passwordVisible ? 'true' : 'false'" :aria-controls="field_name || undefined"
                @click="passwordVisible = !passwordVisible">
                <svg v-if="!passwordVisible" class="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                </svg>
                <svg v-else class="w-5 h-5" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
                </svg>
            </button>
        </div>

        <span class="gl-span-form-error">{{ error_message }}</span>

        <small class="block mt-1 text-sm font-normal leading-5 text-gray-500">
            {{ description }}
        </small>
    </div>
</template>
