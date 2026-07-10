(function() {
    // ⚙️ License Guard System Configuration
    const CONFIG = {
        // Change this URL to your deployed API endpoint
        apiEndpoint: 'https://template.allysoftsolutions.com/server/public/verify-license',
        localStorageKey: 'template_license_token',
        templateName: 'Template License System'
    };

    // Get current script element to read data attributes (e.g. data-name="Salon")
    const currentScript = document.currentScript;
    if (currentScript) {
        const nameAttr = currentScript.getAttribute('data-name');
        if (nameAttr) CONFIG.templateName = nameAttr;
        
        const apiAttr = currentScript.getAttribute('data-api');
        if (apiAttr) CONFIG.apiEndpoint = apiAttr;
    }

    function init() {
        const token = localStorage.getItem(CONFIG.localStorageKey);
        const currentDomain = window.location.hostname;

        // 🚀 PREVIEW BYPASS: Detect master dashboard domain from script source
        let dashboardHost = 'template.allysoftsolutions.com';
        if (currentScript) {
            const src = currentScript.getAttribute('src');
            if (src && src.startsWith('http')) {
                try {
                    dashboardHost = new URL(src).hostname;
                } catch (e) {}
            }
        }
        
        // 🚀 Always bypass if running on the official live dashboard domain
        if (currentDomain === 'template.allysoftsolutions.com') {
            return;
        }

        // 🚀 Always bypass if logged into the admin dashboard on localhost/live
        try {
            if (localStorage.getItem('dash_auth') === 'true') {
                return;
            }
        } catch (e) {}
        
        // Allow live previews on your dashboard domain and local developer instances
        const force = currentScript ? currentScript.getAttribute('data-force') === 'true' : false;
        if (!force && (currentDomain === dashboardHost || currentDomain === 'localhost' || currentDomain === '127.0.0.1')) {
            return;
        }
        
        if (token) {
            // Already validated - let the site load normally
            // Execute automatic background verification to check status changes (e.g. suspension)
            const storedKey = localStorage.getItem('template_license_key');
            const storedInstId = localStorage.getItem('template_installation_id');
            if (storedKey) {
                fetch(CONFIG.apiEndpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        license_key: storedKey,
                        domain: currentDomain,
                        installation_id: storedInstId || ''
                    })
                })
                .then(async (res) => {
                    if (res.status === 403) {
                        // License blocked or copied elsewhere. Clear credentials & lock template.
                        localStorage.removeItem(CONFIG.localStorageKey);
                        localStorage.removeItem('template_license_key');
                        localStorage.removeItem('template_installation_id');
                        window.location.reload();
                    } else if (res.ok) {
                        const data = await res.json();
                        if (data && data.status === 'success') {
                            if (data.installation_id) {
                                localStorage.setItem('template_installation_id', data.installation_id);
                            }
                            localStorage.setItem(CONFIG.localStorageKey, data.activation_token);
                        }
                    }
                })
                .catch(() => {});
            }
            return;
        }

        // 🖼️ Inject modern CSS styling for activation modal
        const style = document.createElement('style');
        style.innerHTML = `
            .lic-overlay {
                position: fixed; inset: 0; background: rgba(9, 13, 22, 0.96); backdrop-filter: blur(12px);
                display: flex; align-items: center; justify-content: center; z-index: 99999999;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
                color: #e2e8f0; line-height: 1.6;
            }
            .lic-box {
                background: #1e293b; border: 1px solid #334155; border-radius: 20px; padding: 40px 30px;
                max-width: 440px; width: 90%; text-align: center; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
                box-sizing: border-box;
            }
            .lic-icon {
                display: inline-flex; align-items: center; justify-content: center;
                width: 60px; height: 60px; border-radius: 50%; background: rgba(56, 189, 248, 0.1);
                color: #38bdf8; margin-bottom: 24px; font-size: 24px; font-weight: bold;
            }
            .lic-title { font-size: 1.6rem; font-weight: 800; margin: 0 0 10px 0; color: #fff; letter-spacing: -0.5px; }
            .lic-desc { font-size: 0.9rem; color: #94a3b8; margin-bottom: 30px; }
            .lic-input-wrap { position: relative; margin-bottom: 20px; text-align: left; }
            .lic-label { font-size: 0.75rem; text-transform: uppercase; font-weight: 700; color: #64748b; letter-spacing: 1px; display: block; margin-bottom: 6px; }
            .lic-input {
                width: 100%; padding: 14px 16px; border-radius: 10px; border: 1px solid #475569;
                background: #0f172a; color: #fff; font-size: 1.1rem; text-align: center; font-family: monospace;
                letter-spacing: 2px; outline: none; box-sizing: border-box; transition: all 0.2s ease;
            }
            .lic-input:focus { border-color: #38bdf8; box-shadow: 0 0 0 3px rgba(56, 189, 248, 0.15); }
            .lic-btn {
                width: 100%; padding: 14px; border-radius: 10px; border: none; background: #38bdf8;
                color: #0f172a; font-weight: 700; font-size: 1rem; cursor: pointer; transition: all 0.2s ease;
            }
            .lic-btn:hover { background: #7dd3fc; transform: translateY(-1px); }
            .lic-btn:disabled { background: #475569; color: #94a3b8; cursor: not-allowed; transform: none; }
            .lic-error {
                color: #f87171; font-size: 0.825rem; margin-top: 15px; display: none; text-align: center;
                background: rgba(248, 113, 113, 0.1); border: 1px solid rgba(248, 113, 113, 0.2);
                border-radius: 8px; padding: 10px 14px; line-height: 1.4;
            }
            .lic-note {
                font-size: 0.78rem; color: #94a3b8; margin-top: 24px;
                border-top: 1px solid #334155; padding-top: 16px;
                text-align: left; line-height: 1.45;
            }
        `;
        document.head.appendChild(style);

        // 📦 Inject Activation Modal UI elements
        const overlay = document.createElement('div');
        overlay.className = 'lic-overlay';
        overlay.innerHTML = `
            <div class="lic-box">
                <div class="lic-icon">🔑</div>
                <div class="lic-title">License Activation Required</div>
                <div class="lic-desc">Enter your unique single-use license key to complete setup and activate this website.</div>
                
                <div class="lic-input-wrap">
                    <label class="lic-label">Activation License Key</label>
                    <input type="text" class="lic-input" placeholder="LIC-XXXX-XXXX-XXXX" maxlength="30" />
                </div>
                
                <button class="lic-btn">Activate Installation</button>
                <div class="lic-error"></div>
                
                <div class="lic-note">
                    <strong>ℹ️ Where is my license key?</strong><br/>
                    Your activation key was sent in the email receipt immediately after purchasing the template. If you don't see it, check your spam or promotions folder.
                </div>
            </div>
        `;
        document.body.appendChild(overlay);

        const input = overlay.querySelector('.lic-input');
        const button = overlay.querySelector('.lic-btn');
        const errorDiv = overlay.querySelector('.lic-error');

        // Automatically format key input to uppercase
        input.addEventListener('input', () => {
            input.value = input.value.toUpperCase();
        });

        button.addEventListener('click', async () => {
            const key = input.value.trim();
            if (!key) return;

            button.innerText = 'Verifying license...';
            button.disabled = true;
            errorDiv.style.display = 'none';

            const localInstId = localStorage.getItem('template_installation_id') || '';

            try {
                const res = await fetch(CONFIG.apiEndpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        license_key: key, 
                        domain: currentDomain, 
                        installation_id: localInstId 
                    })
                });
                const data = await res.ok ? await res.json() : null;
                
                if (data && data.status === 'success') {
                    localStorage.setItem('template_license_key', key);
                    if (data.installation_id) {
                        localStorage.setItem('template_installation_id', data.installation_id);
                    }
                    localStorage.setItem(CONFIG.localStorageKey, data.activation_token);
                    overlay.remove();
                } else {
                    const errRes = !data && res.status === 403 ? await res.json() : data;
                    errorDiv.innerText = errRes && errRes.message ? errRes.message : 'Invalid license key. Please check spelling.';
                    errorDiv.style.display = 'block';
                    button.innerText = 'Activate Installation';
                    button.disabled = false;
                }
            } catch (err) {
                errorDiv.innerText = 'Failed to reach activation server. Please check internet connection.';
                errorDiv.style.display = 'block';
                button.innerText = 'Activate Installation';
                button.disabled = false;
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
