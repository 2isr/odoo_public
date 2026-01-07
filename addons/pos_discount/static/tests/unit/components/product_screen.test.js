import { expect, test } from "@odoo/hoot";
import { mountWithCleanup } from "@web/../tests/web_test_helpers";
import { setupPosEnv } from "@point_of_sale/../tests/unit/utils";
import { ProductScreen } from "@point_of_sale/app/screens/product_screen/product_screen";
import { definePosModels } from "@point_of_sale/../tests/unit/data/generate_model_definitions";
import { nextTick } from "@web/../tests/helpers/utils";

definePosModels();

test("getNumpadButtons", async () => {
    const store = await setupPosEnv();
    const order = store.addNewOrder();
    const product1 = store.models["product.template"].get(5);
    await store.addLineToOrder(
        {
            product_tmpl_id: product1,
            qty: 1,
        },
        order
    );
    const productScreen = await mountWithCleanup(ProductScreen, {
        props: { orderUuid: order.uuid },
    });
    await store.applyDiscount(10);
    expect(order.uiState.selected_orderline_uuid).toBe(order.discountLines.at(-1).uuid);
    const receivedButtonsDisableStatue = productScreen
        .getNumpadButtons()
        .filter((button) => ["quantity", "discount"].includes(button.value))
        .map((button) => button.disabled);
    expect(Math.abs(order.discountLines[0].priceIncl).toString()).toBe(
        (order.lines[0].priceIncl * 0.1).toPrecision(2)
    );

    expect(receivedButtonsDisableStatue).toEqual([true, true]);

    await productScreen.addProductToOrder(product1);
    await nextTick();
    expect(Math.abs(order.discountLines[0].priceIncl).toString()).toBe(
        (order.lines[0].priceIncl * 0.1).toPrecision(2)
    );

    const product14 = store.models["product.template"].get(14);
    await productScreen.addProductToOrder(product14);
    await nextTick();
    expect(order.discountLines.length).toBe(2);
    expect(order.uiState.selected_orderline_uuid).not.toBe(order.discountLines.at(-1).uuid);

    order.discountLines.at(-1).setUnitPrice("");
    await nextTick();
    expect(order.discountLines).toBeEmpty();
});
