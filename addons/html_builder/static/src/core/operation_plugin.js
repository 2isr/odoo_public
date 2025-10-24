import { Plugin } from "@html_editor/plugin";
import { useComponent } from "@odoo/owl";
import { _t } from "@web/core/l10n/translation";
import { Operation } from "./operation";

/** @typedef {import("./operation").OperationParams} OperationParams */

/**
 * @typedef { Object } OperationShared
 * @property { OperationPlugin['next'] } next
 */

export class OperationPlugin extends Plugin {
    static id = "operation";
    static dependencies = ["history"];
    static shared = ["next", "hasTimedOut"];

    setup() {
        const beforeAction = () => this.dependencies.history.makeSavePoint();
        const onTimeout = (rollback) => {
            rollback();

            this.services.notification.add(_t("A technical issue occured, please retry later"), {
                type: "danger",
                sticky: true,
                buttons: [
                    {
                        name: _t("Discard"),
                        onClick: async () => {
                            if (this.config.closeEditor) {
                                await this.config.closeEditor();
                            }
                        },
                    },
                ],
            });
        };

        this.operation = new Operation(this.document, beforeAction, onTimeout);
    }

    /**
     * Executes a function (async or not) in the mutex.
     *
     * @param {Function} fn the function
     * @param {OperationParams} params
     * @returns {Promise<void>}
     */
    next(fn, params) {
        return this.operation.next(fn, params);
    }

    hasTimedOut() {
        return this.operation.hasTimedOut();
    }
}

export function useOperation() {
    const comp = useComponent();
    return (apply, ...args) => {
        comp.env.editor.shared.operation.next(async (...args) => {
            await apply(...args);
            comp.env.editor.shared.history.addStep();
        }, ...args);
    };
}
