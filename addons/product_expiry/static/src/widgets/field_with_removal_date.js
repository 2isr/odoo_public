import { Component } from "@odoo/owl";
import { _t } from "@web/core/l10n/translation";
import { registry } from "@web/core/registry";
import { standardFieldProps } from "@web/views/fields/standard_field_props";
import { CharField } from "@web/views/fields/char/char_field";
import { computeM2OProps, Many2One } from "@web/views/fields/many2one/many2one";
import { buildM2OFieldDescription } from "@web/views/fields/many2one/many2one_field";

export class FieldWithRemovalDate extends Component {
    static template = "product_expiry.FieldWithRemovalDate";
    static components = { CharField, Many2One };
    static props = {
        ...standardFieldProps,
        removalDate: { type: String, optional: true },
    };

    get charProps() {
        return Object.fromEntries(
            Object.entries(this.props).filter(([key]) => key !== 'removalDate')
        );
    }

    get isMany2One() {
        return this.props.record.fields[this.props.name].type === "many2one";
    }

    get charValue() {
        const rawValue = this.props.record.data[this.props.name];
        let value = rawValue || "";
        if (this.props.readonly && rawValue) {
            const removalDate = this.removalDate;
            if (removalDate) {
                value += ` - ${removalDate}`;
            }
        }
        return value;
    }

    get m2oProps() {
        const props = computeM2OProps(this.props);
        const removalDate = this.removalDate;
        let value = props.value;
        if (removalDate && value) {
            value = { 
                ...value, 
                display_name: `${value.display_name} - ${removalDate}` 
            };
        }
        return {
            ...props,
            value,
            canOpen: this.props.readonly ? false : props.canOpen,
        };
    }

    get removalDate() {
        const removalDateValue = this.props.record.data.removal_date;
        return removalDateValue ? removalDateValue.toFormat("DD") : "";
    }
}

export const fieldWithRemovalDate = {
    ...buildM2OFieldDescription(FieldWithRemovalDate),
    supportedTypes: ["char", "many2one"],
    supportedOptions: [
        {
            label: _t("Removal Date"),
            name: "removalDate",
            type: "string",
        },
    ],
    extractProps: ({ options }) => ({
        removalDate: options.removalDate,
    }),
    fieldDependencies: [
        { name: "removal_date", type: "datetime" },
    ],
}

registry.category("fields").add("field_with_removal_date", fieldWithRemovalDate);
