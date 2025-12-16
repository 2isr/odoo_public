import { PosOrder } from "@point_of_sale/app/models/pos_order";
import { patch } from "@web/core/utils/patch";

patch(PosOrder.prototype, {
    get totalQuantity() {
        return this.lines.reduce(
            (sum, line) => sum + (line.isGlobalDiscountApplicable() ? line.qty : 0),
            0
        );
    },
});
