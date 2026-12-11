<script lang="ts">
	import { garmApi, type ProviderTarget } from '$lib/api/client.js';
	import { t } from '$lib/i18n';

	// Provider name comes from the surrounding form. The picker only renders when
	// the provider publishes a target list, so a plain provider keeps the old
	// free-form extra specs editor.
	export let provider: string;
	export let extraSpecs: string;
	export let osArch: string = 'amd64';
	// The pool image field. Left alone when it already has a value.
	export let image: string = '';

	let targets: ProviderTarget[] = [];
	let loading = false;
	let loadedFor = '';
	let imageRepository = '';
	// Set when the provider could not be asked for targets, for example because
	// the service token is missing or rejected.
	let problem = '';
	let imageTag = '';
	// What this component put into the image field, so it can take it back.
	let filledImage = '';

	$: if (!provider) {
		targets = [];
		problem = '';
		loading = false;
		loadedFor = '';
		imageRepository = '';
		imageTag = '';
		if (filledImage !== '' && image === filledImage) {
			image = '';
		}
		filledImage = '';
	} else if (provider !== loadedFor) {
		loadedFor = provider;
		void load(provider);
	}

	async function load(name: string) {
		loading = true;
		targets = [];
		problem = '';
		try {
			const info = await garmApi.listProviderTargets(name);
			if (name === loadedFor) {
				targets = info.targets ?? [];
				problem = info.problem ?? '';
				imageRepository = info.image_repository ?? '';
				imageTag = info.image_tag ?? '';
				fillImage();
			}
		} catch (error) {
			// The endpoint is admin-only. A pool manager without admin rights has
			// no picker, and an error they cannot fix would only confuse them.
			const status = (error as { status?: number }).status;
			if (name === loadedFor && status !== 401 && status !== 403) {
				// Any other failure must be visible: otherwise the picker just
				// disappears and the user cannot tell why.
				problem = error instanceof Error ? error.message : String(error);
			}
			targets = [];
		} finally {
			if (name === loadedFor) {
				loading = false;
			}
		}
	}

	// Fill the image field with the repository the provider expects, but only when
	// it is empty or still holds what we filled. Never overwrite a typed value.
	function fillImage() {
		if (!imageRepository) {
			return;
		}
		if (image === '' || image === filledImage) {
			filledImage = imageRepository;
			image = imageRepository;
		}
	}

	$: selection = selectionOf(extraSpecs);
	$: profiles = profileGroups(targets);
	$: options = new Set([
		...profiles.map((group) => `profile:${group.profile}`),
		...targets.map((node) => `node:${node.id}`)
	]);
	$: staleSelection = selection !== '' && !options.has(selection);

	function selectionOf(specs: string): string {
		try {
			const parsed = JSON.parse(specs || '{}') ?? {};
			if (typeof parsed.target_id === 'string' && parsed.target_id) {
				return `node:${parsed.target_id}`;
			}
			if (typeof parsed.profile === 'string' && parsed.profile) {
				return `profile:${parsed.profile}`;
			}
		} catch {
			// Mid-edit JSON. Keep the picker on "not specified".
		}
		return '';
	}

	function profileGroups(nodes: ProviderTarget[]) {
		const counts = new Map<string, number>();
		for (const node of nodes) {
			if (!node.profile || node.status !== 'online') continue;
			counts.set(node.profile, (counts.get(node.profile) ?? 0) + 1);
		}
		return [...counts.entries()]
			.map(([profile, online]) => ({ profile, online }))
			.sort((a, b) => a.profile.localeCompare(b.profile));
	}

	$: selectedNode =
		selection.startsWith('node:') ? targets.find((node) => node.id === selection.slice(5)) : undefined;
	$: usingSuggestion = imageRepository !== '' && (image === imageRepository || image === '');
	$: resolvedImage =
		usingSuggestion && imageTag
			? `${imageRepository}:${archPrefix(selectedNode?.arch ?? osArch)}${imageTag}`
			: '';

	function archPrefix(arch: string | undefined): string {
		switch ((arch ?? '').toLowerCase()) {
			case 'aarch64':
			case 'arm64':
				return 'arm_';
			case 'x86_64':
			case 'amd64':
				return 'amd_';
			default:
				return '';
		}
	}

	function staleLabel(value: string): string {
		if (value.startsWith('node:')) {
			return `node ${value.slice('node:'.length)}`;
		}
		return `profile ${value.slice('profile:'.length)}`;
	}

	function archOfTarget(node: ProviderTarget | undefined): string | undefined {
		switch ((node?.arch ?? '').toLowerCase()) {
			case 'aarch64':
			case 'arm64':
				return 'arm64';
			case 'x86_64':
			case 'amd64':
				return 'amd64';
			default:
				return undefined;
		}
	}

	function apply(value: string) {
		let specs: Record<string, unknown> = {};
		try {
			const parsed = JSON.parse(extraSpecs || '{}');
			if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
				specs = parsed as Record<string, unknown>;
			}
		} catch {
			// Keep what the user typed. Rewriting it would drop their edits without a word.
			return;
		}

		delete specs.profile;
		delete specs.target_id;

		if (value.startsWith('profile:')) {
			specs.profile = value.slice('profile:'.length);
		} else if (value.startsWith('node:')) {
			const node = targets.find((item) => item.id === value.slice('node:'.length));
			if (node?.profile) {
				specs.profile = node.profile;
			}
			specs.target_id = node?.id ?? value.slice('node:'.length);
			const arch = archOfTarget(node);
			if (arch) {
				osArch = arch;
			}
		}

		extraSpecs = JSON.stringify(specs, null, 2);
	}
</script>

{#if problem}
	<div
		role="alert"
		class="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200"
	>
		<p class="font-medium">{$t('providers.cannotLoadTargets', { provider })}</p>
		<p class="mt-1 break-words">{problem}</p>
		<p class="mt-1 text-xs">
			{$t('providers.checkToken')}
		</p>
	</div>
{:else if targets.length > 0}
	<div>
		<label
			for="providerTarget"
			title={$t('providers.targetHelp')}
			class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
		>
			{$t('providers.deploymentTarget')}
		</label>
		<select
			id="providerTarget"
			value={selection}
			on:change={(event) => apply(event.currentTarget.value)}
			class="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
		>
			<option value="">{$t('providers.notSpecified')}</option>
			{#if staleSelection}
				<option value={selection} disabled>{$t('providers.staleNotInList', { label: staleLabel(selection) })}</option>
			{/if}
			{#if profiles.length > 0}
				<optgroup label={$t('providers.profileGroup')}>
					{#each profiles as group}
						<option value={`profile:${group.profile}`}>
							{$t('providers.profileOption', { profile: group.profile, count: group.online })}
						</option>
					{/each}
				</optgroup>
			{/if}
			<optgroup label={$t('providers.nodeGroup')}>
				{#each targets as node}
					<option value={`node:${node.id}`} disabled={node.status !== 'online'}>
						{$t('providers.nodeOption', {
							name: node.name || node.id,
							profile: node.profile || $t('providers.noProfile'),
							arch: node.arch || $t('providers.unknownArch'),
							status: node.status || $t('common.unknown')
						})}
					</option>
				{/each}
			</optgroup>
		</select>
		{#if resolvedImage}
			<p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
				{$t('providers.imageLabel')} <code class="font-mono">{resolvedImage}</code>
			</p>
		{:else}
			<p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
				{$t('providers.profilePicksByLoad')}
			</p>
		{/if}
	</div>
{:else if loading}
	<div class="animate-pulse bg-gray-200 dark:bg-gray-700 h-10 rounded"></div>
{/if}
