import pako from 'pako';

export function formatBytes(bytes) {
	if (bytes === 0) return '0 B';
	const k = 1024;
	const sizes = ['B', 'KB', 'MB', 'GB'];
	const i = Math.floor(Math.log(bytes) / Math.log(k));
	return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function compressString(str) {
	try {
		const encoder = new TextEncoder();
		const data = encoder.encode(str);

		const compressed = pako.deflate(data, {
			level: 9,
			windowBits: 15,
			memLevel: 8,
			strategy: 0
		});

		return btoa(String.fromCharCode(...compressed));
	} catch (error) {
		console.warn('Compression failed, using uncompressed data:', error);
		return str;
	}
}

export function decompressString(compressedStr) {
	try {
		const compressed = new Uint8Array(
			atob(compressedStr)
				.split('')
				.map((char) => char.charCodeAt(0))
		);

		const decompressed = pako.inflate(compressed);
		const decoder = new TextDecoder();
		return decoder.decode(decompressed);
	} catch (error) {
		console.warn('Decompression failed, assuming uncompressed data:', error);
		return compressedStr;
	}
}

export async function compressImage(file, maxWidth = 400, quality = 0.6) {
	return new Promise((resolve) => {
		const canvas = document.createElement('canvas');
		const ctx = canvas.getContext('2d');
		const img = new Image();

		img.onload = () => {
			const ratio = Math.min(maxWidth / img.width, maxWidth / img.height, 1);
			canvas.width = img.width * ratio;
			canvas.height = img.height * ratio;

			ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
			canvas.toBlob(resolve, 'image/jpeg', quality);
		};

		img.src = URL.createObjectURL(file);
	});
}

export async function fileToBase64(file) {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();
		reader.onload = () => resolve(reader.result.split(',')[1]);
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});
}

export async function deriveKey(password, salt) {
	const encoder = new TextEncoder();
	const keyMaterial = await crypto.subtle.importKey(
		'raw',
		encoder.encode(password),
		'PBKDF2',
		false,
		['deriveKey']
	);

	return crypto.subtle.deriveKey(
		{
			name: 'PBKDF2',
			salt: encoder.encode(salt),
			iterations: 100000,
			hash: 'SHA-256'
		},
		keyMaterial,
		{ name: 'AES-GCM', length: 256 },
		false,
		['encrypt', 'decrypt']
	);
}

export async function encryptData(data, password) {
	const encoder = new TextEncoder();
	const key = await deriveKey(password, 'image-encrypt-salt');
	const iv = crypto.getRandomValues(new Uint8Array(12));

	const encrypted = await crypto.subtle.encrypt(
		{ name: 'AES-GCM', iv: iv },
		key,
		encoder.encode(data)
	);

	const combined = new Uint8Array(iv.length + encrypted.byteLength);
	combined.set(iv);
	combined.set(new Uint8Array(encrypted), iv.length);

	return btoa(String.fromCharCode(...combined))
		.replace(/\+/g, '-')
		.replace(/\//g, '_')
		.replace(/=/g, '');
}

export async function decryptData(encryptedString, password) {
	try {
		let padded = encryptedString.replace(/-/g, '+').replace(/_/g, '/');
		while (padded.length % 4) padded += '=';

		const combined = new Uint8Array(
			atob(padded)
				.split('')
				.map((char) => char.charCodeAt(0))
		);

		const iv = combined.slice(0, 12);
		const encrypted = combined.slice(12);

		const key = await deriveKey(password, 'image-encrypt-salt');
		const decrypted = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv }, key, encrypted);

		return new TextDecoder().decode(decrypted);
	} catch (error) {
		throw new Error('Decryption failed - check your password');
	}
}
