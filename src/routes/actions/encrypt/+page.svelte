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
	import { Upload, X, Eye, EyeOff, Lock, Copy, Download } from '@lucide/svelte/icons';
	import {
		formatBytes,
		compressString,
		compressImage,
		fileToBase64,
		encryptData
	} from '$lib/utils/crypto';
	import { onMount } from 'svelte';
	import { setBreadcrumbs } from '$lib/stores/breadcrumbs';

	onMount(() =>
		setBreadcrumbs([
			{ label: 'Image Encryption Tool', href: '/' },
			{ label: 'Actions', href: '/' },
			{ label: 'Encrypt', isPage: true }
		])
	);
	export let title = 'Encrypt Image';
	export let description = 'Select an image file to encrypt and compress';
	export let acceptedTypes = 'image/*';
	export let maxSize = 10 * 1024 * 1024; // 10MB default
	export let requirePassword = true;
	export let showNameField = true;
	export let saveToHistory = false;
	export let historyLabel = 'Save to History';

	let fileInput: HTMLInputElement;
	let selectedFile: File | null = null;
	let previewUrl: string | null = null;
	let password = '';
	let fileName = '';
	let showPassword = false;
	let dragOver = false;
	let error = '';
	let processing = false;
	let result = '';
	let originalSize = 0;
	let compressedSize = 0;

	const dispatch = createEventDispatcher<{
		fileSelected: {
			file: File;
			password: string;
			fileName?: string;
			saveToHistory: boolean;
		};
		fileRemoved: void;
		historyToggled: { saveToHistory: boolean };
		encrypted: {
			result: string;
			originalSize: number;
			compressedSize: number;
			fileName: string;
		};
	}>();

	function handleFileSelect(event: Event) {
		const target = event.target as HTMLInputElement;
		const file = target.files?.[0];
		if (file) {
			processFileUpload(file);
		}
	}

	function processFileUpload(file: File) {
		error = '';

		// Validate file type
		if (!file.type.startsWith('image/')) {
			error = 'Please select a valid image file';
			return;
		}

		// Validate file size
		if (file.size > maxSize) {
			error = `File size must be less than ${Math.round(maxSize / (1024 * 1024))}MB`;
			return;
		}

		selectedFile = file;
		fileName = fileName || file.name.split('.')[0];

		// Create preview
		const reader = new FileReader();
		reader.onload = (e) => {
			previewUrl = e.target?.result as string;
		};
		reader.readAsDataURL(file);

		// Dispatch event if password is not required or is filled
		if (!requirePassword || password) {
			dispatchFileSelected();
		}
	}

	function removeFile() {
		selectedFile = null;
		previewUrl = null;
		fileName = '';
		error = '';
		result = '';
		processing = false;
		originalSize = 0;
		compressedSize = 0;
		if (fileInput) {
			fileInput.value = '';
		}
		dispatch('fileRemoved');
	}

	function dispatchFileSelected() {
		if (selectedFile && (!requirePassword || password)) {
			dispatch('fileSelected', {
				file: selectedFile,
				password: password,
				fileName: showNameField ? fileName : undefined,
				saveToHistory: saveToHistory
			});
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
			processFileUpload(files[0]);
		}
	}

	async function encryptImage() {
		if (!selectedFile || !requirePassword || !password) return;

		processing = true;
		error = '';
		result = '';

		try {
			// Compress image first
			const compressedFile = await compressImage(selectedFile);
			originalSize = selectedFile.size;
			compressedSize = compressedFile.size;

			// Convert to base64
			const base64Data = await fileToBase64(compressedFile);

			// Compress the base64 string
			const compressed = compressString(base64Data);

			// Encrypt the compressed data
			result = await encryptData(compressed, password);

			// Dispatch the encrypted result
			dispatch('encrypted', {
				result,
				originalSize,
				compressedSize,
				fileName: fileName || selectedFile.name
			});
		} catch (err) {
			error = err.message || 'Encryption failed';
		} finally {
			processing = false;
		}
	}

	async function copyToClipboard() {
		try {
			await navigator.clipboard.writeText(result);
		} catch (err) {
			console.error('Failed to copy to clipboard:', err);
		}
	}

	function downloadResult() {
		const blob = new Blob([result], { type: 'text/plain' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `${fileName || 'encrypted'}_data.txt`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		URL.revokeObjectURL(url);
	}

	function handleHistoryToggle() {
		dispatch('historyToggled', { saveToHistory });
		// Re-dispatch file selected if file is ready
		if (selectedFile && (!requirePassword || password)) {
			dispatchFileSelected();
		}
	}

	// Check if form is ready for processing
	$: isReadyToProcess = selectedFile && (!requirePassword || password) && !processing;
</script>

<div class="mx-auto grid w-full max-w-7xl grid-cols-1 gap-6 lg:grid-cols-2">
	<!-- Upload Card -->
	<Card class="w-full">
		<CardHeader>
			<CardTitle class="flex items-center gap-2">
				<Lock class="h-5 w-5" />
				{title}
			</CardTitle>
			<CardDescription>{description}</CardDescription>
		</CardHeader>

		<CardContent class="space-y-6">
			<!-- File Upload Area -->
			{#if !selectedFile}
				<div
					class="rounded-lg border-2 border-dashed p-8 text-center transition-colors {dragOver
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
					<Upload class="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
					<div class="space-y-2">
						<p class="text-lg font-medium">Drop your image here</p>
						<p class="text-sm text-muted-foreground">or click to browse files</p>
						<p class="text-xs text-muted-foreground">
							Supports: JPG, PNG, GIF, WebP (max {Math.round(maxSize / (1024 * 1024))}MB)
						</p>
					</div>
				</div>

				<input
					bind:this={fileInput}
					type="file"
					accept={acceptedTypes}
					onchange={handleFileSelect}
					class="hidden"
					aria-label="Select image file"
				/>
			{:else}
				<!-- File Preview -->
				<div class="space-y-4">
					<div class="relative rounded-lg border bg-muted/20 p-4">
						<Button
							variant="ghost"
							size="icon"
							class="text-destructive-foreground absolute -top-2 -right-2 h-8 w-8 rounded-full bg-destructive hover:bg-destructive/90"
							onclick={removeFile}
							aria-label="Remove file"
						>
							<X class="h-4 w-4" />
						</Button>

						{#if previewUrl}
							<div class="flex flex-col items-start gap-4 sm:flex-row">
								<div class="shrink-0">
									<img
										src={previewUrl}
										alt="Preview"
										class="h-24 w-24 rounded-lg border object-cover"
									/>
								</div>
								<div class="min-w-0 flex-1 space-y-2">
									<p class="truncate font-medium">{selectedFile.name}</p>
									<p class="text-sm text-muted-foreground">
										{(selectedFile.size / 1024 / 1024).toFixed(2)} MB
									</p>
									<p class="text-sm text-muted-foreground">
										{selectedFile.type}
									</p>
								</div>
							</div>
						{/if}
					</div>
				</div>
			{/if}

			<!-- Error Message -->
			{#if error}
				<div
					class="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
				>
					{error}
				</div>
			{/if}

			<!-- Password Field -->
			{#if requirePassword}
				<div class="space-y-2">
					<Label for="password" class="text-sm font-medium">
						Encryption Password <span class="text-destructive">*</span>
					</Label>
					<div class="relative">
						<Input
							id="password"
							type={showPassword ? 'text' : 'password'}
							bind:value={password}
							placeholder="Enter password for encryption"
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
			{/if}

			<!-- Optional Name Field -->
			{#if showNameField}
				<div class="space-y-2">
					<Label for="fileName" class="text-sm font-medium">Output Name (optional)</Label>
					<Input id="fileName" bind:value={fileName} placeholder="Custom name for output file" />
					<p class="text-xs text-muted-foreground">Leave empty to use original filename</p>
				</div>
			{/if}

			<!-- Save to History Switch -->
			<div class="flex items-center justify-between space-x-2 rounded-lg border bg-muted/30 p-4">
				<div class="space-y-1">
					<Label for="history-switch" class="cursor-pointer text-sm font-medium">
						{historyLabel}
					</Label>
					<p class="text-xs text-muted-foreground">
						Keep a record of this encryption in your history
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
			{#if selectedFile && (!requirePassword || password)}
				<div class="rounded-md border border-green-200 bg-green-50 p-3 text-sm text-green-600">
					✓ Ready to encrypt
					{#if saveToHistory}
						<span class="mt-1 block text-xs">Will be saved to history</span>
					{/if}
				</div>
			{:else if selectedFile && requirePassword && !password}
				<div class="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-600">
					⚠ Password required
				</div>
			{/if}

			<!-- Submit Button -->
			{#if selectedFile}
				<div class="pt-2">
					<Button class="w-full cursor-pointer" disabled={!isReadyToProcess} onclick={encryptImage}>
						{#if processing}
							<div class="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-white"></div>
							Encrypting...
						{:else}
							<Lock class="mr-2 h-4 w-4" />
							Encrypt Image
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
				<Lock class="h-5 w-5" />
				Encrypted Result
			</CardTitle>
			<CardDescription>
				Encrypted and compressed image data ready for secure storage or transmission
			</CardDescription>
		</CardHeader>

		<CardContent class="space-y-4">
			{#if processing}
				<div class="flex items-center justify-center p-8">
					<div class="h-8 w-8 animate-spin rounded-full border-b-2 border-primary"></div>
					<span class="ml-3">Encrypting image...</span>
				</div>
			{:else if result}
				<!-- File Size Information -->
				{#if originalSize && compressedSize}
					<div class="grid grid-cols-2 gap-4 rounded-lg bg-muted/30 p-4">
						<div>
							<p class="text-sm font-medium">Original Size</p>
							<p class="text-xs text-muted-foreground">{formatBytes(originalSize)}</p>
						</div>
						<div>
							<p class="text-sm font-medium">Compressed Size</p>
							<p class="text-xs text-muted-foreground">
								{formatBytes(compressedSize)}
								<span class="text-green-600">
									({Math.round(((originalSize - compressedSize) / originalSize) * 100)}% smaller)
								</span>
							</p>
						</div>
					</div>
				{/if}

				<!-- Result Text Area -->
				<div class="space-y-2">
					<Label for="result-text">Encrypted Data</Label>
					<Textarea
						id="result-text"
						value={result}
						readonly
						rows={8}
						class="max-h-128 font-mono text-xs"
						placeholder="Encrypted result will appear here..."
					/>
				</div>

				<!-- Action Buttons -->
				<div class="flex gap-2">
					<Button
						variant="outline"
						size="sm"
						onclick={copyToClipboard}
						class="flex-1 cursor-pointer"
					>
						<Copy class="mr-2 h-4 w-4" />
						Copy
					</Button>
					<Button
						variant="outline"
						size="sm"
						onclick={downloadResult}
						class="flex-1 cursor-pointer"
					>
						<Download class="mr-2 h-4 w-4" />
						Download
					</Button>
				</div>

				<!-- Character Count -->
				<div class="text-center text-xs text-muted-foreground">
					{result.length.toLocaleString()} characters
				</div>

				<!-- Security Notice -->
				<div class="rounded-md border border-blue-200 bg-blue-50 p-3 text-xs text-blue-600">
					🔒 Your image has been securely encrypted. Save this data and remember your password to
					decrypt it later.
				</div>
			{/if}
		</CardContent>
	</Card>
</div>
