<script lang="ts">
	import { onMount } from 'svelte';
	import { garmApi } from '$lib/api/client.js';
	import type { Pool, UpdatePoolParams, CreatePoolParams } from '$lib/api/generated/api.js';
	import PageHeader from '$lib/components/PageHeader.svelte';
	import CreatePoolModal from '$lib/components/CreatePoolModal.svelte';
	import UpdatePoolModal from '$lib/components/UpdatePoolModal.svelte';
	import DeleteModal from '$lib/components/DeleteModal.svelte';
	import Modal from '$lib/components/Modal.svelte';
	import LoadingState from '$lib/components/LoadingState.svelte';
	import { eagerCache, eagerCacheManager } from '$lib/stores/eager-cache.js';
	import { toastStore } from '$lib/stores/toast.js';
	import { t } from '$lib/i18n';
	import { getEntityName, filterEntities } from '$lib/utils/common.js';
	import { extractAPIError } from '$lib/utils/apiError';
import DataTable from '$lib/components/DataTable.svelte';
import { EntityCell, EndpointCell, StatusCell, ActionsCell, GenericCell, PoolEntityCell } from '$lib/components/cells';

	let pools: Pool[] = [];
	let loading = true;
	let error = '';

	// Subscribe to eager cache for pools (when WebSocket is connected)
	$: {
		// Only use cache data if we're not in direct API mode
		if (!pools.length || $eagerCache.loaded.pools) {
			pools = $eagerCache.pools;
		}
	}
	$: loading = $eagerCache.loading.pools;
	$: cacheError = $eagerCache.errorMessages.pools;
	let searchTerm = '';
	let currentPage = 1;
	let perPage = 25;
	let showCreateModal = false;
	let showUpdateModal = false;
	let showDeleteModal = false;
	let selectedPool: Pool | null = null;
	let loadingPoolDetails = false;
	// Filtered and paginated data
	// Search by entity name since pools don't have names
	$: filteredPools = filterEntities(pools, searchTerm, (pool) => getEntityName(pool, $eagerCache));
	$: totalPages = Math.ceil(filteredPools.length / perPage);
	$: {
		if (currentPage > totalPages && totalPages > 0) {
			currentPage = totalPages;
		}
	}
	$: paginatedPools = filteredPools.slice(
		(currentPage - 1) * perPage,
		currentPage * perPage
	);

	async function handleCreatePool(_event: CustomEvent<CreatePoolParams>) {
		try {
			// For the global pools page, the modal itself should handle the API call
			// since it knows which entity type and ID was selected
			// We just need to show success and close the modal
			toastStore.success($t('pool.created'), $t('pool.createdBody'));
			showCreateModal = false;
		} catch (err) {
			const errorMessage = extractAPIError(err);
			toastStore.error($t('pool.createFailed'), errorMessage);
			// Don't close the modal on error, let user fix and retry
		}
	}

	async function handleUpdatePool(params: UpdatePoolParams) {
		if (!selectedPool) return;
		const poolName = `Pool ${selectedPool.id!.slice(0, 8)}...`;
		try {
			await garmApi.updatePool(selectedPool.id!, params);
			// No need to reload - eager cache websocket will handle the update
			showUpdateModal = false;
			toastStore.add({
				type: 'success',
				title: $t('pool.updated'),
				message: $t('pool.updatedBody', { name: poolName })
			});
			selectedPool = null;
		} catch (err) {
			const errorMessage = extractAPIError(err);
			toastStore.add({
				type: 'error',
				title: $t('pool.updateFailed'),
				message: errorMessage
			});
			throw err; // Let the modal handle the error too
		}
	}

	async function handleDeletePool() {
		if (!selectedPool) return;
		const poolName = `Pool ${selectedPool.id!.slice(0, 8)}...`;
		try {
			await garmApi.deletePool(selectedPool.id!);
			// No need to reload - eager cache websocket will handle the update
			showDeleteModal = false;
			toastStore.add({
				type: 'success',
				title: $t('pool.deleted'),
				message: $t('pool.deletedBody', { name: poolName })
			});
			selectedPool = null;
		} catch (err) {
			const errorMessage = extractAPIError(err);
			toastStore.add({
				type: 'error',
				title: $t('pool.deleteFailed'),
				message: errorMessage
			});
		}
		showDeleteModal = false;
		selectedPool = null;
	}

	function openCreateModal() {
		showCreateModal = true;
	}

	async function openUpdateModal(pool: Pool) {
		try {
			loadingPoolDetails = true;
			// Fetch complete pool data including extra_specs from API
			// The pool list data omits extra_specs to reduce payload size
			const completePool = await garmApi.getPool(pool.id!);
			selectedPool = completePool;
			showUpdateModal = true;
		} catch (err) {
			const errorMessage = extractAPIError(err);
			toastStore.error($t('pool.loadDetailsFailed'), errorMessage);
		} finally {
			loadingPoolDetails = false;
		}
	}

	function openDeleteModal(pool: Pool) {
		selectedPool = pool;
		showDeleteModal = true;
	}


	onMount(async () => {
		// Load pools through eager cache (priority load + background load others)
		try {
			loading = true;
			const poolData = await eagerCacheManager.getPools();
			// If WebSocket is disconnected, getPools returns direct API data
			// Update our local pools array with this data
			if (poolData && Array.isArray(poolData)) {
				pools = poolData;
			}
		} catch (err) {
			// Cache error is already handled by the eager cache system
			// We don't need to set error here anymore since it's in the cache state
			if (!import.meta.env?.VITEST) {
				console.error('Failed to load pools:', err);
			}
			error = err instanceof Error ? err.message : $t('pool.loadFailed');
		} finally {
			loading = false;
		}
	});

	async function retryLoadPools() {
		try {
			await eagerCacheManager.retryResource('pools');
		} catch (err) {
			if (!import.meta.env?.VITEST) {
				console.error('Retry failed:', err);
			}
		}
	}

	// DataTable configuration
	$: columns = [
		{ 
			key: 'id', 
			title: $t('table.col.id'),
			flexible: true, // Share remaining space equally with Image column
			cellComponent: EntityCell,
			cellProps: { entityType: 'pool', showId: true, fontMono: true }
		},
		{ 
			key: 'image', 
			title: $t('table.col.image'),
			flexible: true, // Share remaining space equally with ID column
			cellComponent: GenericCell,
			cellProps: {
				field: 'image',
				type: 'code',
				showTitle: true
			}
		},
		{ 
			key: 'provider', 
			title: $t('table.col.provider'),
			// Auto-size to content (widest cell in this column)
			cellComponent: GenericCell,
			cellProps: { field: 'provider_name' }
		},
		{ 
			key: 'flavor', 
			title: $t('table.col.flavor'),
			// Auto-size to content (widest cell in this column)
			cellComponent: GenericCell,
			cellProps: { field: 'flavor' }
		},
		{ 
			key: 'entity', 
			title: $t('table.col.entity'),
			// Auto-size to content (widest cell in this column)
			cellComponent: PoolEntityCell
		},
		{ 
			key: 'endpoint', 
			title: $t('table.col.endpoint'),
			// Auto-size to content (widest cell in this column)
			cellComponent: EndpointCell
		},
		{ 
			key: 'status', 
			title: $t('table.col.status'),
			// Auto-size to content (widest cell in this column)
			cellComponent: StatusCell,
			cellProps: { statusType: 'enabled' }
		},
		{ 
			key: 'actions', 
			title: $t('table.col.actions'),
			// Auto-size to content (widest cell in this column)
			align: 'right' as const,
			cellComponent: ActionsCell
		}
	];

	// Mobile card configuration
	const mobileCardConfig = {
		entityType: 'pool' as const,
		primaryText: {
			field: 'id',
			isClickable: true,
			href: '/pools/{id}',
			useId: true,
			isMonospace: true
		},
		secondaryText: {
			field: 'entity_name',
			computedValue: (item: any) => getEntityName(item, $eagerCache)
		},
		badges: [
			{
				type: 'custom' as const,
				value: (item: any) => ({
					variant: item.enabled ? 'success' : 'error',
					text: item.enabled ? $t('table.enabled') : $t('table.disabled')
				})
			}
		],
		actions: [
			{
				type: 'edit' as const,
				handler: (item: any) => openUpdateModal(item)
			},
			{
				type: 'delete' as const,
				handler: (item: any) => openDeleteModal(item)
			}
		]
	};

	function handleTableSearch(event: CustomEvent<{ term: string }>) {
		searchTerm = event.detail.term;
		currentPage = 1;
	}

	function handleTablePageChange(event: CustomEvent<{ page: number }>) {
		currentPage = event.detail.page;
	}

	function handleTablePerPageChange(event: CustomEvent<{ perPage: number }>) {
		perPage = event.detail.perPage;
		currentPage = 1;
	}

	function handleEdit(event: CustomEvent<{ item: any }>) {
		openUpdateModal(event.detail.item);
	}

	function handleDelete(event: CustomEvent<{ item: any }>) {
		openDeleteModal(event.detail.item);
	}

	// Pools are now handled by eager cache with websocket subscriptions
</script>

<svelte:head>
	<title>{$t('pool.pageTitle')}</title>
</svelte:head>

<div class="space-y-6">
	<!-- Header -->
	<PageHeader
		title={$t('pool.title')}
		description={$t('pool.description')}
		actionLabel={$t('pool.add')}
		on:action={openCreateModal}
	/>

	<DataTable
		{columns}
		data={paginatedPools}
		{loading}
		error={cacheError || error}
		{searchTerm}
		searchPlaceholder={$t('pool.searchPlaceholder')}
		{currentPage}
		{perPage}
		{totalPages}
		totalItems={filteredPools.length}
		itemName="pools"
		emptyIconType="cog"
		showRetry={!!cacheError}
		{mobileCardConfig}
		on:search={handleTableSearch}
		on:pageChange={handleTablePageChange}
		on:perPageChange={handleTablePerPageChange}
		on:retry={retryLoadPools}
		on:edit={handleEdit}
		on:delete={handleDelete}
	/>
</div>

<!-- Modals -->
{#if showCreateModal}
	<CreatePoolModal
		on:close={() => showCreateModal = false}
		on:submit={handleCreatePool}
	/>
{/if}

{#if showUpdateModal && selectedPool}
	<UpdatePoolModal
		pool={selectedPool}
		on:close={() => { showUpdateModal = false; selectedPool = null; }}
		on:submit={(e) => handleUpdatePool(e.detail)}
	/>
{/if}

{#if showDeleteModal && selectedPool}
	<DeleteModal
		title={$t('pool.deleteTitle')}
		message={$t('pool.deleteMessage')}
		itemName={`Pool ${selectedPool.id!.slice(0, 8)}... (${getEntityName(selectedPool, $eagerCache)})`}
		on:close={() => { showDeleteModal = false; selectedPool = null; }}
		on:confirm={handleDeletePool}
	/>
{/if}

<!-- Loading Modal for Pool Details -->
{#if loadingPoolDetails}
	<Modal on:close={() => {/* Prevent closing during load */}}>
		<div class="p-6">
			<LoadingState message={$t('pool.loadingDetails')} />
		</div>
	</Modal>
{/if}