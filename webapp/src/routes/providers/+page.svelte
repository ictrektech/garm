<script lang="ts">
	import { onMount } from 'svelte';
	import { garmApi, type Provider, type ProviderRunnerConfig } from '$lib/api/client.js';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import Button from '$lib/components/Button.svelte';
	import { toastStore } from '$lib/stores/toast.js';
	import { isCurrentUserAdmin } from '$lib/utils/jwt';
	import { t } from '$lib/i18n';

	// One card per provider. Only external providers that speak the V-Scheduler
	// config format get a form; the rest state why they have none.
	interface ProviderState {
		provider: Provider;
		config: ProviderRunnerConfig | null;
		baseUrl: string;
		imageRepository: string;
		imageTag: string;
		token: string;
		loading: boolean;
		saving: boolean;
		error: string;
		// The stored token is shown as a summary. Editing replaces it.
		replacingToken: boolean;
		testing: boolean;
		testOk: boolean;
		testResult: string;
	}

	let states: ProviderState[] = [];
	let loading = true;
	let error = '';
	const admin = isCurrentUserAdmin();

	onMount(load);

	async function load() {
		loading = true;
		error = '';
		try {
			const providers = await garmApi.listProviders();
			states = await Promise.all(providers.map(loadProvider));
		} catch (err) {
			error = message(err);
		} finally {
			loading = false;
		}
	}

	async function loadProvider(provider: Provider): Promise<ProviderState> {
		const state: ProviderState = {
			provider,
			config: null,
			baseUrl: '',
			imageRepository: '',
			imageTag: '',
			token: '',
			loading: provider.type === 'external',
			saving: false,
			error: '',
			replacingToken: false,
			testing: false,
			testOk: false,
			testResult: ''
		};
		if (provider.type !== 'external') {
			return state;
		}
		try {
			const config = await garmApi.getProviderRunnerConfig(provider.name ?? '');
			state.config = config;
			state.baseUrl = config.base_url ?? '';
			state.imageRepository = config.image_repository ?? '';
			state.imageTag = config.image_tag ?? '';
		} catch (err) {
			state.error = message(err);
		} finally {
			state.loading = false;
		}
		return state;
	}

	async function save(index: number) {
		const name = states[index].provider.name ?? '';
		patch(index, { saving: true, error: '' });
		try {
			const config = await garmApi.updateProviderRunnerConfig(name, {
				base_url: states[index].baseUrl.trim(),
				token: states[index].token,
				image_repository: states[index].imageRepository.trim(),
				image_tag: states[index].imageTag.trim()
			});
			patch(index, { config, token: '', replacingToken: false, testResult: '' });
			toastStore.success('Saved', `${name} runner settings updated`);
			// A saved token can still be rejected by V-Scheduler. Prove it now
			// instead of waiting for a pool to fail.
			void test(index);
		} catch (err) {
			const text = message(err);
			patch(index, { error: text });
			toastStore.error('Save failed', text);
		} finally {
			patch(index, { saving: false });
		}
	}

	// Replacing the item is what makes the card re-render. Mutating a field of
	// an each-block item on its own does not schedule an update.
	function patch(index: number, changes: Partial<ProviderState>) {
		states[index] = { ...states[index], ...changes };
	}

	function message(err: unknown): string {
		return err instanceof Error ? err.message : String(err);
	}

	// One line that says which token is stored, without returning the token.
	function tokenSummary(config: ProviderRunnerConfig): string {
		const parts: string[] = [];
		if (config.token_length) {
			parts.push(`${config.token_length} characters`);
		}
		if (config.token_fingerprint) {
			parts.push(`fingerprint ${config.token_fingerprint}`);
		}
		if (config.config_updated_at) {
			parts.push(`updated ${new Date(config.config_updated_at).toLocaleString()}`);
		}
		return parts.join(' · ') || 'Stored';
	}

	// Calls the target list, which is the cheapest way to prove the token,
	// the grant and the node list in one request.
	async function test(index: number) {
		const name = states[index].provider.name ?? '';
		patch(index, { testing: true, testResult: '' });
		try {
			const info = await garmApi.listProviderTargets(name);
			const count = info.targets?.length ?? 0;
			if (count === 0) {
				patch(index, {
					testing: false,
					testOk: false,
					testResult: 'Connected, but this provider reports no targets'
				});
				return;
			}
			const image = info.image_repository ? ` · image ${info.image_repository}` : '';
			patch(index, {
				testing: false,
				testOk: true,
				testResult: `Connected · ${count} target${count === 1 ? '' : 's'}${image}`
			});
		} catch (err) {
			patch(index, { testing: false, testOk: false, testResult: message(err) });
		}
	}
</script>

<PageHeader
	title={$t('providers.title')}
	description={$t('providers.description')}
/>

{#if !admin}
	<div class="mt-6 rounded-lg border border-yellow-200 bg-yellow-50 p-4 text-sm text-yellow-800 dark:border-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-200">
		Only administrators can read or change these settings.
	</div>
{/if}

{#if loading}
	<div class="mt-6 space-y-4">
		{#each [1, 2] as _}
			<div class="h-32 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700"></div>
		{/each}
	</div>
{:else if error}
	<div role="alert" class="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-700 dark:bg-red-900/30 dark:text-red-200">
		{error}
	</div>
{:else}
	<div class="mt-6 space-y-6">
		{#each states as state, index (state.provider.name)}
			<section class="rounded-lg bg-white p-6 shadow dark:bg-gray-800">
				<div class="flex flex-wrap items-center justify-between gap-3">
					<div>
						<h2 class="text-lg font-semibold text-gray-900 dark:text-white">{state.provider.name}</h2>
						<p class="text-sm text-gray-500 dark:text-gray-400">{state.provider.type}</p>
					</div>
					{#if state.config?.supported}
						<span
							class="rounded-full px-3 py-1 text-xs font-medium
								{state.config.token_configured
									? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200'
									: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200'}"
						>
							{state.config.token_configured ? $t('providers.configured') : $t('providers.noToken')}
						</span>
					{/if}
				</div>

				{#if state.loading}
					<p class="mt-4 text-sm text-gray-500 dark:text-gray-400">Loading…</p>
				{:else if state.error && !state.config}
					<p role="alert" class="mt-4 text-sm text-red-600 dark:text-red-400">{state.error}</p>
				{:else if !state.config?.supported}
					<p class="mt-4 text-sm text-gray-500 dark:text-gray-400">
						This provider does not use garm runner settings, so there is nothing to configure.
					</p>
				{:else}
					{#if state.error}
						<p role="alert" class="mt-4 text-sm text-red-600 dark:text-red-400">{state.error}</p>
					{/if}
					<div class="mt-4 grid gap-4 sm:grid-cols-2">
						<label class="block text-sm">
							<span class="font-medium text-gray-700 dark:text-gray-300">{$t('providers.schedulerBaseUrl')}</span>
							<input
								type="text"
								bind:value={state.baseUrl}
								placeholder="http://v-scheduler:38120/api/v1"
								class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
							/>
						</label>
						<div class="block text-sm">
							<span class="font-medium text-gray-700 dark:text-gray-300">{$t('providers.serviceToken')}</span>
							{#if state.config.token_configured && !state.replacingToken}
								<div
									class="mt-1 flex flex-wrap items-center gap-3 rounded-md border border-gray-300 bg-gray-50 px-3 py-2 dark:border-gray-600 dark:bg-gray-900/40"
								>
									<span class="text-gray-700 dark:text-gray-200">
										<span class="mr-1 text-green-600 dark:text-green-400">●</span>
										{tokenSummary(state.config)}
									</span>
									<button
										type="button"
										class="ml-auto text-blue-600 hover:underline dark:text-blue-400"
										on:click={() => patch(index, { replacingToken: true, token: '' })}
									>
										Replace
									</button>
								</div>
							{:else}
								<input
									type="password"
									bind:value={state.token}
									autocomplete="new-password"
									placeholder={state.config.token_configured ? $t('providers.newToken') : $t('providers.tokenFromScheduler')}
									class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
								/>
								{#if state.config.token_configured}
									<button
										type="button"
										class="mt-2 text-xs text-gray-500 hover:underline dark:text-gray-400"
										on:click={() => patch(index, { replacingToken: false, token: '' })}
									>
										Keep the stored token
									</button>
								{/if}
							{/if}
							{#if state.testResult}
								<p
									class="mt-1 text-xs {state.testOk
										? 'text-green-600 dark:text-green-400'
										: 'text-red-600 dark:text-red-400'}"
								>
									{state.testResult}
								</p>
							{/if}
						</div>
						<label class="block text-sm">
							<span class="font-medium text-gray-700 dark:text-gray-300">{$t('providers.imageRepo')}</span>
							<input
								type="text"
								bind:value={state.imageRepository}
								placeholder="swr.cn-southwest-2.myhuaweicloud.com/ictrek/garm-runner"
								class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
							/>
						</label>
						<label class="block text-sm">
							<span class="font-medium text-gray-700 dark:text-gray-300">{$t('providers.imageTag')}</span>
							<input
								type="text"
								bind:value={state.imageTag}
								placeholder="v6.0.1_27ec9940"
								class="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
							/>
						</label>
					</div>
					<p class="mt-3 text-xs text-gray-500 dark:text-gray-400">
						The tag has no amd_ or arm_ prefix. The provider adds it from the pool architecture.
					</p>
					<div class="mt-4 flex justify-end gap-2">
						<Button
							variant="secondary"
							disabled={!admin || state.testing || state.saving}
							on:click={() => test(index)}
						>
							{state.testing ? $t('providers.testing') : $t('providers.test')}
						</Button>
						<Button variant="primary" disabled={!admin || state.saving} on:click={() => save(index)}>
							{state.saving ? $t('providers.saving') : $t('providers.save')}
						</Button>
					</div>
				{/if}
			</section>
		{:else}
			<p class="text-sm text-gray-500 dark:text-gray-400">{$t('providers.none')}</p>
		{/each}
	</div>
{/if}

<div class="mt-8 rounded-lg border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600 dark:border-gray-700 dark:bg-gray-800/60 dark:text-gray-300">
	<p class="font-medium text-gray-800 dark:text-gray-200">{$t('providers.tokenSourceTitle')}</p>
	<ol class="mt-2 list-decimal space-y-1 pl-5">
		<li>In V-Scheduler, open Node management → Service credentials.</li>
		<li>{$t('providers.tokenStep1')}</li>
		<li>{$t('providers.tokenStep2')}</li>
		<li>{$t('providers.tokenStep3')}</li>
	</ol>
</div>
