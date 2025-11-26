(function () {
    // SendNoty SDK
    // Version: 1.0.0

    class SendNotySDK {
        constructor() {
            this.init();
        }

        init() {
            document.addEventListener('DOMContentLoaded', () => {
                this.scanAndRender();
            });
            // Also run immediately in case DOM is already ready
            if (document.readyState === 'interactive' || document.readyState === 'complete') {
                this.scanAndRender();
            }
        }

        scanAndRender() {
            const elements = document.querySelectorAll('SendNoty');
            elements.forEach(el => this.render(el));
        }

        render(element) {
            // Prevent double rendering
            if (element.getAttribute('data-rendered') === 'true') return;

            // Create a valid container to replace the custom tag
            const containerHost = document.createElement('div');

            // Copy attributes
            Array.from(element.attributes).forEach(attr => {
                containerHost.setAttribute(attr.name, attr.value);
            });
            containerHost.setAttribute('data-rendered', 'true'); // Mark as rendered

            // Replace the original element
            element.parentNode.replaceChild(containerHost, element);

            const host = containerHost.getAttribute('host');
            const user = containerHost.getAttribute('user');
            const theme = containerHost.getAttribute('theme') || 'dark';

            // Create Shadow DOM on the valid container
            const shadow = containerHost.attachShadow({ mode: 'open' });

            // Styles
            const style = document.createElement('style');
            style.textContent = `
                :host {
                    display: inline-block;
                    font-family: 'Roboto', Arial, sans-serif;
                    position: relative;
                }
                
                /* Reset */
                * {
                    box-sizing: border-box;
                    margin: 0;
                    padding: 0;
                }

                /* Bell Icon Container */
                .sn-bell-container {
                    position: relative;
                    cursor: pointer;
                    width: 40px;
                    height: 40px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 50%;
                    transition: background-color 0.2s;
                }

                .sn-bell-container:hover {
                    background-color: rgba(255, 255, 255, 0.1);
                }

                .sn-bell-icon {
                    width: 24px;
                    height: 24px;
                    fill: #fff;
                }

                .sn-badge {
                    position: absolute;
                    top: 2px;
                    right: 2px;
                    background-color: #cc0000;
                    color: white;
                    font-size: 10px;
                    font-weight: bold;
                    padding: 0 4px;
                    border-radius: 10px;
                    min-width: 16px;
                    height: 16px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 2px solid #0f0f0f; /* Match bg */
                }

                /* Popup Panel */
                .sn-popup {
                    position: absolute;
                    top: 100%;
                    right: 0;
                    width: 400px; /* YouTube width approx */
                    max-height: 600px;
                    background-color: #282828; /* YouTube popup bg */
                    border-radius: 12px;
                    box-shadow: 0 4px 24px rgba(0,0,0,0.5);
                    display: none;
                    flex-direction: column;
                    z-index: 9999;
                    overflow: hidden;
                    margin-top: 8px;
                    border: 1px solid rgba(255,255,255,0.1);
                }

                .sn-popup.visible {
                    display: flex;
                }

                /* Header */
                .sn-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 16px;
                    border-bottom: 1px solid rgba(255,255,255,0.1);
                    background-color: #212121;
                }

                .sn-title {
                    color: #fff;
                    font-size: 16px;
                    font-weight: 400;
                }

                .sn-settings-icon {
                    width: 24px;
                    height: 24px;
                    fill: #fff;
                    cursor: pointer;
                    padding: 4px;
                    border-radius: 50%;
                }
                .sn-settings-icon:hover {
                    background-color: rgba(255,255,255,0.1);
                }

                /* Content Area - Empty State */
                .sn-content {
                    flex: 1;
                    overflow-y: auto;
                    min-height: 300px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    color: #aaa;
                    text-align: center;
                    padding: 32px;
                }

                .sn-empty-icon {
                    width: 96px;
                    height: 96px;
                    fill: #717171; /* Muted color */
                    margin-bottom: 24px;
                    opacity: 0.5;
                }

                .sn-empty-title {
                    color: #fff;
                    font-size: 15px;
                    margin-bottom: 8px;
                    font-weight: 500;
                }

                .sn-empty-desc {
                    font-size: 14px;
                    color: #aaa;
                    max-width: 250px;
                    line-height: 1.4;
                }

                /* Scrollbar */
                .sn-content::-webkit-scrollbar {
                    width: 8px;
                }
                .sn-content::-webkit-scrollbar-track {
                    background: transparent;
                }
                .sn-content::-webkit-scrollbar-thumb {
                    background: #717171;
                    border-radius: 4px;
                }
                .sn-content::-webkit-scrollbar-thumb:hover {
                    background: #a0a0a0;
                }

                /* Mobile Responsive */
                @media (max-width: 480px) {
                    .sn-popup {
                        width: 90vw;
                        right: -10px; /* Adjust for small screens */
                    }
                }
            `;

            // HTML Structure
            const container = document.createElement('div');
            container.className = 'sn-bell-container';

            // Bell SVG (YouTube style)
            container.innerHTML = `
                <svg viewBox="0 0 24 24" class="sn-bell-icon">
                    <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z"></path>
                </svg>
                <!-- Badge (Hidden by default if 0) -->
                <!-- <div class="sn-badge">3</div> -->
            `;

            const popup = document.createElement('div');
            popup.className = 'sn-popup';

            // Settings SVG
            const settingsSvg = `
                <svg viewBox="0 0 24 24" class="sn-settings-icon">
                    <path d="M19.14,12.94c0.04-0.3,0.06-0.61,0.06-0.94c0-0.32-0.02-0.64-0.07-0.94l2.03-1.58c0.18-0.14,0.23-0.41,0.12-0.61 l-1.92-3.32c-0.12-0.22-0.37-0.29-0.59-0.22l-2.39,0.96c-0.5-0.38-1.03-0.7-1.62-0.94L14.4,2.81c-0.04-0.24-0.24-0.41-0.48-0.41 h-3.84c-0.24,0-0.43,0.17-0.47,0.41L9.25,5.35C8.66,5.59,8.12,5.92,7.63,6.29L5.24,5.33c-0.22-0.08-0.47,0-0.59,0.22L2.74,8.87 C2.62,9.08,2.66,9.34,2.86,9.48l2.03,1.58C4.84,11.36,4.8,11.69,4.8,12s0.02,0.64,0.07,0.94l-2.03,1.58 c-0.18,0.14-0.23,0.41-0.12,0.61l1.92,3.32c0.12,0.22,0.37,0.29,0.59,0.22l2.39-0.96c0.5,0.38,1.03,0.7,1.62,0.94l0.36,2.54 c0.05,0.24,0.24,0.41,0.48,0.41h3.84c0.24,0,0.43-0.17,0.47-0.41l0.36-2.54c0.59-0.24,1.13-0.56,1.62-0.94l2.39,0.96 c0.22,0.07,0.47,0,0.59-0.22l1.92-3.32c0.12-0.22,0.07-0.47-0.12-0.61L19.14,12.94z M12,15.6c-1.98,0-3.6-1.62-3.6-3.6 s1.62-3.6,3.6-3.6s3.6,1.62,3.6,3.6S13.98,15.6,12,15.6z"></path>
                </svg>
            `;

            // Empty State Bell SVG (Large)
            const emptyBellSvg = `
                <svg viewBox="0 0 24 24" class="sn-empty-icon">
                    <path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z"></path>
                </svg>
            `;

            popup.innerHTML = `
                <div class="sn-header">
                    <span class="sn-title">Notifications</span>
                    ${settingsSvg}
                </div>
                <div class="sn-content">
                    ${emptyBellSvg}
                    <div class="sn-empty-title">Your notifications live here</div>
                    <div class="sn-empty-desc">Subscribe to your favorite channels to get notified about their latest videos.</div>
                </div>
            `;

            // Toggle logic
            container.addEventListener('click', (e) => {
                e.stopPropagation();
                const isVisible = popup.classList.contains('visible');
                if (isVisible) {
                    popup.classList.remove('visible');
                } else {
                    // Close other popups if any (global state management could be added here)
                    popup.classList.add('visible');
                }
            });

            // Close on click outside
            document.addEventListener('click', (e) => {
                if (!element.contains(e.target)) {
                    popup.classList.remove('visible');
                }
            });

            shadow.appendChild(style);
            shadow.appendChild(container);
            shadow.appendChild(popup);
        }
    }

    // Initialize
    window.SendNoty = new SendNotySDK();

})();
