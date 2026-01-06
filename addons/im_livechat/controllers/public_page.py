# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo.http import request

from odoo.addons.mail.controllers.discuss.public_page import PublicPageController


class LivechatPublicPageController(PublicPageController):
    def _response_discuss_channel_invitation(self, store, channel, guest_email=None):
        if channel.channel_type != "livechat":
            return super()._response_discuss_channel_invitation(store, channel, guest_email)
        if not request.env.user._is_internal():
            raise request.not_found()
        if not channel.livechat_end_dt:
            # sudo: discuss.channel - adding the invited internal user as channel member is allowed
            channel.sudo()._add_members(
                users=request.env.user,
                post_joined_message=True,
            )
        return request.redirect(
            f"/odoo/action-mail.action_discuss?active_id={channel.id}",
        )
