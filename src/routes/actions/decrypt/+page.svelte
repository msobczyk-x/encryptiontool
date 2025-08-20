<script lang="ts">
	import { createEventDispatcher } from 'svelte';
	import { Button } from '$lib/components/ui/button';
	import { Input } from '$lib/components/ui/input';
	import { Label } from '$lib/components/ui/label';
	import { Switch } from '$lib/components/ui/switch';
	import {
		Card,
		CardContent,
		CardDescription,
		CardHeader,
		CardTitle
	} from '$lib/components/ui/card';
	import { Textarea } from '$lib/components/ui/textarea';
	import { Upload, X, Eye, EyeOff, Unlock, Download, Image } from '@lucide/svelte/icons';
	import { decompressString, decryptData } from '$lib/utils/crypto';
	import { onMount } from 'svelte';
	import { setBreadcrumbs } from '$lib/stores/breadcrumbs';

	onMount(() =>
		setBreadcrumbs([
			{ label: 'Image Encryption Tool', href: '/' },
			{ label: 'Actions', href: '/' },
			{ label: 'Decrypt', isPage: true }
		])
	);
	export let title = 'Decrypt Image';
	export let description = 'Enter encrypted data and password to decrypt your image';
	export let showNameField = true;
	export let saveToHistory = false;
	export let historyLabel = 'Save to History';

	let fileInput: HTMLInputElement;
	let encryptedData = '';
	let password = '';
	let fileName = '';
	let showPassword = false;
	let dragOver = false;
	let error = '';
	let processing = false;
	let result = '';
	let resultImageUrl = '';

	const dispatch = createEventDispatcher<{
		dataEntered: {
			encryptedData: string;
			password: string;
			fileName?: string;
			saveToHistory: boolean;
		};
		historyToggled: { saveToHistory: boolean };
		decrypted: {
			result: string;
			imageUrl: string;
			fileName: string;
		};
	}>();

	function handleFileSelect(event: Event) {
		const target = event.target as HTMLInputElement;
		const file = target.files?.[0];
		if (file) {
			readTextFile(file);
		}
	}

	function readTextFile(file: File) {
		error = '';

		const reader = new FileReader();
		reader.onload = (e) => {
			encryptedData = e.target?.result as string;
			fileName = fileName || file.name.split('.')[0];
		};
		reader.onerror = () => {
			error = 'Failed to read file';
		};
		reader.readAsText(file);
	}

	function clearData() {
		encryptedData = '';
		fileName = '';
		error = '';
		result = '';
		resultImageUrl = '';
		processing = false;
		if (fileInput) {
			fileInput.value = '';
		}
	}

	function handleDragOver(event: DragEvent) {
		event.preventDefault();
		dragOver = true;
	}

	function handleDragLeave(event: DragEvent) {
		event.preventDefault();
		dragOver = false;
	}

	function handleDrop(event: DragEvent) {
		event.preventDefault();
		dragOver = false;

		const files = event.dataTransfer?.files;
		if (files && files.length > 0) {
			readTextFile(files[0]);
		}
	}

	async function decryptImage() {
		if (!encryptedData || !password) return;

		processing = true;
		error = '';
		result = '';
		resultImageUrl = '';

		try {
			// Decrypt the data
			const decrypted = await decryptData(encryptedData.trim(), password);

			// Decompress the decrypted data
			const decompressed = decompressString(decrypted);

			// Create image URL from base64
			const imageDataUrl = `data:image/jpeg;base64,${decompressed}`;

			result = decompressed;
			resultImageUrl = imageDataUrl;

			// Dispatch the decrypted result
			dispatch('decrypted', {
				result: decompressed,
				imageUrl: imageDataUrl,
				fileName: fileName || 'decrypted_image'
			});
		} catch (err) {
			error = err.message || 'Decryption failed - check your password and data';
		} finally {
			processing = false;
		}
	}

	function downloadImage() {
		if (!resultImageUrl) return;

		// Convert data URL to blob
		fetch(resultImageUrl)
			.then((res) => res.blob())
			.then((blob) => {
				const url = URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = `${fileName || 'decrypted_image'}.jpg`;
				document.body.appendChild(a);
				a.click();
				document.body.removeChild(a);
				URL.revokeObjectURL(url);
			});
	}

	function handleHistoryToggle() {
		dispatch('historyToggled', { saveToHistory });
	}

	// Check if form is ready for processing
	$: isReadyToProcess = encryptedData.trim() && password && !processing;
</script>

<div class="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 lg:grid-cols-2">
	<!-- Input Card -->
	<Card class="w-full">
		<CardHeader>
			<CardTitle class="flex items-center gap-2">
				<Unlock class="h-5 w-5" />
				{title}
			</CardTitle>
			<CardDescription>{description}</CardDescription>
		</CardHeader>

		<CardContent class="space-y-6">
			<!-- File Upload Area or Text Input -->
			<div class="space-y-4">
				<!-- File Upload for encrypted data -->
				<div
					class="rounded-lg border-2 border-dashed p-6 text-center transition-colors {dragOver
						? 'border-primary bg-primary/5'
						: 'border-muted-foreground/25 hover:border-primary/50'}"
					ondragover={handleDragOver}
					ondragleave={handleDragLeave}
					ondrop={handleDrop}
					role="button"
					tabindex="0"
					onclick={() => fileInput?.click()}
					onkeydown={(e) => e.key === 'Enter' && fileInput?.click()}
				>
					<Upload class="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
					<div class="space-y-1">
						<p class="text-sm font-medium">Drop encrypted file here</p>
						<p class="text-xs text-muted-foreground">or click to browse (.txt files)</p>
					</div>
				</div>

				<input
					bind:this={fileInput}
					type="file"
					accept=".txt,text/plain"
					onchange={handleFileSelect}
					class="hidden"
					aria-label="Select encrypted data file"
				/>

				<!-- Manual Text Input -->
				<div class="relative">
					<Label for="encrypted-data">Or paste encrypted data manually:</Label>
					<Textarea
						id="encrypted-data"
						bind:value={encryptedData}
						placeholder="Paste your encrypted data here..."
						rows={6}
						class="mt-2 max-h-64 font-mono text-xs"
					/>
					{#if encryptedData}
						<Button
							variant="ghost"
							size="icon"
							class="absolute top-8 right-2 h-8 w-8"
							onclick={clearData}
							aria-label="Clear data"
						>
							<X class="h-4 w-4" />
						</Button>
					{/if}
				</div>
			</div>

			<!-- Error Message -->
			{#if error}
				<div
					class="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
				>
					{error}
				</div>
			{/if}

			<!-- Password Field -->
			<div class="space-y-2">
				<Label for="password" class="text-sm font-medium">
					Decryption Password <span class="text-destructive">*</span>
				</Label>
				<div class="relative">
					<Input
						id="password"
						type={showPassword ? 'text' : 'password'}
						bind:value={password}
						placeholder="Enter the password used for encryption"
						class="pr-10"
						required
					/>
					<Button
						type="button"
						variant="ghost"
						size="icon"
						class="absolute top-0 right-0 h-full px-3 py-2 hover:bg-transparent"
						onclick={() => (showPassword = !showPassword)}
						aria-label={showPassword ? 'Hide password' : 'Show password'}
					>
						{#if showPassword}
							<EyeOff class="h-4 w-4" />
						{:else}
							<Eye class="h-4 w-4" />
						{/if}
					</Button>
				</div>
			</div>

			<!-- Optional Name Field -->
			{#if showNameField}
				<div class="space-y-2">
					<Label for="fileName" class="text-sm font-medium">Output Name (optional)</Label>
					<Input
						id="fileName"
						bind:value={fileName}
						placeholder="Custom name for decrypted image"
					/>
					<p class="text-xs text-muted-foreground">Leave empty to use default name</p>
				</div>
			{/if}

			<!-- Save to History Switch -->
			<div class="flex items-center justify-between space-x-2 rounded-lg border bg-muted/30 p-4">
				<div class="space-y-1">
					<Label for="history-switch" class="cursor-pointer text-sm font-medium">
						{historyLabel}
					</Label>
					<p class="text-xs text-muted-foreground">
						Keep a record of this decryption in your history
					</p>
				</div>
				<Switch
					id="history-switch"
					bind:checked={saveToHistory}
					onclick={handleHistoryToggle}
					aria-describedby="history-description"
				/>
			</div>

			<!-- Status -->
			{#if encryptedData && password}
				<div class="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-600">
					✓ Ready to decrypt
					{#if saveToHistory}
						<span class="mt-1 block text-xs">Will be saved to history</span>
					{/if}
				</div>
			{:else if encryptedData && !password}
				<div class="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-600">
					⚠ Password required
				</div>
			{:else if !encryptedData}
				<div class="rounded-md border border-blue-200 bg-blue-50 p-3 text-sm text-blue-600">
					ℹ Upload a file or paste encrypted data to begin
				</div>
			{/if}

			<!-- Submit Button -->
			{#if encryptedData}
				<div class="pt-2">
					<Button class="w-full cursor-pointer" disabled={!isReadyToProcess} onclick={decryptImage}>
						{#if processing}
							<div class="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-white"></div>
							Decrypting...
						{:else}
							<Unlock class="mr-2 h-4 w-4" />
							Decrypt Image
						{/if}
					</Button>
				</div>
			{/if}
		</CardContent>
	</Card>

	<!-- Results Card -->
	<Card class="w-full">
		<CardHeader>
			<CardTitle class="flex items-center gap-2">
				<Image class="h-5 w-5" />
				Decrypted Image
			</CardTitle>
			<CardDescription>Your image has been successfully decrypted and decompressed</CardDescription>
		</CardHeader>

		<CardContent class="space-y-4">
			{#if processing}
				<div class="flex items-center justify-center p-8">
					<div class="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
					<span class="ml-3">Decrypting image...</span>
				</div>
			{:else if result && resultImageUrl}
				<!-- Decrypted Image Preview -->
				<div class="space-y-4">
					<div class="rounded-lg border bg-muted/20 p-4">
						<img
							src={resultImageUrl}
							alt="Decrypted image"
							class="mx-auto w-full max-w-md rounded-lg shadow-sm"
							style="max-height: 300px; object-fit: contain;"
						/>
					</div>

					<!-- Image Info -->
					<div class="grid grid-cols-2 gap-4 rounded-lg border border-green-200 bg-green-50 p-4">
						<div>
							<p class="text-sm font-medium text-green-800">Status</p>
							<p class="text-xs text-green-600">✓ Successfully decrypted</p>
						</div>
						<div>
							<p class="text-sm font-medium text-green-800">Data Size</p>
							<p class="text-xs text-green-600">
								{((result.length * 0.75) / 1024).toFixed(1)} KB (estimated)
							</p>
						</div>
					</div>

					<!-- Download Button -->
					<Button class="w-full cursor-pointer" onclick={downloadImage}>
						<Download class="mr-2 h-4 w-4" />
						Download Decrypted Image
					</Button>

					<!-- Base64 Data (Optional) -->
					<details class="space-y-2">
						<summary class="cursor-pointer text-sm font-medium hover:text-primary">
							View Base64 Data (Advanced)
						</summary>
						<Textarea
							value={result}
							readonly
							rows={4}
							class="max-h-64 font-mono text-xs"
							placeholder="Base64 image data..."
						/>
						<p class="text-xs text-muted-foreground">
							Raw base64 image data - {result.length.toLocaleString()} characters
						</p>
					</details>

					<!-- Success Notice -->
					<div class="rounded-md border border-green-200 bg-green-50 p-3 text-xs text-green-600">
						🎉 Decryption successful! Your image has been restored from the encrypted data.
					</div>
				</div>
			{/if}
		</CardContent>
	</Card>
</div>
