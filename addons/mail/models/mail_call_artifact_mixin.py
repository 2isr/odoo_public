from odoo import fields, models


class MailCallArtifactMixin(models.AbstractModel):
    _name = 'mail.call.artifact.mixin'
    _description = 'Mixin to manage artifacts typically created by calls, such as audio recordings'

    media = fields.Binary(string="Recording", attachment=True, help="WebM + VP9 + Opus")
