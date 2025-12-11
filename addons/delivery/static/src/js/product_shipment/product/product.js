import { Component } from "@odoo/owl";
import { _t } from "@web/core/l10n/translation";

export class Product extends Component {
    static template = "delivery.Product";
    static props = {
        product_id: Number,
        product_name: String,
        uom: String,
        quantity: Number,
        delivered: Number,
    };

    setup() {}

    /**
     * Return this product's image URL.
     *
     * @return {String} This product's image URL.
     */
    get imageUrl() {
        return `/web/image/product.product/${ this.props.product_id }/image_256`;
    }
}
