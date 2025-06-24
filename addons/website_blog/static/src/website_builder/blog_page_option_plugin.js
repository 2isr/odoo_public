import { BaseOptionComponent } from "@html_builder/core/utils";
import { Plugin } from "@html_editor/plugin";
import { _t } from "@web/core/l10n/translation";
import { registry } from "@web/core/registry";
import { BuilderAction } from "@html_builder/core/builder_action";

export class BlogPageOption extends BaseOptionComponent {
    static template = "website_blog.BlogPageOption";
    static selector = "main:has(#o_wblog_post_main)";
    static title = _t("Blog Page");
    static groups = ["website.group_website_designer"];
    static editableOnly = false;
}

export class BlogPageOptionPlugin extends Plugin {
    static id = "blogPageOption";
    /** @type {import("plugins").WebsiteResources} */
    resources = {
        builder_options: [BlogPageOption],
        content_not_editable_selectors: [".o_list_cover"],
        builder_actions: {
            ToggleRecommendedBlogAction,
        },
    };
}

export class ToggleRecommendedBlogAction extends BuilderAction {
    static id = "toggleRecommendedBlog";
    static dependencies = ["savePlugin"];

    getValue({ editingElement }) {
        const footerDiv = editingElement.querySelector("#o_wblog_post_footer div");
        let id = 0;
        if (footerDiv) {
            id = parseInt(footerDiv.dataset?.recommendedBlogPostId || 0);
        }
        return JSON.stringify({ id });
    }

    isApplied({ editingElement }) {
        const footerDiv = editingElement.querySelector("#o_wblog_post_footer div");
        const id = parseInt(footerDiv?.dataset?.recommendedBlogPostId || 0);
        return id > 0;
    }

    async apply({ editingElement, value, isPreviewing }) {
        if (!isPreviewing) {
            const el = editingElement.querySelector("#wrap");
            const resId = parseInt(el?.dataset?.resId || 0);
            const recommendedId = JSON.parse(value).id || false;
            if (!resId) {
                return;
            }
            await this.services.orm.write("blog.post", [resId], {
                recommended_post_id: recommendedId,
            });
            await this.dependencies.savePlugin.save();
            this.config.reloadEditor();
        }
    }
}

registry.category("website-plugins").add(BlogPageOptionPlugin.id, BlogPageOptionPlugin);
