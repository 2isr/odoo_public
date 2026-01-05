import { Interaction } from "@web/public/interaction";
import { registry } from "@web/core/registry";

const ANIM_REFRESH_OVERLAY =
    ".o_anim_hover_translate, .o_anim_hover_zoom_in, .o_anim_hover_zoom_out";

export class AnimationHoverEdit extends Interaction {
    static selector = ANIM_REFRESH_OVERLAY; // Handle Card Parent Issue
    dynamicContent = {
        _root: {
            "t-on-pointerenter": this.debounced(this.refreshOverlays, 300),
            "t-on-pointerleave": this.debounced(this.refreshOverlays, 300),
        },
    };

    setup() {
        this.websiteEditService = this.services.website_edit;
    }

    refreshOverlays() {
        this.websiteEditService.callShared("builderOverlay", "refreshOverlays");
    }
}

registry.category("public.interactions.edit").add("website.animation_hover_edit", {
    Interaction: AnimationHoverEdit,
});
