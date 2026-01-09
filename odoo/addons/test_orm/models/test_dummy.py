from odoo import fields, models


class TestOrmDummyGroup(models.Model):
    _name = 'test_orm.dummy.group'
    _description = 'Test ORM Dummy Group'

    name = fields.Char()
    user_ids = fields.Many2many(
        comodel_name='test_orm.dummy.user',
        relation='dummy_groups_users_rel',
        column1='gid',
        column2='uid',
    )


class TestOrmDummyUser(models.Model):
    _name = 'test_orm.dummy.user'
    _description = 'Test ORM Dummy User'

    name = fields.Char()
    group_ids = fields.Many2many(
        comodel_name='test_orm.dummy.group',
        relation='dummy_groups_users_rel',
        column1='uid',
        column2='gid',
    )
    partner_id = fields.Many2one(comodel_name='test_orm.dummy.partner')


class TestOrmDummyPartnerCategory(models.Model):
    _name = 'test_orm.dummy.partner_category'
    _description = 'Test ORM Dummy Partner Category'

    name = fields.Char()


class TestOrmDummyPartner(models.Model):
    _name = 'test_orm.dummy.partner'
    _description = 'Test ORM Dummy Partner'

    name = fields.Char()
    active = fields.Boolean(default=True)
    type = fields.Reference(
        selection=[
            ('private', 'Private'),
            ('public', 'Public'),
        ],
    )
    user_id = fields.Many2one(comodel_name='test_orm.dummy.user')
    user_ids = fields.One2many(
        comodel_name='test_orm.dummy.user',
        inverse_name='partner_id',
    )
    child_ids = fields.One2many(
        comodel_name='test_orm.dummy.partner',
        inverse_name='parent_id',
    )
    parent_id = fields.Many2one(comodel_name='test_orm.dummy.partner')
    category_id = fields.Many2many(
        comodel_name='test_orm.dummy.partner_category',
        column1='partner_id',
        column2='category_id',
    )