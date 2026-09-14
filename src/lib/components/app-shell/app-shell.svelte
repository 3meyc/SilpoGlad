<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    title: string;
    children: Snippet;
  }

  const { title, children }: Props = $props();
</script>

<div class="flex min-h-full flex-col">
  <header class="border-b border-neutral-800 px-6 py-4">
    <h1 class="text-lg font-semibold tracking-wide">{title}</h1>
  </header>
  <main class="flex-1 px-6 py-6">
    {@render children()}
  </main>
</div>
