# Part of Odoo. See LICENSE file for full copyright and licensing details.
from markupsafe import Markup

from odoo.http import Controller, request, route
from odoo.tools.translate import _


class ProductShipmentController(Controller):
    @route('/delivery/product_shipment/get_data', type='jsonrpc', auth='user')
    def delivery_shipment_get_data(self, order_id):
        sale_order = self._get_sale_order(order_id)
        order_lines = sale_order.order_line.filtered(lambda ol: ol.product_id.type == 'consu')
        return {
            'products': [self._get_product_info(ol) for ol in order_lines],
            'carrier': self._get_carrier_info(sale_order),
        }

    @route('/delivery/product_shipment/ship_products', type='jsonrpc', auth='user')
    def ship_products(self, order_id, products, carrier_id, tracking_number):
        sale_order = self._get_sale_order(order_id)
        carrier = request.env['delivery.carrier'].browse(carrier_id)

        picking = request.env['delivery.picking'].create({
            'name': "Shipment for %s" % sale_order.name,
            'partner_id': sale_order.partner_id.id,
            'carrier_id': carrier.id,
            'carrier_tracking_ref': tracking_number,
            'sale_order_id': sale_order.id,
        })

        msg = _("A shipment has been confirmed with %s including:", carrier.name)
        product_lines = Markup("<br>").join([
            _("- %d %s", product['quantity'], product['product_name'])
            for product in products
            if product['quantity'] > 0
        ])
        tracking_url = picking.carrier_tracking_url
        tracking_url_line = (
            Markup('<br><br><a href="%s">%s</a>') % (tracking_url, _("Track Shipping"))
            if tracking_url
            else ''
        )

        for product in products:
            order_line = sale_order.order_line.filtered(
                lambda ol: ol.product_id.id == product['product_id']
            )
            order_line.qty_delivered += product['quantity']

        message_post = Markup('%s<br><br>%s%s') % (msg, product_lines, tracking_url_line)

        sale_order.message_post(body=message_post)
        picking._send_confirmation_email()

    def _get_sale_order(self, order_id):
        return request.env['sale.order'].browse(order_id)

    def _get_product_info(self, order_line):
        product = order_line.product_id
        return {
            'product_id': product.id,
            'product_name': order_line.translated_product_name,
            'uom': product.uom_id.name,
            'quantity': order_line.product_uom_qty,
            'delivered': order_line.qty_delivered,
        }

    def _get_carrier_info(self, sale_order):
        return {'id': sale_order.carrier_id.id, 'name': sale_order.carrier_id.name}
