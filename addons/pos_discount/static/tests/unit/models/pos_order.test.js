import { expect, test } from "@odoo/hoot";
import { setupPosEnv, getFilledOrder } from "@point_of_sale/../tests/unit/utils";
import { definePosModels } from "@point_of_sale/../tests/unit/data/generate_model_definitions";

definePosModels();

test("totalQuantityWithDiscountLines", async () => {
    const store = await setupPosEnv();
    const order = await getFilledOrder(store);
    await store.applyDiscount(10);
    expect(order.totalQuantity).toBe(5);
});
