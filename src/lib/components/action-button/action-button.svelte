<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    onclick: () => void;
    disabled?: boolean;
    variant?: "primary" | "ghost";
    children: Snippet;
  }

  const { onclick, disabled = false, variant = "primary", children }: Props = $props();

  const variantClass = $derived(
    variant === "primary"
      ? "bg-accent text-font-white hover:bg-accent-hover"
      : "border border-neutral-700 text-neutral-200 hover:border-accent-soft",
  );
</script>

<button
  type="button"
  class="h-control px-4 text-sm transition-colors disabled:opacity-40 {variantClass}"
  {disabled}
  {onclick}
>
  {@render children()}
</button>
