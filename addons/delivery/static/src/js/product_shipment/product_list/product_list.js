import { Component } from "@odoo/owl";
import { _t } from "@web/core/l10n/translation";
import { Product } from "../product/product";

export class ProductList extends Component {
    static components = { Product };
    static template = "delivery.ProductList";
    static props = {
        products: Array,
    };

    setup() {}
}
