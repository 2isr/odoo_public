import { ActionDialog } from "@web/webclient/actions/action_dialog";
import { patch } from "@web/core/utils/patch";

patch(ActionDialog.prototype, {
    setup() {
        const actionProps = this.props.actionProps;
        if (
            actionProps?.resModel === "mail.compose.message" &&
            actionProps.type === "form" &&
            !actionProps.context?.dialog_size
        ) {
            this.props.size = "fs";
        }
        super.setup();
    },
});
