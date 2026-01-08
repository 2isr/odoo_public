import { Component, onWillStart, useState, useSubEnv } from "@odoo/owl";
import { Dialog } from '@web/core/dialog/dialog';
import { ProductList } from "../product_list/product_list";
import { registry } from "@web/core/registry";
import { useService } from "@web/core/utils/hooks";
import { _t } from "@web/core/l10n/translation";
import { rpc } from "@web/core/network/rpc";

export class ProductShipmentDialog extends Component {
    static components = { Dialog, ProductList };
    static template = "delivery.ProductShipmentDialog";
    static props = {
        action: Object,
        close: Function,
    }

    setup() {
        this.orm = useService("orm");
        this.action = useService("action");
        this.params = this.props.action.params;
        this.title = this.params.title;
        this.tracking_number = "";
        this.state = useState({
            products: [],
            carriers: [],
            selected_carrier_id: 0,
        });

        useSubEnv({
            setQuantity: this._setQuantity.bind(this),
        })

        onWillStart(async () => {
            const {
                products,
                carrier
            } = await this._loadData();
            this.state.products = products;
            this.state.selected_carrier_id = carrier.id;
            this.state.carriers = await this.getAvailableCarriers();
        });
    }

    async _loadData() {
        return rpc('/delivery/product_shipment/get_data', {
            order_id: this.params.order_id,
        });
    }

    async getAvailableCarriers() {
        return await this.orm.searchRead(
            'delivery.carrier',
            [],
            ['id', 'name']
        );
    }

    setCarrier(ev) {
        this.state.selected_carrier_id = parseInt(ev.target.value);
    }

    setTrackingNumber(ev) {
        this.tracking_number = ev.target.value;
    }

    _setQuantity(ev, product_id) {
        const product = this.state.products.find(p => p.product_id === product_id);
        const quantity = parseInt(ev.target.value)
        product.quantity = quantity;
    }

    async onConfirm() {
        await rpc('/delivery/product_shipment/ship_products', {
            order_id: this.params.order_id,
            products: this.state.products,
            carrier_id: this.state.selected_carrier_id,
            tracking_number: this.tracking_number,
        })
        await this.action.doAction({
            type: 'ir.actions.client',
            tag: 'reload',
        });
        this.props.close();
    }

    onDiscard() {
        this.props.close();
    }
}

registry.category("actions").add("product_shipment_dialog_action", (env, action) => {
    env.services.dialog.add(ProductShipmentDialog, {
        action: action
    });
});
