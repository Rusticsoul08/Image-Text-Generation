// AI Image Search Application
class AIImageSearchApp {
    constructor() {
        // Application state
        this.isGenerating = false;
        this.currentResults = [];
        this.placeholderTexts = [
            "A futuristic cityscape with neon lights",
            "Cyberpunk robot in a neon-lit laboratory", 
            "Digital art of a glowing forest with electric trees",
            "Neon portrait with glowing eyes",
            "Abstract geometric patterns with bright colors",
            "Space station with aurora borealis",
            "Underwater city with bioluminescent coral"
        ];
        this.placeholderIndex = 0;
        this.placeholderInterval = null;

        // API providers configuration
        this.apiProviders = {
            huggingface: {
                name: "Hugging Face FLUX.1",
                endpoint: "https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-dev",
                headers: (token) => ({
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }),
                body: (prompt) => JSON.stringify({ inputs: prompt }),
                credentials: ["token"],
                free: true,
                recommended: true,
                info: "Free tier with rate limiting. Get your token at huggingface.co"
            },
            cloudflare: {
                name: "Cloudflare Workers AI",
                endpoint: (accountId) => `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/stabilityai/stable-diffusion-xl-base-1.0`,
                headers: (token) => ({
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }),
                body: (prompt) => JSON.stringify({ prompt: prompt }),
                credentials: ["account_id", "token"],
                free: true,
                limit: "10,000 neurons/day",
                info: "10,000 free generations per day. Get credentials from Cloudflare dashboard"
            },
            aihorde: {
                name: "AI Horde (Anonymous)",
                endpoint: "https://aihorde.net/api/v2/generate/async",
                headers: () => ({
                    "apikey": "0000000000",
                    "Content-Type": "application/json"
                }),
                body: (prompt) => JSON.stringify({
                    prompt: prompt,
                    params: {
                        sampler_name: "k_dpmpp_2m",
                        cfg_scale: 7,
                        denoising_strength: 1,
                        seed: "",
                        height: 512,
                        width: 512,
                        seed_variation: 1,
                        post_processing: [],
                        karras: true,
                        tiling: false,
                        hires_fix: false,
                        clip_skip: 1,
                        control_type: "",
                        image_is_control: false,
                        return_control_map: false,
                        facefixer_strength: 0.75,
                        loras: [],
                        tis: [],
                        special: {}
                    },
                    nsfw: false,
                    trusted_workers: false,
                    slow_workers: true,
                    censor_nsfw: false,
                    workers: [],
                    models: ["stable_diffusion"]
                }),
                credentials: [],
                free: true,
                queueBased: true,
                info: "Completely anonymous, no signup required. Queue-based generation"
            },
            deepai: {
                name: "DeepAI",
                endpoint: "https://api.deepai.org/api/text2img",
                headers: (token) => ({
                    "Api-Key": token
                }),
                body: (prompt) => {
                    const formData = new FormData();
                    formData.append('text', prompt);
                    return formData;
                },
                credentials: ["token"],
                free: true,
                fallback: true,
                info: "Free tier available. Simple fallback option"
            }
        };

        // Load saved settings
        this.loadSettings();
        
        // Initialize the application
        this.init();
    }

    init() {
        // Get DOM elements
        this.searchInput = document.getElementById('searchInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.settingsBtn = document.getElementById('settingsBtn');
        this.settingsModal = document.getElementById('settingsModal');
        this.closeBtn = document.getElementById('closeBtn');
        this.modalBackdrop = document.getElementById('modalBackdrop');
        this.settingsForm = document.getElementById('settingsForm');
        this.apiProvider = document.getElementById('apiProvider');
        this.credentialFields = document.getElementById('credentialFields');
        this.apiInfo = document.getElementById('apiInfo');
        this.testApiBtn = document.getElementById('testApiBtn');
        this.apiStatus = document.getElementById('apiStatus');
        this.loadingContainer = document.getElementById('loadingContainer');
        this.loadingText = document.getElementById('loadingText');
        this.resultsContainer = document.getElementById('resultsContainer');
        this.examplePrompts = document.getElementById('examplePrompts');

        // Bind event listeners
        this.bindEvents();
        
        // Initialize UI
        this.startPlaceholderRotation();
        this.renderCredentialFields();
        this.populateSettings();
    }

    bindEvents() {
        // Search functionality
        this.searchBtn.addEventListener('click', () => this.handleSearch());
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.handleSearch();
            }
        });

        // Example prompts
        this.examplePrompts.addEventListener('click', (e) => {
            if (e.target.classList.contains('example-btn')) {
                this.searchInput.value = e.target.dataset.prompt;
                this.handleSearch();
            }
        });

        // Settings modal
        this.settingsBtn.addEventListener('click', () => this.openSettings());
        this.closeBtn.addEventListener('click', () => this.closeSettings());
        this.modalBackdrop.addEventListener('click', () => this.closeSettings());
        
        // Settings form
        this.apiProvider.addEventListener('change', () => this.renderCredentialFields());
        this.settingsForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveSettings();
        });
        this.testApiBtn.addEventListener('click', () => this.testApiConnection());

        // Prevent modal close on content click
        document.querySelector('.modal-content').addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }

    startPlaceholderRotation() {
        if (this.placeholderInterval) {
            clearInterval(this.placeholderInterval);
        }
        
        this.placeholderInterval = setInterval(() => {
            this.placeholderIndex = (this.placeholderIndex + 1) % this.placeholderTexts.length;
            this.searchInput.placeholder = this.placeholderTexts[this.placeholderIndex];
        }, 3000);
    }

    async handleSearch() {
        const prompt = this.searchInput.value.trim();
        if (!prompt || this.isGenerating) return;

        // Check if API is configured
        if (!this.isApiConfigured()) {
            this.showApiStatus('Please configure an API provider in settings first', 'error');
            this.openSettings();
            return;
        }

        this.isGenerating = true;
        this.showLoading(true);
        this.searchBtn.disabled = true;

        try {
            const imageUrl = await this.generateImage(prompt);
            this.displayResult(prompt, imageUrl);
        } catch (error) {
            console.error('Generation failed:', error);
            this.showApiStatus('Failed to generate image: ' + error.message, 'error');
        } finally {
            this.isGenerating = false;
            this.showLoading(false);
            this.searchBtn.disabled = false;
        }
    }

    async generateImage(prompt) {
        const provider = this.apiProviders[this.settings.apiProvider];
        if (!provider) {
            throw new Error('Invalid API provider');
        }

        let endpoint = provider.endpoint;
        if (typeof endpoint === 'function') {
            endpoint = endpoint(this.settings.credentials.account_id);
        }

        const headers = provider.headers(this.settings.credentials.token);
        const body = provider.body(prompt);

        const response = await fetch(endpoint, {
            method: 'POST',
            headers: headers,
            body: body
        });

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        // Handle different response types based on provider
        if (this.settings.apiProvider === 'huggingface') {
            const blob = await response.blob();
            return URL.createObjectURL(blob);
        } else if (this.settings.apiProvider === 'cloudflare') {
            const data = await response.json();
            if (data.result && data.result.image) {
                return `data:image/png;base64,${data.result.image}`;
            }
        } else if (this.settings.apiProvider === 'aihorde') {
            const data = await response.json();
            if (data.id) {
                // AI Horde is queue-based, need to poll for result
                return await this.pollAIHordeResult(data.id);
            }
        } else if (this.settings.apiProvider === 'deepai') {
            const data = await response.json();
            if (data.output_url) {
                return data.output_url;
            }
        }

        throw new Error('Invalid response format');
    }

    async pollAIHordeResult(jobId, maxAttempts = 30) {
        for (let i = 0; i < maxAttempts; i++) {
            try {
                const response = await fetch(`https://aihorde.net/api/v2/generate/check/${jobId}`);
                const data = await response.json();

                if (data.done && data.generations && data.generations.length > 0) {
                    return data.generations[0].img;
                }

                if (data.faulted) {
                    throw new Error('Generation failed on AI Horde');
                }

                // Update loading text with queue position
                if (data.queue_position !== undefined) {
                    this.loadingText.textContent = `Queue position: ${data.queue_position}`;
                }

                // Wait before next poll
                await new Promise(resolve => setTimeout(resolve, 2000));
            } catch (error) {
                console.error('Polling error:', error);
            }
        }
        throw new Error('Timeout waiting for AI Horde result');
    }

    displayResult(prompt, imageUrl) {
        const resultDiv = document.createElement('div');
        resultDiv.className = 'result-item';

        const img = document.createElement('img');
        img.src = imageUrl;
        img.alt = prompt;
        img.className = 'result-image';
        img.onclick = () => this.viewFullSize(imageUrl);

        const actionsDiv = document.createElement('div');
        actionsDiv.className = 'result-actions';

        const promptDiv = document.createElement('div');
        promptDiv.className = 'result-prompt';
        promptDiv.textContent = prompt;

        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'download-btn';
        downloadBtn.textContent = 'Download';
        downloadBtn.onclick = () => this.downloadImage(imageUrl, prompt);

        actionsDiv.appendChild(promptDiv);
        actionsDiv.appendChild(downloadBtn);
        resultDiv.appendChild(img);
        resultDiv.appendChild(actionsDiv);

        // Add to beginning of results
        this.resultsContainer.insertBefore(resultDiv, this.resultsContainer.firstChild);
        
        // Store result
        this.currentResults.unshift({ prompt, imageUrl, timestamp: Date.now() });
        
        // Limit stored results
        if (this.currentResults.length > 50) {
            this.currentResults = this.currentResults.slice(0, 50);
            // Remove oldest result from DOM
            const children = this.resultsContainer.children;
            if (children.length > 50) {
                this.resultsContainer.removeChild(children[children.length - 1]);
            }
        }
    }

    viewFullSize(imageUrl) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-backdrop"></div>
            <div class="modal-content" style="max-width: 90vw; max-height: 90vh; padding: 1rem;">
                <img src="${imageUrl}" style="width: 100%; height: auto; max-height: 80vh; object-fit: contain; border-radius: 12px;">
                <button class="close-btn" style="position: absolute; top: 1rem; right: 1rem;">&times;</button>
            </div>
        `;

        const closeModal = () => {
            document.body.removeChild(modal);
        };

        modal.querySelector('.modal-backdrop').onclick = closeModal;
        modal.querySelector('.close-btn').onclick = closeModal;
        
        document.body.appendChild(modal);
    }

    async downloadImage(imageUrl, prompt) {
        try {
            const response = await fetch(imageUrl);
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `ai-image-${prompt.substring(0, 30).replace(/[^a-z0-9]/gi, '-').toLowerCase()}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Download failed:', error);
        }
    }

    showLoading(show) {
        if (show) {
            this.loadingContainer.classList.remove('hidden');
            this.loadingText.textContent = 'Generating your image...';
        } else {
            this.loadingContainer.classList.add('hidden');
        }
    }

    openSettings() {
        this.settingsModal.classList.remove('hidden');
        this.populateSettings();
    }

    closeSettings() {
        this.settingsModal.classList.add('hidden');
        this.apiStatus.textContent = '';
        this.apiStatus.className = 'api-status';
    }

    renderCredentialFields() {
        const provider = this.apiProviders[this.apiProvider.value];
        this.credentialFields.innerHTML = '';
        
        // Show API info
        this.apiInfo.innerHTML = `<strong>${provider.name}</strong><br>${provider.info}`;
        
        if (provider.credentials.length === 0) {
            this.credentialFields.innerHTML = '<p style="color: #00ff85;">No credentials required for this provider.</p>';
            return;
        }

        provider.credentials.forEach(credType => {
            const group = document.createElement('div');
            group.className = 'form-group';
            
            const label = document.createElement('label');
            label.textContent = this.formatCredentialLabel(credType);
            label.setAttribute('for', credType);
            
            const input = document.createElement('input');
            input.type = 'password';
            input.id = credType;
            input.name = credType;
            input.placeholder = `Enter your ${this.formatCredentialLabel(credType).toLowerCase()}`;
            input.autocomplete = 'off';
            
            group.appendChild(label);
            group.appendChild(input);
            this.credentialFields.appendChild(group);
        });
    }

    formatCredentialLabel(credType) {
        const labels = {
            'token': 'API Token',
            'account_id': 'Account ID',
            'api_key': 'API Key'
        };
        return labels[credType] || credType.charAt(0).toUpperCase() + credType.slice(1);
    }

    populateSettings() {
        this.apiProvider.value = this.settings.apiProvider;
        this.renderCredentialFields();
        
        // Populate credential fields with saved values
        setTimeout(() => {
            Object.keys(this.settings.credentials).forEach(key => {
                const input = document.getElementById(key);
                if (input) {
                    input.value = this.settings.credentials[key];
                }
            });
        }, 100);
    }

    saveSettings() {
        const formData = new FormData(this.settingsForm);
        const credentials = {};
        
        // Get credentials from form
        const provider = this.apiProviders[formData.get('apiProvider')];
        provider.credentials.forEach(credType => {
            const value = formData.get(credType);
            if (value) {
                credentials[credType] = value.trim();
            }
        });

        this.settings = {
            apiProvider: formData.get('apiProvider'),
            credentials: credentials
        };

        localStorage.setItem('ai-image-search-settings', JSON.stringify(this.settings));
        this.showApiStatus('Settings saved successfully!', 'success');
        
        setTimeout(() => {
            this.closeSettings();
        }, 1500);
    }

    async testApiConnection() {
        if (!this.isApiConfigured()) {
            this.showApiStatus('Please fill in all required credentials', 'error');
            return;
        }

        this.testApiBtn.disabled = true;
        this.showApiStatus('Testing connection...', '');

        try {
            await this.generateImage('test');
            this.showApiStatus('Connection successful!', 'success');
        } catch (error) {
            this.showApiStatus(`Connection failed: ${error.message}`, 'error');
        } finally {
            this.testApiBtn.disabled = false;
        }
    }

    isApiConfigured() {
        if (!this.settings || !this.settings.apiProvider) return false;
        
        const provider = this.apiProviders[this.settings.apiProvider];
        if (!provider) return false;
        
        // Check if all required credentials are present
        return provider.credentials.every(credType => 
            this.settings.credentials[credType] && 
            this.settings.credentials[credType].trim()
        );
    }

    showApiStatus(message, type) {
        this.apiStatus.textContent = message;
        this.apiStatus.className = `api-status ${type}`;
        
        if (type === 'success') {
            setTimeout(() => {
                this.apiStatus.textContent = '';
                this.apiStatus.className = 'api-status';
            }, 3000);
        }
    }

    loadSettings() {
        const saved = localStorage.getItem('ai-image-search-settings');
        if (saved) {
            this.settings = JSON.parse(saved);
        } else {
            this.settings = {
                apiProvider: 'huggingface',
                credentials: {}
            };
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new AIImageSearchApp();
});