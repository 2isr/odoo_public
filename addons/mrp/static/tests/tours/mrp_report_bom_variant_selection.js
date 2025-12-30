/** @odoo-module **/
import { registry } from "@web/core/registry";

registry.category("web_tour.tours").add("mrp_bom_report_tour", {
    test: true,
    steps: () => [
        {
            content: "Wait BoM report loading",
            trigger: ".o_mrp_bom_report_page",
            run: () => {},
        },
        {
            content: "Ensure the good variant is selected",
            trigger: ".o_mrp_bom_report_page",
            run: function () {
                const backendVariantName = document.querySelector('.o_mrp_bom_report_page h2 a').innerText;

                const frontendVariantName = document.querySelector('.o_action').dataset.currentVariantName;

                if (backendVariantName != frontendVariantName) {
                    throw new Error("Error : Displayed variant and active variant are not the same !");
                }
            },
        },
    ],
});
