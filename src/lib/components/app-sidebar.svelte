<script lang="ts" module>
	const data = {
		navMain: [
			{
				title: 'Actions',
				url: '#',
				items: [
					{
						title: 'Encrypt',
						url: '/actions/encrypt'
					},
					{
						title: 'Decrypt',
						url: '/actions/decrypt'
					}
				]
			},
			{
				title: 'History',
				url: '#',
				items: []
			}
		]
	};
</script>

<script lang="ts">
	import { page } from '$app/stores';
	import SearchForm from './search-form.svelte';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import type { ComponentProps } from 'svelte';

	let { ref = $bindable(null), ...restProps }: ComponentProps<typeof Sidebar.Root> = $props();

	// Function to check if a route is active
	function isActiveRoute(itemUrl: string): boolean {
		// Handle empty or hash URLs
		if (!itemUrl || itemUrl === '#') return false;

		// Exact match for the current pathname
		return $page.url.pathname === itemUrl;
	}
</script>

<Sidebar.Root {...restProps} bind:ref>
	<Sidebar.Header>
		<h1 class="scroll-m-20 px-2 py-3 text-center text-xl font-extrabold tracking-tight">
			Image Encryption Tool
		</h1>
		<SearchForm />
	</Sidebar.Header>
	<Sidebar.Content>
		<!-- We create a Sidebar.Group for each parent. -->
		{#each data.navMain as group (group.title)}
			<Sidebar.Group>
				<Sidebar.GroupLabel>{group.title}</Sidebar.GroupLabel>
				<Sidebar.GroupContent>
					<Sidebar.Menu>
						{#each group.items as item (item.title)}
							<Sidebar.MenuItem>
								<Sidebar.MenuButton isActive={isActiveRoute(item.url)}>
									{#snippet child({ props })}
										<a href={item.url} {...props}>{item.title}</a>
									{/snippet}
								</Sidebar.MenuButton>
							</Sidebar.MenuItem>
						{/each}
					</Sidebar.Menu>
				</Sidebar.GroupContent>
			</Sidebar.Group>
		{/each}
	</Sidebar.Content>
	<Sidebar.Footer>
		<Sidebar.Group>
			<Sidebar.GroupLabel>Settings</Sidebar.GroupLabel>
			<Sidebar.GroupContent>
				<Sidebar.Menu>
					<Sidebar.MenuItem>
						<Sidebar.MenuButton>
							<a href="/settings">General Settings</a>
						</Sidebar.MenuButton>
					</Sidebar.MenuItem>
				</Sidebar.Menu>
			</Sidebar.GroupContent>
		</Sidebar.Group>
	</Sidebar.Footer>
	<Sidebar.Rail />
</Sidebar.Root>
