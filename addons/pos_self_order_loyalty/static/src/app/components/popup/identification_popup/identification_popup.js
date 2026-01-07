import { Component, useEffect, useState } from "@odoo/owl";
import { useSelfOrder } from "@pos_self_order/app/services/self_order_service";

export class IdentificationPopup extends Component {
    static template = "pos_self_order_loyalty.IdentificationPopup";
    static props = {
        confirm: Function,
        close: Function,
    };

    setup() {
        this.selfOrder = useSelfOrder();
        this.state = useState({
            code: "",
        });
        useEffect((partner_id) => {
            if (partner_id) {
                this.props.close();
            }
        }, () => [this.selfOrder.currentOrder.partner_id])
    }

    confirm() {
        this.props.confirm(this.state.code);
        this.props.close();
    }
}
