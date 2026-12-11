<script lang="ts">
	import { createEventDispatcher } from 'svelte';

	const dispatch = createEventDispatcher<{
		close: void;
	}>();

	// The card sizes itself to this width; its content only fills, never sets, the width.
	export let width = 'max-w-2xl';

	function handleBackdropClick() {
		dispatch('close');
	}

	function handleContentClick(event: Event) {
		event.stopPropagation();
	}

	function handleKeydown(event: KeyboardEvent) {
		if (event.key === 'Escape') {
			dispatch('close');
		}
	}
</script>

<div 
	class="fixed inset-0 bg-black/30 dark:bg-black/50 overflow-y-auto h-full w-full z-50 flex items-center justify-center p-4" 
	on:click={handleBackdropClick}
	on:keydown={handleKeydown}
	role="dialog"
	aria-modal="true"
	tabindex="-1"
>
	<!-- svelte-ignore a11y-click-events-have-key-events -->
	<!-- svelte-ignore a11y-no-noninteractive-element-interactions -->
	<div 
		class="relative mx-auto w-full {width} bg-white dark:bg-gray-800 rounded-lg shadow-lg" 
		on:click={handleContentClick}
		role="document"
	>
		<slot />
	</div>
</div>
