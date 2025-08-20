import { writable } from 'svelte/store';

export interface BreadcrumbItem {
	label: string;
	href?: string;
	isPage?: boolean;
}

export const breadcrumbs = writable<BreadcrumbItem[]>([
	{ label: 'Image Encryption Tool', href: '/' }
]);

export function setBreadcrumbs(items: BreadcrumbItem[]) {
	breadcrumbs.set(items);
}
