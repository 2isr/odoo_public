# Part of Odoo. See LICENSE file for full copyright and licensing details.
import json

from odoo import api, fields, models


class DeliveryPicking(models.Model):
    _name = "delivery.picking"
    _inherit = ['mail.thread']

    name = fields.Char(
        string='Reference',
        default='/',
        readonly=True,
        copy=False,
    )
    partner_id = fields.Many2one(
        string='Contact',
        comodel_name='res.partner',
        related='sale_order_id.partner_id',
        check_company=True,
    )
    company_id = fields.Many2one(
        string='Company',
        comodel_name='res.company',
        default=lambda self: self.env.company,
        store=True,
        readonly=True,
        index=True,
    )
    sale_order_id = fields.Many2one(
        string='Sales Order',
        comodel_name='sale.order',
        check_company=True,
    )
    carrier_tracking_ref = fields.Char(string='Tracking Reference', copy=False)
    carrier_tracking_url = fields.Char(
        string='Tracking URL',
        compute='_compute_carrier_tracking_url'
    )
    allowed_carrier_ids = fields.Many2many(
        comodel_name='delivery.carrier',
        compute='_compute_allowed_carrier_ids'
    )
    carrier_id = fields.Many2one(
        string="Carrier",
        comodel_name="delivery.carrier",
        domain="[('id', 'in', allowed_carrier_ids)]",
        check_company=True,
    )

    @api.depends(
        'partner_id',
        'carrier_id.max_weight',
        'carrier_id.max_volume',
        'carrier_id.must_have_tag_ids',
        'carrier_id.excluded_tag_ids',
    )
    def _compute_allowed_carrier_ids(self):
        for picking in self:
            carriers = self.env['delivery.carrier'].search(
                self.env['delivery.carrier']._check_company_domain(picking.company_id)
            )
            picking.allowed_carrier_ids = (
                carriers.available_carriers(picking.partner_id, picking)
                if picking.partner_id
                else carriers
            )

    @api.depends('carrier_id', 'carrier_tracking_ref')
    def _compute_carrier_tracking_url(self):
        for picking in self:
            picking.carrier_tracking_url = (
                picking.carrier_id.get_tracking_link(picking)
                if picking.carrier_id and picking.carrier_tracking_ref
                else False
            )

    def get_multiple_carrier_tracking(self):
        self.ensure_one()
        try:
            return json.loads(self.carrier_tracking_url)
        except (ValueError, TypeError):
            return False

    def _send_confirmation_email(self):
        subtype_id = self.env['ir.model.data']._xmlid_to_res_id('mail.mt_comment')
        for picking in self.filtered(lambda p: p.company_id.delivery_email_validation):
            delivery_template = picking.company_id.delivery_mail_confirmation_template_id
            picking.with_context(force_send=True).message_post_with_source(
                delivery_template,
                email_layout_xmlid='mail.mail_notification_light',
                subtype_id=subtype_id,
            )
