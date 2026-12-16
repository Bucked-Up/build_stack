import toggleLoading from "./dom/toggleLoading.js";
import getCookie from "./getCookie.js";

const handleStackProducts = async (stackProducts, stackId) => {
  let string = "";
  const response = await fetch(`https://www.buckedup.com/product/json/detail?product_id=${stackId}`);
  const data = await response.json();
  const stackValues = data.product.options.flatMap((option) => option.values.map((value) => ({ ...value, optionId: option.id })));
  stackProducts.forEach((prod) => {
    // The stack product uses the same option value ids as the single products.
    const stackValue = stackValues.find((item) => String(item.id) === String(prod.value?.id));
    if (!stackValue) throw new Error(`"${prod.prod.name}" is not available in the stack.`);
    string = string + `&products[0][options][${stackValue.optionId}]=${stackValue.id}`;
  });
  string = string + `&products[0][quantity]=1`;
  return string;
};

const handleBuy = async ({ stackId, upsellId, couponCode, urlParams }) => {
  const stackProducts = JSON.parse(localStorage.getItem("stack_productsv2"));
  if (stackProducts && stackProducts.length === 3) {
    toggleLoading();
    const rlAnonId = getCookie("rl_anonymous_id");
    if (rlAnonId) urlParams.set("rl_anonymous_id", rlAnonId);
    urlParams.set("source_url", location.href.split("?")[0]);
    const excessProducts = JSON.parse(localStorage.getItem("stack_excess_productsv2"));
    let string = `https://buckedup.com/cart/add?clear=true&products[0][id]=${stackId}`;
    try {
      string = string + (await handleStackProducts(stackProducts, stackId));
    } catch (error) {
      console.error("Build Stack: checkout failed.", error);
      toggleLoading();
      alert(`${error.message} Please remove it from your stack and choose another product.`);
      return;
    }
    const excessMapped =
      excessProducts?.map((item) => {
        return { prodId: item.prod.id, optionId: item.prod.options[0]?.id, valueId: item.value?.id };
      }) || [];
    const excessNoDuplicate = [];
    excessMapped.forEach((item) => {
      const existing = excessNoDuplicate.find((r) => r.prodId === item.prodId && r.valueId === item.valueId);
      if (existing) {
        existing.quantity += 1;
      } else {
        excessNoDuplicate.push({ ...item, quantity: 1 });
      }
    });
    excessNoDuplicate.forEach((item, i) => {
      string = string + `&products[${i + 1}][id]=${item.prodId}`;
      if (item.valueId) {
        string = string + `&products[${i + 1}][options][${item.optionId}]=${item.valueId}`;
      }
      string = string + `&products[${i + 1}][quantity]=${item.quantity}`;
    });
    if (upsellId) string = string + `&products[${excessNoDuplicate.length}][id]=${upsellId}&products[${excessNoDuplicate.length}][quantity]=1`;
    window.location.href = `${string}&cc=${couponCode}&${urlParams}`;
  }
};
export default handleBuy;
