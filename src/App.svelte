<script lang="ts">
  import { Minus, Plus, RotateCcw } from "@lucide/svelte";
  import ActionButton from "@lib/components/action-button/action-button.svelte";
  import AppShell from "@lib/components/app-shell/app-shell.svelte";
  import { APP_NAME } from "@consts/app";
  import { formatNumber } from "@helpers/format-number";
  import { counterStore, decrement, increment, reset } from "@stores/counter-store.svelte";

  const formatted = $derived(formatNumber(counterStore.value));
</script>

<AppShell title={APP_NAME}>
  <section class="flex flex-col gap-6">
    <p class="text-sm text-neutral-400">
      Base single-page app shell. Replace this panel with the first real feature.
    </p>
    <p class="text-4xl tabular-nums">{formatted}</p>
    <div class="flex gap-2">
      <ActionButton onclick={decrement}>
        <span class="flex items-center gap-2"><Minus size={16} aria-hidden="true" />Decrease</span>
      </ActionButton>
      <ActionButton onclick={increment}>
        <span class="flex items-center gap-2"><Plus size={16} aria-hidden="true" />Increase</span>
      </ActionButton>
      <ActionButton variant="ghost" onclick={reset}>
        <span class="flex items-center gap-2"><RotateCcw size={16} aria-hidden="true" />Reset</span>
      </ActionButton>
    </div>
  </section>
</AppShell>
