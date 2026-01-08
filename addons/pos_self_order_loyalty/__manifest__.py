{
    "name": "POS Self Order Loyalty",
    "summary": "Allows customer identification and loyalty program usage in POS Self Order Mobile/Kiosk.",
    "category": "Sales/Point Of Sale",
    "depends": ["pos_self_order", "pos_loyalty", "barcodes", "barcodes_gs1_nomenclature"],
    "auto_install": ["pos_self_order", "pos_loyalty"],
    "data": [],
    "assets": {
        "pos_self_order.assets": [
            "pos_self_order_loyalty/static/src/**/*",
        ],
    },
    "author": "Odoo S.A.",
    "license": "LGPL-3",
}
