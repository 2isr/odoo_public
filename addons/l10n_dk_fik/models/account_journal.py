from odoo import api, fields, models
from odoo.exceptions import ValidationError


class AccountJournal(models.Model):
    _inherit = 'account.journal'

    invoice_reference_model = fields.Selection(selection_add=[
        ('fik_denmark', 'Denmark FIK Number')
        ], ondelete={'fik_denmark': lambda recs: recs.write({'invoice_reference_model': 'odoo'})})

    l10n_dk_fik_creditor_number = fields.Char(string="FIK Creditor Number")

    @api.constrains('l10n_dk_fik_creditor_number', 'invoice_reference_model')
    def _check_fik_creditor_number(self):
        for record in self:
            if record.invoice_reference_model == 'fik_denmark':
                creditor = record.l10n_dk_fik_creditor_number
                if not creditor or not (creditor.isdigit() and len(creditor) == 8):
                    raise ValidationError(
                        "FIK Creditor Number must be exactly 8 digits."
                    )
