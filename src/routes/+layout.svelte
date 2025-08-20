<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import AppSidebar from '$lib/components/app-sidebar.svelte';
	import * as Breadcrumb from '$lib/components/ui/breadcrumb';
	import { Separator } from '$lib/components/ui/separator';
	import * as Sidebar from '$lib/components/ui/sidebar';
	import { breadcrumbs } from '$lib/stores/breadcrumbs';
	import { ModeWatcher } from 'mode-watcher';
	import DarkModeToggle from '$lib/components/toggle-darkmode.svelte';
	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<ModeWatcher />
<Sidebar.Provider>
	<AppSidebar />
	<Sidebar.Inset>
		<header class="flex h-16 shrink-0 items-center gap-2 border-b px-4">
			<Sidebar.Trigger class="-ml-1" />
			<Separator orientation="vertical" class="mr-2 h-4" />
			<Breadcrumb.Root>
				<Breadcrumb.List>
					{#each $breadcrumbs as item, index (item.label + index)}
						{#if index > 0}
							<Breadcrumb.Separator class="hidden md:block" />
						{/if}
						<Breadcrumb.Item class="hidden md:block">
							{#if item.isPage}
								<Breadcrumb.Page>{item.label}</Breadcrumb.Page>
							{:else}
								<Breadcrumb.Link href={item.href || '#'}>{item.label}</Breadcrumb.Link>
							{/if}
						</Breadcrumb.Item>
					{/each}
				</Breadcrumb.List>
			</Breadcrumb.Root>
			<DarkModeToggle class="ml-auto" />
		</header>
		<div class="flex h-full flex-1 flex-col gap-4 p-4 pt-8 lg:pt-16">
			<!-- This is where child page content will be rendered -->
			{@render children?.()}
		</div>
	</Sidebar.Inset>
</Sidebar.Provider>
