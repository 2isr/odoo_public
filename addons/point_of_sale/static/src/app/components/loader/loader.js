import { Component, useEffect, useState } from "@odoo/owl";

export class Loader extends Component {
    static template = "point_of_sale.Loader";
    static props = { loader: { type: Object, shape: { isShown: Boolean, error: Boolean } } };
    setup() {
        this.state = useState({ expanded: false });
        useEffect(
            (isShown) => {
                if (!isShown) {
                    // Destroy the loader app after it has faded out
                    setTimeout(() => {
                        this.__owl__.app.destroy();
                    }, 1000);
                }
            },
            () => [this.props.loader.isShown]
        );
    }
    close() {
        window.history.back();
    }
    async fullReset() {
        window.localStorage.clear();
        window.sessionStorage.clear();
        if ("serviceWorker" in navigator) {
            navigator.serviceWorker.getRegistrations().then(function (registrations) {
                for (const registration of registrations) {
                    registration.unregister();
                }
            });
        }
        if ("indexedDB" in window) {
            const dbs = await window.indexedDB.databases();
            for (const db of dbs) {
                window.indexedDB.deleteDatabase(db.name);
            }
        }
        this.storageReset();
        window.location.reload(true);
    }
    async copyToClipboard() {
        const text = this.state.expanded ? this.props.loader.error.stack : this.props.loader.error;
        if (!text) {
            return;
        }

        try {
            await navigator.clipboard.writeText(text);
        } catch (err) {
            console.error("Could not copy text: ", err);
        }
    }
}
