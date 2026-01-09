import { expect, test, beforeEach, describe } from "@odoo/hoot";
import { animationFrame, enableTransitions } from "@odoo/hoot-mock";
import {
    defineWebsiteModels,
    getWebsiteBuilderIframe,
    setupWebsiteBuilderWithSnippet,
} from "@website/../tests/builder/website_helpers";

beforeEach(enableTransitions);
defineWebsiteModels();
describe.current.tags("interaction_dev");

test("carousel_slider updates min height of carousel items", async () => {
    const { iframeInteractionAPI, stopInteraction } = await setupWebsiteBuilderWithSnippet(
        "s_carousel",
        {
            enableInteractions: true,
            interactionWhitelist: ["website.carousel_slider"],
            openEditor: false,
        }
    );

    await iframeInteractionAPI.waitForReady();
    // Give time for interactions to attach to elements
    await animationFrame();
    await animationFrame();

    const iframe = getWebsiteBuilderIframe();
    const iframeDoc = iframe.contentDocument;
    const carouselEl = iframeDoc.querySelector(".carousel");
    const itemEls = iframeDoc.querySelectorAll(".carousel-item");
    const minHeight = itemEls[0].style.minHeight;

    for (const itemEl of itemEls) {
        expect(itemEl).toHaveStyle({ minHeight });
    }
    await stopInteraction(carouselEl);
    await animationFrame();
    await animationFrame();

    for (const itemEl of itemEls) {
        expect(itemEl).not.toHaveStyle({ minHeight });
    }
});
