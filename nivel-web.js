/* Static browser helpers shared by the web port. */
(function () {
    'use strict';

    function downloadBlob(blob, fileName) {
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = fileName;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
    }

    function fitText(ctx, text, maxWidth) {
        if (ctx.measureText(text).width <= maxWidth) return text;
        let candidate = text;
        while (candidate.length > 0) {
            candidate = candidate.slice(0, -1);
            if (ctx.measureText(candidate + '…').width <= maxWidth) return candidate + '…';
        }
        return '…';
    }

    function roundedPath(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        if (typeof ctx.roundRect === 'function') {
            ctx.roundRect(x, y, width, height, radius);
        } else {
            ctx.moveTo(x + radius, y);
            ctx.arcTo(x + width, y, x + width, y + height, radius);
            ctx.arcTo(x + width, y + height, x, y + height, radius);
            ctx.arcTo(x, y + height, x, y, radius);
            ctx.arcTo(x, y, x + width, y, radius);
            ctx.closePath();
        }
    }

    function loadImage(url) {
        return new Promise((resolve) => {
            if (!url) {
                resolve(null);
                return;
            }
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => resolve(null);
            img.src = url;
        });
    }

    function drawBadge(ctx, text, anchorX, anchorY, background, color, fontSize, alignStart, baselineAtBottom, scale) {
        ctx.save();
        ctx.font = `700 ${fontSize * scale}px "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif`;
        const padX = 7 * scale;
        const padY = 4 * scale;
        const textWidth = ctx.measureText(text).width;
        const textHeight = fontSize * scale;
        const width = textWidth + padX * 2;
        const height = textHeight + padY * 2;
        let left = alignStart ? anchorX : anchorX - width;
        let top = baselineAtBottom ? anchorY - height : anchorY;
        roundedPath(ctx, left, top, width, height, 6 * scale);
        ctx.fillStyle = background;
        ctx.fill();
        ctx.fillStyle = color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, left + width / 2, top + height / 2 + scale);
        ctx.restore();
    }

    async function saveDeckSnapshot(payloadJson, fileName, onReady, onError) {
        try {
            const data = JSON.parse(payloadJson);
            const columns = 4;
            const cardW = 180;
            const cardH = 252;
            const gap = 16;
            const padding = 40;
            const headerH = 82;
            const radius = 10;
            const scale = 2;
            const rows = Math.max(1, Math.ceil(data.tiles.length / columns));
            const width = padding * 2 + cardW * columns + gap * (columns - 1);
            const height = padding * 2 + headerH + cardH * rows + gap * Math.max(0, rows - 1);

            const canvas = document.createElement('canvas');
            canvas.width = Math.round(width * scale);
            canvas.height = Math.round(height * scale);
            const ctx = canvas.getContext('2d');
            if (!ctx) throw new Error('canvas 2d unavailable');
            ctx.scale(scale, scale);

            // Poster background and frame.
            ctx.fillStyle = '#161618';
            ctx.fillRect(0, 0, width, height);
            ctx.strokeStyle = '#202020';
            ctx.lineWidth = 12;
            ctx.strokeRect(6, 6, width - 12, height - 12);

            // Header.
            ctx.fillStyle = '#d4d4d8';
            ctx.font = '700 22px "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'alphabetic';
            ctx.fillText('NIVEL ARENA DECK', padding, padding + 24);
            ctx.fillStyle = '#737373';
            ctx.font = '700 12px "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif';
            ctx.textAlign = 'right';
            ctx.fillText('CARDS: ' + data.cardCount + ' / 40', width - padding, padding + 24);
            ctx.textAlign = 'left';
            ctx.font = '400 11px "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif';
            ctx.fillText(fitText(ctx, data.name || '未命名牌组', width - padding * 2), padding, padding + 48);
            ctx.strokeStyle = '#2f2f2f';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(padding, padding + 62);
            ctx.lineTo(width - padding, padding + 62);
            ctx.stroke();

            // Preload every card image; individual failures become placeholders.
            const images = await Promise.all(data.tiles.map((tile) => loadImage(tile.image)));

            const gridTop = padding + headerH;
            for (let index = 0; index < data.tiles.length; index++) {
                const tile = data.tiles[index];
                const image = images[index];
                const col = index % columns;
                const row = Math.floor(index / columns);
                const left = padding + col * (cardW + gap);
                const top = gridTop + row * (cardH + gap);
                const right = left + cardW;
                const bottom = top + cardH;

                ctx.save();
                roundedPath(ctx, left, top, cardW, cardH, radius);
                ctx.clip();
                if (image) {
                    const sourceRatio = image.width / image.height;
                    const targetRatio = cardW / cardH;
                    let sx = 0, sy = 0, sw = image.width, sh = image.height;
                    if (sourceRatio > targetRatio) {
                        sw = image.height * targetRatio;
                        sx = (image.width - sw) / 2;
                    } else {
                        sh = image.width / targetRatio;
                        sy = (image.height - sh) / 2;
                    }
                    ctx.drawImage(image, sx, sy, sw, sh, left, top, cardW, cardH);
                } else {
                    ctx.fillStyle = '#26262a';
                    ctx.fillRect(left, top, cardW, cardH);
                    ctx.fillStyle = '#a0a0a8';
                    ctx.font = '600 16px "Noto Sans SC", "Microsoft YaHei", system-ui, sans-serif';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(fitText(ctx, tile.name || tile.id, cardW - 20), left + cardW / 2, top + cardH / 2);
                }
                ctx.restore();

                roundedPath(ctx, left, top, cardW, cardH, radius);
                ctx.strokeStyle = '#34343a';
                ctx.lineWidth = 2;
                ctx.stroke();

                if (tile.isLeader) {
                    drawBadge(ctx, 'LEADER', left + 8, top + 8, '#0d3a27', '#50dc9b', 14, true, false, 1);
                } else if (tile.trigger) {
                    drawBadge(ctx, 'TRIGGER', right - 8, top + 8, 'rgba(42,31,8,.88)', '#fbbf24', 12, false, false, 1);
                }
                if (tile.count > 1) {
                    drawBadge(ctx, '×' + tile.count, right - 8, bottom - 8, 'rgba(11,13,15,.86)', '#ffffff', 22, false, true, 1);
                }
            }

            const jpegBlob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
            if (!jpegBlob) throw new Error('failed to encode poster');
            const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
            const payloadBytes = new TextEncoder().encode(data.delimiter + data.csv);
            // Embed the deck payload as a standard JPEG COM segment and also keep
            // the legacy trailing copy. Different Android/browser file providers
            // preserve one or the other; the importer accepts either.
            let merged = new Uint8Array(jpegBytes.length + payloadBytes.length);
            merged.set(jpegBytes, 0);
            merged.set(payloadBytes, jpegBytes.length);
            const segmentLength = payloadBytes.length + 2;
            if (segmentLength <= 0xFFFF) {
                const eoiAt = jpegBytes.length >= 2 &&
                    jpegBytes[jpegBytes.length - 2] === 0xFF &&
                    jpegBytes[jpegBytes.length - 1] === 0xD9
                    ? jpegBytes.length - 2
                    : jpegBytes.length;
                const segment = new Uint8Array(4 + payloadBytes.length);
                segment[0] = 0xFF;
                segment[1] = 0xFE;
                segment[2] = (segmentLength >> 8) & 0xFF;
                segment[3] = segmentLength & 0xFF;
                segment.set(payloadBytes, 4);
                merged = new Uint8Array(jpegBytes.length + segment.length + payloadBytes.length);
                merged.set(jpegBytes.subarray(0, eoiAt), 0);
                merged.set(segment, eoiAt);
                merged.set(jpegBytes.subarray(eoiAt), eoiAt + segment.length);
                merged.set(payloadBytes, jpegBytes.length + segment.length);
            }
            downloadBlob(new Blob([merged], { type: 'image/jpeg' }), fileName);
            if (onReady) onReady();
        } catch (error) {
            console.error('NIVEL deck snapshot failed', error);
            if (onError) onError();
        }
    }

    async function downloadAllOffline(onProgress, onDone) {
        try {
            const manifest = await fetch('asset-manifest.json', { cache: 'no-store' }).then((response) => response.json());
            const cache = await caches.open(manifest.cacheName);
            const urls = manifest.all || [];
            let next = 0;
            let completed = 0;
            let lastReport = 0;
            const report = (force) => {
                const now = Date.now();
                if (onProgress && (force || now - lastReport > 180)) {
                    lastReport = now;
                    onProgress(completed, urls.length);
                }
            };
            const worker = async () => {
                while (true) {
                    const index = next++;
                    if (index >= urls.length) return;
                    const url = urls[index];
                    try {
                        if (!(await cache.match(url))) {
                            const response = await fetch(url, { cache: 'reload' });
                            if (response.ok) await cache.put(url, response);
                        }
                    } catch (error) {
                        console.warn('NIVEL offline asset skipped', url, error);
                    }
                    completed++;
                    report(false);
                }
            };
            await Promise.all(Array.from({ length: 6 }, () => worker()));
            report(true);
            if (onDone) onDone(completed, urls.length);
        } catch (error) {
            console.error('NIVEL offline download failed', error);
            if (onDone) onDone(-1, -1);
        }
    }

    globalThis.NivelDeckSnapshot = { save: saveDeckSnapshot };
    globalThis.NivelOffline = { downloadAll: downloadAllOffline };
})();
