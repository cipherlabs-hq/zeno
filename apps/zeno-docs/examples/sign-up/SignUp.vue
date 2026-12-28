<script setup lang="ts">
defineProps<{ email?: string; error?: string }>();
</script>

<template>
  <form class="zeno-stack" action="/sign-up" method="post">
    <div class="zeno-field">
      <label class="zeno-label" for="email" data-required>Email</label>
      <input
        class="zeno-input"
        id="email"
        name="email"
        type="email"
        autocomplete="email"
        required
        :value="email"
        :aria-invalid="error ? 'true' : undefined"
        :aria-describedby="error ? 'email-error' : undefined"
      />
      <p v-if="error" class="zeno-field-error" id="email-error">{{ error }}</p>
    </div>
    <label class="zeno-choice">
      <input class="zeno-checkbox" type="checkbox" name="updates" />
      Send me product updates
    </label>
    <div>
      <button class="zeno-button">Create account</button>
    </div>
  </form>
</template>
