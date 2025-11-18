# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo.addons.website_sale.controllers import main


class WebsiteSale(main.WebsiteSale):

    def _check_delivery_address(self, partner_sudo, order_sudo=None, **kwargs):
        """Check that currently saved shipping address is compliant with Gelato requirements.

        :param res.partner partner_sudo: The partner whose delivery address to check.
        :param order_sudo: The cart that needs to be checked if it contains Gelato products.
        :return: Whether all checked fields are withing length limit.
        :rtype: bool
        """
        res = super()._check_delivery_address(partner_sudo, **kwargs)
        if not res or not order_sudo:
            return res

        if any(order_sudo.order_line.product_id.mapped('gelato_product_uid')):
            if partner_sudo._check_partner_address_exceeds_length_limit():
                return False

        return True
