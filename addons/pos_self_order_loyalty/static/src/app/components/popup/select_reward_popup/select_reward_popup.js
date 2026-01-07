import { Component } from "@odoo/owl";
import { useSelfOrder } from "@pos_self_order/app/services/self_order_service";

export class SelectRewardPopup extends Component {
    static template = "pos_self_order_loyalty.SelectRewardPopup";
    static props = {
        close: Function,
    };

    setup() {
        this.selfOrder = useSelfOrder();
    }

    confirm() {
        this.props.close();
    }
}
