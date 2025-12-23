import { Component, useEffect, useRef, useState } from "@odoo/owl";
import { uniqueId } from "@web/core/utils/functions";
import { useService } from "@web/core/utils/hooks";
import {
    basicContainerBuilderComponentProps,
    useApplyVisibility,
    useBuilderComponent,
    useVisibilityObserver,
} from "../utils";
import { BuilderComponent } from "./builder_component";

export class BuilderRow extends Component {
    static template = "html_builder.BuilderRow";
    static components = { BuilderComponent };
    static props = {
        ...basicContainerBuilderComponentProps,
        label: { type: String, optional: true },
        tooltip: { type: String, optional: true },
        slots: { type: Object, optional: true },
        level: { type: Number, optional: true },
        expand: { type: Boolean, optional: true },
        extraLabelClass: { type: String, optional: true },
        observeCollapseContent: { type: Boolean, optional: true },
        fullRowToggler: { type: Boolean, optional: true },
    };
    static defaultProps = { expand: false, observeCollapseContent: false, fullRowToggler: false };

    setup() {
        useBuilderComponent();
        useVisibilityObserver("content", useApplyVisibility("root"));

        this.state = useState({
            expanded: this.props.expand,
        });
        this.hasTooltip = this.props.tooltip ? true : undefined;

        if (this.props.slots.collapse) {
            useVisibilityObserver("collapse-content", useApplyVisibility("collapse"));

            this.collapseContentId = uniqueId("builder_collapse_content_");
        }

        this.labelRef = useRef("label");
        this.rootRef = useRef("root");
        this.tooltip = useService("tooltip");

        useEffect(() => refreshSublevelLines(this.rootRef.el));
    }

    getLevelClass() {
        return this.props.level ? `hb-row-sublevel hb-row-sublevel-${this.props.level}` : "";
    }

    onRowContentClick() {
        if (this.props.fullRowToggler) {
            this.toggleCollapseContent();
        }
    }

    toggleCollapseContent() {
        this.state.expanded = !this.state.expanded;
    }

    openTooltip() {
        if (this.hasTooltip === undefined) {
            const labelEl = this.labelRef.el;
            this.hasTooltip = labelEl && labelEl.clientWidth < labelEl.scrollWidth;
        }
        if (this.hasTooltip) {
            const tooltip = this.props.tooltip || this.props.label;
            this.removeTooltip = this.tooltip.add(this.labelRef.el, { tooltip });
        }
    }

    closeTooltip() {
        if (this.removeTooltip) {
            this.removeTooltip();
        }
    }

    get displayCollapseContent() {
        return (
            !!this.props.slots.collapse &&
            (this.props.observeCollapseContent || this.state.expanded)
        );
    }
}

function refreshSublevelLines(rowEl) {
    const container = rowEl?.closest(".options-container");
    if (!container) {
        return;
    }
    alignSublevelLines(container);
}

// Recompute the vertical connector line for nested rows:
// - Clears any previous offset on all rows.
// - Skips hidden rows to avoid zero-size measurements.
// - When a row comes back to a shallower level after deeper rows, stretch its
//   line up to the last visible sibling of the same level.
function alignSublevelLines(container) {
    const rows = [...container.querySelectorAll(".hb-row")];
    if (!rows.length) {
        return;
    }
    const visibleRows = [];
    for (const row of rows) {
        const label = row.querySelector(":scope > .hb-row-label");
        if (label) {
            label.style.removeProperty("--o-hb-row-sublevel-top");
        }
        if (getComputedStyle(row).display !== "none") {
            visibleRows.push(row);
        }
    }
    for (let index = 0; index < visibleRows.length; index++) {
        const row = visibleRows[index];
        const level = getRowLevel(row);
        if (!level) {
            continue;
        }
        const previousRow = visibleRows[index - 1];
        if (!previousRow || getRowLevel(previousRow) <= level) {
            continue;
        }
        for (let previousIndex = index - 1; previousIndex >= 0; previousIndex--) {
            if (getRowLevel(visibleRows[previousIndex]) === level) {
                // Stretch the line up to the previous sibling of the same level.
                applyLineOffset(row, visibleRows[previousIndex]);
                break;
            }
        }
    }
}

function applyLineOffset(row, previousRow) {
    const label = row.querySelector(":scope > .hb-row-label");
    const previousLabel = previousRow.querySelector(":scope > .hb-row-label");
    if (!label || !previousLabel) {
        return;
    }
    const offset = previousLabel.getBoundingClientRect().bottom - label.getBoundingClientRect().top;
    if (offset < 0) {
        label.style.setProperty("--o-hb-row-sublevel-top", `${offset}px`);
    }
}

function getRowLevel(row) {
    const match = [...row.classList].find((className) => className.startsWith("hb-row-sublevel-"));
    if (!match) {
        return 0;
    }
    return parseInt(match.replace("hb-row-sublevel-", ""), 10) || 0;
}

export { refreshSublevelLines };
