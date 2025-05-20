# Part of Odoo. See LICENSE file for full copyright and licensing details.


from odoo import models
from odoo.fields import Domain


class SurveyInvite(models.TransientModel):
    _inherit = "survey.invite"

    def _get_existing_answers(self, partners, emails):
        existing_answers_domain = Domain.AND(
            [
                Domain('state', '!=', 'cancelled'),
                Domain('survey_id', '=', self.survey_id.id),
                Domain.OR(
                    [
                        Domain('partner_id', 'in', partners.ids),
                        Domain('email', 'in', emails),
                    ],
                ),
            ],
        )
        return self.env['survey.user_input'].search(existing_answers_domain)
