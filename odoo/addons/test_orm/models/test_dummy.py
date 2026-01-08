from odoo import fields, models


class TestOrmDummy(models.Model):
    _name = 'test_orm.dummy'
    _description = 'Test ORM Dummy'

    name = fields.Char()
