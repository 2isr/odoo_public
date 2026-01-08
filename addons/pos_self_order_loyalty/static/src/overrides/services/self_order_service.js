import { SelfOrder } from "@pos_self_order/app/services/self_order_service";
import { patch } from "@web/core/utils/patch";
import { rpc } from "@web/core/network/rpc";
import { _t } from "@web/core/l10n/translation";

patch(SelfOrder.prototype, {
    createNewOrder() {
        const order = super.createNewOrder();
        const partner = this.models["res.partner"].getFirst();
        if (partner) {
            order.setPartner(partner);
        }
        return order;
    },
    async _barcodePartnerAction(code) {
        if (this.config.self_ordering_mode == "mobile" && this.currentOrder.getPartner()) {
            return;
        }
        let partner = this.models["res.partner"].getBy("barcode", code.code);
        if (!partner) {
            try {
                const data = await rpc(`/pos-self-order/get-partner-by-barcode/`, {
                    access_token: this.access_token,
                    partner_barcode: code.code,
                });
                const result = this.models.connectNewData(data);
                if (this.config.self_ordering_mode == "mobile") {
                    this.data.debouncedSynchronizeLocalDataInIndexedDB();
                }
                partner = result['res.partner'].length > 0 && result['res.partner'][0];
            } catch (error) {
                this.handleErrorNotification(error);
                return;
            }
        }
        if (!partner) {
            this.notification.add(_t("Customer not found"), {
                type: "danger",
            });
            return;
        }
        if (this.currentOrder.getPartner() !== partner) {
            this.currentOrder.setPartner(partner);
            this.notification.add(_t("Welcome back %s", partner.name), {
                type: "success",
            });
        }
    }
});
