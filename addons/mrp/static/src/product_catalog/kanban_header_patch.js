/* @odoo-module */

import { patch } from "@web/core/utils/patch";
import { KanbanHeader } from "@web/views/kanban/kanban_header";

patch(KanbanHeader.prototype, {
    editGroup() {
        const { context } = this.group;
        if (["mrp.production", "mrp.bom"].includes(context?.product_catalog_order_model)) {
            delete context.form_view_ref;
        }
        return super.editGroup();
    }
});
