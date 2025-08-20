<script lang="ts">
	import {
		Card,
		CardContent,
		CardDescription,
		CardHeader,
		CardTitle
	} from '$lib/components/ui/card';
	import { Button } from '$lib/components/ui/button';
	import { Lock, Unlock, Shield, Image, ArrowRight, Zap, Eye } from '@lucide/svelte/icons';
	import { goto } from '$app/navigation';

	function navigateToEncryption() {
		goto('/actions/encrypt');
	}

	function navigateToDecryption() {
		goto('/actions/decrypt');
	}
</script>

<div class="min-h-screen bg-background">
	<!-- Header Section -->
	<div class="container mx-auto px-4 py-12">
		<div class="mb-16 text-center">
			<div class="mb-6 flex items-center justify-center">
				<Shield class="mr-3 h-12 w-12 text-primary" />
				<h1
					class="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-4xl font-bold text-transparent md:text-5xl"
				>
					Image Encryption Tool
				</h1>
			</div>
			<p class="mx-auto max-w-2xl text-xl leading-relaxed text-muted-foreground">
				Military-grade image encryption and decryption tool. Protect your sensitive images with
				advanced compression and AES-256 encryption.
			</p>

			<!-- Feature Pills -->
			<div class="mt-8 flex flex-wrap justify-center gap-3">
				<div
					class="flex items-center rounded-full bg-blue-100 px-4 py-2 text-sm font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
				>
					<Zap class="mr-2 h-4 w-4" />
					Fast Compression
				</div>
				<div
					class="flex items-center rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-700 dark:bg-green-900/30 dark:text-green-300"
				>
					<Shield class="mr-2 h-4 w-4" />
					AES-256 Encryption
				</div>
				<div
					class="flex items-center rounded-full bg-purple-100 px-4 py-2 text-sm font-medium text-purple-700 dark:bg-purple-900/30 dark:text-purple-300"
				>
					<Eye class="mr-2 h-4 w-4" />
					Privacy First
				</div>
			</div>
		</div>

		<!-- Main Action Cards -->
		<div class="mx-auto grid max-w-6xl grid-cols-1 gap-8 lg:grid-cols-2">
			<!-- Encryption Card -->
			<Card
				class="group relative overflow-hidden border-0 bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-xl transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl dark:from-blue-600 dark:to-blue-700"
			>
				<div
					class="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
				></div>

				<CardHeader class="relative z-10 pb-4">
					<div class="mb-4 flex items-center">
						<div class="rounded-xl bg-white/20 p-3 backdrop-blur-sm">
							<Lock class="h-8 w-8" />
						</div>
					</div>
					<CardTitle class="mb-2 text-2xl font-bold">Encrypt Images</CardTitle>
					<CardDescription class="text-base leading-relaxed text-blue-100">
						Secure your sensitive images with military-grade encryption. Upload any image and
						protect it with a password.
					</CardDescription>
				</CardHeader>

				<CardContent class="relative z-10 space-y-6">
					<!-- Features List -->
					<div class="space-y-3">
						<div class="flex items-center text-blue-100">
							<div class="mr-3 h-2 w-2 rounded-full bg-white opacity-80"></div>
							<span class="text-sm">Automatic image compression to reduce file size</span>
						</div>
						<div class="flex items-center text-blue-100">
							<div class="mr-3 h-2 w-2 rounded-full bg-white opacity-80"></div>
							<span class="text-sm">AES-256-GCM encryption with PBKDF2 key derivation</span>
						</div>
						<div class="flex items-center text-blue-100">
							<div class="mr-3 h-2 w-2 rounded-full bg-white opacity-80"></div>
							<span class="text-sm">Supports JPG, PNG, GIF, and WebP formats</span>
						</div>
						<div class="flex items-center text-blue-100">
							<div class="mr-3 h-2 w-2 rounded-full bg-white opacity-80"></div>
							<span class="text-sm">Secure text output for easy storage and sharing</span>
						</div>
					</div>

					<!-- Stats -->
					<div class="grid grid-cols-2 gap-4 border-t border-white/20 py-4">
						<div class="text-center">
							<div class="text-2xl font-bold text-white">256-bit</div>
							<div class="text-xs text-blue-200">Encryption</div>
						</div>
						<div class="text-center">
							<div class="text-2xl font-bold text-white">~70%</div>
							<div class="text-xs text-blue-200">Size Reduction</div>
						</div>
					</div>

					<!-- Action Button -->
					<Button
						class="w-full cursor-pointer bg-white py-3 font-semibold text-blue-600 transition-all duration-300 group-hover:shadow-lg hover:bg-blue-50"
						size="lg"
						onclick={navigateToEncryption}
					>
						<span class="mr-2">Start Encrypting</span>
						<ArrowRight
							class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
						/>
					</Button>
				</CardContent>
			</Card>

			<!-- Decryption Card -->
			<Card
				class="group relative overflow-hidden border-0 bg-gradient-to-br from-purple-500 to-purple-600 text-white shadow-xl transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl dark:from-purple-600 dark:to-purple-700"
			>
				<div
					class="absolute inset-0 bg-gradient-to-br from-purple-400/20 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
				></div>

				<CardHeader class="relative z-10 pb-4">
					<div class="mb-4 flex items-center">
						<div class="rounded-xl bg-white/20 p-3 backdrop-blur-sm">
							<Unlock class="h-8 w-8" />
						</div>
					</div>
					<CardTitle class="mb-2 text-2xl font-bold">Decrypt Images</CardTitle>
					<CardDescription class="text-base leading-relaxed text-purple-100">
						Restore your encrypted images back to their original form. Enter your encrypted data and
						password to unlock.
					</CardDescription>
				</CardHeader>

				<CardContent class="relative z-10 space-y-6">
					<!-- Features List -->
					<div class="space-y-3">
						<div class="flex items-center text-purple-100">
							<div class="mr-3 h-2 w-2 rounded-full bg-white opacity-80"></div>
							<span class="text-sm">Upload encrypted files or paste data directly</span>
						</div>
						<div class="flex items-center text-purple-100">
							<div class="mr-3 h-2 w-2 rounded-full bg-white opacity-80"></div>
							<span class="text-sm">Automatic decompression and image reconstruction</span>
						</div>
						<div class="flex items-center text-purple-100">
							<div class="mr-3 h-2 w-2 rounded-full bg-white opacity-80"></div>
							<span class="text-sm">Preview decrypted images before downloading</span>
						</div>
						<div class="flex items-center text-purple-100">
							<div class="mr-3 h-2 w-2 rounded-full bg-white opacity-80"></div>
							<span class="text-sm">Download restored images in original quality</span>
						</div>
					</div>

					<!-- Stats -->
					<div class="grid grid-cols-2 gap-4 border-t border-white/20 py-4">
						<div class="text-center">
							<div class="text-2xl font-bold text-white">Instant</div>
							<div class="text-xs text-purple-200">Processing</div>
						</div>
						<div class="text-center">
							<div class="text-2xl font-bold text-white">100%</div>
							<div class="text-xs text-purple-200">Quality Restore</div>
						</div>
					</div>

					<!-- Action Button -->
					<Button
						class=" w-full cursor-pointer bg-white py-3 font-semibold text-purple-600 transition-all duration-300 group-hover:shadow-lg hover:bg-purple-50"
						size="lg"
						onclick={navigateToDecryption}
					>
						<span class="mr-2">Start Decrypting</span>
						<ArrowRight
							class="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
						/>
					</Button>
				</CardContent>
			</Card>
		</div>

		<!-- How It Works Section -->
		<div class="mt-20 text-center">
			<h2 class="mb-8 text-3xl font-bold text-foreground">How It Works</h2>
			<div class="mx-auto grid max-w-4xl grid-cols-1 gap-8 md:grid-cols-3">
				<div class="space-y-4">
					<div
						class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30"
					>
						<Image class="h-8 w-8 text-blue-600 dark:text-blue-400" />
					</div>
					<h3 class="text-xl font-semibold text-foreground">1. Upload Image</h3>
					<p class="text-muted-foreground">
						Select any image file from your device. We support all common formats and automatically
						optimize file size.
					</p>
				</div>

				<div class="space-y-4">
					<div
						class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/30"
					>
						<Lock class="h-8 w-8 text-green-600 dark:text-green-400" />
					</div>
					<h3 class="text-xl font-semibold text-foreground">2. Secure Encryption</h3>
					<p class="text-muted-foreground">
						Your image is compressed and encrypted using AES-256 with your password. The result is
						secure text data.
					</p>
				</div>

				<div class="space-y-4">
					<div
						class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30"
					>
						<Shield class="h-8 w-8 text-purple-600 dark:text-purple-400" />
					</div>
					<h3 class="text-xl font-semibold text-foreground">3. Safe Storage</h3>
					<p class="text-muted-foreground">
						Store or share the encrypted data safely. Only you can decrypt it back to the original
						image with your password.
					</p>
				</div>
			</div>
		</div>

		<!-- Security Notice -->
		<div class="mx-auto mt-16 max-w-4xl">
			<Card
				class="border-2 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/30"
			>
				<CardContent class="p-6">
					<div class="flex items-start space-x-4">
						<Shield class="mt-1 h-6 w-6 flex-shrink-0 text-amber-600 dark:text-amber-400" />
						<div>
							<h4 class="mb-2 font-semibold text-amber-800 dark:text-amber-200">
								Privacy & Security
							</h4>
							<p class="text-sm leading-relaxed text-amber-700 dark:text-amber-300">
								All encryption and decryption happens locally in your browser. Your images and
								passwords never leave your device. We use industry-standard AES-256-GCM encryption
								with PBKDF2 key derivation for maximum security.
							</p>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	</div>
</div>
