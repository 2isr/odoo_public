import { ProductScreen } from "@point_of_sale/app/screens/product_screen/product_screen";
import { useEffect } from "@odoo/owl";
import { patch } from "@web/core/utils/patch";

patch(ProductScreen.prototype, {
    setup() {
        super.setup();
        useEffect(
            (order) => {
                const discountLines = order?.discountLines;
                if (discountLines) {
                    const percentage = order.globalDiscountPc;
                    const hasDelDiscountLine = discountLines.some((line) => line.price_unit === 0);
                    if (percentage && !hasDelDiscountLine) {
                        this.pos.applyDiscount(percentage, order);
                    } else {
                        discountLines.forEach((line) => line.delete());
                    }
                }
            },
            () => [this.currentOrder, this.currentOrder.currencyDisplayPriceIncl]
        );
    },
    getNumpadButtons() {
        const buttons = super.getNumpadButtons();
        if (!this.currentOrder?.getSelectedOrderline()?.isDiscountLine) {
            return buttons;
        }
        const toDisable = new Set(["quantity", "discount"]);
        return buttons.map((button) => {
            if (toDisable.has(button.value)) {
                return { ...button, disabled: true };
            }
            return button;
        });
    },
});
