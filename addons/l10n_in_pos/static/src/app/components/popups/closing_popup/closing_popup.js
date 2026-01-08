import { ClosePosPopup } from "@point_of_sale/app/components/popups/closing_popup/closing_popup";

import { patch } from "@web/core/utils/patch";
import { useService } from "@web/core/utils/hooks";
import { companyStateDialog } from "@l10n_in_pos/app/components/popups/company_state_dialog/company_state_dialog";
import { hsnCodeDialog } from "@l10n_in_pos/app/components/popups/hsn_code_dialog/hsn_code_dialog";

patch(ClosePosPopup.prototype, {
    setup() {
        super.setup();
        this.orm = useService("orm");
    },

    async confirm() {
        await this.pos.data.read("res.company", [this.pos.company.id]);
        if (this.pos.company.country_id?.code === "IN" && !this.pos.company.state_id) {
            this.dialog.add(companyStateDialog);
            return;
        }

        if (this.pos.company.l10n_in_is_gst_registered) {
            const session_id = this.pos.session.id;

            const orders = await this.orm.searchRead(
                "pos.order",
                [["session_id", "=", session_id]],
                ["id"]
            );
            const orderIds = orders.map((ord) => ord.id);
            const orderlines = await this.orm.searchRead(
                "pos.order.line",
                [["order_id", "in", orderIds]],
                ["product_id"]
            );
            const productIds = orderlines.map((line) => line.product_id[0]);

            const domain = [
                ["id", "in", productIds],
                ["available_in_pos", "=", true],
                ["l10n_in_hsn_code", "=", false],
                ["taxes_id", "!=", false],
            ];

            const { limit_categories, iface_available_categ_ids } = this.pos.config;
            if (limit_categories && iface_available_categ_ids.length > 0) {
                const categIds = iface_available_categ_ids.map((categ) => categ.id);
                domain.push(["pos_categ_ids", "in", categIds]);
            }

            const products = await this.orm.searchRead("product.product", domain, ["id"]);

            if (products?.length) {
                this.dialog.add(hsnCodeDialog, {
                    productIds: products.map((product) => product.id),
                });
                return;
            }
        }
        return await super.confirm();
    },
});
