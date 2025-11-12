class ClckShortener {
    constructor(options = {}) {
        this.baseUrl = 'https://clck.ru/--';
        this.timeout = options.timeout || 10000;
    }

    async shorten(url) {
        if (!this._isValidUrl(url)) {
            throw new Error('رابط غير صالح');
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), this.timeout);

        try {
            const response = await fetch(`${this.baseUrl}?url=${encodeURIComponent(url)}`, {
                method: 'GET',
                signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                throw new Error(`فشل في اختصار الرابط: ${response.status}`);
            }

            const shortUrl = await response.text();

            if (!this._isValidShortUrl(shortUrl)) {
                throw new Error('استجابة غير متوقعة من خدمة الاختصار');
            }

            return shortUrl;
        } catch (error) {
            if (error.name === 'AbortError') {
                throw new Error('انتهت مهلة الطلب');
            }
            throw error;
        }
    }

    async shortenBatch(urls) {
        if (!Array.isArray(urls)) {
            throw new Error('المعطى يجب أن يكون مصفوفة من الروابط');
        }

        const results = {
            successful: {},
            errors: {}
        };

        const promises = urls.map(async (url) => {
            try {
                const shortUrl = await this.shorten(url);
                results.successful[url] = shortUrl;
            } catch (error) {
                results.errors[url] = error.message;
            }
        });

        await Promise.all(promises);
        return results;
    }

    _isValidUrl(url) {
        if (typeof url !== 'string' || !url.trim()) {
            return false;
        }
        try {
            const urlObj = new URL(url);
            return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
        } catch (e) {
            return false;
        }
    }

    _isValidShortUrl(url) {
        return typeof url === 'string' && 
               url.trim().length > 0 && 
               url.startsWith('https://clck.ru/');
    }

    setTimeout(milliseconds) {
        if (typeof milliseconds !== 'number' || milliseconds <= 0) {
            throw new Error('وقت الانتهاء يجب أن يكون رقمًا موجبًا');
        }
        this.timeout = milliseconds;
    }
}

window.ClckShortener = ClckShortener;
